# The Last Lantern

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/padmanegara86/last-lantern/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/padmanegara86/last-lantern/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete original point-and-click game that plays offline in a desktop browser. No libraries, no network, no build step — every pixel is drawn in code and every sound is synthesized with WebAudio.

## The story

Storm night on the cliff. Nara, a young lighthouse keeper's apprentice, must relight the great lamp before a ship reaches the rocks. The lamp is dead, the lens is black with soot, and the old keeper Bram can barely lift the crank anymore.

## How to play

1. **Talk to Bram** — he remembers what you have done, and his advice changes after every step.
2. **Use the brass key on the oil cabinet** — take the lens cloth inside.
3. **Use the lens cloth on the great lamp** — wipe the soot away.
4. **Use the oil can on the great lamp** — fill her reservoir.
5. **Turn the crank wheel** — the lamp sputters, catches, and her beam sweeps the sea. The ship is safe.

Click a hotspot and Nara walks over to it. Click an inventory object to pick it up, then click where it belongs. Clicking a hotspot with empty hands examines it.

## Controls

- **Mouse** — hover a hotspot to see its name, click to walk there and use it
- **1 / 2 / 3** — select an inventory object
- **Esc** — put the selected object away
- **M** — mute / unmute (also the SOUND button, top right)
- **Click anywhere after the ending** — play again

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. Or open `game/index.html` through any static server — the game makes no network requests.

## Files

- `game/index.html` — the page, one canvas
- `game/src/main.js` — boot, game loop, staged screenshot modes
- `game/src/state.js` — game state and the puzzle ladder
- `game/src/scene.js` — the lamp room, painted in code
- `game/src/characters.js` — Nara and Bram
- `game/src/dialogue.js` — Bram's memory: lines that change per step
- `game/src/inventory.js` — the inventory strip and item icons
- `game/src/audio.js` — synthesized WebAudio sounds and storm pad
- `game/src/input.js` — mouse and keyboard input
- `main.ts` — the make.fun hand-in program (Node 22)
- `screenshots/` — real renders of the game

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=f602vaxr&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
