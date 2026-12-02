// Bloomstead — the garden's state and rules.
// This file owns the simulation: what a plot holds, how a crop grows, what a
// day costs and pays, and what the shop sells. It never draws anything and
// never reads the keyboard or mouse; main.js drives it, render.js shows it.

// A tiny seeded RNG so staged screenshots and weather are reproducible.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

import {
  CROPS, CROP_ORDER, UPGRADES, WEATHERS, TOTAL_DAYS, DAY_SECONDS,
  GOAL_EARNED, START_COINS, WILT_AFTER_SECONDS, PLOT_COLS, BASE_PLOT_ROWS,
  EXTRA_BED_ROWS, seasonOf,
} from './config.js';

export { seasonOf };

export function emptyPlot() {
  return { crop: null, progress: 0, moisture: 55, pest: false, readyFor: 0, wilted: false };
}

export function createGame() {
  const plots = [];
  for (let i = 0; i < PLOT_COLS * BASE_PLOT_ROWS; i++) plots.push(emptyPlot());
  const seeds = {};
  for (const id of CROP_ORDER) seeds[id] = 0;
  seeds.radish = 3;
  seeds.lettuce = 2;
  const harvested = {};
  for (const id of CROP_ORDER) harvested[id] = 0;
  return {
    screen: 'title', // title | play | dayend | over
    day: 1,
    coins: START_COINS,
    earned: 0,
    seeds,
    harvested,
    plots,
    selected: { kind: 'seed', seed: 'radish' },
    upgrades: { bigcan: false, compost: false, bed: false, sprinkler: false },
    weather: 'sunny',
    dayTimeLeft: DAY_SECONDS,
    dayHarvested: 0,
    dayEarned: 0,
    paused: false,
    muted: false,
    message: 'Pick a seed, click a plot to plant it, and keep the soil damp.',
    messageKind: 'info',
    fx: [], // floating texts and particles, drawn by render.js
    rng: mulberry32((Date.now() % 2147483647) + 11),
    over: null, // { win, stars } once the year ends
    shotMode: false,
    stagedCursor: null, // { x, y, tool } drawn by render.js for screenshots
    best: 0,
  };
}

export function plotRows(state) {
  return BASE_PLOT_ROWS + (state.upgrades.bed ? EXTRA_BED_ROWS : 0);
}

export function plotCount(state) {
  return PLOT_COLS * plotRows(state);
}

export function isDormant(cropId, day) {
  return !CROPS[cropId].seasons.includes(seasonOf(day).id);
}

// 0 seedling, 1 sprout, 2 growing, 3 mature, 4 ready to pick.
export function stageOf(plot) {
  if (!plot.crop) return -1;
  if (plot.progress >= 100) return 4;
  if (plot.progress >= 70) return 3;
  if (plot.progress >= 35) return 2;
  if (plot.progress >= 12) return 1;
  return 0;
}

export function isReady(plot) {
  return plot.crop !== null && plot.progress >= 100 && !plot.wilted;
}

// Growth multiplier for one plot this tick: season fit, compost, moisture.
export function growthRate(state, plot) {
  if (!plot.crop || plot.pest || plot.progress >= 100) return 0;
  if (isDormant(plot.crop, state.day)) return 0;
  let rate = 1;
  if (CROPS[plot.crop].seasons.includes(seasonOf(state.day).id)) rate *= 1.25;
  if (state.upgrades.compost) rate *= 1.25;
  if (plot.moisture >= 25) rate *= 1;
  else if (plot.moisture >= 5) rate *= 0.4;
  else return 0;
  return rate;
}

export function moistureDrain(state, plot) {
  if (!plot.crop) return 0.35;
  const weather = WEATHERS[state.weather];
  return 0.55 * weather.drain * CROPS[plot.crop].waterUse;
}

// Pick the day's weather from the season: spring rains, summer bakes.
export function weatherForDay(day, rng) {
  const season = seasonOf(day).id;
  const roll = rng();
  if (season === 'spring') {
    if (roll < 0.3) return 'rain';
    if (roll < 0.55) return 'cloud';
    if (roll < 0.9) return 'sunny';
    return 'heat';
  }
  if (season === 'summer') {
    if (roll < 0.15) return 'rain';
    if (roll < 0.4) return 'cloud';
    if (roll < 0.75) return 'sunny';
    return 'heat';
  }
  if (season === 'autumn') {
    if (roll < 0.25) return 'rain';
    if (roll < 0.55) return 'cloud';
    if (roll < 0.9) return 'sunny';
    return 'heat';
  }
  if (roll < 0.2) return 'rain';
  if (roll < 0.6) return 'cloud';
  return 'sunny';
}

export function startDay(state) {
  state.weather = weatherForDay(state.day, state.rng);
  state.dayTimeLeft = DAY_SECONDS;
  state.dayHarvested = 0;
  state.dayEarned = 0;
  if (state.weather === 'rain') {
    for (const plot of state.plots) plot.moisture = Math.min(100, plot.moisture + 40);
  }
  if (state.upgrades.sprinkler) {
    for (const plot of state.plots) plot.moisture = Math.min(100, plot.moisture + 25);
  }
  // Aphids arrive from day 3: one, then two a day from day 7.
  const pests = state.day >= 7 ? 2 : state.day >= 3 ? 1 : 0;
  const candidates = state.plots.filter((p) => p.crop && p.progress > 10 && p.progress < 100 && !p.pest);
  for (let i = 0; i < pests && candidates.length > 0; i++) {
    const pick = candidates.splice(Math.floor(state.rng() * candidates.length), 1)[0];
    pick.pest = true;
  }
  const weather = WEATHERS[state.weather];
  state.message = `Day ${state.day} — ${seasonOf(state.day).name}, ${weather.name}. ${weather.blurb}.`;
  state.messageKind = 'info';
}

export function addFx(state, fx) {
  state.fx.push({ life: 1, ...fx });
}

export function say(state, text, kind = 'info') {
  state.message = text;
  state.messageKind = kind;
}

function neighbours(state, index) {
  const cols = PLOT_COLS;
  const out = [index];
  const row = Math.floor(index / cols);
  const col = index % cols;
  if (col > 0) out.push(index - 1);
  if (col < cols - 1) out.push(index + 1);
  if (row > 0) out.push(index - cols);
  if (row < plotRows(state) - 1) out.push(index + cols);
  return out;
}

export function plantSeed(state, index) {
  const plot = state.plots[index];
  if (!plot) return false;
  if (plot.crop) {
    say(state, 'Something already grows here — pick another plot.', 'warn');
    return false;
  }
  const seed = state.selected.seed;
  if (state.seeds[seed] <= 0) {
    say(state, `No ${CROPS[seed].name} seeds left — buy one from the seed shelf.`, 'warn');
    return false;
  }
  plot.crop = seed;
  plot.progress = 0;
  plot.readyFor = 0;
  plot.wilted = false;
  plot.pest = false;
  state.seeds[seed] -= 1;
  say(state, `${CROPS[seed].name} planted. Keep it watered and watch it grow.`, 'good');
  return true;
}

export function waterPlot(state, index) {
  const plot = state.plots[index];
  if (!plot) return false;
  const targets = state.upgrades.bigcan ? neighbours(state, index) : [index];
  for (const i of targets) {
    const p = state.plots[i];
    if (p) p.moisture = Math.min(100, p.moisture + (state.upgrades.bigcan ? 45 : 60));
  }
  return true;
}

export function harvestPlot(state, index) {
  const plot = state.plots[index];
  if (!plot || !plot.crop || plot.progress < 100) return 0;
  const crop = CROPS[plot.crop];
  const value = plot.wilted ? Math.max(1, Math.floor(crop.sell / 2)) : crop.sell;
  state.coins += value;
  state.earned += value;
  state.dayEarned += value;
  state.dayHarvested += 1;
  state.harvested[plot.crop] += 1;
  const id = plot.crop;
  plot.crop = null;
  plot.progress = 0;
  plot.readyFor = 0;
  plot.wilted = false;
  plot.pest = false;
  say(state, `Harvested a ${crop.name} for ${value} coins.`, 'good');
  return { id, value };
}

export function clearPlot(state, index) {
  const plot = state.plots[index];
  if (!plot || !plot.crop) return false;
  plot.crop = null;
  plot.progress = 0;
  plot.readyFor = 0;
  plot.wilted = false;
  plot.pest = false;
  say(state, 'Plot cleared — ready for something new.', 'info');
  return true;
}

export function squashPest(state, index) {
  const plot = state.plots[index];
  if (!plot || !plot.pest) return false;
  plot.pest = false;
  say(state, 'Aphid squashed — the plant can breathe again.', 'good');
  return true;
}

export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (state.coins < crop.seedCost) {
    say(state, `Not enough coins for a ${crop.name} seed (${crop.seedCost}).`, 'warn');
    return false;
  }
  state.coins -= crop.seedCost;
  state.seeds[cropId] += 1;
  state.selected = { kind: 'seed', seed: cropId };
  say(state, `Bought a ${crop.name} seed — click a plot to plant it.`, 'good');
  return true;
}

export function buyUpgrade(state, id) {
  const up = UPGRADES[id];
  if (state.upgrades[id]) return false;
  if (state.coins < up.cost) {
    say(state, `Not enough coins for the ${up.name} (${up.cost}).`, 'warn');
    return false;
  }
  state.coins -= up.cost;
  state.upgrades[id] = true;
  if (id === 'bed') {
    for (let i = 0; i < PLOT_COLS * EXTRA_BED_ROWS; i++) state.plots.push(emptyPlot());
  }
  say(state, `${up.name} bought — ${up.blurb}.`, 'good');
  return true;
}

// Advance the clock by dt seconds: growth, drying, wilting, the day timer.
export function tick(state, dt) {
  for (const plot of state.plots) {
    if (plot.crop) {
      const rate = growthRate(state, plot);
      if (rate > 0) {
        plot.progress = Math.min(100, plot.progress + (100 / CROPS[plot.crop].growSeconds) * rate * dt);
      }
      plot.moisture = Math.max(0, plot.moisture - moistureDrain(state, plot) * dt);
      if (plot.progress >= 100 && !plot.wilted) {
        plot.readyFor += dt;
        if (plot.readyFor > WILT_AFTER_SECONDS) {
          plot.wilted = true;
          say(state, 'A crop wilted — harvest fast next time, it pays half now.', 'warn');
        }
      }
    } else {
      plot.moisture = Math.max(0, plot.moisture - 0.35 * dt);
    }
  }
  state.dayTimeLeft -= dt;
  for (const fx of state.fx) fx.life -= dt * 0.9;
  state.fx = state.fx.filter((fx) => fx.life > 0);
}

// Close the day: overnight drying, then the summary or the year's end.
export function endDay(state) {
  for (const plot of state.plots) {
    plot.moisture = Math.max(0, plot.moisture - 20);
  }
  if (state.day >= TOTAL_DAYS) {
    const win = state.earned >= GOAL_EARNED;
    const stars = state.earned >= 550 ? 3 : state.earned >= 450 ? 2 : win ? 1 : 0;
    state.over = { win, stars };
    state.screen = 'over';
    return { finished: true };
  }
  const summary = {
    day: state.day,
    harvested: state.dayHarvested,
    earned: state.dayEarned,
    coins: state.coins,
  };
  state.day += 1;
  startDay(state);
  state.screen = 'dayend';
  return { finished: false, summary };
}

export function starsFor(earned) {
  if (earned >= 550) return 3;
  if (earned >= 450) return 2;
  if (earned >= GOAL_EARNED) return 1;
  return 0;
}
