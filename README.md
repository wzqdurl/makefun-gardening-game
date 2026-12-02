# Bloomstead — A Cozy Garden Year

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/wzqdurl/makefun-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/wzqdurl/makefun-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Twelve days, four seasons, one garden. **Bloomstead** is a complete, original cozy gardening game that runs offline in a desktop browser from its own files: plant seeds, keep the soil damp with your watering can, squash the aphids, and harvest before the year ends. Every crop has its season — radishes shrug off winter, tomatoes only thrive in summer, pumpkins want autumn — so each day is a small choice between what pays now and what the season rewards. Earn 400 coins by the end of Day 12 to win the year.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network requests, no external assets — every plant is drawn in code and every sound is synthesized with WebAudio.

## How to play

| Input | Action |
| --- | --- |
| Click a seed card (or keys 1–6) | Pick a seed — the card's + buys one |
| Click a plot | Plant the seed in hand |
| W / Watering Can | Water a plot — crops only grow on damp soil |
| Click a ready crop | Harvest it for coins |
| X / Shovel | Clear a planted plot |
| Click an aphid | Squash it before it stalls the crop |
| Space / End Day | Close the day and see the next day's weather |
| P · M · R | Pause · Mute · Restart (on the final screen) |

- **Six crops, six schedules.** Radish is ready in half a minute; pumpkin takes over a day and a half and pays 46 coins. Strawberries drink hard, sunflowers barely sip.
- **Seasons matter.** A crop planted out of season sleeps — it will not grow at all until its season comes round. The calendar on screen shows all twelve days and each day's weather.
- **Water carries between days.** Soil dries a little every second and faster in a heatwave; rain waters every plot for free. A sprinkler, a compost bin, a big can and a fourth bed are yours to buy.
- **Aphids arrive from Day 3.** They sit on a growing crop and stop it cold until you click them off.
- **Ready crops wilt.** Leave one picked-ripe for 45 seconds and it droops to half price.
- **The goal is 400 coins earned.** Past 550 is a three-star year. Your best year is kept on your machine.

## Files

- `game/index.html` + `game/style.css` — the page shell
- `game/src/config.js` — tuning, crops, seasons, weather, palette
- `game/src/state.js` — the simulation: growth, water, days, shop, pests
- `game/src/plants.js` — every crop drawn in code at every stage
- `game/src/audio.js` — WebAudio synth: plucks, splashes, chimes, birdsong-free calm
- `game/src/render.js` — the garden, HUD, calendar, panels, screens, cursor
- `game/src/input.js` — mouse, touch and keyboard
- `game/src/shots.js` — deterministic `?shot=` scenes for screenshots
- `game/src/main.js` — bootstrap and the game loop
- `main.ts` — the make.fun hand-in program (Node 22, stdlib only)
- `screenshots/` — real renders of this game, taken with Playwright

## Screenshots

1. Title over a spring morning · 2. Summer afternoon — watering in a heatwave · 3. Autumn harvest after rain · 4. The year's end — three stars

---

<sub>Entered on [make.fun](https://make.fun/?ref=wzqdurl&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
