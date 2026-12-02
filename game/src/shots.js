// Bloomstead — deterministic staged scenes for the screenshots.
// ?shot=start|play|harvest|end sets the garden to one fixed, photogenic
// state and freezes the clock, so the screenshots are real renders of the
// game's own code in a chosen moment. Normal play never passes ?shot=.

import { CROPS, CROP_ORDER } from './config.js';
import { emptyPlot, startDay, mulberry32 } from './state.js';

function setPlot(state, index, crop, progress, moisture, pest = false) {
  const plot = state.plots[index];
  plot.crop = crop;
  plot.progress = progress;
  plot.moisture = moisture;
  plot.pest = pest;
  plot.readyFor = progress >= 100 ? 5 : 0;
  plot.wilted = false;
}

function clearAll(state) {
  state.plots = state.plots.map(() => emptyPlot());
}

export function demoGarden(state) {
  // The garden a new player inherits: a few crops already on their way.
  clearAll(state);
  setPlot(state, 0, 'radish', 55, 70);
  setPlot(state, 1, 'lettuce', 30, 65);
  setPlot(state, 5, 'radish', 85, 60);
  setPlot(state, 6, 'strawberry', 40, 75);
  setPlot(state, 10, 'lettuce', 65, 55);
  state.plots[2].moisture = 80;
  state.plots[3].moisture = 80;
  state.selected = { kind: 'seed', seed: 'radish' };
}

// The title screen's backdrop: a spring morning, mid-growth everywhere.
function shotStart(state) {
  demoGarden(state);
  state.day = 1;
  state.weather = 'sunny';
  state.coins = 40;
  state.earned = 0;
  state.selected = { kind: 'can', seed: 'radish' };
  state.stagedCursor = { x: 180, y: 180, tool: 'can' };
  state.screen = 'title';
}

// A summer afternoon at work: sprouts, growers, one ready tomato, one aphid.
// Only summer crops are growing; a radish sprout sleeps, showing dormancy.
function shotPlay(state) {
  clearAll(state);
  setPlot(state, 0, 'tomato', 100, 55);
  setPlot(state, 1, 'strawberry', 45, 40);
  setPlot(state, 2, 'sunflower', 70, 60);
  setPlot(state, 3, 'sunflower', 25, 75);
  setPlot(state, 4, 'tomato', 90, 45);
  setPlot(state, 5, 'strawberry', 20, 80);
  setPlot(state, 6, 'tomato', 55, 50);
  setPlot(state, 7, 'sunflower', 55, 65);
  setPlot(state, 8, 'strawberry', 80, 40);
  setPlot(state, 9, 'tomato', 35, 70, true);
  setPlot(state, 10, 'sunflower', 85, 55);
  setPlot(state, 13, 'radish', 15, 65);
  state.day = 4;
  state.weather = 'heat';
  state.coins = 132;
  state.earned = 148;
  state.seeds = { radish: 2, lettuce: 1, strawberry: 2, sunflower: 1, tomato: 1, pumpkin: 0 };
  state.harvested = { radish: 4, lettuce: 2, strawberry: 1, sunflower: 0, tomato: 0, pumpkin: 0 };
  state.selected = { kind: 'can', seed: 'tomato' };
  state.stagedCursor = { x: 750, y: 165, tool: 'can' };
  state.screen = 'play';
}

// An autumn morning after rain: pumpkins and radishes ripe, basket full.
// Only autumn crops are ripe; a tomato sprout sleeps, showing dormancy.
function shotHarvest(state) {
  clearAll(state);
  setPlot(state, 0, 'pumpkin', 100, 90);
  setPlot(state, 1, 'pumpkin', 100, 88);
  setPlot(state, 2, 'radish', 100, 85);
  setPlot(state, 3, 'tomato', 20, 80);
  setPlot(state, 4, 'pumpkin', 70, 82);
  setPlot(state, 5, 'lettuce', 100, 78);
  setPlot(state, 6, 'radish', 100, 75);
  setPlot(state, 8, 'pumpkin', 45, 85);
  setPlot(state, 9, 'lettuce', 60, 80);
  setPlot(state, 10, 'radish', 55, 72);
  setPlot(state, 12, 'lettuce', 30, 70);
  state.day = 8;
  state.weather = 'rain';
  state.coins = 318;
  state.earned = 342;
  state.seeds = { radish: 1, lettuce: 2, strawberry: 0, sunflower: 1, tomato: 2, pumpkin: 1 };
  state.harvested = { radish: 8, lettuce: 5, strawberry: 3, sunflower: 2, tomato: 4, pumpkin: 1 };
  state.selected = { kind: 'seed', seed: 'pumpkin' };
  state.stagedCursor = { x: 750, y: 290, tool: 'seed' };
  state.screen = 'play';
}

// The year's end: winter garden, three stars, the goal cleared.
function shotEnd(state) {
  clearAll(state);
  setPlot(state, 0, 'radish', 40, 30);
  setPlot(state, 5, 'lettuce', 65, 35);
  setPlot(state, 10, 'radish', 100, 25);
  state.day = 12;
  state.weather = 'cloud';
  state.coins = 214;
  state.earned = 562;
  state.seeds = { radish: 0, lettuce: 1, strawberry: 0, sunflower: 0, tomato: 0, pumpkin: 0 };
  state.harvested = { radish: 14, lettuce: 9, strawberry: 6, sunflower: 4, tomato: 7, pumpkin: 3 };
  state.over = { win: true, stars: 3 };
  state.best = 562;
  state.screen = 'over';
}

export function applyShot(state, name) {
  const shots = { start: shotStart, play: shotPlay, harvest: shotHarvest, end: shotEnd };
  const fn = shots[name];
  if (!fn) return false;
  state.rng = mulberry32(20261201);
  state.shotMode = true;
  state.paused = false;
  fn(state);
  return true;
}
