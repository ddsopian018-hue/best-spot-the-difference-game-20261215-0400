# best-spot-the-difference-game-20261215-0400

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ddsopian018-hue/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ddsopian018-hue/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Lantern & Ledger — 6 hand-drawn worlds, 18 levels, 5–12 hidden differences per hunt.** A spot-the-difference game where every scene is data and every difference is a named mutation (a lantern gone dark, a sign renumbered, one bird too many, a book turned sideways), verified by a built-in pixel-diff audit so exactly the listed differences differ — no phantom changes, no flicker cheat. Worlds: Harbour Dawn, Lantern Night Market, The Grand Library, Glasshouse Garden, Midnight Train Station and Rooftop Festival, each 60–110 code-drawn elements deep, revisited three times with rising diff counts and crowding. Score and streak multiplier, par timer with a draining pressure bar, three hint tiers (quadrant → region → exact ring, each costing score), misclick time penalty, stars, a daily-seed hunt, an autopilot demo that hunts at human pacing, and synthesised WebAudio chimes that climb with your streak. Click either picture; H hint, D demo, R restart, arrow keys change level, Y daily, M mute, Esc pause. No network, no assets, no build step.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser (`?shot=cover|harbour|hint|complete` shows the screenshot states, `?audit=1` runs the pixel-diff audit over all 18 levels). Hand in with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=15w4cn26&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
