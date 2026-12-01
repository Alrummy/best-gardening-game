// Canvas 2D art and HUD for Sunpatch Garden. Everything is drawn by hand, no images.
import {
  COLORS, FONTS, CROPS, CROP_IDS, SEEDS, SEASONS, TOOLS, SEASON_LENGTH, ENERGY_MAX,
  GRID, UI, GARDEN_VIEW, FENCE, STAGE_NAMES, SEASON_CAL_CELL,
} from './config.js';

/* ------------------------------------------------------------------ tiny helpers */

function rr(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function fillRR(ctx, x, y, w, h, r, color) {
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = color;
  ctx.fill();
}

function strokeRR(ctx, x, y, w, h, r, color, width = 1) {
  rr(ctx, x, y, w, h, r);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function label(ctx, str, x, y, size = 14, color = COLORS.ink, align = 'left', font = FONTS.body, baseline = 'alphabetic', weight = 'normal') {
  ctx.save();
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(str, x, y);
  ctx.restore();
}

function coin(ctx, x, y, r = 8) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = '#f0c15a';
  ctx.fill();
  ctx.lineWidth = Math.max(1, r * 0.16);
  ctx.strokeStyle = '#a4741f';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, r * 0.62, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 246, 210, 0.65)';
  ctx.lineWidth = Math.max(0.8, r * 0.13);
  ctx.stroke();
  ctx.restore();
}

function sunIcon(ctx, x, y, r, color = '#e8bc4a') {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * (r + 3), Math.sin(a) * (r + 3));
    ctx.lineTo(Math.cos(a) * (r + 7), Math.sin(a) * (r + 7));
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function rainIcon(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#9fc7d8';
  ctx.beginPath();
  ctx.arc(-6, -2, 7, Math.PI * 0.8, Math.PI * 2.05);
  ctx.arc(3, -5, 9, Math.PI, Math.PI * 2.1);
  ctx.arc(10, -1, 6, Math.PI * 1.1, Math.PI * 2.2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6fa8c4';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-7 + i * 7, 6);
    ctx.lineTo(-9 + i * 7, 12);
    ctx.stroke();
  }
  ctx.restore();
}

function leafIcon(ctx, x, y, s = 1, color = COLORS.leafLight) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.quadraticCurveTo(-9, 0, 0, -9);
  ctx.quadraticCurveTo(9, 0, 0, 8);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = COLORS.leaf;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 7);
  ctx.lineTo(0, -6);
  ctx.stroke();
  ctx.restore();
}

function moonIcon(ctx, x, y, r) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, Math.PI * 0.42, Math.PI * 1.58, false);
  ctx.arc(x + r * 0.62, y, r * 0.96, Math.PI * 1.5, Math.PI * 0.5, true);
  ctx.closePath();
  ctx.fillStyle = '#f1e2b8';
  ctx.fill();
  ctx.restore();
}

/* ------------------------------------------------------------------ grass & scenery */

function drawGrass(ctx, world, x0, y0, w, h) {
  const g = ctx.createLinearGradient(x0, y0, x0 + w * 0.4, y0 + h);
  g.addColorStop(0, '#86b057');
  g.addColorStop(0.55, '#79a44c');
  g.addColorStop(1, '#6c9644');
  ctx.fillStyle = g;
  ctx.fillRect(x0, y0, w, h);

  // soft mown bands
  ctx.save();
  ctx.globalAlpha = 0.06;
  ctx.fillStyle = '#f5f0c8';
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.ellipse(x0 + 40 + i * 150, y0 + 60 + (i % 3) * 190, 120, 40, -0.12, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // speckles and blades
  ctx.save();
  for (const b of world.blades) {
    ctx.strokeStyle = b.tone ? 'rgba(54, 84, 34, 0.35)' : 'rgba(196, 222, 148, 0.42)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(b.x, b.y);
    ctx.quadraticCurveTo(b.x + b.lean, b.y - b.len * 0.6, b.x + b.lean * 1.6, b.y - b.len);
    ctx.stroke();
  }
  for (const f of world.flowers) {
    ctx.fillStyle = f.hue;
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(f.x + Math.cos(a) * f.s, f.y + Math.sin(a) * f.s, f.s * 0.85, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#f7edb8';
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.s * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawFence(ctx) {
  const { x, y, w, h } = FENCE;
  ctx.save();
  // shadow
  ctx.fillStyle = 'rgba(40, 30, 16, 0.14)';
  ctx.fillRect(x + 4, y + 8, w, h);

  const post = (px, py) => {
    ctx.fillStyle = COLORS.woodDark;
    rr(ctx, px - 5, py - 20, 10, 26, 3);
    ctx.fill();
    ctx.fillStyle = COLORS.wood;
    rr(ctx, px - 3, py - 19, 6, 23, 2);
    ctx.fill();
    ctx.fillStyle = COLORS.woodLight;
    ctx.fillRect(px - 2, py - 18, 2, 15);
    ctx.fillStyle = '#3e2917';
    ctx.beginPath();
    ctx.arc(px, py - 12, 1.6, 0, Math.PI * 2);
    ctx.fill();
  };

  // rails
  const rail = (rx, ry, rw, rh) => {
    ctx.fillStyle = COLORS.woodDark;
    rr(ctx, rx, ry + 4, rw, rh, 2);
    ctx.fill();
    ctx.fillStyle = COLORS.wood;
    rr(ctx, rx, ry, rw, rh, 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(235, 205, 160, 0.3)';
    ctx.fillRect(rx + 2, ry + 1, rw - 4, 2);
  };
  rail(x, y + 20, w, 7);
  rail(x, y - 2, w, 7);
  rail(x, y + h - 24, w, 7);
  rail(x, y + h - 2, w, 7);
  rail(x - 4, y + 20, 7, h - 40);
  rail(x + w - 3, y + 20, 7, h - 40);
  rail(x + 14, y + 20, 7, h - 40);
  rail(x + 38, y + 20, 7, h - 40);
  rail(x + w - 38, y + 20, 7, h - 40);
  rail(x + w - 14, y + 20, 7, h - 40);

  for (let px = x; px <= x + w; px += 78) {
    post(px, y + 2);
    post(px, y + h + 2);
  }
  for (let py = y + 44; py < y + h - 12; py += 74) {
    post(x + 2, py);
    post(x + w + 2, py);
  }
  // little gate at the bottom
  ctx.fillStyle = COLORS.wood;
  rr(ctx, x + 338, y + h - 30, 92, 40, 3);
  ctx.fill();
  ctx.strokeStyle = COLORS.woodDark;
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 348 + i * 22, y + h - 24);
    ctx.lineTo(x + 348 + i * 22, y + h + 2);
    ctx.stroke();
  }
  ctx.restore();
}

/* ------------------------------------------------------------------ crops */

function leaf(ctx, x, y, rx, ry, rot, fill, stroke = 'rgba(38, 66, 26, 0.55)') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.3;
  ctx.stroke();
  ctx.restore();
}

function stem(ctx, x, y, h, width = 2.6, color = '#4c7a34') {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 2, y - h * 0.55, x + 1, y - h);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function seedMound(ctx, base) {
  ctx.beginPath();
  ctx.ellipse(0, -2, 13, 4.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(64, 44, 27, 0.55)';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -4, 6, 3, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#3f7a38';
  ctx.fill();
  leaf(ctx, -4, -6, 4, 2.4, -0.6, '#7fb356');
  leaf(ctx, 4, -6, 4, 2.4, 0.6, '#6ca347');
}

function tomatoArt(ctx, stage, t, jitter) {
  const sway = Math.sin(t * 1.6 + jitter) * 1.6;
  if (stage === 0) { seedMound(ctx); return; }
  const h = stage === 1 ? 13 : stage === 2 ? 22 : stage === 3 ? 28 : 31;
  stem(ctx, 0, 0, h, 2.8);
  const leafTone = '#5e9440';
  leaf(ctx, -7, -h * 0.45, 8, 4, -0.5, leafTone);
  leaf(ctx, 7, -h * 0.55, 8, 4, 0.55, '#6da34a');
  if (stage >= 2) {
    leaf(ctx, -11, -h * 0.7, 9, 4.5, -0.85, '#679c45');
    leaf(ctx, 11, -h * 0.78, 9, 4.5, 0.85, '#5b8f3d');
    stem(ctx, -4, -12, h * 0.45, 2, '#588b3a');
    stem(ctx, 5, -10, h * 0.4, 2, '#588b3a');
  }
  if (stage === 3) {
    for (let i = 0; i < 4; i++) {
      const fx = [-9, 6, -2, 10][i];
      const fy = -h - 3 + [4, 2, 8, 9][i];
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2 + i;
        ctx.beginPath();
        ctx.arc(fx + Math.cos(a) * 3, fy + Math.sin(a) * 3, 2, 0, Math.PI * 2);
        ctx.fillStyle = '#f4d55e';
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(fx, fy, 1.5, 0, Math.PI * 2);
      ctx.fillStyle = '#b57a26';
      ctx.fill();
    }
  }
  if (stage === 4) {
    const fruits = [[-9, -18, 6.5], [7, -15, 7.5], [0, -9, 6], [10, -26, 5]];
    for (const [fx, fy, r] of fruits) {
      ctx.beginPath();
      ctx.arc(fx + sway * 0.3, fy, r, 0, Math.PI * 2);
      ctx.fillStyle = '#c94f3a';
      ctx.fill();
      ctx.strokeStyle = '#93301f';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(fx - r * 0.3 + sway * 0.3, fy - r * 0.35, r * 0.28, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 220, 195, 0.75)';
      ctx.fill();
      ctx.strokeStyle = '#3e7030';
      ctx.lineWidth = 1.2;
      for (let s = 0; s < 5; s++) {
        const a = (s / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(fx, fy - r * 0.75);
        ctx.lineTo(fx + Math.cos(a) * r * 0.55, fy - r * 0.75 + Math.sin(a) * r * 0.4);
        ctx.stroke();
      }
    }
  }
}

function carrotArt(ctx, stage, t, jitter) {
  const sway = Math.sin(t * 1.4 + jitter) * 2;
  if (stage === 0) { seedMound(ctx); return; }
  const fronds = stage === 1 ? 3 : stage === 2 ? 5 : stage === 3 ? 7 : 9;
  const len = 10 + stage * 4;
  for (let i = 0; i < fronds; i++) {
    const a = -Math.PI / 2 + (i - (fronds - 1) / 2) * 0.3;
    const tipX = Math.cos(a) * len + sway;
    const tipY = Math.sin(a) * len;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(tipX * 0.4, tipY * 0.6, tipX, tipY);
    ctx.strokeStyle = i % 2 ? '#4f8a37' : '#639c43';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.stroke();
    for (let k = 1; k <= 2; k++) {
      const px = (tipX * k) / 3;
      const py = (tipY * k) / 3;
      leaf(ctx, px, py, 4.5, 1.6, a + (k % 2 ? 0.8 : -0.8), '#6aa848');
    }
  }
  if (stage === 4) {
    ctx.save();
    ctx.translate(0, -2);
    ctx.beginPath();
    ctx.moveTo(-5, -4);
    ctx.quadraticCurveTo(-8, 5, 0, 10);
    ctx.quadraticCurveTo(8, 5, 5, -4);
    ctx.closePath();
    ctx.fillStyle = '#d97a2f';
    ctx.fill();
    ctx.strokeStyle = '#9c4f17';
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 214, 160, 0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-2, -1);
    ctx.lineTo(-2, 5);
    ctx.stroke();
    ctx.restore();
  }
}

function pumpkinArt(ctx, stage, t, jitter) {
  const sway = Math.sin(t * 1.2 + jitter) * 1.5;
  if (stage === 0) { seedMound(ctx); return; }
  // vine
  ctx.beginPath();
  ctx.moveTo(-12, 0);
  ctx.quadraticCurveTo(0, -8 - stage * 2, 16, -2);
  ctx.strokeStyle = '#4d7e34';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  const leaves = stage === 1 ? 2 : stage === 2 ? 4 : 5;
  for (let i = 0; i < leaves; i++) {
    const lx = -10 + i * 7 + sway * 0.2;
    const ly = -6 - (i % 2) * 8 - stage * 2;
    leaf(ctx, lx, ly, 8, 5.5, (i % 2 ? 0.5 : -0.4), i % 2 ? '#5b9139' : '#4f8232');
  }
  if (stage === 3) {
    for (let p = 0; p < 6; p++) {
      const a = (p / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(10 + Math.cos(a) * 6, -16 + Math.sin(a) * 3.4, 4.5, 2.6, a, 0, Math.PI * 2);
      ctx.fillStyle = '#f0c447';
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(10, -16, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = '#b9802b';
    ctx.fill();
  }
  if (stage === 4) {
    ctx.save();
    ctx.translate(0, -14 + sway * 0.2);
    ctx.beginPath();
    ctx.ellipse(0, 0, 21, 15, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#e08a2e';
    ctx.fill();
    ctx.strokeStyle = '#9f541c';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(150, 76, 22, 0.55)';
    ctx.lineWidth = 1.4;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.ellipse(i * 7, 0, 5, 14, 0, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255, 214, 150, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-7, -4, 8, 3.6, 5.1);
    ctx.stroke();
    ctx.fillStyle = '#54702f';
    rr(ctx, -3, -22, 6, 10, 2);
    ctx.fill();
    ctx.restore();
  }
}

function sunflowerArt(ctx, stage, t, jitter) {
  const sway = Math.sin(t * 1.1 + jitter) * 2.4;
  if (stage === 0) { seedMound(ctx); return; }
  const h = stage === 1 ? 14 : stage === 2 ? 24 : stage === 3 ? 34 : 44;
  stem(ctx, 0, 0, h, stage >= 3 ? 3 : 2.2, '#4d7f34');
  leaf(ctx, -6, -h * 0.35, 7, 3.6, -0.6, '#5f9540');
  leaf(ctx, 6, -h * 0.5, 8, 4, 0.65, '#6aa348');
  if (stage >= 2) {
    leaf(ctx, -8, -h * 0.62, 8, 4, -0.8, '#588c3b');
    leaf(ctx, 8, -h * 0.72, 8.5, 4, 0.8, '#639b43');
  }
  const hx = sway;
  const hy = -h - 6;
  if (stage === 3) {
    ctx.beginPath();
    ctx.ellipse(hx, hy, 7, 9, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#6f9a3e';
    ctx.fill();
    ctx.strokeStyle = '#4b7130';
    ctx.lineWidth = 1.3;
    ctx.stroke();
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(hx - 6 + i * 3, hy - 7);
      ctx.lineTo(hx - 4 + i * 3, hy + 7);
      ctx.strokeStyle = 'rgba(60, 96, 36, 0.5)';
      ctx.stroke();
    }
  }
  if (stage === 4) {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(sway * 0.012);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 11, Math.sin(a) * 11, 7, 3.6, a, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 ? '#f0c73f' : '#e8b92f';
      ctx.fill();
      ctx.strokeStyle = 'rgba(160, 116, 20, 0.4)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#7a5228';
    ctx.fill();
    ctx.strokeStyle = '#5a3a1a';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = 'rgba(226, 196, 130, 0.55)';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 4.4, Math.sin(a) * 4.4, 1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function berryArt(ctx, stage, t, jitter) {
  const sway = Math.sin(t * 1.5 + jitter) * 1.4;
  if (stage === 0) { seedMound(ctx); return; }
  const r = stage === 1 ? 6 : stage === 2 ? 10 : stage === 3 ? 13 : 14;
  const bush = [[-8, -8], [8, -9], [0, -15], [0, -7]];
  for (let i = 0; i < bush.length; i++) {
    const [bx, by] = bush[i];
    if (stage === 1 && i > 1) continue;
    ctx.beginPath();
    ctx.arc(bx + sway * 0.3, by - r * 0.15, r * 0.78, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 ? '#4f8236' : '#5d9440';
    ctx.fill();
    ctx.strokeStyle = 'rgba(40, 70, 26, 0.4)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  if (stage === 3) {
    for (let i = 0; i < 6; i++) {
      const fx = -10 + (i % 3) * 9;
      const fy = -18 + Math.floor(i / 3) * 7;
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(fx + Math.cos(a) * 2, fy + Math.sin(a) * 2, 1.7, 0, Math.PI * 2);
        ctx.fillStyle = '#f5ecd0';
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(fx, fy, 1.2, 0, Math.PI * 2);
      ctx.fillStyle = '#c9a23c';
      ctx.fill();
    }
  }
  if (stage === 4) {
    const berries = [[-11, -9], [-4, -17], [5, -14], [11, -6], [-1, -6], [8, -21], [-8, -21]];
    for (let i = 0; i < berries.length; i++) {
      const [bx, by] = berries[i];
      ctx.beginPath();
      ctx.arc(bx + sway * 0.25, by, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = i % 3 === 0 ? '#8a4a7c' : '#b2475e';
      ctx.fill();
      ctx.strokeStyle = '#6a2f42';
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(bx - 1 + sway * 0.25, by - 1.1, 0.9, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 226, 226, 0.7)';
      ctx.fill();
    }
  }
}

function herbArt(ctx, stage, t, jitter) {
  const sway = Math.sin(t * 1.8 + jitter) * 1.2;
  if (stage === 0) { seedMound(ctx); return; }
  const count = stage === 1 ? 4 : stage === 2 ? 7 : stage === 3 ? 10 : 12;
  const size = stage === 1 ? 5 : stage === 2 ? 7 : stage === 3 ? 8 : 9;
  for (let i = 0; i < count; i++) {
    const a = -Math.PI / 2 + (i - (count - 1) / 2) * 0.28;
    const dist = stage === 1 ? 4 : 6 + (i % 3) * 2.4;
    const x = Math.cos(a) * dist + sway;
    const y = Math.sin(a) * dist * 1.15 - 2;
    leaf(ctx, x, y, size, size * 0.52, a + Math.PI / 2, i % 2 ? '#5b9640' : '#6ba94a');
  }
  if (stage >= 3) {
    for (let i = 0; i < 5; i++) {
      const fx = -8 + i * 4;
      const fy = -14 - (i % 2) * 4;
      for (let p = 0; p < 4; p++) {
        const a = (p / 4) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(fx + Math.cos(a) * 1.6, fy + Math.sin(a) * 1.6, 1.2, 0, Math.PI * 2);
        ctx.fillStyle = '#f6efd4';
        ctx.fill();
      }
    }
  }
}

const CROP_ART = {
  tomato: tomatoArt,
  carrot: carrotArt,
  pumpkin: pumpkinArt,
  sunflower: sunflowerArt,
  berry: berryArt,
  herb: herbArt,
};

export function drawCrop(ctx, id, stage, x, y, scale = 1, time = 0, jitter = 0) {
  const art = CROP_ART[id];
  if (!art) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.ellipse(0, 1, 18 * scale, 5 * scale, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(50, 34, 20, 0.16)';
  ctx.fill();
  art(ctx, stage, time, jitter);
  ctx.restore();
}

/* ------------------------------------------------------------------ beds */

function drawBed(ctx, bed, world) {
  const { x, y, w, h } = bed;
  const t = world.time;
  ctx.save();

  // soft ground shadow
  fillRR(ctx, x + 2, y + 5, w, h, 12, 'rgba(40, 28, 16, 0.14)');

  if (!bed.tilled) {
    // rough grassy patch, noticeably wilder than soil
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, '#79a24b');
    g.addColorStop(1, '#6a9140');
    fillRR(ctx, x, y, w, h, 11, g);
    strokeRR(ctx, x, y, w, h, 11, 'rgba(58, 92, 36, 0.55)', 2);
    ctx.save();
    ctx.globalAlpha = 0.8;
    for (let i = 0; i < 26; i++) {
      const gx = x + 8 + ((i * 37 + bed.id * 13) % (w - 16));
      const gy = y + 10 + ((i * 53 + bed.id * 29) % (h - 18));
      ctx.strokeStyle = i % 3 ? 'rgba(58, 96, 34, 0.45)' : 'rgba(180, 210, 130, 0.4)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.quadraticCurveTo(gx + 2, gy - 5, gx + 4, gy - 8);
      ctx.stroke();
    }
    ctx.restore();
    // a few pebbles to invite tilling
    ctx.fillStyle = 'rgba(120, 120, 100, 0.5)';
    ctx.beginPath();
    ctx.arc(x + w * 0.3, y + h * 0.7, 2.5, 0, Math.PI * 2);
    ctx.arc(x + w * 0.7, y + h * 0.35, 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const wet = bed.water > 55;
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, wet ? COLORS.soilWetLight : COLORS.soilLight);
    g.addColorStop(1, wet ? COLORS.soilWet : COLORS.soil);
    fillRR(ctx, x, y, w, h, 10, g);
    // rim
    strokeRR(ctx, x + 1, y + 1, w - 2, h - 2, 9, 'rgba(58, 38, 22, 0.65)', 2.4);
    ctx.save();
    ctx.beginPath();
    rr(ctx, x + 4, y + 4, w - 8, h - 8, 8);
    ctx.clip();
    // furrows
    for (let i = 0; i < 4; i++) {
      const fy = y + 20 + i * 20;
      ctx.beginPath();
      ctx.moveTo(x + 10, fy);
      ctx.quadraticCurveTo(x + w / 2, fy + 4, x + w - 10, fy - 1);
      ctx.strokeStyle = wet ? 'rgba(38, 24, 14, 0.5)' : 'rgba(74, 48, 28, 0.45)';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + 12, fy - 2);
      ctx.quadraticCurveTo(x + w / 2, fy + 2, x + w - 12, fy - 3);
      ctx.strokeStyle = wet ? 'rgba(112, 82, 56, 0.28)' : 'rgba(190, 145, 98, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    // crumbs
    for (let i = 0; i < 14; i++) {
      const cx = x + 10 + ((i * 41 + bed.id * 17) % (w - 20));
      const cy = y + 12 + ((i * 61 + bed.id * 11) % (h - 22));
      ctx.fillStyle = i % 2 ? 'rgba(52, 34, 20, 0.3)' : 'rgba(196, 152, 104, 0.35)';
      ctx.beginPath();
      ctx.arc(cx, cy, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
    if (wet) {
      // damp sheen
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = COLORS.waterLight;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.ellipse(x + 28 + i * 34, y + 42 + (i % 2) * 26, 17, 4, -0.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  // water gauge: three little drops, bottom left
  if (bed.tilled) {
    const ratio = bed.water / 100;
    ctx.save();
    ctx.globalAlpha = 0.9;
    for (let i = 0; i < 3; i++) {
      const dx = x + 13 + i * 8;
      const dy = y + h - 11;
      ctx.beginPath();
      ctx.arc(dx, dy, 3.2, 0, Math.PI * 2);
      if (i / 3 < ratio) {
        ctx.fillStyle = '#8cc6dd';
      } else {
        ctx.fillStyle = 'rgba(70, 50, 34, 0.35)';
      }
      ctx.fill();
    }
    ctx.restore();
  }

  if (bed.crop) {
    const crop = CROPS[bed.crop];
    const perStage = crop.growthDays / 4;
    const grow = Math.max(0, Math.min(1, (bed.growth % perStage) / perStage));
    const stageScale = 0.9 + grow * 0.08;
    drawCrop(ctx, bed.crop, bed.stage, x + w / 2, y + h - 18, stageScale, t, bed.jitter * 3);
    if (bed.stage === 4) {
      ctx.save();
      ctx.globalAlpha = 0.35 + Math.sin(t * 2 + bed.wobble) * 0.12;
      ctx.strokeStyle = '#f6d878';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(bed.cx, bed.cy + 2, 28, 19, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  ctx.restore();
}

function drawBedHighlight(ctx, bed, world, strong = false) {
  const t = world.time;
  const pulse = 0.5 + 0.5 * Math.sin(t * 4);
  ctx.save();
  ctx.strokeStyle = strong ? '#f7db86' : `rgba(247, 219, 134, ${0.55 + pulse * 0.35})`;
  ctx.lineWidth = strong ? 2.6 : 2;
  ctx.setLineDash(strong ? [] : [7, 5]);
  rr(ctx, bed.x - 3, bed.y - 3, bed.w + 6, bed.h + 6, 13);
  ctx.stroke();
  ctx.setLineDash([]);
  // corner ticks
  ctx.strokeStyle = '#fff2c8';
  ctx.lineWidth = 3;
  const c = 12;
  const corners = [
    [bed.x - 3, bed.y - 3, 1, 1], [bed.x + bed.w + 3, bed.y - 3, -1, 1],
    [bed.x - 3, bed.y + bed.h + 3, 1, -1], [bed.x + bed.w + 3, bed.y + bed.h + 3, -1, -1],
  ];
  for (const [cx, cy, sx, sy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx + sx * c, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + sy * c);
    ctx.stroke();
  }
  ctx.restore();
}

/* ------------------------------------------------------------------ gardener */

function drawHoe(ctx, x, y, s = 1, angle = -0.55) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(angle);
  ctx.strokeStyle = '#8a5f38';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.lineTo(0, -30);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(240, 210, 160, 0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-1, 8);
  ctx.lineTo(-1, -28);
  ctx.stroke();
  ctx.fillStyle = '#9aa3a7';
  ctx.beginPath();
  ctx.moveTo(-6, -30);
  ctx.lineTo(7, -30);
  ctx.lineTo(9, -22);
  ctx.lineTo(-9, -22);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5c666a';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
}

function drawCan(ctx, x, y, s = 1, tilt = 0, pouring = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(tilt);
  // handle
  ctx.strokeStyle = '#5c7f8c';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(-2, -9, 7, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();
  // body
  ctx.fillStyle = '#7fa8b8';
  rr(ctx, -11, -8, 22, 16, 4);
  ctx.fill();
  ctx.strokeStyle = '#4f7280';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = 'rgba(220, 244, 250, 0.5)';
  rr(ctx, -8, -6, 5, 12, 2);
  ctx.fill();
  // spout
  ctx.strokeStyle = '#5c7f8c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-10, -2);
  ctx.lineTo(-24, -12);
  ctx.stroke();
  ctx.fillStyle = '#6f96a6';
  ctx.beginPath();
  ctx.ellipse(-25, -13, 4.5, 3, -0.5, 0, Math.PI * 2);
  ctx.fill();
  if (pouring) {
    ctx.strokeStyle = 'rgba(160, 214, 236, 0.85)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-26, -12 + i * 2);
      ctx.quadraticCurveTo(-30, -2 + i * 3, -28, 8 + i * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawSeedPouch(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#d8bd8a';
  ctx.beginPath();
  ctx.moveTo(-8, -8);
  ctx.quadraticCurveTo(-11, 6, 0, 8);
  ctx.quadraticCurveTo(11, 6, 8, -8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#96763f';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.strokeStyle = '#8a6a35';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-7, -7);
  ctx.quadraticCurveTo(0, -4, 7, -7);
  ctx.stroke();
  ctx.fillStyle = '#5f8f3e';
  ctx.beginPath();
  ctx.ellipse(3, -10, 3.4, 1.8, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-2, -12, 3, 1.6, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3f2c19';
  ctx.beginPath();
  ctx.arc(-3, 1, 1.3, 0, Math.PI * 2);
  ctx.arc(2, 3, 1.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBasket(ctx, x, y, s = 1, full = true) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#b5854f';
  ctx.beginPath();
  ctx.moveTo(-14, -8);
  ctx.quadraticCurveTo(-16, 10, 0, 11);
  ctx.quadraticCurveTo(16, 10, 14, -8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7d5528';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(96, 64, 30, 0.55)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-12 + i * 8, -6);
    ctx.lineTo(-9 + i * 6, 9);
    ctx.stroke();
  }
  ctx.strokeStyle = '#8a5f30';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -7, 13, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  if (full) {
    const produce = ['#c94f3a', '#e08a2e', '#e8b92f', '#9a5a8c'];
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(-8 + i * 5.4, -7 - (i % 2) * 3, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = produce[i];
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawToolIcon(ctx, tool, x, y, s = 1) {
  if (tool === 'hoe') drawHoe(ctx, x, y, s, -0.65);
  else if (tool === 'seeds') drawSeedPouch(ctx, x, y, s);
  else if (tool === 'water') drawCan(ctx, x, y, s, 0);
  else drawBasket(ctx, x, y, s, true);
}

function drawPlayer(ctx, world) {
  const p = world.player;
  const t = world.time;
  const bob = p.moving ? Math.sin(p.walkPhase) * 1.6 : Math.sin(t * 2.2) * 0.6;
  const step = p.moving ? Math.sin(p.walkPhase) * 3 : 0;
  const flip = p.facing === 'left' ? -1 : 1;
  const back = p.facing === 'up';

  ctx.save();
  ctx.translate(p.x, p.y);

  // shadow
  ctx.beginPath();
  ctx.ellipse(0, 2, 18, 6, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(40, 28, 16, 0.28)';
  ctx.fill();

  // legs
  ctx.strokeStyle = '#3f4a63';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -22);
  ctx.lineTo(-6 + step * 0.5, -4);
  ctx.moveTo(6, -22);
  ctx.lineTo(6 - step * 0.5, -4);
  ctx.stroke();
  // boots
  ctx.fillStyle = '#4b3624';
  ctx.beginPath();
  ctx.ellipse(-7 + step * 0.5, -2, 6, 3.4, 0, 0, Math.PI * 2);
  ctx.ellipse(7 - step * 0.5, -2, 6, 3.4, 0, 0, Math.PI * 2);
  ctx.fill();

  const bodyY = -46 + bob;

  // torso overalls
  ctx.fillStyle = '#6f8fa8';
  rr(ctx, -13, bodyY, 26, 25, 8);
  ctx.fill();
  ctx.strokeStyle = '#47627a';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  // straps and pocket
  ctx.strokeStyle = '#58768e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-8, bodyY + 1);
  ctx.lineTo(-5, bodyY + 12);
  ctx.moveTo(8, bodyY + 1);
  ctx.lineTo(5, bodyY + 12);
  ctx.stroke();
  ctx.fillStyle = '#82a1b8';
  rr(ctx, -6, bodyY + 13, 12, 7, 2);
  ctx.fill();
  // shirt sleeves — small caps that stay attached to the torso
  ctx.fillStyle = '#efe1bd';
  ctx.beginPath();
  ctx.arc(-12, bodyY + 9, 4.6, 0, Math.PI * 2);
  ctx.arc(12, bodyY + 9, 4.6, 0, Math.PI * 2);
  ctx.fill();

  // arms
  ctx.strokeStyle = '#e8bd93';
  ctx.lineWidth = 4.4;
  ctx.lineCap = 'round';
  const armY = bodyY + 9;
  const toolSide = 19;
  let handL = { x: -15, y: armY + 9 + step * 0.2 };
  let handR = { x: 15, y: armY + 8 - step * 0.2 };
  if (p.tool === 'water' && p.watering > 0) {
    handL = { x: -17, y: armY + 5 };
    handR = { x: 18, y: armY + 4 };
  }
  ctx.beginPath();
  ctx.moveTo(-10, armY);
  ctx.lineTo(handL.x, handL.y);
  ctx.moveTo(10, armY);
  ctx.lineTo(handR.x, handR.y);
  ctx.stroke();
  ctx.fillStyle = '#e8bd93';
  ctx.strokeStyle = '#c99468';
  ctx.lineWidth = 1;
  for (const h of [handL, handR]) {
    ctx.beginPath();
    ctx.arc(h.x, h.y, 2.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // head
  const headY = bodyY - 10;
  ctx.beginPath();
  ctx.arc(0, headY, 11, 0, Math.PI * 2);
  ctx.fillStyle = back ? '#7d5a3c' : '#eec199';
  ctx.fill();
  ctx.strokeStyle = '#b6845c';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  if (!back) {
    // eyes
    ctx.fillStyle = '#3a2a1d';
    ctx.beginPath();
    ctx.arc(-3.6, headY + 1, 1.5, 0, Math.PI * 2);
    ctx.arc(3.6, headY + 1, 1.5, 0, Math.PI * 2);
    ctx.fill();
    // cheeks
    ctx.fillStyle = 'rgba(214, 132, 112, 0.5)';
    ctx.beginPath();
    ctx.arc(-6.5, headY + 4.5, 2, 0, Math.PI * 2);
    ctx.arc(6.5, headY + 4.5, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // hair
  ctx.fillStyle = '#5d402a';
  ctx.beginPath();
  ctx.arc(0, headY - 2, 11, Math.PI * 1.05, Math.PI * 1.95);
  ctx.fill();

  // straw hat
  ctx.fillStyle = '#d9b768';
  ctx.beginPath();
  ctx.ellipse(0, headY - 8, 20, 6.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a5833d';
  ctx.lineWidth = 1.3;
  ctx.stroke();
  ctx.fillStyle = '#e3c67c';
  ctx.beginPath();
  ctx.ellipse(0, headY - 13, 11, 8, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a5833d';
  ctx.stroke();
  ctx.fillStyle = '#6c8b52';
  rr(ctx, -11, headY - 12, 22, 3.4, 1.6);
  ctx.fill();

  // held tool
  const handX = flip * 19;
  const handY = bodyY + 15;
  if (p.tool === 'hoe') drawHoe(ctx, handX, handY - 6, 0.72, flip * 0.25);
  else if (p.tool === 'seeds') drawSeedPouch(ctx, handX, handY - 2, 0.85);
  else if (p.tool === 'harvest') drawBasket(ctx, handX + flip * 2, handY - 1, 0.8, true);
  else if (p.tool === 'water') drawCan(ctx, handX + flip * 3, handY - 2, 0.86, p.watering > 0 ? flip * 0.45 : flip * 0.06, p.watering > 0);

  // pouring stream from the can down onto the soil
  if (p.tool === 'water' && p.watering > 0) {
    const sx = handX + flip * 4;
    const sy = handY - 3;
    const tx = handX + flip * 11;
    const ty = 1;
    ctx.save();
    ctx.strokeStyle = 'rgba(164, 217, 238, 0.85)';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(sx + flip * i * 1.6, sy);
      ctx.quadraticCurveTo(sx + flip * 12, sy + 12 + i, tx + flip * i * 2.2, ty - i * 2);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(176, 224, 242, 0.9)';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.ellipse(tx + flip * (i - 3) * 2.4, ty - 1 + (i % 2), 2.2, 1.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore();
}

/* ------------------------------------------------------------------ weather */

function drawRain(ctx, world) {
  const { x, y, w, h } = GARDEN_VIEW;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.strokeStyle = 'rgba(206, 230, 242, 0.5)';
  ctx.lineWidth = 1.4;
  const span = h + 40;
  for (const d of world.rainDrops) {
    const yy = y - 20 + ((d.y - y + 20 + world.time * d.speed) % span);
    ctx.beginPath();
    ctx.moveTo(d.x, yy);
    ctx.lineTo(d.x - 2, yy + d.len);
    ctx.stroke();
  }
  // puddle shine on the path
  ctx.globalAlpha = 0.32;
  for (const p of world.puddles) {
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#a8d4e6';
    ctx.fill();
  }
  ctx.restore();
}

function drawButterflies(ctx, world) {
  const t = world.time;
  for (const b of world.butterflies) {
    const x = b.x + Math.sin(t * 0.6 + b.phase) * 34;
    const y = b.y + Math.cos(t * 0.9 + b.phase) * 16;
    const flap = Math.abs(Math.sin(t * 8 + b.phase));
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = b.hue;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.ellipse(-4, 0, 4.5, 2.2 + flap * 2, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(4, 0, 4.5, 2.2 + flap * 2, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5a4a28';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.lineTo(0, 3);
    ctx.stroke();
    ctx.restore();
  }
}

/* ------------------------------------------------------------------ world layer */

function drawWorld(ctx, world) {
  const { x: vx, y: vy, w: vw, h: vh } = GARDEN_VIEW;
  const cam = world.camera;
  const cx = vx + vw / 2;
  const cy = vy + vh / 2;

  ctx.save();
  ctx.beginPath();
  ctx.rect(vx, vy, vw, vh);
  ctx.clip();
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.x, -cam.y);

  drawGrass(ctx, world, 0, 0, 1280, 720);
  drawFence(ctx);

  for (const bed of world.beds) drawBed(ctx, bed, world);

  const hover = world.hoverBed;
  if (hover && world.screen === 'playing') drawBedHighlight(ctx, hover, world, false);
  if (world.highlightBed) {
    drawBedHighlight(ctx, world.highlightBed, world, true);
  }

  drawPlayer(ctx, world);

  // particles above everything in the garden
  for (const p of world.particles) {
    const a = Math.max(0, Math.min(1, p.life / p.maxLife));
    if (p.type === 'drop') {
      ctx.globalAlpha = a * 0.9;
      ctx.fillStyle = '#9ed4ea';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.size * 0.7, p.size * 1.25, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.type === 'spark') {
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color ?? '#f2cf67';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.globalAlpha = a * 0.8;
      ctx.fillStyle = p.color ?? '#8b6642';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  ctx.restore();

  if (world.highlightBed) drawHighlightTag(ctx, world, world.highlightBed);
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.rect(vx, vy, vw, vh);
  ctx.clip();
  ctx.fillStyle = world.season.tint;
  ctx.fillRect(vx, vy, vw, vh);
  if (world.weather === 'sunny') {
    const g = ctx.createRadialGradient(760, 100, 20, 760, 100, 520);
    g.addColorStop(0, 'rgba(255, 232, 160, 0.16)');
    g.addColorStop(1, 'rgba(255, 232, 160, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(vx, vy, vw, vh);
    drawButterflies(ctx, world);
  } else {
    ctx.fillStyle = 'rgba(50, 70, 84, 0.14)';
    ctx.fillRect(vx, vy, vw, vh);
    drawRain(ctx, world);
  }
  ctx.restore();

  // garden edge vignette so the fence sits in the scene
  ctx.save();
  ctx.beginPath();
  ctx.rect(vx, vy, vw, vh);
  ctx.clip();
  const edge = ctx.createLinearGradient(0, vy, 0, vy + 40);
  edge.addColorStop(0, 'rgba(32, 22, 12, 0.22)');
  edge.addColorStop(1, 'rgba(32, 22, 12, 0)');
  ctx.fillStyle = edge;
  ctx.fillRect(vx, vy, vw, 40);
  ctx.restore();
}

function drawHighlightTag(ctx, world, bed) {
  const t = world.time;
  const crop = CROPS[bed.crop];
  if (!crop) return;
  const text = `${crop.name} · ${STAGE_NAMES[bed.stage]} — press Space`;
  const cam = world.camera;
  const centreX = GARDEN_VIEW.x + GARDEN_VIEW.w / 2;
  const centreY = GARDEN_VIEW.y + GARDEN_VIEW.h / 2;
  const sx = centreX + (bed.cx - cam.x) * cam.zoom;
  const topY = centreY + (bed.y - cam.y) * cam.zoom;
  const bottomY = centreY + (bed.y + bed.h - cam.y) * cam.zoom;
  ctx.save();
  ctx.font = `600 14px ${FONTS.body}`;
  const tw = ctx.measureText(text).width;
  const w = tw + 28;
  const h = 30;
  const x = Math.max(GARDEN_VIEW.x + 8, Math.min(sx - w / 2, GARDEN_VIEW.x + GARDEN_VIEW.w - w - 8));
  let y = topY - 44;
  let below = false;
  if (y < GARDEN_VIEW.y + 8) {
    y = bottomY + 16;
    below = true;
  }
  y = Math.min(y, GARDEN_VIEW.y + GARDEN_VIEW.h - h - 8);
  ctx.globalAlpha = 0.94;
  fillRR(ctx, x, y, w, h, 8, '#f8ecc9');
  strokeRR(ctx, x, y, w, h, 8, '#7a5a2c', 2);
  ctx.beginPath();
  if (below) {
    ctx.moveTo(sx - 7, y);
    ctx.lineTo(sx + 7, y);
    ctx.lineTo(sx, y - 9);
  } else {
    ctx.moveTo(sx - 7, y + h);
    ctx.lineTo(sx + 7, y + h);
    ctx.lineTo(sx, y + h + 9);
  }
  ctx.closePath();
  ctx.fillStyle = '#f8ecc9';
  ctx.fill();
  ctx.strokeStyle = '#7a5a2c';
  ctx.stroke();
  leafIcon(ctx, x + 15, y + 15, 0.8);
  label(ctx, text, x + 26, y + 20, 14, '#3c2b1a', 'left', FONTS.body, 'alphabetic', '600');
  ctx.globalAlpha = 0.55 + Math.sin(t * 3) * 0.12;
  ctx.restore();
}

/* ------------------------------------------------------------------ HUD chrome */

function chip(ctx, x, y, w, h) {
  fillRR(ctx, x + 1, y + 2, w, h, 9, 'rgba(0, 0, 0, 0.28)');
  fillRR(ctx, x, y, w, h, 9, COLORS.parchment);
  strokeRR(ctx, x, y, w, h, 9, 'rgba(78, 54, 32, 0.75)', 2);
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = '#fff8e4';
  rr(ctx, x + 3, y + 3, w - 6, h * 0.36, 6);
  ctx.fill();
  ctx.restore();
}

function panel(ctx, x, y, w, h, title, note = '') {
  fillRR(ctx, x + 2, y + 4, w, h, 12, 'rgba(30, 20, 10, 0.4)');
  fillRR(ctx, x, y, w, h, 12, COLORS.parchment);
  strokeRR(ctx, x, y, w, h, 12, COLORS.woodDark, 2.4);
  fillRR(ctx, x + 4, y + 4, w - 8, 30, 8, COLORS.panelGreen);
  strokeRR(ctx, x + 4, y + 4, w - 8, 30, 8, COLORS.panelGreenDark, 1.4);
  label(ctx, title, x + 14, y + 25, 14, '#f8ecc9', 'left', FONTS.body, 'alphabetic', 'bold');
  if (note) label(ctx, note, x + w - 14, y + 24, 10.5, 'rgba(248, 236, 201, 0.75)', 'right');
}

function seasonDot(ctx, x, y, season) {
  const colors = ['#7fae5a', '#d9b44a', '#c47b3a', '#8fa9bd'];
  ctx.beginPath();
  ctx.arc(x, y, 5, 0, Math.PI * 2);
  ctx.fillStyle = colors[season] ?? '#7fae5a';
  ctx.fill();
  ctx.strokeStyle = 'rgba(60, 42, 22, 0.55)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

function drawTopBar(ctx, world) {
  ctx.save();
  const g = ctx.createLinearGradient(0, 0, 0, 74);
  g.addColorStop(0, 'rgba(62, 44, 29, 0.98)');
  g.addColorStop(1, 'rgba(45, 31, 20, 0.96)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 72);
  ctx.fillStyle = '#e0b45c';
  ctx.globalAlpha = 0.65;
  ctx.fillRect(0, 70, 1280, 2);
  ctx.globalAlpha = 1;

  // logo
  leafIcon(ctx, 34, 33, 1.25, '#93bf63');
  label(ctx, 'SUNPATCH', 52, 35, 22, '#f7e9c9', 'left', FONTS.display, 'alphabetic', 'bold');
  label(ctx, 'GARDEN', 178, 35, 22, '#e0b45c', 'left', FONTS.display, 'alphabetic', 'bold');
  label(ctx, 'a cozy garden sim', 54, 52, 10.5, 'rgba(247, 233, 201, 0.6)', 'left');

  // coins
  const c = UI.coinChip;
  chip(ctx, c.x, c.y, c.w, c.h);
  coin(ctx, c.x + 20, c.y + 20, 10);
  label(ctx, String(world.coins), c.x + 38, c.y + 26, 20, '#4a3118', 'left', FONTS.body, 'alphabetic', 'bold');
  label(ctx, 'coins', c.x + c.w - 12, c.y + 25, 10, '#8a6b42', 'right');

  // day & season
  const d = UI.dayChip;
  chip(ctx, d.x, d.y, d.w, d.h);
  seasonDot(ctx, d.x + 20, d.y + 20, world.seasonIndex);
  label(ctx, `${world.season.name} · Day ${world.day}`, d.x + 34, d.y + 26, 17, '#3f2d1b', 'left', FONTS.body, 'alphabetic', 'bold');
  label(ctx, `Year ${world.year}  ·  day ${world.day}/7`, d.x + d.w - 14, d.y + 25, 10.5, '#8a6b42', 'right');

  // weather
  const w = UI.weatherChip;
  chip(ctx, w.x, w.y, w.w, w.h);
  if (world.weather === 'rain') rainIcon(ctx, w.x + 22, w.y + 18, 0.9);
  else sunIcon(ctx, w.x + 22, w.y + 20, 7, '#e2a83f');
  label(ctx, world.weather === 'rain' ? 'Rain' : 'Sunny', w.x + 42, w.y + 26, 14, '#4a3118', 'left', FONTS.body, 'alphabetic', '600');

  // sleep button
  const s = UI.sleep;
  fillRR(ctx, s.x + 1, s.y + 2, s.w, s.h, 10, 'rgba(0, 0, 0, 0.3)');
  fillRR(ctx, s.x, s.y, s.w, s.h, 10, '#56763f');
  strokeRR(ctx, s.x, s.y, s.w, s.h, 10, '#314a25', 2);
  moonIcon(ctx, s.x + 22, s.y + 22, 8);
  label(ctx, 'Sleep', s.x + 38, s.y + 27, 16, '#f6eccd', 'left', FONTS.body, 'alphabetic', 'bold');
  fillRR(ctx, s.x + s.w - 26, s.y + 12, 18, 20, 4, 'rgba(20, 30, 14, 0.35)');
  label(ctx, 'N', s.x + s.w - 17, s.y + 27, 12, '#e8d9a8', 'center', FONTS.mono);

  // help button
  const h = UI.help;
  fillRR(ctx, h.x, h.y, h.w, h.h, 10, '#3b2a1b');
  strokeRR(ctx, h.x, h.y, h.w, h.h, 10, '#c19a55', 1.6);
  label(ctx, '?', h.x + h.w / 2, h.y + 30, 24, '#f0dba6', 'center', FONTS.display, 'alphabetic', 'bold');
  ctx.restore();
}

function drawSeedPanel(ctx, world) {
  const p = UI.seedPanel;
  panel(ctx, p.x, p.y, p.w, p.h, 'SEED POUCH', 'click a row · + buys');
  for (let i = 0; i < SEEDS.length; i++) {
    const seed = SEEDS[i];
    const y = UI.seedRowY + i * UI.seedRowGap;
    const selected = world.selectedSeed === seed.id;
    const inSeason = seed.seasons.includes(world.season.id);
    const rowX = UI.seedRowX;
    if (selected) {
      fillRR(ctx, rowX, y, UI.seedRowW, UI.seedRowH, 6, 'rgba(226, 168, 63, 0.28)');
      strokeRR(ctx, rowX, y, UI.seedRowW, UI.seedRowH, 6, '#c08a33', 1.4);
    } else if (i % 2 === 0) {
      fillRR(ctx, rowX, y, UI.seedRowW, UI.seedRowH, 6, 'rgba(255, 250, 235, 0.38)');
    }
    ctx.save();
    if (!inSeason) ctx.globalAlpha = 0.55;
    // seed icon on a little soil disc
    ctx.beginPath();
    ctx.arc(rowX + 15, y + 14, 10, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(90, 62, 36, 0.16)';
    ctx.fill();
    drawCrop(ctx, seed.id, 4, rowX + 15, y + 22, 0.34, world.time, i);
    label(ctx, seed.name, rowX + 31, y + 18, 12.5, '#3f2d1b', 'left', FONTS.body, 'alphabetic', '600');
    label(ctx, seed.seasons.map((s) => SEASONS.find((x) => x.id === s).name.slice(0, 3)).join(' · '), rowX + 31, y + 26, 8.8, '#8a6b42');
    label(ctx, `×${world.seeds[seed.id] ?? 0}`, rowX + 224, y + 18, 12.5, selected ? '#7a4d16' : '#5a4633', 'right', FONTS.body, 'alphabetic', 'bold');
    coin(ctx, rowX + 248, y + 14, 5.5);
    label(ctx, String(seed.cost), rowX + 257, y + 18, 11, '#7a5a2e', 'left', FONTS.body, 'alphabetic', '600');
    ctx.restore();
    // buy button
    const bx = UI.seedBuyX;
    const by = y + (UI.seedRowH - UI.seedBuyH) / 2;
    fillRR(ctx, bx, by, UI.seedBuyW, UI.seedBuyH, 5, '#6d8b4d');
    strokeRR(ctx, bx, by, UI.seedBuyW, UI.seedBuyH, 5, '#3f5b2b', 1.2);
    label(ctx, '+', bx + 12, by + 16, 16, '#f6eccd', 'center', FONTS.body, 'alphabetic', 'bold');
    label(ctx, 'buy', bx + 32, by + 15, 9, '#e5f0d2', 'center');
    if (!inSeason) {
      label(ctx, 'off-season', rowX + 290, y + 26, 8, '#9a6a3a');
    }
  }
  label(ctx, 'Selected for planting:', p.x + 14, 314, 9.5, 'rgba(70, 50, 30, 0.65)');
}

function drawHarvestPanel(ctx, world) {
  const p = UI.harvestPanel;
  panel(ctx, p.x, p.y, p.w, p.h, 'HARVEST BASKET', 'sell at market');
  for (let i = 0; i < CROP_IDS.length; i++) {
    const id = CROP_IDS[i];
    const seed = CROPS[id];
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = p.x + 10 + col * 192;
    const y = 374 + row * 22;
    if (world.harvested[id] > 0) {
      fillRR(ctx, x, y - 12, 182, 20, 4, 'rgba(255, 250, 235, 0.42)');
    }
    drawCrop(ctx, id, 4, x + 10, y, 0.3, world.time, i + 2);
    label(ctx, seed.name, x + 22, y - 1, 10.5, '#4a3624');
    label(ctx, `×${world.harvested[id]}`, x + 104, y - 1, 10.5, '#4a3624', 'right', FONTS.body, 'alphabetic', 'bold');
    label(ctx, `${seed.sell}c`, x + 176, y - 1, 10, '#8a6b42', 'right');
    ctx.save();
    coin(ctx, x + 120, y - 5, 4.5);
    ctx.restore();
  }
  const total = world.harvestValue();
  const btn = UI.sellBtn;
  fillRR(ctx, btn.x, btn.y, btn.w, btn.h, 7, total > 0 ? '#8a6234' : '#a99a7c');
  strokeRR(ctx, btn.x, btn.y, btn.w, btn.h, 7, total > 0 ? '#5a3d1e' : '#8a7d65', 1.5);
  label(ctx, total > 0 ? `SELL ALL  ·  ${total} coins  [X]` : 'Basket empty', btn.x + btn.w / 2, btn.y + 21, 12.5, total > 0 ? '#f8ecc9' : 'rgba(60, 48, 34, 0.6)', 'center', FONTS.body, 'alphabetic', 'bold');
}

function drawCalendar(ctx, world) {
  const p = UI.calendarPanel;
  panel(ctx, p.x, p.y, p.w, p.h, 'SEASON CALENDAR', `Year ${world.year} · 28 days`);
  const cellW = SEASON_CAL_CELL.w;
  for (let s = 0; s < SEASONS.length; s++) {
    const rowY = SEASON_CAL_CELL.y + s * SEASON_CAL_CELL.gapY;
    const isSeason = s === world.seasonIndex;
    if (isSeason) {
      fillRR(ctx, p.x + 8, rowY - 13, p.w - 16, 20, 5, 'rgba(226, 168, 63, 0.22)');
      strokeRR(ctx, p.x + 8, rowY - 13, p.w - 16, 20, 5, 'rgba(180, 127, 38, 0.5)', 1);
    }
    seasonDot(ctx, p.x + 16, rowY - 4, s);
    label(ctx, SEASONS[s].name, p.x + 26, rowY, 10.5, isSeason ? '#4a3118' : '#6a563d', 'left', FONTS.body, 'alphabetic', isSeason ? 'bold' : 'normal');
    for (let day = 1; day <= SEASON_LENGTH; day++) {
      const x = SEASON_CAL_CELL.x + (day - 1) * (cellW + SEASON_CAL_CELL.gapX);
      const y = rowY - 12;
      const today = isSeason && day === world.day;
      const past = isSeason && day < world.day;
      fillRR(ctx, x, y, cellW - 3, 16, 3, today ? '#d9a03c' : past ? 'rgba(190, 172, 135, 0.55)' : 'rgba(255, 250, 235, 0.55)');
      if (today) strokeRR(ctx, x, y, cellW - 3, 16, 3, '#7a4f16', 1.4);
      label(ctx, String(day), x + (cellW - 3) / 2, y + 12, today ? 11 : 9.5, today ? '#2f200e' : past ? 'rgba(74, 54, 30, 0.55)' : '#5f4a30', 'center', FONTS.body, 'alphabetic', today ? 'bold' : 'normal');
    }
  }
}

function drawToolbar(ctx, world) {
  const bar = UI.toolbar;
  const g = ctx.createLinearGradient(0, bar.y, 0, bar.y + bar.h);
  g.addColorStop(0, 'rgba(58, 42, 28, 0.97)');
  g.addColorStop(1, 'rgba(40, 28, 18, 0.98)');
  fillRR(ctx, bar.x, bar.y, bar.w, bar.h, 14, g);
  strokeRR(ctx, bar.x, bar.y, bar.w, bar.h, 14, 'rgba(198, 154, 84, 0.55)', 1.6);
  ctx.save();
  ctx.globalAlpha = 0.45;
  ctx.fillStyle = '#d8ae60';
  ctx.fillRect(bar.x + 14, bar.y + 3, bar.w - 28, 1);
  ctx.restore();

  for (let i = 0; i < TOOLS.length; i++) {
    const tool = TOOLS[i];
    const x = UI.toolX + i * UI.toolGap;
    const y = UI.toolY;
    const active = world.player.tool === tool.id;
    fillRR(ctx, x, y, UI.toolW, UI.toolH, 9, active ? '#f3e2b8' : 'rgba(28, 19, 12, 0.6)');
    strokeRR(ctx, x, y, UI.toolW, UI.toolH, 9, active ? '#e2a83f' : 'rgba(196, 158, 92, 0.4)', active ? 2.6 : 1.2);
    ctx.save();
    if (!active) ctx.globalAlpha = 0.86;
    drawToolIcon(ctx, tool.id, x + 46, y + 34, 1.05);
    ctx.restore();
    label(ctx, tool.name, x + UI.toolW / 2, y + 64, 10.5, active ? '#3d2b19' : 'rgba(247, 233, 201, 0.8)', 'center', FONTS.body, 'alphabetic', active ? 'bold' : 'normal');
    fillRR(ctx, x + 6, y + 6, 16, 15, 4, active ? '#4d6b3a' : 'rgba(247, 233, 201, 0.18)');
    label(ctx, tool.key, x + 14, y + 17, 10, active ? '#f8ecc9' : 'rgba(247, 233, 201, 0.8)', 'center', FONTS.mono);
  }

  // energy
  const e = UI.energyBar;
  label(ctx, 'ENERGY', e.x, e.y - 10, 10, 'rgba(247, 233, 201, 0.7)', 'left', FONTS.body, 'alphabetic', 'bold');
  fillRR(ctx, e.x, e.y, e.w, e.h, 9, 'rgba(18, 12, 8, 0.8)');
  const ratio = Math.max(0, Math.min(1, world.energy / ENERGY_MAX));
  if (ratio > 0) {
    const eg = ctx.createLinearGradient(e.x, 0, e.x + e.w, 0);
    eg.addColorStop(0, ratio > 0.3 ? '#8fb658' : '#c47a3a');
    eg.addColorStop(1, ratio > 0.3 ? '#d9c45a' : '#e0a03c');
    fillRR(ctx, e.x + 2, e.y + 2, Math.max(4, (e.w - 4) * ratio), e.h - 4, 7, eg);
  }
  label(ctx, `${Math.round(world.energy)} / ${ENERGY_MAX}`, e.x + e.w - 8, e.y + 14, 11, '#f2e6c8', 'right', FONTS.body, 'alphabetic', 'bold');
  sunIcon(ctx, e.x + e.w + 18, e.y + 9, 6, '#d9b45a');

  // status / hint block
  const sx = UI.statusX + 12;
  const seed = CROPS[world.selectedSeed];
  drawCrop(ctx, seed.id, 4, sx + 10, 640, 0.32, world.time, 4);
  label(ctx, `Seed: ${seed.name}  ×${world.seeds[seed.id]}`, sx + 24, 640, 12, '#f0dfb8', 'left', FONTS.body, 'alphabetic', 'bold');
  label(ctx, world.inSeason(seed.id) ? 'in season' : 'off-season', sx + 150, 640, 9.5, world.inSeason(seed.id) ? '#a8c47a' : '#d59a6a');
  const basketTotal = world.harvestValue();
  label(ctx, basketTotal > 0 ? `Basket ${world.harvestCount()} crops · worth ${basketTotal}c` : 'Basket empty', sx + 24, 660, 11, 'rgba(240, 223, 184, 0.85)');
  label(ctx, world.hint, sx + 24, 682, 10.5, 'rgba(240, 223, 184, 0.55)');
  label(ctx, 'Space act · 1–4 tools · B buy · X sell · N sleep · H help', bar.x + bar.w - 18, bar.y + bar.h - 10, 9.5, 'rgba(240, 223, 184, 0.45)', 'right');
}

function drawToast(ctx, world) {
  if (!world.toast) return;
  const t = world.toast;
  const a = Math.min(1, t.ttl * 1.6);
  ctx.save();
  ctx.globalAlpha = a;
  ctx.font = `600 14px ${FONTS.body}`;
  const tw = ctx.measureText(t.text).width;
  const x = 432 - tw / 2 - 22;
  const y = 574;
  fillRR(ctx, x, y, tw + 44, 32, 10, t.tone === 'warn' ? 'rgba(88, 47, 30, 0.94)' : 'rgba(42, 56, 32, 0.94)');
  strokeRR(ctx, x, y, tw + 44, 32, 10, t.tone === 'warn' ? '#c98655' : '#9eb56e', 1.5);
  label(ctx, t.text, 432, y + 21, 14, '#f7eccf', 'center', FONTS.body, 'alphabetic', '600');
  ctx.restore();
}

/* ------------------------------------------------------------------ overlays */

function drawDayEnd(ctx, world) {
  const s = world.summary;
  if (!s) return;
  ctx.save();
  ctx.fillStyle = 'rgba(28, 20, 12, 0.52)';
  ctx.fillRect(0, 0, 1280, 720);

  const x = 296;
  const y = 118;
  const w = 528;
  const h = 472;
  fillRR(ctx, x + 4, y + 8, w, h, 18, 'rgba(0, 0, 0, 0.4)');
  fillRR(ctx, x, y, w, h, 18, COLORS.parchment);
  strokeRR(ctx, x, y, w, h, 18, COLORS.woodDark, 3);
  strokeRR(ctx, x + 9, y + 9, w - 18, h - 18, 13, 'rgba(139, 95, 59, 0.55)', 1.4);

  // header band
  fillRR(ctx, x + 12, y + 12, w - 24, 74, 10, COLORS.panelGreen);
  moonIcon(ctx, x + 50, y + 48, 17);
  label(ctx, `Day ${s.day} complete`, x + 78, y + 46, 30, '#f8ecc9', 'left', FONTS.display, 'alphabetic', 'bold');
  label(ctx, `${s.seasonName} · night falls on the garden`, x + 80, y + 68, 12, 'rgba(248, 236, 201, 0.75)');

  // tomorrow
  fillRR(ctx, x + 22, y + 100, w - 44, 46, 8, 'rgba(255, 250, 235, 0.55)');
  if (s.weather === 'rain') rainIcon(ctx, x + 44, y + 118, 0.9);
  else sunIcon(ctx, x + 44, y + 122, 7, '#d9a03c');
  label(ctx, `Tomorrow: ${s.nextSeasonName}, day ${s.nextDay}`, x + 64, y + 121, 14, '#4a3624', 'left', FONTS.body, 'alphabetic', 'bold');
  label(ctx, s.weather === 'rain' ? 'Rain expected — every bed gets watered' : 'Clear skies — water thirsty beds yourself', x + 64, y + 137, 10.5, '#84683f');

  const rows = [
    ['Beds that grew overnight', String(s.grown), 'beds'],
    ['Beds watered by rain', String(s.rainWatered), 'beds'],
    ['Crops harvested today', String(s.harvested), 'crops'],
    ['Harvest sold today', `${s.soldCoins}`, 'coins'],
    ['Coins in the tin', `${s.coins}`, 'coins'],
    ['Energy spent', `${s.energyUsed}`, ''],
  ];
  for (let i = 0; i < rows.length; i++) {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const rx = x + 26 + col * 250;
    const ry = y + 178 + row * 52;
    fillRR(ctx, rx, ry, 232, 42, 7, i % 2 === 0 ? 'rgba(255, 250, 235, 0.5)' : 'rgba(255, 250, 235, 0.36)');
    label(ctx, rows[i][0], rx + 12, ry + 16, 9.5, '#7a5f3a');
    label(ctx, rows[i][1], rx + 12, ry + 35, 19, '#3f2d1b', 'left', FONTS.body, 'alphabetic', 'bold');
    if (rows[i][2]) label(ctx, rows[i][2], rx + 52, ry + 35, 9, '#8a6b42');
  }

  const prompt = `Press Enter or click to start day ${s.nextDay}`;
  fillRR(ctx, x + 24, y + h - 66, w - 48, 42, 9, '#6d8b4d');
  strokeRR(ctx, x + 24, y + h - 66, w - 48, 42, 9, '#3f5b2b', 1.6);
  label(ctx, prompt, x + w / 2, y + h - 39, 15, '#f8ecc9', 'center', FONTS.body, 'alphabetic', 'bold');
  label(ctx, 'Your harvest waits in the basket — sell it tomorrow with X.', x + w / 2, y + h - 82, 10.5, '#84683f', 'center');
  ctx.restore();
}

function drawHelp(ctx, world) {
  ctx.save();
  ctx.fillStyle = 'rgba(24, 16, 10, 0.6)';
  ctx.fillRect(0, 0, 1280, 720);
  const x = 318;
  const y = 96;
  const w = 644;
  const h = 528;
  fillRR(ctx, x + 4, y + 8, w, h, 18, 'rgba(0, 0, 0, 0.4)');
  fillRR(ctx, x, y, w, h, 18, COLORS.parchment);
  strokeRR(ctx, x, y, w, h, 18, COLORS.woodDark, 3);
  fillRR(ctx, x + 12, y + 12, w - 24, 60, 10, COLORS.panelGreen);
  label(ctx, 'How to garden', x + 34, y + 51, 28, '#f8ecc9', 'left', FONTS.display, 'alphabetic', 'bold');
  label(ctx, 'H or Esc to close', x + w - 32, y + 48, 11, 'rgba(248, 236, 201, 0.75)', 'right');

  const lines = [
    ['WASD / arrows', 'walk the garden'],
    ['Click a bed', 'walk over and use the tool'],
    ['Space', 'use the tool on the nearest bed'],
    ['1 2 3 4', 'hoe · seeds · watering can · basket'],
    ['B', 'buy one seed of the selected crop'],
    ['X', 'sell everything in the harvest basket'],
    ['N', 'sleep: grow crops, decay water, new day'],
    ['H', 'this help card'],
  ];
  for (let i = 0; i < lines.length; i++) {
    const row = Math.floor(i / 2);
    const col = i % 2;
    const lx = x + 30 + col * 300;
    const ly = y + 100 + row * 40;
    fillRR(ctx, lx, ly, 282, 32, 6, 'rgba(255, 250, 235, 0.45)');
    label(ctx, lines[i][0], lx + 10, ly + 21, 11.5, '#5a3f22', 'left', FONTS.mono, 'alphabetic', 'bold');
    label(ctx, lines[i][1], lx + 104, ly + 21, 10.5, '#5a4633');
  }

  const notes = [
    'Till rough ground, plant a seed, then water it. A crop gains one stage each night it is watered.',
    'Water drains every night; rain waters every tilled bed. Mature crops show a golden ring.',
    'Some crops only grow in some seasons: pumpkin in Autumn, berries in Summer, herbs in Spring.',
    'Energy runs out after a day of work — sleep to refill it and move the garden forward.',
  ];
  for (let i = 0; i < notes.length; i++) {
    leafIcon(ctx, x + 36, y + 292 + i * 45, 0.8, '#88ae58');
    label(ctx, notes[i], x + 52, y + 296 + i * 45, 10.8, '#5a4633');
  }
  fillRR(ctx, x + 24, y + h - 56, w - 48, 36, 8, 'rgba(109, 139, 77, 0.25)');
  label(ctx, 'R restarts the garden · the garden keeps growing while you rest.', x + w / 2, y + h - 33, 11, '#4a3624', 'center');
  ctx.restore();
}

/* ------------------------------------------------------------------ title */

function drawTitle(ctx, world) {
  const t = world.time;
  // warm sky-to-meadow wash
  const sky = ctx.createLinearGradient(0, 0, 0, 720);
  sky.addColorStop(0, '#f0cf8f');
  sky.addColorStop(0.38, '#c9cf82');
  sky.addColorStop(1, '#7ba24f');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 720);

  // sun with rays
  ctx.save();
  ctx.translate(1084, 122);
  ctx.globalAlpha = 0.35;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + t * 0.04;
    ctx.fillStyle = '#f7e3a4';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a - 0.06) * 240, Math.sin(a - 0.06) * 240);
    ctx.lineTo(Math.cos(a + 0.06) * 240, Math.sin(a + 0.06) * 240);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.arc(0, 0, 52, 0, Math.PI * 2);
  ctx.fillStyle = '#f4d87c';
  ctx.fill();
  ctx.strokeStyle = 'rgba(200, 158, 60, 0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // rolling hedge horizon
  ctx.fillStyle = '#739c4b';
  ctx.beginPath();
  ctx.moveTo(0, 300);
  for (let x = 0; x <= 1280; x += 80) {
    ctx.quadraticCurveTo(x + 40, 260 + Math.sin(x * 0.02) * 22, x + 80, 292 + Math.cos(x * 0.03) * 14);
  }
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();

  drawGrass(ctx, world, 0, 250, 1280, 470);

  // decorative garden beds peeking around the card
  const spots = [
    [72, 420, 'tomato', 4], [72, 540, 'carrot', 3], [190, 540, 'berry', 2],
    [980, 420, 'sunflower', 4], [1100, 430, 'pumpkin', 3], [980, 540, 'herb', 4], [1100, 545, 'tomato', 2],
  ];
  for (let i = 0; i < spots.length; i++) {
    const [sx, sy, id, stage] = spots[i];
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate((i % 2 ? -1 : 1) * 0.03);
    fillRR(ctx, -70, -46, 140, 92, 16, '#6f4930');
    strokeRR(ctx, -70, -46, 140, 92, 16, '#4b311f', 2);
    for (let f = 0; f < 3; f++) {
      ctx.beginPath();
      ctx.moveTo(-60, -20 + f * 24);
      ctx.quadraticCurveTo(0, -16 + f * 24, 60, -22 + f * 24);
      ctx.strokeStyle = 'rgba(50, 32, 18, 0.35)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    drawCrop(ctx, id, stage, ((i * 37) % 40) - 20, 42, 1.35, t, i);
    ctx.restore();
  }

  // scattered wildflowers + butterflies
  drawButterflies(ctx, world);
  for (let i = 0; i < 12; i++) {
    const fx = 100 + ((i * 137) % 1080);
    const fy = 620 + ((i * 61) % 70);
    for (let p = 0; p < 4; p++) {
      const a = (p / 4) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(fx + Math.cos(a) * 3, fy + Math.sin(a) * 3, 2.4, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 ? '#f2dfa0' : '#e4b3bd';
      ctx.fill();
    }
  }

  // card
  const x = 292;
  const y = 84;
  const w = 700;
  const h = 548;
  fillRR(ctx, x + 6, y + 10, w, h, 22, 'rgba(40, 26, 14, 0.35)');
  fillRR(ctx, x, y, w, h, 22, '#f5e6c4');
  strokeRR(ctx, x, y, w, h, 22, '#5c3d26', 4);
  strokeRR(ctx, x + 11, y + 11, w - 22, h - 22, 16, 'rgba(139, 95, 59, 0.55)', 1.6);

  // little vine corners
  ctx.save();
  ctx.strokeStyle = 'rgba(95, 130, 64, 0.6)';
  ctx.lineWidth = 2;
  for (const [cx, cy, sx, sy] of [[x + 26, y + 26, 1, 1], [x + w - 26, y + 26, -1, 1], [x + 26, y + h - 26, 1, -1], [x + w - 26, y + h - 26, -1, -1]]) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + sy * 24);
    ctx.quadraticCurveTo(cx, cy, cx + sx * 24, cy);
    ctx.stroke();
    leafIcon(ctx, cx + sx * 18, cy + sy * 8, 0.8, '#7ea452');
  }
  ctx.restore();

  leafIcon(ctx, x + w / 2 - 176, y + 104, 1.5, '#7ea452');
  label(ctx, 'Sunpatch Garden', x + w / 2, y + 142, 66, '#3d5a30', 'center', FONTS.display, 'alphabetic', 'bold');
  label(ctx, 'A COZY GARDEN SIM', x + w / 2, y + 176, 13, '#8a6b42', 'center', FONTS.body, 'alphabetic', 'bold');
  ctx.save();
  ctx.strokeStyle = 'rgba(120, 90, 48, 0.5)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x + 190, y + 196);
  ctx.lineTo(x + w - 190, y + 196);
  ctx.stroke();
  ctx.restore();

  const controls = [
    ['WASD / arrows', 'walk'],
    ['Space / click', 'use tool'],
    ['1 2 3 4', 'hoe · seeds · can · basket'],
    ['B / X', 'buy seeds · sell harvest'],
    ['N', 'sleep to the next day'],
    ['H', 'help'],
  ];
  for (let i = 0; i < controls.length; i++) {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const lx = x + 70 + col * 300;
    const ly = y + 234 + row * 38;
    fillRR(ctx, lx, ly - 18, 268, 30, 6, 'rgba(255, 250, 235, 0.5)');
    label(ctx, controls[i][0], lx + 10, ly + 2, 11, '#6a4c2a', 'left', FONTS.mono, 'alphabetic', 'bold');
    label(ctx, controls[i][1], lx + 120, ly + 2, 10.5, '#5a4633');
  }

  label(ctx, 'Till, plant, water, harvest — then sell your basket for seeds.', x + w / 2, y + 384, 13, '#5a4633', 'center');
  label(ctx, 'Four seasons, seven days each. Rain waters for free. Energy runs out; sleep restores it.', x + w / 2, y + 406, 10.5, '#84683f', 'center');

  const pulse = 0.72 + Math.sin(t * 2.6) * 0.28;
  ctx.save();
  ctx.globalAlpha = pulse;
  fillRR(ctx, x + 120, y + 438, w - 240, 58, 14, '#6d8b4d');
  strokeRR(ctx, x + 120, y + 438, w - 240, 58, 14, '#3f5b2b', 2);
  label(ctx, 'Press Enter or click to begin', x + w / 2, y + 474, 20, '#f8ecc9', 'center', FONTS.body, 'alphabetic', 'bold');
  ctx.restore();

  label(ctx, 'Grown with canvas, soil and sunshine.', x + w / 2, y + h - 24, 10, 'rgba(90, 70, 50, 0.6)', 'center');
}

/* ------------------------------------------------------------------ entry */

export function render(ctx, world) {
  ctx.clearRect(0, 0, 1280, 720);
  if (world.screen === 'title') {
    drawTitle(ctx, world);
    return;
  }
  drawWorld(ctx, world);
  drawTopBar(ctx, world);
  drawSeedPanel(ctx, world);
  drawHarvestPanel(ctx, world);
  drawCalendar(ctx, world);
  drawToolbar(ctx, world);
  drawToast(ctx, world);
  if (world.screen === 'dayend') drawDayEnd(ctx, world);
  if (world.screen === 'help') drawHelp(ctx, world);
}
