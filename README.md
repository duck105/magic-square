# Magic Square

A small React and Vite browser game with 3×3, 5×5, 7×7, and 9×9 magic squares. Edit any cell as often as you like; completed boards are checked automatically. No backend is required.

## Run locally

Install a supported Node.js LTS release (Node.js 22.12+ recommended) and npm, then run:

```sh
git clone https://github.com/duck105/magic-square.git
cd magic-square
npm ci
npm run dev
```

Open the local URL printed by Vite. Refreshing the page clears the current board.

## Production build

```sh
npm run build
npm run preview
```

The build creates `dist/`, ready to upload to a static host. The preview command serves that build locally.

## Tests

```sh
npm test
```
