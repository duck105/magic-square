import React, { useRef, useState } from "react";
import { validateBoard } from "./game.js";

const sizes = [3, 5, 7, 9];

export default function App() {
  const [size, setSize] = useState(3);
  const [entries, setEntries] = useState(() => Array(9).fill(""));
  const [attempted, setAttempted] = useState(false);
  const [editing, setEditing] = useState(false);
  const inputs = useRef([]);
  const result = validateBoard(size, entries);
  const showErrors = attempted && result.errors.length > 0;
  const cellErrors = new Set(
    showErrors
      ? result.errors
          .filter((error) =>
            ["integer", "range", "duplicate"].includes(error.code),
          )
          .flatMap((error) => error.cells)
      : [],
  );

  function focusCell(index) {
    inputs.current[index]?.focus();
    inputs.current[index]?.select();
  }

  function reset(nextSize) {
    if (
      entries.some((value) => value.trim()) &&
      !window.confirm("Clear this square? Your current entries will be lost.")
    )
      return;
    setSize(nextSize);
    setEntries(Array(nextSize * nextSize).fill(""));
    setAttempted(false);
    setEditing(false);
    requestAnimationFrame(() => focusCell(0));
  }

  function update(index, value) {
    const next = entries.map((entry, i) => (i === index ? value : entry));
    setEntries(next);
    if (next.every((entry) => entry.trim())) setAttempted(true);
    setEditing(false);
  }

  function navigate(event, index) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
      return;
    const { selectionStart, selectionEnd, value } = event.currentTarget;
    const selected = selectionStart === 0 && selectionEnd === value.length;
    const row = Math.floor(index / size);
    const col = index % size;
    let next = index;
    if (event.key === "ArrowUp" && row > 0) next -= size;
    if (event.key === "ArrowDown" && row < size - 1) next += size;
    if (
      event.key === "ArrowLeft" &&
      col > 0 &&
      (selected || (selectionStart === 0 && selectionEnd === 0))
    )
      next--;
    if (
      event.key === "ArrowRight" &&
      col < size - 1 &&
      (selected ||
        (selectionStart === value.length && selectionEnd === value.length))
    )
      next++;
    if (next !== index) {
      event.preventDefault();
      focusCell(next);
    }
  }

  const status = result.valid
    ? "Beautifully done. Every line is in harmony."
    : showErrors
      ? `${result.complete ? "Not quite magic yet." : "Keep shaping your square."} ${result.errors.length} ${result.errors.length === 1 ? "thing" : "things"} to adjust.`
      : attempted && !result.complete
        ? "Square incomplete. Fill every cell to finish."
        : `${result.filled} of ${size * size} cells filled. Take your time.`;

  return (
    <div className="magic-app">
      <style>{styles}</style>
      <div className="page-shell">
        <header className="masthead">
          <a
            className="brand"
            href="#puzzle"
            aria-label="Little puzzles, go to puzzle"
          >
            <span className="brand-mark" aria-hidden="true">
              ✳
            </span>{" "}
            little puzzles
          </a>
          <span className="edition">
            A MOMENT FOR YOUR MIND <span aria-hidden="true">↗</span>
          </span>
        </header>
        <main>
          <section className="intro" aria-labelledby="page-title">
            <div>
              <p className="eyebrow">
                THE NUMBER COLLECTION <span> / </span> NO. 01
              </p>
              <h1 id="page-title">
                A little order.
                <br />
                <em>A little magic.</em>
              </h1>
              <p className="intro-copy">
                A square, a few numbers, and a satisfying little challenge.
                <br className="desktop-break" /> Make every direction add up to
                the same thing.
              </p>
            </div>
            <div className="hero-stamp" aria-hidden="true">
              <span>1 2 3</span>
              <b>✧</b>
              <span>MAKE IT ADD UP</span>
            </div>
          </section>
          <div className="game-layout">
            <section
              className="board-card"
              id="puzzle"
              aria-labelledby="board-title"
            >
              <div className="board-heading">
                <div>
                  <p className="eyebrow">YOUR PLAYGROUND</p>
                  <h2 id="board-title">Magic square</h2>
                </div>
                <span className="size-tag">
                  {size} × {size}
                </span>
              </div>
              <fieldset className="size-picker">
                <legend>Choose your square</legend>
                <div className="size-options">
                  {sizes.map((n) => (
                    <button
                      key={n}
                      type="button"
                      aria-pressed={size === n}
                      onClick={() => n !== size && reset(n)}
                    >
                      {n} × {n}
                    </button>
                  ))}
                </div>
              </fieldset>
              <div
                className={`square-grid${result.valid ? " solved" : ""}`}
                style={{ "--size": size }}
                role="group"
                aria-label={`${size} by ${size} magic square`}
                aria-describedby="grid-help"
              >
                {entries.map((entry, index) => (
                  <input
                    key={`${size}-${index}`}
                    ref={(node) => {
                      inputs.current[index] = node;
                    }}
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    spellCheck={false}
                    value={entry}
                    aria-label={`Row ${Math.floor(index / size) + 1}, column ${(index % size) + 1}`}
                    aria-invalid={cellErrors.has(index) ? true : undefined}
                    aria-describedby={
                      cellErrors.has(index) ? "validation-title" : undefined
                    }
                    onChange={(event) => update(index, event.target.value)}
                    onKeyDown={(event) => navigate(event, index)}
                  />
                ))}
              </div>
              <div className="board-progress">
                <label htmlFor="fill-progress">
                  A little closer{" "}
                  <span>
                    {result.filled}
                    <span className="progress-total"> / {size * size}</span>
                  </span>
                </label>
                <progress
                  id="fill-progress"
                  max={size * size}
                  value={result.filled}
                />
              </div>
              <div className="board-footer">
                <p id="grid-help">
                  Tab to move · Arrow keys to explore
                  <br />
                  Every cell stays editable.
                </p>
                <button
                  className="text-button"
                  type="button"
                  onClick={() => reset(size)}
                >
                  Start over <span aria-hidden="true">↺</span>
                </button>
              </div>
            </section>
            <aside className="sidebar" aria-label="Rules and square status">
              <section className="target-card" aria-labelledby="target-title">
                <p className="eyebrow" id="target-title">
                  THE MAGIC NUMBER
                </p>
                <div className="target-number">
                  {result.target}
                  <span aria-hidden="true">✧</span>
                </div>
                <p>
                  Your target for every row,
                  <br />
                  column & both main diagonals.
                </p>
                <div className="target-line" aria-hidden="true">
                  <span>→</span>
                  <span>↓</span>
                  <span>↘</span>
                  <span>↙</span>
                </div>
              </section>
              <section className="rules" aria-labelledby="rules-title">
                <h2 id="rules-title">Small rules. Big possibilities.</h2>
                <ol>
                  <li>
                    <span>01</span>
                    <p>
                      Use every whole number from{" "}
                      <strong>1 to {size * size}</strong>, exactly once.
                    </p>
                  </li>
                  <li>
                    <span>02</span>
                    <p>
                      Make every row, every column, and{" "}
                      <strong>both main diagonals</strong> add up to{" "}
                      <strong>{result.target}</strong>.
                    </p>
                  </li>
                  <li>
                    <span>03</span>
                    <p>
                      Try, change, rearrange. There’s more than one way to make
                      magic.
                    </p>
                  </li>
                </ol>
              </section>
              <section
                className={`feedback ${result.valid ? "success" : showErrors ? "needs-work" : ""}`}
                aria-labelledby="validation-title"
              >
                <span className="feedback-icon" aria-hidden="true">
                  {result.valid ? "✦" : showErrors ? "↻" : "✧"}
                </span>
                <h2 id="validation-title">
                  {result.valid
                    ? "You made magic!"
                    : showErrors
                      ? "A few little adjustments"
                      : "Room to experiment"}
                </h2>
                <p
                  className="live-status"
                  role="status"
                  aria-live="polite"
                  aria-atomic="true"
                >
                  {status}
                </p>
                {result.valid ? (
                  <>
                    <p>
                      Every number, every row, every column, both diagonals. All
                      in harmony.
                    </p>
                    <button
                      className="primary-button"
                      type="button"
                      onClick={() => reset(size)}
                    >
                      Play again <span aria-hidden="true">↗</span>
                    </button>
                    <a className="change-size" href="#board-title">
                      Or choose another size ↑
                    </a>
                  </>
                ) : showErrors ? (
                  <>
                    <p>
                      Your answers are safe. Change any cell; we’ll check as you
                      go.
                    </p>
                    <details
                      open={!editing}
                      onToggle={(event) => {
                        if (event.currentTarget.open === editing)
                          setEditing(!event.currentTarget.open);
                      }}
                    >
                      <summary>What to adjust ({result.errors.length})</summary>
                      <ul>
                        {result.errors.map((error, i) => (
                          <li key={`${error.code}-${i}`}>{error.message}</li>
                        ))}
                      </ul>
                    </details>
                    <button
                      className="primary-button"
                      type="button"
                      onClick={() => {
                        setEditing(true);
                        focusCell(result.errors[0]?.cells[0] ?? 0);
                      }}
                    >
                      Continue editing <span aria-hidden="true">↗</span>
                    </button>
                    <button
                      className="text-button"
                      type="button"
                      onClick={() => reset(size)}
                    >
                      Start over
                    </button>
                  </>
                ) : (
                  <p className="quiet-copy">
                    We’ll check your square when it’s filled. No rush, no clock.
                    Just you and the numbers.
                  </p>
                )}
              </section>
            </aside>
          </div>
        </main>
        <footer className="page-footer">
          <span>A small puzzle. A fresh perspective.</span>
          <span>
            MADE FOR THE JOY OF IT <span aria-hidden="true">✳</span>
          </span>
        </footer>
      </div>
    </div>
  );
}

const styles = `
.magic-app{--paper:#f6f3e9;--ink:#263e3b;--teal:#176b61;--muted:#65726a;--line:#dcded1;box-sizing:border-box;min-height:100vh;background:var(--paper);color:var(--ink);font-family:ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;font-size:15px;line-height:1.5}
.magic-app *,.magic-app *::before,.magic-app *::after{box-sizing:border-box}.magic-app button,.magic-app input{font:inherit}.magic-app button,.magic-app a{-webkit-tap-highlight-color:transparent}.magic-app button{cursor:pointer}.magic-app a{color:inherit}.magic-app button:focus-visible,.magic-app a:focus-visible,.magic-app summary:focus-visible{outline:3px solid var(--teal);outline-offset:4px}.magic-app button{touch-action:manipulation}.magic-app p,.magic-app h1,.magic-app h2{margin:0}.page-shell{max-width:1180px;margin:auto;padding:0 48px}.masthead{display:flex;align-items:center;justify-content:space-between;padding:28px 0;border-bottom:1px solid var(--line)}.brand{display:flex;align-items:center;gap:11px;text-decoration:none;font-size:20px;font-weight:650;letter-spacing:-.7px}.brand-mark{font-size:35px;color:var(--teal);line-height:1}.edition{font-size:10px;letter-spacing:1.9px;font-weight:650;display:flex;gap:25px;align-items:center}.edition span{font-size:22px;font-weight:400}.intro{display:flex;align-items:center;justify-content:space-between;padding:57px 0 43px}.eyebrow{font-size:10px;font-weight:700;letter-spacing:1.7px}.intro .eyebrow{color:var(--muted);margin-bottom:17px}.eyebrow span{padding:0 9px;color:#a5afa0}.intro h1{font-family:Georgia,"Times New Roman",serif;font-weight:400;font-size:clamp(43px,5.7vw,68px);line-height:1.06;letter-spacing:-2.8px}.intro h1 em{font-weight:400;color:var(--teal)}.intro-copy{margin-top:23px!important;font-size:14px;line-height:1.8;color:var(--muted)}.hero-stamp{width:149px;height:149px;border:1px solid #b7c8b2;border-radius:50%;display:flex;flex-direction:column;justify-content:center;align-items:center;transform:rotate(10deg);margin:0 48px 0 30px;color:var(--teal);background:#edf0df;flex-shrink:0}.hero-stamp span{font-size:9px;font-weight:650;letter-spacing:2px}.hero-stamp b{font-size:62px;font-weight:400;line-height:1.15}.game-layout{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(265px,1fr);gap:36px;align-items:start}.board-card{background:#fffef8;border:1px solid var(--line);border-radius:19px;padding:30px;box-shadow:0 8px 30px #263e3b05;scroll-margin-top:20px}.board-heading{display:flex;align-items:center;justify-content:space-between;gap:12px}.board-heading .eyebrow{color:var(--muted);font-size:9px;margin-bottom:3px}.board-heading h2{font-family:Georgia,"Times New Roman",serif;font-size:29px;font-weight:400;letter-spacing:-.7px}.size-tag{border:1px solid var(--line);padding:6px 11px;border-radius:7px;font-size:12px;letter-spacing:.5px}.size-picker{border:0;padding:0;margin:22px 0}.size-picker legend{font-size:11px;margin-bottom:9px;color:var(--muted)}.size-options{display:flex;gap:6px;padding:4px;background:#efeee5;border-radius:9px}.size-options button{flex:1;min-height:38px;border:1px solid transparent;background:transparent;color:var(--muted);border-radius:6px;font-size:12px;font-weight:650}.size-options button:hover{background:#e3e8dd;color:var(--ink)}.size-options button[aria-pressed=true]{background:var(--ink);color:#fffef8;box-shadow:0 2px 4px #263e3b20}.square-grid{display:grid;grid-template-columns:repeat(var(--size),minmax(0,1fr));gap:1px;background:#ccd5c7;border:1px solid #b5c4b3;border-radius:7px;overflow:hidden;aspect-ratio:1}.square-grid input{width:100%;min-width:0;min-height:0;aspect-ratio:1;text-align:center;border:0;border-radius:0;padding:0 2px;background:#fbfcf5;color:var(--ink);font-family:Georgia,"Times New Roman",serif;font-size:clamp(15px,calc(105px / var(--size)),35px);font-variant-numeric:tabular-nums;caret-color:var(--teal);outline:none;box-shadow:none;appearance:none}.square-grid input:hover{background:#f0f3e8}.square-grid input:focus{position:relative;z-index:1;background:#edf5e8;box-shadow:inset 0 0 0 3px var(--teal)}.square-grid input[aria-invalid=true]{color:#a04329;background:#fff0e6}.square-grid input[aria-invalid=true]:focus{box-shadow:inset 0 0 0 3px var(--teal)}.square-grid.solved{border-color:var(--teal)}.square-grid.solved input{background:#eaf3e4;color:var(--teal)}.board-progress{margin-top:23px}.board-progress label{display:flex;justify-content:space-between;font-size:11px;font-weight:600}.progress-total{color:var(--muted);font-weight:400}.board-progress progress{display:block;width:100%;height:4px;margin-top:9px;border:0;border-radius:3px;overflow:hidden;background:#e6e9de;appearance:none}.board-progress progress::-webkit-progress-bar{background:#e6e9de}.board-progress progress::-webkit-progress-value{background:var(--teal)}.board-progress progress::-moz-progress-bar{background:var(--teal)}.board-footer{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:19px}.board-footer p{font-size:10px;line-height:1.7;color:var(--muted)}.text-button{background:none;border:0;padding:8px 0;color:var(--teal);font-weight:650;font-size:12px!important;white-space:nowrap}.text-button:hover{text-decoration:underline}.text-button span{font-size:18px;margin-left:8px}.sidebar{display:flex;flex-direction:column;gap:27px}.target-card{background:#e8eddc;border-radius:15px;padding:25px 27px;color:#31554b}.target-number{font-family:Georgia,"Times New Roman",serif;font-size:81px;line-height:1.2;letter-spacing:-4px;display:flex;align-items:center;justify-content:space-between;margin:6px 0}.target-number span{font-size:51px;font-weight:400;color:#6f9378;letter-spacing:0}.target-card>p:last-of-type{font-size:12px;line-height:1.8}.target-line{border-top:1px solid #cbd7bc;margin-top:21px;padding-top:12px;display:flex;justify-content:space-between;color:#6d8c70;font-size:23px;line-height:1}.rules{padding:0 3px}.rules h2{font-size:14px;font-weight:650;letter-spacing:-.2px}.rules ol{list-style:none;margin:17px 0 0;padding:0;display:flex;flex-direction:column;gap:15px}.rules li{display:flex;gap:15px;font-size:12px;line-height:1.75;color:var(--muted)}.rules li>span{font-family:Georgia,"Times New Roman",serif;font-size:13px;color:#83967e;padding-top:1px}.rules strong{font-weight:600;color:var(--ink)}.feedback{border-top:1px solid var(--line);padding:21px 3px 0}.feedback-icon{display:block;font-size:27px;color:#7d9277;line-height:1.1;margin-bottom:10px}.feedback h2{font-family:Georgia,"Times New Roman",serif;font-size:23px;font-weight:400;line-height:1.2;letter-spacing:-.3px}.feedback p{font-size:12px;color:var(--muted);line-height:1.75;margin-top:10px}.feedback .live-status{font-weight:600;color:var(--ink)}.feedback .quiet-copy{font-size:12px}.feedback details{margin:16px 0;font-size:12px}.feedback summary{cursor:pointer;color:#8f442b;font-weight:650;min-height:32px;padding:5px 0}.feedback ul{margin:8px 0 0;padding-left:18px;max-height:240px;overflow:auto;line-height:1.7;color:#85422b}.feedback li+li{margin-top:6px}.feedback.needs-work .feedback-icon{color:#a35b39}.primary-button{background:var(--teal);color:#fffef8;border:1px solid var(--teal);border-radius:7px;padding:11px 15px;display:flex;align-items:center;justify-content:space-between;gap:23px;font-size:12px!important;font-weight:650;min-height:44px;margin-top:16px;width:100%}.primary-button:hover{background:#10564d}.success{border-top:2px solid var(--teal)}.success .feedback-icon{color:var(--teal);font-size:40px}.success h2{color:var(--teal);font-size:29px}.feedback .text-button{display:block;margin:8px auto 0}.change-size{display:block;text-align:center;font-size:11px;margin-top:14px;text-underline-offset:4px}.page-footer{display:flex;justify-content:space-between;align-items:center;gap:20px;margin-top:48px;padding:23px 0 27px;border-top:1px solid var(--line);color:var(--muted);font-size:11px}.page-footer>span:last-child{font-size:8px;letter-spacing:1.5px}.page-footer>span:last-child span{font-size:20px;vertical-align:middle;margin-left:12px}
@media(min-width:1100px){.square-grid input{font-size:calc(115px / var(--size) + 3px)}}
@media(max-width:760px){.page-shell{padding:0 22px;max-width:580px}.masthead{padding:22px 0}.edition{font-size:8px;letter-spacing:1px}.edition span{display:none}.brand{font-size:18px}.intro{padding:37px 0 30px}.intro h1{font-size:51px;letter-spacing:-2px}.intro .eyebrow{font-size:8px;letter-spacing:1.2px}.intro-copy{font-size:13px;margin-top:18px!important}.hero-stamp{display:none}.game-layout{grid-template-columns:minmax(0,1fr);gap:27px}.board-card{padding:23px;border-radius:14px}.sidebar{gap:24px}.target-card{position:relative;padding:21px 24px}.target-number{font-size:64px;margin:3px 0;max-width:210px}.target-card>p:last-of-type{font-size:12px}.target-line{position:absolute;right:24px;top:51px;margin:0;padding:0;border:0;display:grid;grid-template-columns:1fr 1fr;gap:14px;font-size:25px}.rules{padding:0 6px}.feedback{padding:22px 6px 0}.page-footer{margin-top:32px;font-size:10px;align-items:start}.page-footer>span:last-child{max-width:120px;text-align:right;font-size:7px;line-height:1.8}.desktop-break{display:none}}
@media(max-width:380px){.page-shell{padding:0 14px}.edition{font-size:7px;letter-spacing:.6px}.board-card{padding:16px}.intro h1{font-size:45px}.board-heading h2{font-size:27px}.size-picker{margin:18px 0}.size-options button{font-size:11px}.board-footer{gap:6px}.board-footer p{font-size:9px}.square-grid input{font-size:clamp(13px,calc(100px / var(--size)),32px)}}
`;
