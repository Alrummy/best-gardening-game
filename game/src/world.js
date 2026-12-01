// World state and simulation for Sunpatch Garden. One fixed tick at a time.
import {
  BED_COUNT, CROPS, CROP_IDS, ENERGY_COST, ENERGY_MAX, GRID, SEASONS, SEASON_LENGTH,
  START_COINS, START_SEEDS, DAYS_PER_SEASON,
} from './config.js';
import { makeRng, range } from './random.js';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export class World {
  constructor(seed = 7) {
    this.seed = seed >>> 0;
    this.rng = makeRng(seed);
    this.time = 0;

    this.screen = 'title'; // title | playing | dayend | help
    this.previousScreen = 'playing';
    this.day = 1;
    this.seasonIndex = 0;
    this.year = 1;
    this.coins = START_COINS;
    this.energy = ENERGY_MAX;
    this.weather = 'sunny';
    this.harvested = Object.fromEntries(CROP_IDS.map((id) => [id, 0]));
    this.seeds = { ...START_SEEDS };
    this.selectedSeed = 'tomato';
    this.player = {
      x: 120, y: 566, facing: 'up', tool: 'hoe', walkPhase: 0, moving: false, watering: 0,
    };
    this.moveTarget = null;
    this.pendingBed = null;
    this.energyUsed = 0;
    this.stats = { tilled: 0, planted: 0, watered: 0, harvested: 0, soldCoins: 0, grown: 0 };
    this.summary = null;
    this.toast = null;
    this.particles = [];
    this.rainDrops = [];
    this.hoverBed = null;
    this.highlightBed = null;
    this.camera = { x: 432, y: 338, zoom: 1 };
    this.hint = '';
    this.confetti = 0;

    this.beds = [];
    let index = 0;
    for (let r = 0; r < GRID.rows; r++) {
      for (let c = 0; c < GRID.cols; c++) {
        const x = GRID.x + c * (GRID.cw + GRID.gx);
        const y = GRID.y + r * (GRID.ch + GRID.gy);
        this.beds.push({
          id: index, r, c, x, y, w: GRID.cw, h: GRID.ch,
          cx: x + GRID.cw / 2, cy: y + GRID.ch / 2,
          tilled: false, crop: null, growth: 0, stage: 0, water: 0,
          jitter: range(this.rng, -1, 1), wobble: range(this.rng, 0, Math.PI * 2),
          tilt: range(this.rng, -0.035, 0.035),
        });
        index++;
      }
    }

    // Static scenery generated once for a repeatable hand-drawn look.
    this.blades = [];
    const garden = { x: 34, y: 90, w: 800, h: 496 };
    for (let i = 0; i < 460; i++) {
      this.blades.push({
        x: range(this.rng, garden.x + 6, garden.x + garden.w - 6),
        y: range(this.rng, garden.y + 6, garden.y + garden.h - 6),
        len: range(this.rng, 3, 9),
        lean: range(this.rng, -2.5, 2.5),
        tone: this.rng() > 0.72 ? 1 : 0,
      });
    }
    this.flowers = [];
    for (let i = 0; i < 34; i++) {
      const x = range(this.rng, garden.x + 14, garden.x + garden.w - 14);
      const y = range(this.rng, garden.y + 14, garden.y + garden.h - 14);
      const inBed = this.beds.some((b) => x > b.x - 6 && x < b.x + b.w + 6 && y > b.y - 6 && y < b.y + b.h + 6);
      if (!inBed) this.flowers.push({ x, y, hue: this.rng() > 0.55 ? '#f0d473' : '#e9b7c2', s: range(this.rng, 1.6, 3.1) });
    }
    for (let i = 0; i < 110; i++) {
      this.rainDrops.push({ x: range(this.rng, 20, 840), y: range(this.rng, 70, 600), len: range(this.rng, 7, 16), speed: range(this.rng, 300, 520) });
    }
    this.butterflies = [
      { x: 210, y: 118, phase: 0.4, hue: '#f2d06b' },
      { x: 760, y: 520, phase: 2.1, hue: '#e8b4c4' },
    ];
    this.hint = 'Till a bed with the hoe, plant a seed, then water it each day.';
    this.toast = { text: 'Welcome to Sunpatch Garden', ttl: 4, tone: 'good' };
    this.makePuddles();
  }

  makePuddles() {
    this.puddles = [];
    for (let i = 0; i < 18; i++) {
      this.puddles.push({
        x: range(this.rng, 50, 820), y: range(this.rng, 100, 580),
        rx: range(this.rng, 10, 30), ry: range(this.rng, 3, 7),
      });
    }
  }

  get season() {
    return SEASONS[this.seasonIndex];
  }

  get totalDayNumber() {
    return (this.year - 1) * SEASONS.length * SEASON_LENGTH + this.seasonIndex * SEASON_LENGTH + this.day;
  }

  seasonName(id) {
    return (SEASONS.find((s) => s.id === id) ?? SEASONS[0]).name;
  }

  inSeason(cropId) {
    const crop = CROPS[cropId];
    return !!crop && crop.seasons.includes(this.season.id);
  }

  crop(cropId = this.selectedSeed) {
    return CROPS[cropId];
  }

  stageFor(cropId, growth) {
    const crop = CROPS[cropId];
    if (!crop) return 0;
    const perStage = crop.growthDays / 4;
    return Math.max(0, Math.min(4, Math.floor(growth / perStage + 1e-6)));
  }

  startPlaying() {
    this.screen = 'playing';
    this.toast = { text: 'Day 1 — the soil is waiting.', ttl: 4, tone: 'good' };
  }

  setTool(tool) {
    if (!this.player) return;
    this.player.tool = tool;
    this.hint = TOOL_HINTS[tool] ?? '';
  }

  spend(cost, what) {
    if (this.energy < cost) {
      this.toast = { text: `Too tired to ${what}. Sleep to restore energy.`, ttl: 3.2, tone: 'warn' };
      return false;
    }
    this.energy -= cost;
    this.energyUsed += cost;
    return true;
  }

  nearestBed(x, y, maxDist = 92) {
    let best = null;
    let bestD = Infinity;
    for (const bed of this.beds) {
      const d = Math.hypot(bed.cx - x, bed.cy - y);
      if (d < bestD) { bestD = d; best = bed; }
    }
    return bestD <= maxDist ? best : null;
  }

  bedAt(x, y) {
    return this.beds.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) ?? null;
  }

  bedUnderPlayer() {
    return this.nearestBed(this.player.x, this.player.y, 88);
  }

  actOnBed(bed) {
    if (!bed) { this.toast = { text: 'Walk closer to a garden bed.', ttl: 2.4, tone: 'warn' }; return false; }
    const tool = this.player.tool;
    if (tool === 'hoe') return this.tillBed(bed);
    if (tool === 'seeds') return this.plantBed(bed);
    if (tool === 'water') return this.waterBed(bed);
    if (tool === 'harvest') return this.harvestBed(bed);
    return false;
  }

  tillBed(bed) {
    if (bed.crop) { this.toast = { text: 'Something is already growing here.', ttl: 2.4, tone: 'warn' }; return false; }
    if (bed.tilled) { this.toast = { text: 'This bed is already tilled.', ttl: 2.2, tone: 'warn' }; return false; }
    if (!this.spend(ENERGY_COST.till, 'till the soil')) return false;
    bed.tilled = true;
    bed.water = Math.max(bed.water, 12);
    this.stats.tilled += 1;
    this.puff(bed.cx, bed.cy + 10, '#8b6642', 10);
    this.toast = { text: 'Soil turned — ready for seeds.', ttl: 2.6, tone: 'good' };
    return true;
  }

  plantReason(cropId) {
    const crop = CROPS[cropId];
    if (!crop) return 'Unknown seed.';
    if ((this.seeds[cropId] ?? 0) <= 0) return `No ${crop.name} seeds left — buy some (B).`;
    if (!this.inSeason(cropId)) {
      const list = crop.seasons.map((s) => this.seasonName(s)).join('/');
      return `${crop.name} only grows in ${list}.`;
    }
    return null;
  }

  plantBed(bed) {
    if (!bed.tilled) { this.toast = { text: 'Till this bed with the hoe first.', ttl: 2.6, tone: 'warn' }; return false; }
    if (bed.crop) { this.toast = { text: 'This bed is occupied.', ttl: 2.4, tone: 'warn' }; return false; }
    const id = this.selectedSeed;
    const reason = this.plantReason(id);
    if (reason) { this.toast = { text: reason, ttl: 3, tone: 'warn' }; return false; }
    if (!this.spend(ENERGY_COST.plant, 'plant seeds')) return false;
    this.seeds[id] -= 1;
    bed.crop = id;
    bed.growth = 0;
    bed.stage = 0;
    this.stats.planted += 1;
    this.puff(bed.cx, bed.cy, CROPS[id].color, 6);
    this.toast = { text: `${CROPS[id].name} planted. Keep it watered.`, ttl: 2.8, tone: 'good' };
    return true;
  }

  waterBed(bed) {
    if (!bed.tilled) { this.toast = { text: 'Till the soil before watering.', ttl: 2.4, tone: 'warn' }; return false; }
    if (bed.water >= 96) { this.toast = { text: 'This bed is already soaked.', ttl: 2.2, tone: 'warn' }; return false; }
    if (!this.spend(ENERGY_COST.water, 'water the bed')) return false;
    bed.water = 100;
    this.player.watering = 0.85;
    this.player.facing = bed.cy < this.player.y - 20 ? 'up' : bed.cy > this.player.y + 20 ? 'down' : this.player.facing;
    this.stats.watered += 1;
    const hand = this.handPosition();
    for (let i = 0; i < 9; i++) this.spawnDrop(hand.x, hand.y - 4);
    this.toast = { text: 'Watered — the soil darkens with moisture.', ttl: 2.6, tone: 'good' };
    return true;
  }

  harvestBed(bed) {
    if (!bed.crop) { this.toast = { text: 'Nothing planted in this bed.', ttl: 2.2, tone: 'warn' }; return false; }
    if (bed.stage < 4) {
      this.toast = { text: `${CROPS[bed.crop].name} is still ${['a seedling', 'a sprout', 'young', 'flowering'][bed.stage] ?? 'growing'}.`, ttl: 2.6, tone: 'warn' };
      return false;
    }
    if (!this.spend(ENERGY_COST.harvest, 'harvest the crop')) return false;
    const id = bed.crop;
    const crop = CROPS[id];
    const amount = crop.yield;
    this.harvested[id] += amount;
    this.stats.harvested += amount;
    this.confetti = 1;
    const hand = this.handPosition();
    for (let i = 0; i < 8; i++) this.spawnSpark(hand.x, hand.y - 18, crop.color);
    bed.crop = null;
    bed.growth = 0;
    bed.stage = 0;
    bed.tilled = true;
    this.toast = { text: `+${amount} ${crop.name}${amount > 1 ? 's' : ''} in the basket.`, ttl: 2.8, tone: 'good' };
    return true;
  }

  buySeed(cropId = this.selectedSeed) {
    const crop = CROPS[cropId];
    if (!crop) return false;
    if (this.coins < crop.cost) {
      this.toast = { text: `Not enough coins — ${crop.name} seeds cost ${crop.cost}.`, ttl: 2.6, tone: 'warn' };
      return false;
    }
    this.coins -= crop.cost;
    this.seeds[cropId] = (this.seeds[cropId] ?? 0) + 1;
    this.toast = { text: `Bought 1 ${crop.name} seed for ${crop.cost}c.`, ttl: 2.4, tone: 'good' };
    return true;
  }

  harvestValue() {
    return CROP_IDS.reduce((sum, id) => sum + this.harvested[id] * CROPS[id].sell, 0);
  }

  harvestCount() {
    return CROP_IDS.reduce((sum, id) => sum + this.harvested[id], 0);
  }

  sellAll() {
    const total = this.harvestValue();
    if (total <= 0) {
      this.toast = { text: 'The basket is empty — harvest something first.', ttl: 2.6, tone: 'warn' };
      return 0;
    }
    const count = this.harvestCount();
    this.coins += total;
    this.stats.soldCoins += total;
    for (const id of CROP_IDS) this.harvested[id] = 0;
    this.toast = { text: `Sold ${count} crop${count === 1 ? '' : 's'} for ${total} coins.`, ttl: 3.2, tone: 'good' };
    for (let i = 0; i < 10; i++) this.spawnSpark(1100, 440, '#e2a83f');
    return total;
  }

  advanceDay() {
    let grown = 0;
    let rainWatered = 0;

    this.day += 1;
    if (this.day > DAYS_PER_SEASON) {
      this.day = 1;
      this.seasonIndex = (this.seasonIndex + 1) % SEASONS.length;
      if (this.seasonIndex === 0) this.year += 1;
    }

    const season = this.season;
    const roll = this.rng();
    this.weather = roll < season.rain ? 'rain' : 'sunny';
    if (this.weather === 'rain') {
      for (const bed of this.beds) {
        if (bed.tilled) { bed.water = 100; rainWatered += 1; }
      }
    }

    for (const bed of this.beds) {
      if (!bed.crop) continue;
      const crop = CROPS[bed.crop];
      if (bed.water > 0) {
        const seasonBonus = crop.seasons.includes(season.id) ? 1.25 : 0.7;
        bed.growth += season.growth * seasonBonus;
        const before = bed.stage;
        bed.stage = this.stageFor(bed.crop, bed.growth);
        if (bed.stage > before) grown += 1;
      }
      bed.water = Math.max(0, bed.water - (crop.waterNeed ?? 30));
    }

    this.stats.grown = grown;
    this.energy = ENERGY_MAX;
    this.toast = null;
    return { grown, rainWatered };
  }

  sleep() {
    if (this.screen !== 'playing') return null;
    const finishedDay = this.day;
    const finishedSeason = this.season;
    const daily = { ...this.stats };
    const beforeCoins = this.coins;
    const overnight = this.advanceDay();
    this.summary = {
      day: finishedDay,
      seasonName: finishedSeason.name,
      nextDay: this.day,
      nextSeasonName: this.season.name,
      weather: this.weather,
      grown: overnight.grown,
      rainWatered: overnight.rainWatered,
      harvested: daily.harvested,
      soldCoins: daily.soldCoins,
      coins: this.coins,
      gainedCoins: this.coins - beforeCoins + daily.soldCoins,
      energyUsed: this.energyUsed,
      planted: daily.planted,
    };
    this.energyUsed = 0;
    this.stats = { tilled: 0, planted: 0, watered: 0, harvested: 0, soldCoins: 0, grown: 0 };
    this.screen = 'dayend';
    this.pendingBed = null;
    this.moveTarget = null;
    return this.summary;
  }

  continueDay() {
    this.screen = 'playing';
    this.summary = null;
    this.toast = { text: `Good morning — ${this.season.name}, day ${this.day}.`, ttl: 3.4, tone: 'good' };
  }

  handPosition() {
    const p = this.player;
    const dir = p.facing === 'left' ? -1 : 1;
    return { x: p.x + dir * 20, y: p.y - 26 };
  }

  spawnDrop(x, y) {
    this.particles.push({
      type: 'drop', x, y,
      vx: range(this.rng, -26, 26), vy: range(this.rng, 20, 70),
      life: range(this.rng, 0.35, 0.7), maxLife: 0.7, size: range(this.rng, 1.8, 3.4),
    });
  }

  spawnSpark(x, y, color) {
    this.particles.push({
      type: 'spark', x, y,
      vx: range(this.rng, -55, 55), vy: range(this.rng, -110, -30),
      life: range(this.rng, 0.45, 0.95), maxLife: 0.95, size: range(this.rng, 2, 4), color,
    });
  }

  puff(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        type: 'dust', x: x + range(this.rng, -16, 16), y: y + range(this.rng, -8, 8),
        vx: range(this.rng, -30, 30), vy: range(this.rng, -42, -8),
        life: range(this.rng, 0.4, 0.9), maxLife: 0.9, size: range(this.rng, 2, 5), color,
      });
    }
  }

  updateParticles(dt) {
    for (const p of this.particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.type === 'drop') p.vy += 340 * dt;
      else if (p.type === 'spark') p.vy += 160 * dt;
      else p.vy -= 14 * dt;
      p.vx *= 0.98;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
  }

  // One fixed simulation tick. Player movement is delegated so this stays the single entry point.
  step(dt, input) {
    this.time += dt;
    if (this.toast) {
      this.toast.ttl -= dt;
      if (this.toast.ttl <= 0) this.toast = null;
    }
    if (this.player.watering > 0) {
      this.player.watering = Math.max(0, this.player.watering - dt);
      if (this.screen === 'playing' && this.player.watering > 0 && Math.random() < 0.55) {
        const hand = this.handPosition();
        this.spawnDrop(hand.x, hand.y);
      }
    }
    if (this.confetti > 0) this.confetti = Math.max(0, this.confetti - dt * 0.8);
    this.updateParticles(dt);
    if (this.screen === 'playing') updatePlayer(this, input, dt);
    this.hoverBed = this.nearestBed(this.player.x, this.player.y, 86);
  }
}

const TOOL_HINTS = {
  hoe: 'Hoe: turn rough grass into a tilled bed.',
  seeds: 'Seeds: plant the selected seed in a tilled bed.',
  water: 'Watering Can: give a bed a good soak.',
  harvest: 'Basket: pick crops that have reached full size.',
};

// Imported after the class so player.js can stay free of world imports.
import { updatePlayer } from './player.js';
