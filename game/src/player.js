// Gardener movement, tool handling and click-to-move arrival.
import { TOOLS } from './config.js';

const SPEED = 168;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function selectTool(world, index) {
  const tool = TOOLS[index];
  if (!tool) return;
  world.player.tool = tool.id;
  world.hint = tool.hint;
  const labels = {
    hoe: 'Hoe in hand — till empty beds.',
    seeds: 'Seeds ready — plant in tilled soil.',
    water: 'Watering can ready — soak the beds.',
    harvest: 'Basket ready — collect mature crops.',
  };
  world.toast = { text: labels[tool.id], ttl: 1.8, tone: 'info' };
}

export function cycleTool(world, dir) {
  const current = TOOLS.findIndex((t) => t.id === world.player.tool);
  const next = (current + dir + TOOLS.length) % TOOLS.length;
  selectTool(world, next);
}

export function playerStatus(world) {
  return TOOLS.find((t) => t.id === world.player.tool) ?? TOOLS[0];
}

export function updatePlayer(world, input, dt) {
  const p = world.player;
  let dx = 0;
  let dy = 0;
  if (input && input.keys) {
    if (input.keys.up) dy -= 1;
    if (input.keys.down) dy += 1;
    if (input.keys.left) dx -= 1;
    if (input.keys.right) dx += 1;
  }

  if (dx !== 0 || dy !== 0) {
    const len = Math.hypot(dx, dy) || 1;
    dx /= len;
    dy /= len;
    p.x += dx * SPEED * dt;
    p.y += dy * SPEED * dt;
    p.moving = true;
    p.walkPhase += dt * 9;
    if (Math.abs(dx) > Math.abs(dy) * 0.7) p.facing = dx < 0 ? 'left' : 'right';
    else p.facing = dy < 0 ? 'up' : 'down';
    world.moveTarget = null;
    world.pendingBed = null;
  } else if (world.moveTarget) {
    const tx = world.moveTarget.x;
    const ty = world.moveTarget.y;
    const dist = Math.hypot(tx - p.x, ty - p.y);
    if (dist < 5) {
      p.moving = false;
      world.moveTarget = null;
    } else {
      const step = Math.min(SPEED * dt, dist);
      const nx = (tx - p.x) / dist;
      const ny = (ty - p.y) / dist;
      p.x += nx * step;
      p.y += ny * step;
      p.walkPhase += dt * 9;
      p.moving = true;
      if (Math.abs(nx) > Math.abs(ny) * 0.7) p.facing = nx < 0 ? 'left' : 'right';
      else p.facing = ny < 0 ? 'up' : 'down';
    }
  } else {
    p.moving = false;
  }

  p.x = clamp(p.x, 48, 820);
  p.y = clamp(p.y, 104, 574);

  if (world.pendingBed) {
    const bed = world.pendingBed;
    const dist = Math.hypot(bed.cx - p.x, bed.cy - p.y);
    if (dist < 78) {
      p.facing = bed.cy < p.y - 12 ? 'up' : bed.cy > p.y + 18 ? 'down' : p.facing;
      world.actOnBed(bed);
      world.pendingBed = null;
      world.moveTarget = null;
    } else if (!world.moveTarget) {
      world.moveTarget = { x: bed.cx, y: bed.cy + 26 };
    }
  }
}

/** Space / click-on-bed action with the currently selected tool. */
export function useTool(world) {
  if (world.screen !== 'playing') return;
  const bed = world.bedUnderPlayer() ?? world.pendingBed;
  if (!bed) {
    world.toast = { text: 'No bed in reach — step closer.', ttl: 2.2, tone: 'warn' };
    return;
  }
  world.player.facing = bed.cy < world.player.y - 12 ? 'up' : bed.cy > world.player.y + 18 ? 'down' : world.player.facing;
  world.actOnBed(bed);
  world.pendingBed = null;
  world.moveTarget = null;
}

export function walkToBed(world, bed) {
  if (!bed) return;
  world.pendingBed = bed;
  world.moveTarget = { x: bed.cx, y: bed.cy + 28 };
}

export function walkTo(world, x, y) {
  world.pendingBed = null;
  world.moveTarget = { x: clamp(x, 56, 812), y: clamp(y, 112, 568) };
}
