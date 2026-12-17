# Left · Right · Center

A mobile-friendly simulator for the dice game Left-Right-Center. Choose the
players, starting chips (or dollars) and an optional starting pot, and the app
plays a full game instantly, then shows the winner, final standings, and an
expandable turn-by-turn log.

## Rules as simulated

- Each player starts with the same number of chips.
- On your turn, roll one die per chip you hold, up to three. The die has
  faces **L**, **R**, **C** and three dots.
  - **L**: pass a chip to the player on your left.
  - **R**: pass a chip to the player on your right.
  - **C**: put a chip in the center pot.
  - **·**: keep the chip.
- A player with no chips skips their turn but stays in the game and can still
  receive chips.
- When only one player has chips left, they win the center pot.

## Development

```sh
npm install
npm run dev       # start the dev server (add -- --host to open it on a phone)
npm test          # run the engine tests (Vitest)
npm run lint      # ESLint
npm run build     # type-check and build to dist/
```

## Project layout

| Path | What it does |
|---|---|
| `src/game/dice.ts` | The LRC die; accepts an injectable RNG |
| `src/game/engine.ts` | `simulateGame()` runs a full game and records a snapshot after every turn |
| `src/game/engine.test.ts` | Engine tests with scripted and seeded dice |
| `src/components/SetupScreen/` | Game settings and player names |
| `src/components/ResultsScreen/` | Winner, standings, stats |
| `src/components/TurnLog/` | Expandable turn-by-turn log |
| `src/utils/format.ts` | Chip / dollar formatting |

Built with React, TypeScript and Vite.
