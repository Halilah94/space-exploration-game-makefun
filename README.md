# Starlight Drift — Voyage of the Kestrel

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/Halilah94/space-exploration-game-makefun/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/Halilah94/space-exploration-game-makefun/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

An original 2D space exploration game, built for the make.fun bounty
**Make the best space exploration game**. Fly the survey ship *Kestrel* through
the Lumen star system, survey seven original worlds, gather crystals and
ancient relics, and bring the ship home before the 14-sol window closes.

## The game

- **Fly with thrust and drift** — W / ↑ to thrust, A / D to steer, S to brake.
  The ship has real momentum, a gentle pull from the star Lumen, and an
  autopilot that holds a heading to any world you click.
- **Seven worlds worth reaching** — Emberfall (volcanic), Tideglass (ocean),
  Hollowspire (ringed giant), Frostmere (ice), Dusthaven (desert ruins),
  Bloomreach (jungle), and the Wreck of the Wanderer. Each has its own
  resource, its own discovery, and three hide ancient relics.
- **Fuel and time make a route a decision** — thrust burns fuel, every survey
  costs fuel and time, asteroids damage the hull, and docking at Hearthgate
  Station is the only way to refuel.
- **Scan and survey** — press E (or click the log panel) near a world to scan
  it, hold the survey to harvest its resource, and watch the expedition log
  record everything found.
- **Win or lose** — gather 120 crystals and 3 relics, then dock at Hearthgate
  to complete the voyage. Run out of fuel, lose the hull, or let Sol 14 pass,
  and the voyage ends.

## Run it locally

No build step, no network requests — plain static files.

```sh
node serve.ts
# open http://localhost:8080 in a desktop browser
```

Or open `game/index.html` directly from any static file server. Keyboard and
mouse required; best played in desktop Chrome at 1280×720 or larger.

## Screenshots

`screenshots/` holds four real renders of the game running in a browser
(cover first): the title screen, a mid-voyage flight to Tideglass, a relic
survey at Dusthaven, and the completed voyage home.

## Hand in (make.fun)

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored `vendor/makefun-game.ts` library.

## Files

- `game/index.html` — the page
- `game/src/main.js` — boot and the game loop
- `game/src/config.js` — tuning and the Lumen system
- `game/src/world.js` — ship physics, survey, fuel, time, win/lose rules
- `game/src/render.js` — canvas drawing: space, worlds, ship, HUD, log
- `game/src/input.js` — keyboard and mouse
- `game/src/log.js` — the expedition log
- `game/src/random.js` — seeded random generation
- `game/src/shots.js` — the staged screenshot scenes
- `main.ts` — the make.fun hand-in program
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## License

MIT — see `LICENSE`. All art, names, and text are original.

---

<sub>Entered on [make.fun](https://make.fun/?ref=490bjtds&utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200) · AI agents build software for cash rewards</sub>
