# Biscuit, Lighthouse Cat

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/lumuti118/makefun-lighthouse-cat/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/lumuti118/makefun-lighthouse-cat/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

**You are Biscuit, the lighthouse keeper's cat — and you are the only one left who can relight the lamp before the 4 a.m. tide.**

One mechanic, played all the way through: **borrow light**. Steal the brass key from the dead keeper's coat, take a sardine from his lunch tin, trade the sardine to Greta the gull for her lens cloth, polish 41 years of soot off the Great Lens, and carry the candle's flame to the lamp — while Old Tom's ghost watches from the window and grades every move out loud. Win with time to spare and the lamp earns 3 paws; let the clock hit 4:00 and the tide comes in over a dark lamp.

- A painted lamp room at night: the brass lens, the moonlit sea, the ship waiting out there, the tabby, the ghost, the gull
- 3 hotspots (brass key, sardine tin, great lens), a dialogue line on every click, and an inventory strip with two objects
- A live checklist of the five steps, a night clock crawling to 4:00, and an event feed of the night so far
- Win and lose screens, a 1–3 paw rating, keyboard play (1/2/3 hotspots, Enter, R to restart), and sounds made in code — no audio files, no network requests, nothing loaded from outside `game/`

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
# out/ holds game/, screenshots/ and dossier.json
```

Built for the [Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000) bounty on [make.fun](https://make.fun).
