# Twin Tides — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/AdnanBoot/spot-the-difference-game/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/AdnanBoot/spot-the-difference-game/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Twin Tides is an original spot-the-difference game that plays offline in a desktop browser from its own files. Two near-identical seaside pictures sit side by side; find all 7 differences on each of three shores — Harbor Morning, Coral Garden and Lighthouse Night — before the 2-minute timer runs out. Found differences get a green ring and a number on both pictures, the counter shows how many are left, three wrong taps cost the level, and H buys a hint. All art is drawn fresh on canvas from shapes alone (no image files), the bleeps are synthesised with WebAudio, and the best score is kept in the browser.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. No build step, no network request: `game/index.html` and its ES modules under `game/src/` are the whole game.

- Click a difference on either picture (or press Space to start, P to pause, H for a hint).
- `?shot=start|play|end&seed=1` stages the title, mid-game and win scenes for screenshots.
- `MAKEFUN_OUTPUT_DIR=out node main.ts` writes the hand-in (`out/game`, `out/screenshots`, `out/dossier.json`).

---

<sub>Entered on [make.fun](https://make.fun/?ref=26nwh9gf&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
