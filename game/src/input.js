// Bloomstead — mouse, touch and keyboard.
// Hit-testing comes from render.js's computeLayout, so a click lands exactly
// where the drawing says the button is. Actions call back into main.js,
// which owns the state transitions and the sounds.

import { CROP_ORDER, CROPS } from './config.js';
import { computeLayout } from './render.js';

function inside(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

export function attachInput(canvas, state, hooks) {
  const mouse = { x: -100, y: -100, inside: false };
  const layout = () => computeLayout(state);

  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toCanvas(event);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.inside = true;
  });
  canvas.addEventListener('mouseleave', () => {
    mouse.inside = false;
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  canvas.addEventListener('click', (event) => {
    const p = toCanvas(event);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.inside = true;
    hooks.audio.ensure();
    handleClick(p.x, p.y);
  });

  function handleClick(x, y) {
    const L = layout();
    if (state.screen === 'title') {
      if (inside(x, y, L.startBtn)) hooks.start();
      return;
    }
    if (state.screen === 'dayend') {
      if (inside(x, y, L.continueBtn)) hooks.continueDay();
      return;
    }
    if (state.screen === 'over') {
      if (inside(x, y, L.restartBtn)) hooks.restart();
      return;
    }
    if (inside(x, y, L.pauseBtn)) {
      hooks.togglePause();
      return;
    }
    if (inside(x, y, L.muteBtn)) {
      hooks.toggleMute();
      return;
    }
    if (inside(x, y, L.endDayBtn)) {
      hooks.endDay();
      return;
    }
    for (const card of L.seedCards) {
      if (inside(x, y, card)) {
        // The little + circle buys a seed; the card itself selects it.
        const plus = { x: card.x + card.w - 23, y: card.y + 29, w: 22, h: 22 };
        if (inside(x, y, plus)) {
          hooks.buySeed(card.id);
          return;
        }
        hooks.selectSeed(card.id);
        return;
      }
    }
    for (const tool of L.tools) {
      if (inside(x, y, tool)) {
        hooks.selectTool(tool.id);
        return;
      }
    }
    for (const row of L.upgradeRows) {
      if (inside(x, y, row)) {
        hooks.buyUpgrade(row.id);
        return;
      }
    }
    for (let i = 0; i < L.plots.length; i++) {
      if (inside(x, y, L.plots[i])) {
        hooks.plotClick(i, L.plots[i]);
        return;
      }
    }
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === 'm') {
      hooks.toggleMute();
      return;
    }
    if (state.screen === 'title' && (key === 'enter' || key === ' ')) {
      hooks.audio.ensure();
      hooks.start();
      return;
    }
    if (state.screen === 'dayend' && (key === 'enter' || key === ' ')) {
      hooks.continueDay();
      return;
    }
    if (state.screen === 'over' && (key === 'r' || key === 'enter')) {
      hooks.restart();
      return;
    }
    if (state.screen !== 'play') return;
    if (key === 'p' || key === 'escape') {
      hooks.togglePause();
      return;
    }
    if (state.paused) return;
    if (key === ' ') {
      event.preventDefault();
      hooks.endDay();
      return;
    }
    if (key === 'w') {
      hooks.selectTool('can');
      return;
    }
    if (key === 'x') {
      hooks.selectTool('shovel');
      return;
    }
    const seedIndex = ['1', '2', '3', '4', '5', '6'].indexOf(key);
    if (seedIndex >= 0 && seedIndex < CROP_ORDER.length) {
      hooks.selectSeed(CROP_ORDER[seedIndex]);
    }
  });

  return mouse;
}
