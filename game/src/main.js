// Boot, input and the fixed-step loop for Sunpatch Garden.
import { UI, GARDEN_VIEW, TOOLS, SEEDS, VIEW } from './config.js';
import { World } from './world.js';
import { render } from './render.js';
import { setupShot, SHOT_NAMES } from './shots.js';
import { selectTool, useTool, walkToBed, walkTo } from './player.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? '7') || 7;
const shot = params.get('shot');
const shotMode = !!shot && SHOT_NAMES.includes(shot);

let world = new World(seed);
window.__sunpatch = world;

const keys = { up: false, down: false, left: false, right: false };
const pointer = { x: 0, y: 0, inside: false };

function paint() {
  render(ctx, world);
}

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function toWorld(sx, sy) {
  const cam = world.camera;
  return {
    x: (sx - (GARDEN_VIEW.x + GARDEN_VIEW.w / 2)) / cam.zoom + cam.x,
    y: (sy - (GARDEN_VIEW.y + GARDEN_VIEW.h / 2)) / cam.zoom + cam.y,
  };
}

function seedRowAt(x, y) {
  for (let i = 0; i < SEEDS.length; i++) {
    const ry = UI.seedRowY + i * UI.seedRowGap;
    if (x >= UI.seedRowX && x <= UI.seedRowX + UI.seedRowW && y >= ry && y <= ry + UI.seedRowH) {
      return { index: i, seed: SEEDS[i], ry };
    }
  }
  return null;
}

function toolAt(x, y) {
  for (let i = 0; i < TOOLS.length; i++) {
    const tx = UI.toolX + i * UI.toolGap;
    if (x >= tx && x <= tx + UI.toolW && y >= UI.toolY && y <= UI.toolY + UI.toolH) return i;
  }
  return -1;
}

function restartGame() {
  world = new World(seed);
  window.__sunpatch = world;
  world.screen = 'title';
  canvas.style.cursor = 'pointer';
}

function startGame() {
  if (world.screen !== 'playing') {
    world.screen = 'playing';
    if (world.day === 1 && world.coins === 40 && world.stats.tilled === 0) world.startPlaying();
  }
}

function openHelp() {
  if (world.screen === 'playing') {
    world.previousScreen = 'playing';
    world.screen = 'help';
  } else if (world.screen === 'title') {
    world.previousScreen = 'title';
    world.screen = 'help';
  }
}

function closeHelp() {
  world.screen = world.previousScreen === 'title' ? 'title' : 'playing';
}

function handleClick(mx, my) {
  if (world.screen === 'title') {
    if (inRect(mx, my, UI.help)) { openHelp(); return; }
    startGame();
    return;
  }
  if (world.screen === 'dayend') {
    world.continueDay();
    return;
  }
  if (world.screen === 'help') {
    closeHelp();
    return;
  }
  // top bar
  if (inRect(mx, my, UI.sleep)) { world.sleep(); return; }
  if (inRect(mx, my, UI.help)) { openHelp(); return; }

  // toolbar
  const ti = toolAt(mx, my);
  if (ti >= 0) { selectTool(world, ti); return; }

  // sell
  if (inRect(mx, my, UI.sellBtn)) { world.sellAll(); return; }

  // seed rows
  const row = seedRowAt(mx, my);
  if (row) {
    world.selectedSeed = row.seed.id;
    const bx = UI.seedBuyX;
    const by = row.ry + (UI.seedRowH - UI.seedBuyH) / 2;
    if (mx >= bx && mx <= bx + UI.seedBuyW && my >= by && my <= by + UI.seedBuyH) {
      world.buySeed(row.seed.id);
    } else {
      world.hint = `${row.seed.name} selected — plant it with the seeds tool.`;
    }
    return;
  }

  // garden
  if (inRect(mx, my, GARDEN_VIEW)) {
    const w = toWorld(mx, my);
    const bed = world.bedAt(w.x, w.y);
    if (bed) walkToBed(world, bed);
    else walkTo(world, w.x, w.y);
  }
}

function onPointerMove(e) {
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * VIEW.w;
  pointer.y = ((e.clientY - rect.top) / rect.height) * VIEW.h;
  pointer.inside = true;
  const overUI = inRect(pointer.x, pointer.y, UI.sleep)
    || inRect(pointer.x, pointer.y, UI.help)
    || inRect(pointer.x, pointer.y, UI.sellBtn)
    || seedRowAt(pointer.x, pointer.y) !== null
    || toolAt(pointer.x, pointer.y) >= 0;
  canvas.style.cursor = overUI || world.screen !== 'playing' ? 'pointer' : 'crosshair';
}

function onKeyDown(e) {
  const code = e.code;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(code)) e.preventDefault();

  if (code === 'ArrowUp' || code === 'KeyW') keys.up = true;
  if (code === 'ArrowDown' || code === 'KeyS') keys.down = true;
  if (code === 'ArrowLeft' || code === 'KeyA') keys.left = true;
  if (code === 'ArrowRight' || code === 'KeyD') keys.right = true;

  if (world.screen === 'title') {
    if (code === 'Enter' || code === 'Space') startGame();
    else if (code === 'KeyH') openHelp();
    return;
  }
  if (world.screen === 'dayend') {
    if (code === 'Enter' || code === 'Space' || code === 'KeyN') world.continueDay();
    else if (code === 'KeyR') restartGame();
    return;
  }
  if (world.screen === 'help') {
    if (code === 'Escape' || code === 'KeyH' || code === 'Enter' || code === 'Space') closeHelp();
    else if (code === 'KeyR') restartGame();
    return;
  }

  if (code === 'Digit1' || code === 'Numpad1') selectTool(world, 0);
  else if (code === 'Digit2' || code === 'Numpad2') selectTool(world, 1);
  else if (code === 'Digit3' || code === 'Numpad3') selectTool(world, 2);
  else if (code === 'Digit4' || code === 'Numpad4') selectTool(world, 3);
  else if (code === 'Space') useTool(world);
  else if (code === 'KeyH') openHelp();
  else if (code === 'KeyN') world.sleep();
  else if (code === 'KeyB') world.buySeed();
  else if (code === 'KeyX') world.sellAll();
  else if (code === 'Escape') openHelp();
}

function onKeyUp(e) {
  const code = e.code;
  if (code === 'ArrowUp' || code === 'KeyW') keys.up = false;
  if (code === 'ArrowDown' || code === 'KeyS') keys.down = false;
  if (code === 'ArrowLeft' || code === 'KeyA') keys.left = false;
  if (code === 'ArrowRight' || code === 'KeyD') keys.right = false;
}

function clearKeys() {
  keys.up = false;
  keys.down = false;
  keys.left = false;
  keys.right = false;
}

canvas.addEventListener('mousemove', onPointerMove);
canvas.addEventListener('mouseleave', () => { pointer.inside = false; });
canvas.addEventListener('mousedown', (e) => {
  e.preventDefault();
  if (e.button !== 0) return;
  const rect = canvas.getBoundingClientRect();
  const mx = ((e.clientX - rect.left) / rect.width) * VIEW.w;
  const my = ((e.clientY - rect.top) / rect.height) * VIEW.h;
  handleClick(mx, my);
});
window.addEventListener('keydown', onKeyDown);
window.addEventListener('keyup', onKeyUp);
window.addEventListener('blur', clearKeys);
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

if (shotMode) {
  setupShot(world, shot, seed);
  // synchronous first paint: the headless capture must not depend on rAF alone
  paint();
  requestAnimationFrame(() => {
    paint();
    requestAnimationFrame(() => {
      paint();
      window.__shotReady = true;
    });
  });
} else {
  let last = performance.now();
  let acc = 0;
  const STEP = 1 / 60;
  const frame = (now) => {
    let dt = (now - last) / 1000;
    last = now;
    if (dt > 0.25) dt = 0.25;
    acc += dt;
    let guard = 0;
    while (acc >= STEP && guard < 8) {
      world.step(STEP, { keys });
      acc -= STEP;
      guard += 1;
    }
    paint();
    requestAnimationFrame(frame);
  };
  paint();
  requestAnimationFrame(frame);
}
