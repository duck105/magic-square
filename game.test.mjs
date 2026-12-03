import test from "node:test";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { targetFor, validateBoard } from "./game.mjs";

function fixture(n) {
  const board = Array(n * n).fill("");
  let row = 0;
  let col = Math.floor(n / 2);
  for (let value = 1; value <= n * n; value++) {
    board[row * n + col] = String(value);
    const nextRow = (row + n - 1) % n;
    const nextCol = (col + 1) % n;
    if (board[nextRow * n + nextCol]) row = (row + 1) % n;
    else [row, col] = [nextRow, nextCol];
  }
  return board;
}

function rotate(board, n) {
  return board.map((_, i) => board[(n - 1 - (i % n)) * n + Math.floor(i / n)]);
}

for (const [n, target] of [
  [3, 15],
  [5, 65],
  [7, 175],
  [9, 369],
]) {
  test(`${n}x${n}: accepts all rotations and reflections with target ${target}`, () => {
    assert.equal(targetFor(n), target);
    let board = fixture(n);
    for (let turn = 0; turn < 4; turn++) {
      for (const candidate of [
        board,
        board.map((_, i) => board[Math.floor(i / n) * n + n - 1 - (i % n)]),
      ]) {
        const result = validateBoard(n, candidate);
        assert.equal(result.valid, true);
        assert.equal(result.complete, true);
        assert.equal(result.filled, n * n);
        assert.deepEqual(result.errors, []);
      }
      board = rotate(board, n);
    }
  });
}

test("reports failed rows, columns, and both diagonals on a full invalid board", () => {
  const result = validateBoard(3, [
    "1",
    "2",
    "3",
    "4",
    "5",
    "6",
    "8",
    "9",
    "7",
  ]);
  assert.equal(result.complete, true);
  assert.equal(result.valid, false);
  for (const code of ["row", "column", "diagonal"]) {
    assert.ok(result.errors.some((error) => error.code === code));
  }
  assert.equal(
    result.errors.filter((error) => error.code === "diagonal").length,
    2,
  );
  assert.match(
    result.errors.find((error) => error.code === "row").message,
    /Row 1.*6.*15/,
  );
});

test("equal sums cannot hide duplicates", () => {
  const result = validateBoard(3, Array(9).fill("5"));
  assert.equal(result.valid, false);
  assert.deepEqual(
    result.errors.map((error) => error.code),
    ["duplicate"],
  );
  assert.deepEqual(result.errors[0].cells, [0, 1, 2, 3, 4, 5, 6, 7, 8]);
});

test("rejects range errors and malformed raw input without changing answers", () => {
  for (const raw of ["0", "10", "999999999999999999999999999999999999999999"]) {
    const board = fixture(3);
    board[0] = raw;
    const result = validateBoard(3, board);
    assert.equal(result.valid, false);
    assert.ok(
      result.errors.some(
        (error) => error.code === "range" && error.cells[0] === 0,
      ),
    );
    assert.equal(board[0], raw);
  }
  for (const raw of [
    "1.0",
    "2.5",
    "1e0",
    "1e309",
    "+1",
    "-1",
    "Infinity",
    "NaN",
    "0x1",
    "1 2",
    "１２",
    "1\n2",
  ]) {
    const board = fixture(3);
    board[0] = raw;
    const result = validateBoard(3, board);
    assert.equal(result.complete, true);
    assert.equal(result.valid, false);
    assert.ok(
      result.errors.some(
        (error) => error.code === "integer" && error.cells[0] === 0,
      ),
      raw,
    );
    assert.equal(board[0], raw);
  }
});

test("trims surrounding whitespace and treats only blanks as unfilled", () => {
  const board = fixture(3).map((value) => ` ${value} `);
  assert.equal(validateBoard(3, board).valid, true);
  for (const blank of ["", " ", "\t\n"]) {
    board[0] = blank;
    const result = validateBoard(3, board);
    assert.equal(result.complete, false);
    assert.equal(result.valid, false);
    assert.equal(result.filled, 8);
    assert.ok(!result.errors.some((error) => error.cells.includes(0)));
  }
  assert.equal(validateBoard(3, Array(9).fill("")).filled, 0);
});

test("editing and clearing move freely between invalid, winning, and incomplete states", () => {
  const board = fixture(3);
  const original = board[0];
  board[0] = board[1];
  assert.equal(validateBoard(3, board).valid, false);
  board[0] = original;
  assert.equal(validateBoard(3, board).valid, true);
  board[0] = "";
  assert.equal(validateBoard(3, board).complete, false);
  assert.equal(validateBoard(3, board).valid, false);
});

test("browser-compatible validator is identical to the canonical tested module", () => {
  assert.equal(
    readFileSync(new URL("./game.js", import.meta.url), "utf8"),
    readFileSync(new URL("./game.mjs", import.meta.url), "utf8"),
  );
});
