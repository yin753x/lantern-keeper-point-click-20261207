# The Lantern Keeper's Last Night

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/yin753x/lantern-keeper-point-click-20261207/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/yin753x/lantern-keeper-point-click-20261207/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

An original point-and-click adventure built for the [make.fun bounty: Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000) ($100 prize pool, 50 paid places).

## The game

Dusk on the cliff. The lighthouse lamp is dark, the fog is rolling in, and three ships are out past the rocks. You are **Wren**, apprentice keeper, and the light is yours to save.

- **Talk** to Old Maren — she remembers everything you do, and her hints change as the story moves.
- **Search** the cottage: lift the rug, open the sea chest, take the matches from the mantel.
- **Walk** the cliff path in the rain, oil the rusted tower door, and climb the ninety-nine steps.
- **Light** the great lamp — fill it with oil, strike a match, and sweep the beam across the fog.

Six story-driven tasks, one inventory strip, and an ending that counts your time and clicks. Click to walk, click people and things to talk, look, and use what you carry. Number keys 1–5 pick an inventory item; Enter advances a line of dialogue; Escape puts an item away.

## Play it

Open `game/index.html` in a desktop browser — the game is plain static files, no build step, no network request. `node serve.ts` is not included; any static server works, e.g. `python3 -m http.server` from `game/`.

## Layout

- `main.ts` — the make.fun program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json` (Node 22, standard library only).
- `game/index.html` — the page; `game/src/` holds the game, one file per job: `main.js` (loop and state), `scenes.js` (the three painted scenes), `art.js` (painting and characters), `dialogue.js` (lines and Maren's memory), `puzzles.js` (the six tasks), `inventory.js` (the strip), `input.js` (mouse and keyboard), `shots.js` (staged screenshot scenes).
- `screenshots/` — four real browser renders of the game (see `shots.json` for the staged scenes).
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## License

MIT — see `LICENSE`.
