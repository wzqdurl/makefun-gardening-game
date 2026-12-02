// Bloomstead — how every crop looks at every stage.
// All art is drawn in code: no images, no sprites. Each crop has its own
// silhouette and fruit so it reads at a glance, even small on a plot.

import { CROPS } from './config.js';
import { stageOf } from './state.js';

function ellipse(ctx, x, y, rx, ry, rot, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function leaf(ctx, x, y, len, wid, angle, color) {
  ellipse(ctx, x + Math.cos(angle) * len * 0.45, y + Math.sin(angle) * len * 0.45, len / 2, wid / 2, angle, color);
}

function stem(ctx, x, y0, y1, color, width = 3) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y0);
  ctx.lineTo(x, y1);
  ctx.stroke();
}

// A seed: three little dots pressed into the soil.
function drawSeeds(ctx, cx, cy, crop) {
  ctx.fillStyle = '#5d4023';
  for (const [dx, dy] of [[-8, 2], [0, -3], [8, 3]]) {
    ctx.beginPath();
    ctx.arc(cx + dx, cy + dy, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = crop.leaf;
  ctx.beginPath();
  ctx.arc(cx, cy - 8, 2.5, 0, Math.PI * 2);
  ctx.fill();
}

// A sprout: two leaves reaching up.
function drawSprout(ctx, cx, cy, crop) {
  stem(ctx, cx, cy, cy - 14, crop.leaf, 3);
  leaf(ctx, cx, cy - 12, 16, 7, -0.7, crop.leaf);
  leaf(ctx, cx, cy - 12, 16, 7, -2.4, crop.leaf);
}

// The growing plant: leaves and stems, no fruit yet.
function drawGrowing(ctx, cx, cy, crop) {
  const s = crop.shape;
  if (s === 'head') {
    stem(ctx, cx, cy, cy - 42, crop.leaf, 4);
    leaf(ctx, cx, cy - 20, 22, 9, -0.6, crop.leaf);
    leaf(ctx, cx, cy - 30, 22, 9, -2.5, crop.leaf);
    ellipse(ctx, cx, cy - 48, 9, 9, 0, '#7fae4e');
    return;
  }
  if (s === 'biground') {
    leaf(ctx, cx - 12, cy - 8, 30, 13, -0.5, crop.leaf);
    leaf(ctx, cx + 12, cy - 8, 30, 13, -2.6, crop.leaf);
    leaf(ctx, cx, cy - 16, 30, 13, -1.57, crop.leaf);
    ellipse(ctx, cx, cy - 10, 7, 6, 0, '#7fae4e');
    return;
  }
  stem(ctx, cx, cy, cy - 26, crop.leaf, 3);
  leaf(ctx, cx, cy - 12, 24, 10, -0.6, crop.leaf);
  leaf(ctx, cx, cy - 12, 24, 10, -2.5, crop.leaf);
  leaf(ctx, cx, cy - 22, 20, 8, -1.57, crop.leaf);
  if (s === 'round' || s === 'berry') {
    ctx.fillStyle = '#f7e05c';
    for (const [dx, dy] of [[-9, -24], [9, -26], [0, -30]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, cy + dy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// The mature plant, fruit on show.
function drawMature(ctx, cx, cy, crop, t) {
  const s = crop.shape;
  const sway = Math.sin(t * 1.4 + cx * 0.05) * 1.5;
  if (s === 'head') {
    stem(ctx, cx, cy, cy - 52, crop.leaf, 5);
    leaf(ctx, cx, cy - 22, 24, 10, -0.6, crop.leaf);
    leaf(ctx, cx, cy - 34, 24, 10, -2.5, crop.leaf);
    ctx.save();
    ctx.translate(cx + sway, cy - 58);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.ellipse(Math.cos(a) * 13, Math.sin(a) * 13, 6, 3, a, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.fillStyle = '#8a5a1e';
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6e4525';
    for (const [dx, dy] of [[-3, -2], [3, 1], [0, 4], [-4, 3]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }
  if (s === 'biground') {
    leaf(ctx, cx - 16, cy - 10, 34, 14, -0.5, crop.leaf);
    leaf(ctx, cx + 16, cy - 10, 34, 14, -2.6, crop.leaf);
    leaf(ctx, cx, cy - 20, 32, 13, -1.57, crop.leaf);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(cx + sway, cy - 8, 22, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c96f1e';
    ctx.lineWidth = 2;
    for (const dx of [-9, 0, 9]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx, cy - 24);
      ctx.quadraticCurveTo(cx + dx * 1.4, cy - 8, cx + dx, cy + 8);
      ctx.stroke();
    }
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 24);
    ctx.quadraticCurveTo(cx + 4, cy - 32, cx + 10, cy - 30);
    ctx.stroke();
    return;
  }
  if (s === 'root') {
    stem(ctx, cx, cy, cy - 30, crop.leaf, 3);
    leaf(ctx, cx, cy - 14, 26, 10, -0.6, crop.leaf);
    leaf(ctx, cx, cy - 14, 26, 10, -2.5, crop.leaf);
    leaf(ctx, cx, cy - 24, 22, 9, -1.57, crop.leaf);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(cx + sway, cy + 2, 12, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.ellipse(cx + sway - 4, cy - 2, 4, 3, -0.5, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (s === 'ball') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(cx + sway, cy - 12, 24, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.leaf;
    for (const [dx, dy, r] of [[-14, -18, 0.5], [0, -24, 0], [14, -18, -0.5]]) {
      ellipse(ctx, cx + dx, cy + dy, 10, 5, r, crop.leaf);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - 16, cy - 8);
    ctx.quadraticCurveTo(cx, cy - 20, cx + 16, cy - 8);
    ctx.stroke();
    return;
  }
  if (s === 'berry') {
    stem(ctx, cx, cy, cy - 24, crop.leaf, 3);
    leaf(ctx, cx, cy - 10, 24, 10, -0.6, crop.leaf);
    leaf(ctx, cx, cy - 10, 24, 10, -2.5, crop.leaf);
    leaf(ctx, cx, cy - 20, 20, 8, -1.57, crop.leaf);
    ctx.fillStyle = crop.fruit;
    for (const [dx, dy] of [[-11, -6], [11, -8], [0, -2], [-5, -16], [7, -18]]) {
      ctx.beginPath();
      ctx.arc(cx + dx + sway * 0.4, cy + dy, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  // round (tomato)
  stem(ctx, cx, cy, cy - 34, crop.leaf, 4);
  leaf(ctx, cx, cy - 14, 24, 10, -0.6, crop.leaf);
  leaf(ctx, cx, cy - 14, 24, 10, -2.5, crop.leaf);
  leaf(ctx, cx, cy - 26, 20, 8, -1.57, crop.leaf);
  ctx.fillStyle = crop.fruit;
  for (const [dx, dy] of [[-10, -18], [10, -20], [0, -28], [-4, -8]]) {
    ctx.beginPath();
    ctx.arc(cx + dx + sway * 0.4, cy + dy, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(cx + dx + sway * 0.4 - 2, cy + dy - 2, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.fruit;
  }
}

// Draw one crop at a plot. cy is the soil line; the plant grows upward.
export function drawPlant(ctx, cropId, plot, cx, cy, t) {
  const crop = CROPS[cropId];
  const stage = stageOf(plot);
  ctx.save();
  if (plot.wilted) ctx.globalAlpha = 0.55;
  if (stage === 0) drawSeeds(ctx, cx, cy, crop);
  else if (stage === 1) drawSprout(ctx, cx, cy, crop);
  else if (stage === 2) drawGrowing(ctx, cx, cy, crop);
  else drawMature(ctx, cx, cy, crop, t);
  ctx.restore();
  if (plot.wilted) {
    ctx.strokeStyle = '#8a7a5c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 14, cy - 34);
    ctx.lineTo(cx + 14, cy - 34);
    ctx.stroke();
  }
}

// Small icon of the crop's fruit for shop cards and the harvest basket.
export function drawCropIcon(ctx, cropId, x, y, r) {
  const crop = CROPS[cropId];
  ctx.save();
  ctx.translate(x, y);
  if (crop.shape === 'head') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ctx.ellipse(Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7, r * 0.45, r * 0.2, a, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.fillStyle = '#8a5a1e';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.shape === 'biground') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * 0.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c96f1e';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.8);
    ctx.quadraticCurveTo(r * 0.2, 0, 0, r * 0.8);
    ctx.stroke();
  } else if (crop.shape === 'ball') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * 0.75, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.leaf;
    ellipse(ctx, 0, -r * 0.7, r * 0.5, r * 0.22, 0, crop.leaf);
  } else if (crop.shape === 'berry') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(-r * 0.35, r * 0.15, r * 0.5, 0, Math.PI * 2);
    ctx.arc(r * 0.4, -r * 0.1, r * 0.55, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.shape === 'root') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.6, r * 0.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.leaf;
    ellipse(ctx, 0, -r * 0.85, r * 0.5, r * 0.2, 0.4, crop.leaf);
    ellipse(ctx, 0, -r * 0.85, r * 0.5, r * 0.2, -0.4, crop.leaf);
  } else {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.75, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(-r * 0.25, -r * 0.25, r * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
