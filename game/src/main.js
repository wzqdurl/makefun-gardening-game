// Bloomstead — bootstrap and the game loop.
// Wires state, input, audio and rendering together, runs the fixed-clamp
// loop, and keeps the one testing hook (window.__bloom) that lets a script
// drive the game without touching the DOM.

import { VIEW, DAY_SECONDS, TOTAL_DAYS } from './config.js';
import {
  createGame, startDay, endDay, tick, plantSeed, waterPlot, harvestPlot,
  clearPlot, squashPest, buySeed, buyUpgrade, say, addFx, isReady,
} from './state.js';
import { createAudio } from './audio.js';
import { attachInput } from './input.js';
import { draw, computeLayout } from './render.js';
import { demoGarden, applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const audio = createAudio();

const state = createGame();
try {
  const saved = Number(window.localStorage.getItem('bloomstead-best') || 0);
  if (Number.isFinite(saved) && saved > 0) state.best = saved;
} catch (err) {
  state.best = 0;
}

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
if (shotName) {
  if (!applyShot(state, shotName)) {
    demoGarden(state);
    state.screen = 'title';
  }
} else {
  demoGarden(state);
  state.screen = 'title';
  startDay(state);
  state.dayTimeLeft = DAY_SECONDS;
}

const mouse = attachInput(canvas, state, {
  audio,
  start() {
    audio.ensure();
    audio.startMusic();
    state.screen = 'play';
    state.dayTimeLeft = DAY_SECONDS;
    say(state, 'Day 1 — Spring. Plant something, then water it.', 'info');
    audio.play('click');
  },
  continueDay() {
    audio.play('click');
    state.screen = 'play';
  },
  restart() {
    audio.play('click');
    const fresh = createGame();
    fresh.best = state.best;
    Object.assign(state, fresh);
    demoGarden(state);
    state.screen = 'title';
    startDay(state);
    state.dayTimeLeft = DAY_SECONDS;
  },
  togglePause() {
    if (state.screen !== 'play') return;
    state.paused = !state.paused;
    audio.play('click');
  },
  toggleMute() {
    state.muted = !state.muted;
    audio.setMuted(state.muted);
    if (!state.muted) audio.ensure();
  },
  endDay() {
    if (state.screen !== 'play' || state.paused) return;
    audio.play('dayend');
    const result = endDay(state);
    if (result.finished) {
      audio.stopMusic();
      if (state.over.win) audio.play('win');
      if (state.earned > state.best) {
        state.best = state.earned;
        try {
          window.localStorage.setItem('bloomstead-best', String(state.best));
        } catch (err) {
          // Storage unavailable (private mode, file://) — the year still counts.
        }
      }
    } else {
      state.lastSummary = result.summary;
    }
  },
  selectSeed(id) {
    if (state.screen !== 'play' || state.paused) return;
    if (state.seeds[id] > 0) {
      state.selected = { kind: 'seed', seed: id };
      audio.play('click');
    } else {
      buySeed(state, id);
      if (state.seeds[id] > 0) audio.play('buy');
      else audio.play('error');
    }
  },
  buySeed(id) {
    if (state.screen !== 'play' || state.paused) return;
    if (buySeed(state, id)) audio.play('buy');
    else audio.play('error');
  },
  selectTool(id) {
    if (state.screen !== 'play' || state.paused) return;
    state.selected = { kind: id, seed: state.selected.seed };
    audio.play('click');
  },
  buyUpgrade(id) {
    if (state.screen !== 'play' || state.paused) return;
    if (buyUpgrade(state, id)) audio.play('buy');
    else audio.play('error');
  },
  plotClick(index, rect) {
    if (state.screen !== 'play' || state.paused) return;
    const plot = state.plots[index];
    if (!plot) return;
    const cx = rect.x + rect.w / 2;
    const soilY = rect.y + rect.h - 8;
    if (plot.pest) {
      squashPest(state, index);
      audio.play('pest');
      addFx(state, { kind: 'text', x: cx, y: soilY - 40, text: 'Squashed!', color: '#8a5a33' });
      return;
    }
    if (plot.crop && plot.progress >= 100) {
      const got = harvestPlot(state, index);
      if (got) {
        audio.play('harvest');
        audio.play('coin');
        addFx(state, { kind: 'text', x: cx, y: soilY - 50, text: `+${got.value}`, color: '#e0a83c' });
        addFx(state, { kind: 'spark', x: cx, y: soilY - 30 });
      }
      return;
    }
    if (state.selected.kind === 'seed') {
      const before = state.seeds[state.selected.seed];
      if (plantSeed(state, index) && state.seeds[state.selected.seed] < before) {
        audio.play('plant');
        addFx(state, { kind: 'spark', x: cx, y: soilY - 10 });
      } else {
        audio.play('error');
      }
      return;
    }
    if (state.selected.kind === 'can') {
      waterPlot(state, index);
      audio.play('water');
      for (let i = 0; i < 4; i++) {
        addFx(state, { kind: 'drop', x: cx - 12 + i * 8, y: soilY - 44 });
      }
      return;
    }
    if (state.selected.kind === 'shovel') {
      if (clearPlot(state, index)) audio.play('click');
      else audio.play('error');
    }
  },
});

let last = performance.now();
let elapsed = 0;

function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  elapsed += dt;
  if (state.screen === 'play' && !state.paused && !state.shotMode) {
    tick(state, dt);
    if (state.dayTimeLeft <= 0) {
      audio.play('dayend');
      const result = endDay(state);
      if (result.finished) {
        audio.stopMusic();
        if (state.over.win) audio.play('win');
        if (state.earned > state.best) {
          state.best = state.earned;
          try {
            window.localStorage.setItem('bloomstead-best', String(state.best));
          } catch (err) {
            // Storage unavailable — the year still counts.
          }
        }
      } else {
        state.lastSummary = result.summary;
      }
    }
  }
  draw(ctx, state, computeLayout(state), mouse, elapsed);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

// Testing hook: lets a scripted play-test read and prod the garden.
window.__bloom = { state, version: 'bloomstead-1.0.0' };
