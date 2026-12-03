export function targetFor(size) {
  return (size * (size * size + 1)) / 2;
}

export function validateBoard(size, entries) {
  const target = targetFor(size);
  const limit = size * size;
  const errors = [];
  const seen = new Map();
  let filled = 0;
  const values = entries.map((entry, index) => {
    const text = entry.trim();
    if (!text) return null;
    filled++;
    const label = `Row ${Math.floor(index / size) + 1}, column ${(index % size) + 1}`;
    if (!/^[0-9]+$/.test(text)) {
      errors.push({
        code: "integer",
        cells: [index],
        message: `${label}: use decimal digits only (no signs, decimals, or exponents).`,
      });
      return null;
    }
    const value = Number(text);
    if (!Number.isSafeInteger(value) || value < 1 || value > limit) {
      errors.push({
        code: "range",
        cells: [index],
        message: `${label}: enter a whole number from 1 to ${limit}.`,
      });
      return null;
    }
    if (!seen.has(value)) seen.set(value, []);
    seen.get(value).push(index);
    return value;
  });
  for (const [value, cells] of seen) {
    if (cells.length > 1) {
      errors.push({
        code: "duplicate",
        cells,
        message: `${value} appears ${cells.length} times. Keep it once; change the other cells.`,
      });
    }
  }
  function checkLine(code, label, cells) {
    if (cells.some((index) => values[index] === null)) return;
    const sum = cells.reduce((total, index) => total + values[index], 0);
    if (sum !== target)
      errors.push({
        code,
        cells,
        message: `${label} adds to ${sum}; it needs ${target}.`,
      });
  }
  for (let line = 0; line < size; line++) {
    checkLine(
      "row",
      `Row ${line + 1}`,
      Array.from({ length: size }, (_, col) => line * size + col),
    );
    checkLine(
      "column",
      `Column ${line + 1}`,
      Array.from({ length: size }, (_, row) => row * size + line),
    );
  }
  checkLine(
    "diagonal",
    "Diagonal ↘ (top left to bottom right)",
    Array.from({ length: size }, (_, i) => i * size + i),
  );
  checkLine(
    "diagonal",
    "Diagonal ↙ (top right to bottom left)",
    Array.from({ length: size }, (_, i) => i * size + size - 1 - i),
  );
  const complete = filled === limit;
  return {
    target,
    filled,
    complete,
    valid: complete && errors.length === 0,
    errors,
  };
}
