// Bloomstead — everything the player sees, drawn on one canvas.
// computeLayout is the single source of truth for hit areas: input.js asks
// it where the plots, cards and buttons are, so drawing and clicking agree.

import {
  VIEW, CROPS, CROP_ORDER, UPGRADES, UPGRADE_ORDER, WEATHERS, PALETTE,
  seasonOf, DAY_SECONDS, TOTAL_DAYS, GOAL_EARNED,
} from './config.js';
import { plotRows, stageOf, isReady, isDormant, mulberry32, weatherForDay } from './state.js';
import { drawPlant, drawCropIcon } from './plants.js';

const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "system-ui, -apple-system, 'Segoe UI', sans-serif";

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function text(ctx, str, x, y, { size = 14, color = PALETTE.ink, align = 'left', weight = 600, family = SANS } = {}) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function lerpColor(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const mix = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${mix[0]},${mix[1]},${mix[2]})`;
}

export function weatherForCalendar(day) {
  return weatherForDay(day, mulberry32(day * 7919 + 13));
}

export function computeLayout(state) {
  const rows = plotRows(state);
  const garden = { x: 24, y: 108, w: 832, h: 492 };
  const bedGap = 10;
  const bedH = (garden.h - (rows - 1) * bedGap) / rows;
  const plots = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < 4; c++) {
      plots.push({
        x: garden.x + 8 + c * (195 + 12),
        y: garden.y + r * (bedH + bedGap) + 8,
        w: 195,
        h: bedH - 16,
      });
    }
  }
  const panel = { x: 872, y: 66, w: 384, h: 534 };
  const seedCards = CROP_ORDER.map((id, i) => ({
    id,
    x: panel.x + (i % 2) * (186 + 12),
    y: 90 + Math.floor(i / 2) * (58 + 8),
    w: 186,
    h: 58,
  }));
  const tools = [
    { id: 'can', label: 'Watering Can', key: 'W', x: panel.x, y: 288, w: 186, h: 36 },
    { id: 'shovel', label: 'Shovel', key: 'X', x: panel.x + 198, y: 288, w: 186, h: 36 },
  ];
  const upgradeRows = UPGRADE_ORDER.map((id, i) => ({
    id,
    x: panel.x,
    y: 354 + i * 36,
    w: 384,
    h: 32,
  }));
  const basket = CROP_ORDER.map((id, i) => ({
    id,
    x: panel.x + (i % 3) * (120 + 12),
    y: 524 + Math.floor(i / 3) * 34,
    w: 120,
    h: 28,
  }));
  return {
    garden, plots, panel, seedCards, tools, upgradeRows, basket,
    pauseBtn: { x: 1140, y: 11, w: 44, h: 36 },
    muteBtn: { x: 1192, y: 11, w: 44, h: 36 },
    clockChip: { x: 1064, y: 11, w: 64, h: 36 },
    endDayBtn: { x: 1064, y: 620, w: 192, h: 64 },
    startBtn: { x: 540, y: 498, w: 200, h: 52 },
    continueBtn: { x: 540, y: 462, w: 200, h: 52 },
    restartBtn: { x: 540, y: 498, w: 200, h: 52 },
    calendar: { x: 24, y: 66, w: 832, h: 38 },
  };
}

function drawLeafLogo(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = PALETTE.sage;
  ctx.beginPath();
  ctx.ellipse(0, 0, s, s * 0.55, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#476b38';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-s * 0.8, s * 0.4);
  ctx.quadraticCurveTo(0, 0, s * 0.8, -s * 0.4);
  ctx.stroke();
  ctx.restore();
}

export function drawCoin(ctx, x, y, r) {
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b07f22';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#8a6a1c';
  ctx.beginPath();
  ctx.ellipse(x - r * 0.25, y - r * 0.3, r * 0.22, r * 0.34, -0.5, 0, Math.PI * 2);
  ctx.ellipse(x + r * 0.25, y - r * 0.3, r * 0.22, r * 0.34, 0.5, 0, Math.PI * 2);
  ctx.fill();
}

export function drawWateringCan(ctx, x, y, s, t = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.12 + Math.sin(t * 2) * 0.02);
  ctx.fillStyle = '#c65a35';
  ctx.strokeStyle = '#7e3a20';
  ctx.lineWidth = 2;
  rr(ctx, -13 * s, -9 * s, 26 * s, 18 * s, 4 * s);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#7e3a20';
  ctx.lineWidth = 2.5 * s;
  ctx.beginPath();
  ctx.moveTo(11 * s, -4 * s);
  ctx.lineTo(24 * s, -12 * s);
  ctx.stroke();
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath();
  ctx.arc(26 * s, -13 * s, 4.5 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b23a';
  for (const [dx, dy] of [[-2, -3], [2, -1], [0, 3]]) {
    ctx.beginPath();
    ctx.arc(26 * s + dx * s, -13 * s + dy * s, 1 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#7e3a20';
  ctx.lineWidth = 2.5 * s;
  ctx.beginPath();
  ctx.arc(-13 * s, 0, 8 * s, Math.PI * 0.6, Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();
}

function drawDroplets(ctx, x, y, t) {
  ctx.fillStyle = '#5aa7d6';
  for (let i = 0; i < 3; i++) {
    const fall = ((t * 60 + i * 14) % 34) / 34;
    const dx = (i - 1) * 7;
    ctx.globalAlpha = 0.9 - fall * 0.6;
    ctx.beginPath();
    ctx.ellipse(x + dx, y + fall * 26, 2.5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawShovel(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.5);
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 4 * s;
  ctx.beginPath();
  ctx.moveTo(0, -14 * s);
  ctx.lineTo(0, 6 * s);
  ctx.stroke();
  ctx.fillStyle = '#9aa3a8';
  ctx.beginPath();
  ctx.ellipse(0, 12 * s, 7 * s, 9 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function weatherGlyph(ctx, weather, x, y, s, color = '#8a7a5c') {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  if (weather === 'sunny') {
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.45, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * s * 0.65, Math.sin(a) * s * 0.65);
      ctx.lineTo(Math.cos(a) * s * 0.9, Math.sin(a) * s * 0.9);
      ctx.stroke();
    }
  } else if (weather === 'cloud') {
    ctx.beginPath();
    ctx.arc(-s * 0.3, s * 0.1, s * 0.35, 0, Math.PI * 2);
    ctx.arc(s * 0.1, -s * 0.15, s * 0.42, 0, Math.PI * 2);
    ctx.arc(s * 0.4, s * 0.12, s * 0.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (weather === 'rain') {
    ctx.beginPath();
    ctx.arc(-s * 0.3, -s * 0.1, s * 0.32, 0, Math.PI * 2);
    ctx.arc(s * 0.1, -s * 0.3, s * 0.38, 0, Math.PI * 2);
    ctx.arc(s * 0.4, -s * 0.05, s * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    for (const dx of [-s * 0.35, 0, s * 0.35]) {
      ctx.moveTo(dx, s * 0.3);
      ctx.lineTo(dx - s * 0.08, s * 0.6);
    }
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(0, -s * 0.1, s * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    for (const dx of [-s * 0.5, 0, s * 0.5]) {
      ctx.moveTo(dx, s * 0.35);
      ctx.quadraticCurveTo(dx + s * 0.2, s * 0.6, dx, s * 0.85);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawSparkle(ctx, x, y, r, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.25, y - r * 0.25, x + r, y);
  ctx.quadraticCurveTo(x + r * 0.25, y + r * 0.25, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.25, y + r * 0.25, x - r, y);
  ctx.quadraticCurveTo(x - r * 0.25, y - r * 0.25, x, y - r);
  ctx.fill();
  ctx.restore();
}

function drawPest(ctx, x, y, t) {
  const wob = Math.sin(t * 6 + x) * 1.5;
  ctx.save();
  ctx.translate(x + wob, y);
  ctx.strokeStyle = '#4a2d4d';
  ctx.lineWidth = 1.5;
  for (const [dx, dy] of [[-6, -3], [-6, 3], [0, -4], [0, 4], [6, -3], [6, 3]]) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(dx, dy);
    ctx.stroke();
  }
  ctx.fillStyle = '#5b2d5e';
  ctx.beginPath();
  ctx.ellipse(0, 0, 7, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e0f0';
  ctx.beginPath();
  ctx.arc(-2.5, -1, 1.3, 0, Math.PI * 2);
  ctx.arc(2.5, -1, 1.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.arc(x + 10, y - 12, 7, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, '!', x + 10, y - 8, { size: 11, color: '#fff', align: 'center', weight: 800 });
}

function drawTopBar(ctx, state, layout) {
  drawLeafLogo(ctx, 40, 30, 13);
  text(ctx, 'Bloomstead', 62, 38, { size: 26, family: SERIF, weight: 700 });
  ctx.fillStyle = PALETTE.paper;
  rr(ctx, 250, 11, 128, 36, 18);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelLine;
  ctx.lineWidth = 1;
  ctx.stroke();
  drawCoin(ctx, 272, 29, 10);
  text(ctx, `${state.coins} coins`, 288, 35, { size: 15 });
  text(ctx, 'Season goal', 400, 21, { size: 11, color: PALETTE.softInk, weight: 600 });
  const goalX = 400;
  const goalW = 220;
  ctx.fillStyle = '#e8dcc2';
  rr(ctx, goalX, 26, goalW, 14, 7);
  ctx.fill();
  const frac = Math.min(1, state.earned / GOAL_EARNED);
  ctx.fillStyle = frac >= 1 ? PALETTE.sage : PALETTE.gold;
  if (frac > 0) {
    rr(ctx, goalX, 26, Math.max(14, goalW * frac), 14, 7);
    ctx.fill();
  }
  text(ctx, `${state.earned} / ${GOAL_EARNED} earned`, goalX + goalW + 10, 38, { size: 13, color: PALETTE.softInk });
  const season = seasonOf(state.day);
  text(ctx, `Day ${state.day}`, 742, 30, { size: 18, weight: 700 });
  text(ctx, season.name, 742, 46, { size: 13, color: season.color, weight: 700 });
  ctx.fillStyle = PALETTE.paper;
  rr(ctx, 880, 11, 172, 36, 18);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelLine;
  ctx.stroke();
  weatherGlyph(ctx, state.weather, 904, 29, 11, '#8a7a5c');
  text(ctx, WEATHERS[state.weather].name, 920, 34, { size: 13 });
  const clock = Math.ceil(state.dayTimeLeft);
  ctx.fillStyle = PALETTE.paper;
  rr(ctx, layout.clockChip.x, layout.clockChip.y, layout.clockChip.w, layout.clockChip.h, 9);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelLine;
  ctx.stroke();
  text(ctx, `${Math.floor(clock / 60)}:${String(clock % 60).padStart(2, '0')}`, layout.clockChip.x + layout.clockChip.w / 2, 34, { size: 13, color: PALETTE.softInk, align: 'center' });
  for (const [btn, label] of [[layout.pauseBtn, state.paused ? '▶' : '❚❚'], [layout.muteBtn, state.muted ? '✕' : '♪']]) {
    ctx.fillStyle = PALETTE.paper;
    rr(ctx, btn.x, btn.y, btn.w, btn.h, 9);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelLine;
    ctx.stroke();
    text(ctx, label, btn.x + btn.w / 2, btn.y + 24, { size: 15, align: 'center' });
  }
  const fracT = Math.max(0, state.dayTimeLeft / DAY_SECONDS);
  ctx.fillStyle = '#e8dcc2';
  ctx.fillRect(24, 58, 1232, 5);
  ctx.fillStyle = season.color;
  ctx.fillRect(24, 58, 1232 * fracT, 5);
}

function drawCalendar(ctx, state) {
  const { x, w } = { x: 24, w: 832 };
  const cellW = 66;
  const gap = 3;
  for (let g = 0; g < 4; g++) {
    const season = [ 'spring', 'summer', 'autumn', 'winter' ][g];
    const palette = { spring: '#dcefd2', summer: '#fbeec8', autumn: '#f6ddc4', winter: '#d5e5f0' }[season];
    const bx = x + g * (3 * (cellW + gap)) - 4;
    ctx.fillStyle = palette;
    rr(ctx, bx, 66, 3 * cellW + 2 * gap + 8, 38, 8);
    ctx.fill();
    const name = season[0].toUpperCase() + season.slice(1);
    text(ctx, name, bx + (3 * cellW + 2 * gap + 8) / 2, 76, { size: 9, color: PALETTE.softInk, align: 'center', weight: 700 });
  }
  for (let d = 1; d <= TOTAL_DAYS; d++) {
    const cx = x + (d - 1) * (cellW + gap);
    const cy = 79;
    const isToday = d === state.day;
    const isPast = d < state.day;
    ctx.globalAlpha = isPast ? 0.55 : 1;
    ctx.fillStyle = isToday ? PALETTE.terracotta : PALETTE.paper;
    rr(ctx, cx, cy, cellW, 25, 6);
    ctx.fill();
    if (isToday) {
      ctx.strokeStyle = PALETTE.terracottaDark;
      ctx.lineWidth = 2;
      ctx.stroke();
    } else {
      ctx.strokeStyle = PALETTE.panelLine;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    text(ctx, String(d), cx + 8, cy + 17, { size: 13, color: isToday ? '#fff' : PALETTE.ink, weight: 700 });
    weatherGlyph(ctx, weatherForCalendar(d), cx + cellW - 13, cy + 13, 8, isToday ? '#fff' : '#8a7a5c');
    ctx.globalAlpha = 1;
  }
}

function drawGarden(ctx, state, layout, t, mouse) {
  const { garden, plots } = layout;
  ctx.save();
  rr(ctx, garden.x, garden.y, garden.w, garden.h, 14);
  ctx.clip();
  const grad = ctx.createLinearGradient(0, garden.y, 0, garden.y + garden.h);
  grad.addColorStop(0, '#93c46e');
  grad.addColorStop(1, '#79ac58');
  ctx.fillStyle = grad;
  ctx.fillRect(garden.x, garden.y, garden.w, garden.h);
  ctx.fillStyle = '#8a5a33';
  for (let x = garden.x + 6; x < garden.x + garden.w; x += 26) {
    ctx.fillRect(x, garden.y + 4, 14, 10);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(garden.x, garden.y + 16, garden.w, 2);
  const rows = plotRows(state);
  const bedGap = 10;
  const bedH = (garden.h - (rows - 1) * bedGap) / rows;
  for (let r = 0; r < rows; r++) {
    const by = garden.y + r * (bedH + bedGap);
    ctx.fillStyle = PALETTE.wood;
    rr(ctx, garden.x + 4, by + 4, garden.w - 8, bedH - 8, 10);
    ctx.fill();
    ctx.fillStyle = PALETTE.woodDark;
    rr(ctx, garden.x + 4, by + 4, garden.w - 8, 8, 5);
    ctx.fill();
  }
  for (let i = 0; i < plots.length; i++) {
    const plot = state.plots[i];
    const rect = plots[i];
    if (!plot) continue;
    const wet = plot.moisture / 100;
    ctx.fillStyle = lerpColor(PALETTE.soilDry, PALETTE.soilWet, wet);
    rr(ctx, rect.x, rect.y, rect.w, rect.h, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    ctx.lineWidth = 1;
    for (let f = 1; f <= 3; f++) {
      const fx = rect.x + (rect.w / 4) * f;
      ctx.beginPath();
      ctx.moveTo(fx, rect.y + 6);
      ctx.lineTo(fx, rect.y + rect.h - 6);
      ctx.stroke();
    }
    const soilY = rect.y + rect.h - 8;
    const cx = rect.x + rect.w / 2;
    if (plot.crop) {
      drawPlant(ctx, plot.crop, plot, cx, soilY, t);
      if (plot.progress < 100 && !isDormant(plot.crop, state.day)) {
        ctx.fillStyle = 'rgba(0,0,0,0.25)';
        rr(ctx, rect.x + 8, rect.y + 6, rect.w - 16, 4, 2);
        ctx.fill();
        ctx.fillStyle = '#a8d94e';
        rr(ctx, rect.x + 8, rect.y + 6, (rect.w - 16) * (plot.progress / 100), 4, 2);
        ctx.fill();
      }
      if (isDormant(plot.crop, state.day) && plot.progress < 100) {
        text(ctx, 'dormant', cx, rect.y + 18, { size: 11, color: '#fff', align: 'center', weight: 700 });
      }
      if (isReady(plot)) {
        const pulse = 0.55 + Math.sin(t * 3 + i) * 0.35;
        drawSparkle(ctx, rect.x + rect.w - 16, rect.y + 16, 9, pulse);
        drawSparkle(ctx, rect.x + 18, rect.y + 26, 6, pulse * 0.8);
        text(ctx, 'READY', cx, rect.y + rect.h - 22, { size: 11, color: '#fff', align: 'center', weight: 800 });
      }
      if (plot.wilted) {
        text(ctx, 'wilted', cx, rect.y + 18, { size: 11, color: '#ffe9c9', align: 'center', weight: 700 });
      }
    } else if (plot.moisture < 20) {
      ctx.fillStyle = 'rgba(90,167,214,0.9)';
      ctx.beginPath();
      ctx.ellipse(cx, rect.y + rect.h / 2 + 4, 4, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#5aa7d6';
    const mw = (rect.w - 16) * (plot.moisture / 100);
    rr(ctx, rect.x + 8, rect.y + rect.h - 5, rect.w - 16, 3, 1.5);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fill();
    ctx.fillStyle = '#5aa7d6';
    if (mw > 2) {
      rr(ctx, rect.x + 8, rect.y + rect.h - 5, mw, 3, 1.5);
      ctx.fill();
    }
    if (plot.pest) drawPest(ctx, rect.x + rect.w - 24, rect.y + rect.h - 22, t);
  }
  if (state.weather === 'rain') {
    ctx.strokeStyle = 'rgba(180,210,235,0.55)';
    ctx.lineWidth = 1.5;
    const rng = mulberry32(99);
    for (let i = 0; i < 40; i++) {
      const rx = garden.x + rng() * garden.w;
      const ry = garden.y + ((rng() * garden.h + t * 220) % garden.h);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 4, ry + 12);
      ctx.stroke();
    }
  }
  if (state.weather === 'heat') {
    ctx.fillStyle = 'rgba(255,180,80,0.08)';
    ctx.fillRect(garden.x, garden.y, garden.w, garden.h);
  }
  if (seasonOf(state.day).id === 'winter') {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    const rng = mulberry32(7);
    for (let i = 0; i < 30; i++) {
      const sx = garden.x + rng() * garden.w;
      const sy = garden.y + ((rng() * garden.h + t * 30) % garden.h);
      ctx.beginPath();
      ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawRightPanel(ctx, state, layout, mouse) {
  const { panel, seedCards, tools, upgradeRows, basket } = layout;
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, panel.x, panel.y, panel.w, panel.h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelLine;
  ctx.lineWidth = 1;
  ctx.stroke();
  text(ctx, 'Seed Shelf', panel.x + 14, 86, { size: 15, weight: 700, family: SERIF });
  text(ctx, 'click to plant · + buys one', panel.x + panel.w - 14, 84, { size: 11, color: PALETTE.softInk, align: 'right' });
  for (const card of seedCards) {
    const crop = CROPS[card.id];
    const owned = state.seeds[card.id];
    const selected = state.selected.kind === 'seed' && state.selected.seed === card.id;
    const inSeason = crop.seasons.includes(seasonOf(state.day).id);
    ctx.fillStyle = selected ? '#f6e3c8' : '#fff';
    rr(ctx, card.x, card.y, card.w, card.h, 9);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.terracotta : PALETTE.panelLine;
    ctx.lineWidth = selected ? 2 : 1;
    ctx.stroke();
    drawCropIcon(ctx, card.id, card.x + 24, card.y + 22, 15);
    text(ctx, crop.name, card.x + 46, card.y + 20, { size: 14, weight: 700 });
    text(ctx, `${crop.growSeconds}s · ${crop.sell}c`, card.x + 46, card.y + 38, { size: 11, color: PALETTE.softInk });
    text(ctx, inSeason ? 'in season' : 'dormant', card.x + 46, card.y + 52, { size: 11, color: inSeason ? PALETTE.sage : '#b07a3a', weight: 700 });
    ctx.fillStyle = owned > 0 ? PALETTE.sage : '#c9bda6';
    rr(ctx, card.x + card.w - 52, card.y + 8, 44, 20, 10);
    ctx.fill();
    text(ctx, `× ${owned}`, card.x + card.w - 30, card.y + 23, { size: 12, color: '#fff', align: 'center', weight: 700 });
    ctx.fillStyle = PALETTE.terracotta;
    ctx.beginPath();
    ctx.arc(card.x + card.w - 12, card.y + 40, 11, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, '+', card.x + card.w - 12, card.y + 44, { size: 14, color: '#fff', align: 'center', weight: 800 });
    text(ctx, `${crop.seedCost}c`, card.x + card.w - 12, card.y + 56, { size: 9, color: PALETTE.softInk, align: 'center' });
  }
  for (const tool of tools) {
    const selected = state.selected.kind === tool.id;
    ctx.fillStyle = selected ? PALETTE.terracotta : '#fff';
    rr(ctx, tool.x, tool.y, tool.w, tool.h, 9);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.terracottaDark : PALETTE.panelLine;
    ctx.lineWidth = selected ? 2 : 1;
    ctx.stroke();
    if (tool.id === 'can') drawWateringCan(ctx, tool.x + 24, tool.y + 18, 0.7);
    else drawShovel(ctx, tool.x + 24, tool.y + 18, 0.7);
    text(ctx, tool.label, tool.x + 44, tool.y + 23, { size: 13, color: selected ? '#fff' : PALETTE.ink, weight: 700 });
    text(ctx, tool.key, tool.x + tool.w - 12, tool.y + 23, { size: 11, color: selected ? '#ffd9c4' : PALETTE.softInk, align: 'right' });
  }
  text(ctx, 'Upgrades', panel.x + 14, 348, { size: 15, weight: 700, family: SERIF });
  for (const row of upgradeRows) {
    const up = UPGRADES[row.id];
    const owned = state.upgrades[row.id];
    const afford = state.coins >= up.cost;
    ctx.fillStyle = owned ? '#eef3e4' : '#fff';
    rr(ctx, row.x, row.y, row.w, row.h, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelLine;
    ctx.lineWidth = 1;
    ctx.stroke();
    text(ctx, owned ? '✓ ' + up.name : up.name, row.x + 12, row.y + 21, { size: 13, weight: 700, color: owned ? PALETTE.sage : PALETTE.ink });
    text(ctx, owned ? 'owned' : up.blurb, row.x + 190, row.y + 21, { size: 11, color: PALETTE.softInk });
    if (!owned) {
      ctx.fillStyle = afford ? PALETTE.terracotta : '#c9bda6';
      rr(ctx, row.x + row.w - 62, row.y + 6, 50, 20, 10);
      ctx.fill();
      text(ctx, `${up.cost}c`, row.x + row.w - 37, row.y + 21, { size: 12, color: '#fff', align: 'center', weight: 700 });
    }
  }
  text(ctx, 'Harvest Basket', panel.x + 14, 518, { size: 15, weight: 700, family: SERIF });
  for (const chip of basket) {
    const crop = CROPS[chip.id];
    ctx.fillStyle = '#fff';
    rr(ctx, chip.x, chip.y, chip.w, chip.h, 7);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelLine;
    ctx.stroke();
    drawCropIcon(ctx, chip.id, chip.x + 14, chip.y + 14, 9);
    text(ctx, crop.name, chip.x + 28, chip.y + 18, { size: 11, weight: 600 });
    text(ctx, `× ${state.harvested[chip.id]}`, chip.x + chip.w - 8, chip.y + 18, { size: 12, align: 'right', weight: 700 });
  }
  const totalHarvest = Object.values(state.harvested).reduce((a, b) => a + b, 0);
  text(ctx, `${totalHarvest} picked · ${state.earned} coins earned in all`, panel.x + 14, 596, { size: 12, color: PALETTE.softInk });
}

function drawBottomBar(ctx, state, layout) {
  const kindColor = { info: PALETTE.softInk, good: PALETTE.sage, warn: '#b06a1e' }[state.messageKind] || PALETTE.softInk;
  text(ctx, state.message, 24, 640, { size: 15, color: kindColor, weight: 600 });
  const toolHint = state.selected.kind === 'seed'
    ? `${CROPS[state.selected.seed].name} seed in hand — click a plot to plant (keys 1–6 pick a seed)`
    : state.selected.kind === 'can'
      ? 'Watering can in hand — click a plot to water it (W)'
      : 'Shovel in hand — click a planted plot to clear it (X)';
  text(ctx, toolHint, 24, 668, { size: 13, color: PALETTE.softInk });
  const btn = layout.endDayBtn;
  ctx.fillStyle = PALETTE.terracotta;
  rr(ctx, btn.x, btn.y, btn.w, btn.h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.terracottaDark;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'End Day', btn.x + btn.w / 2, btn.y + 28, { size: 19, color: '#fff', align: 'center', weight: 700 });
  text(ctx, 'or press Space', btn.x + btn.w / 2, btn.y + 48, { size: 11, color: '#ffd9c4', align: 'center' });
  if (state.paused && !state.shotMode) {
    ctx.fillStyle = 'rgba(46,42,34,0.55)';
    rr(ctx, 480, 330, 320, 52, 12);
    ctx.fill();
    text(ctx, 'Paused — press P to resume', 640, 362, { size: 17, color: '#fff', align: 'center', weight: 700 });
  }
}

function drawFx(ctx, state) {
  for (const fx of state.fx) {
    ctx.globalAlpha = Math.max(0, Math.min(1, fx.life));
    if (fx.kind === 'text') {
      text(ctx, fx.text, fx.x, fx.y - (1 - fx.life) * 28, { size: 17, color: fx.color || PALETTE.gold, align: 'center', weight: 800, family: SERIF });
    } else if (fx.kind === 'drop') {
      ctx.fillStyle = '#5aa7d6';
      ctx.beginPath();
      ctx.ellipse(fx.x, fx.y + (1 - fx.life) * 30, 2.5, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (fx.kind === 'spark') {
      drawSparkle(ctx, fx.x, fx.y, 8, fx.life);
    }
  }
  ctx.globalAlpha = 1;
}

function drawCursor(ctx, state, layout, mouse, t) {
  const staged = state.stagedCursor;
  if (!mouse.inside && !staged) return;
  const pos = staged ? { x: staged.x, y: staged.y } : mouse;
  const tool = staged ? staged.tool : state.selected.kind;
  if (tool === 'can') {
    ctx.fillStyle = 'rgba(255,250,240,0.85)';
    ctx.beginPath();
    ctx.arc(pos.x + 6, pos.y - 6, 30, 0, Math.PI * 2);
    ctx.fill();
    drawWateringCan(ctx, pos.x, pos.y - 6, 1.25, t);
    const hovered = layout.plots.findIndex((p) => mouse.x >= p.x && mouse.x <= p.x + p.w && mouse.y >= p.y && mouse.y <= p.y + p.h);
    if (staged || hovered >= 0) drawDroplets(ctx, pos.x + 32, pos.y - 8, t);
  } else if (tool === 'shovel') {
    drawShovel(ctx, pos.x, pos.y, 1.1);
  } else if (tool === 'seed') {
    drawCropIcon(ctx, state.selected.seed, pos.x, pos.y, 12);
    ctx.strokeStyle = 'rgba(46,42,34,0.6)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, 16, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function overlayCard(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(46,42,34,0.55)';
  ctx.fillRect(0, 0, VIEW.W, VIEW.H);
  ctx.fillStyle = PALETTE.paper;
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  rr(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = PALETTE.panelLine;
  ctx.lineWidth = 1;
  ctx.stroke();
}

function bigButton(ctx, rect, label, sub) {
  ctx.fillStyle = PALETTE.terracotta;
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.terracottaDark;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, label, rect.x + rect.w / 2, rect.y + (sub ? 26 : 33), { size: 19, color: '#fff', align: 'center', weight: 700 });
  if (sub) text(ctx, sub, rect.x + rect.w / 2, rect.y + 44, { size: 11, color: '#ffd9c4', align: 'center' });
}

function drawTitle(ctx, state, layout, t) {
  overlayCard(ctx, 330, 130, 620, 440);
  drawLeafLogo(ctx, 640, 178, 22);
  text(ctx, 'Bloomstead', 640, 240, { size: 52, family: SERIF, weight: 700, align: 'center' });
  text(ctx, 'A cozy garden year', 640, 272, { size: 19, color: PALETTE.softInk, align: 'center', family: SERIF });
  const lines = [
    'Plant seeds, water the soil, and harvest before the year ends.',
    'Each crop has its season — plant what the season rewards.',
    'Aphids chew your crops. Rain is free water. Heat dries the soil.',
    'Earn 400 coins by the end of Day 12 to win the year.',
  ];
  lines.forEach((line, i) => text(ctx, line, 640, 318 + i * 26, { size: 14, color: PALETTE.ink, align: 'center' }));
  text(ctx, 'Mouse to plant, water and harvest · 1–6 seeds · W can · X shovel · Space ends the day', 640, 442, { size: 12, color: PALETTE.softInk, align: 'center' });
  bigButton(ctx, layout.startBtn, 'Start Planting', 'or press Enter');
  if (state.best > 0) {
    text(ctx, `Best year so far: ${state.best} coins earned`, 640, 580, { size: 13, color: PALETTE.softInk, align: 'center' });
  }
}

function drawDayEnd(ctx, state, layout) {
  const s = state.lastSummary || { harvested: state.dayHarvested, earned: state.dayEarned, coins: state.coins, day: state.day - 1 };
  overlayCard(ctx, 390, 150, 500, 360);
  text(ctx, `Day ${s.day} done`, 640, 210, { size: 34, family: SERIF, weight: 700, align: 'center' });
  text(ctx, `Harvested ${s.harvested} crop${s.harvested === 1 ? '' : 's'} · earned ${s.earned} coins`, 640, 252, { size: 16, align: 'center' });
  text(ctx, `You hold ${s.coins} coins · ${state.earned} earned toward the ${GOAL_EARNED} goal`, 640, 282, { size: 14, color: PALETTE.softInk, align: 'center' });
  const tomorrow = weatherForCalendar(state.day);
  text(ctx, `Tomorrow: ${WEATHERS[tomorrow].name} — ${WEATHERS[tomorrow].blurb}`, 640, 330, { size: 14, align: 'center' });
  weatherGlyph(ctx, tomorrow, 640, 368, 16, '#8a7a5c');
  bigButton(ctx, layout.continueBtn, 'Start Day ' + state.day, 'or press Enter');
}

function drawStar(ctx, x, y, r, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = filled ? PALETTE.gold : '#ddd2ba';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    const rad = i % 2 === 0 ? r : r * 0.45;
    ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawOver(ctx, state, layout) {
  const over = state.over || { win: false, stars: 0 };
  overlayCard(ctx, 360, 130, 560, 440);
  text(ctx, over.win ? 'A Fine Harvest Year' : 'The Year Ran Short', 640, 200, { size: 36, family: SERIF, weight: 700, align: 'center' });
  for (let i = 0; i < 3; i++) drawStar(ctx, 580 + i * 60, 250, 22, i < over.stars);
  text(ctx, over.win
    ? `You earned ${state.earned} coins — past the ${GOAL_EARNED} goal. The garden thanks you.`
    : `You earned ${state.earned} of ${GOAL_EARNED} coins. The soil keeps the score — plant bolder next year.`,
  640, 300, { size: 15, align: 'center' });
  const totalHarvest = Object.values(state.harvested).reduce((a, b) => a + b, 0);
  text(ctx, `${totalHarvest} crops picked · ${state.coins} coins in hand at year's end`, 640, 332, { size: 14, color: PALETTE.softInk, align: 'center' });
  const bestLine = state.best > 0 ? `Best year so far: ${state.best} coins earned` : 'Your first year is in the books.';
  text(ctx, bestLine, 640, 360, { size: 13, color: PALETTE.softInk, align: 'center' });
  bigButton(ctx, layout.restartBtn, 'Plant Again', 'or press R');
}

export function draw(ctx, state, layout, mouse, t) {
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(0, 0, VIEW.W, VIEW.H);
  drawTopBar(ctx, state, layout);
  drawCalendar(ctx, state);
  drawGarden(ctx, state, layout, t, mouse);
  drawRightPanel(ctx, state, layout, mouse);
  drawBottomBar(ctx, state, layout);
  drawFx(ctx, state);
  if (state.screen === 'title') drawTitle(ctx, state, layout, t);
  else if (state.screen === 'dayend') drawDayEnd(ctx, state, layout);
  else if (state.screen === 'over') drawOver(ctx, state, layout);
  drawCursor(ctx, state, layout, mouse, t);
}
