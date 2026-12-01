// Deterministic staged scenes for the four submission screenshots.
import { CROPS, SEEDS } from './config.js';

const STILL = { keys: { up: false, down: false, left: false, right: false } };

function stageBed(world, index, cropId, stage, water = 60) {
  const bed = world.beds[index];
  if (!cropId) {
    bed.tilled = false;
    bed.crop = null;
    bed.growth = 0;
    bed.stage = 0;
    bed.water = 0;
    return;
  }
  const crop = CROPS[cropId];
  const per = crop.growthDays / 4;
  bed.tilled = true;
  bed.crop = cropId;
  bed.stage = stage;
  bed.growth = stage >= 4 ? crop.growthDays : per * (stage + 0.55);
  bed.water = water;
}

function settle(world, steps = 40) {
  for (let i = 0; i < steps; i++) world.step(1 / 60, STILL);
}

function calm(world) {
  world.toast = null;
  world.pendingBed = null;
  world.moveTarget = null;
  world.player.moving = false;
  world.highlightBed = null;
  world.energyUsed = 0;
}

function sparkleBed(world, bed, count = 6) {
  for (let i = 0; i < count; i++) world.spawnSpark(bed.cx + (i - count / 2) * 9, bed.cy - 12 - (i % 3) * 7, '#f4d77c');
}

export function setupShot(world, shot, seed) {
  world.screen = 'playing';
  world.toast = null;

  if (shot === 'cover') {
    const layout = [
      ['tomato', 4], ['carrot', 2], ['herb', 3], ['pumpkin', 0], ['berry', 1], ['sunflower', 2],
      ['carrot', 4], ['tomato', 1], ['berry', 3], ['herb', 2], ['tomato', 2], ['carrot', 0],
      ['sunflower', 4], ['pumpkin', 3], ['berry', 2], ['herb', 1], ['tomato', 3], ['carrot', 3],
      ['pumpkin', 4], ['sunflower', 1], ['berry', 0], ['herb', 4], ['carrot', 1], ['tomato', 0],
    ];
    world.seasonIndex = 2; // autumn: pumpkins belong
    world.day = 4;
    world.year = 1;
    world.weather = 'sunny';
    world.coins = 68;
    world.energy = 72;
    world.seeds = { tomato: 2, carrot: 3, pumpkin: 1, sunflower: 0, berry: 2, herb: 2 };
    world.harvested = { tomato: 3, carrot: 2, pumpkin: 1, sunflower: 1, berry: 0, herb: 2 };
    world.selectedSeed = 'carrot';
    for (let i = 0; i < layout.length; i++) {
      stageBed(world, i, layout[i][0], layout[i][1], i % 4 === 0 ? 100 : i % 5 === 0 ? 10 : 58);
    }
    // one wild bed and one freshly tilled bed, so both soil states read clearly
    stageBed(world, 5, null);
    stageBed(world, 11, null);
    world.beds[11].tilled = true;
    world.beds[11].water = 20;
    stageBed(world, 23, null);
    world.screen = 'playing';
    world.player.tool = 'water';
    world.player.x = 640;
    world.player.y = 446;
    world.player.facing = 'up';
    world.player.watering = 0;
    world.hint = 'Watering the tomatoes — the soil turns dark and rich.';
    settle(world, 24);

    world.camera = { x: 432, y: 338, zoom: 1 };
    world.player.x = 636;
    world.player.y = 446;
    world.player.facing = 'up';
    world.player.tool = 'water';
    world.player.watering = 2.6;
    const bed = world.beds[16];
    bed.water = 100;
    world.hoverBed = bed;
    world.highlightBed = null;
    const hand = world.handPosition();
    for (let i = 0; i < 16; i++) world.spawnDrop(hand.x + (i % 4) * 3 - 6, hand.y - 2);
    world.updateParticles(0.05);
    world.time = 3.4;
    return world;
  }

  if (shot === 'grow') {
    const layout = [
      ['carrot', 3], ['tomato', 2], ['herb', 1], ['sunflower', 3], ['berry', 2], ['carrot', 2],
      ['tomato', 0], ['berry', 1], ['sunflower', 4], ['tomato', 3], ['pumpkin', 2], ['herb', 2],
      ['herb', 4], ['carrot', 4], ['tomato', 1], ['berry', 3], ['sunflower', 2], ['carrot', 1],
      ['berry', 4], ['herb', 3], ['tomato', 2], ['sunflower', 1], ['carrot', 0], ['berry', 0],
    ];
    world.seasonIndex = 1;
    world.day = 6;
    world.weather = 'sunny';
    world.coins = 52;
    world.energy = 64;
    world.seeds = { tomato: 1, carrot: 2, pumpkin: 0, sunflower: 1, berry: 2, herb: 1 };
    world.harvested = { tomato: 1, carrot: 2, pumpkin: 0, sunflower: 0, berry: 1, herb: 0 };
    world.selectedSeed = 'sunflower';
    for (let i = 0; i < layout.length; i++) {
      stageBed(world, i, layout[i][0], layout[i][1], i % 3 === 0 ? 100 : 45);
    }
    world.player.tool = 'harvest';
    world.player.x = 462;
    world.player.y = 372;
    world.player.facing = 'left';
    settle(world, 20);

    world.camera = { x: 348, y: 330, zoom: 2.0 };
    const hero = world.beds[8];
    world.highlightBed = hero;
    world.hoverBed = hero;
    world.player.x = 466;
    world.player.y = 392;
    world.player.facing = 'left';
    world.player.tool = 'harvest';
    world.hint = 'A sunflower reaches full bloom — golden ring means ready.';
    sparkleBed(world, hero, 8);
    world.updateParticles(0.04);
    world.time = 5.2;
    return world;
  }

  if (shot === 'water') {
    const layout = [
      ['berry', 3], ['tomato', 2], ['carrot', 1], ['herb', 2], ['sunflower', 3], ['tomato', 1],
      ['carrot', 2], ['sunflower', 4], ['berry', 2], ['tomato', 3], ['herb', 1], ['carrot', 0],
      ['tomato', 1], ['berry', 3], ['sunflower', 2], ['herb', 4], ['carrot', 3], ['tomato', 0],
      ['berry', 1], ['herb', 2], ['carrot', 4], ['sunflower', 1], ['tomato', 2], ['berry', 0],
    ];
    world.seasonIndex = 1;
    world.day = 2;
    world.weather = 'sunny';
    world.coins = 41;
    world.energy = 58;
    world.seeds = { tomato: 2, carrot: 1, pumpkin: 1, sunflower: 2, berry: 1, herb: 2 };
    world.harvested = { tomato: 2, carrot: 1, pumpkin: 0, sunflower: 0, berry: 1, herb: 0 };
    world.selectedSeed = 'berry';
    for (let i = 0; i < layout.length; i++) {
      stageBed(world, i, layout[i][0], layout[i][1], i === 15 || i === 14 || i === 16 ? 100 : i % 6 === 0 ? 0 : 28);
    }
    world.player.tool = 'water';
    world.player.x = 505;
    world.player.y = 474;
    world.player.facing = 'up';
    settle(world, 22);

    world.camera = { x: 432, y: 392, zoom: 1.22 };
    world.player.x = 505;
    world.player.y = 424;
    world.player.facing = 'down';
    world.player.tool = 'water';
    world.player.watering = 2.4;
    world.beds[15].water = 100;
    world.hoverBed = world.beds[15];
    world.highlightBed = null;
    const hand = world.handPosition();
    for (let i = 0; i < 18; i++) world.spawnDrop(hand.x + (i % 5) * 3 - 7, hand.y - 1);
    world.updateParticles(0.05);
    world.hint = 'A full can — the soaked bed turns dark and rich.';
    world.time = 4.6;
    return world;
  }

  if (shot === 'harvest') {
    const layout = [
      ['pumpkin', 4], ['carrot', 4], ['tomato', 4], ['sunflower', 4], ['herb', 4], ['berry', 4],
      ['tomato', 4], ['carrot', 3], ['pumpkin', 4], ['herb', 2], ['berry', 4], ['sunflower', 3],
      ['carrot', 4], ['tomato', 3], ['herb', 4], ['berry', 2], ['pumpkin', 3], ['carrot', 2],
      ['sunflower', 4], ['tomato', 4], ['berry', 1], ['herb', 3], ['carrot', 1], ['pumpkin', 2],
    ];
    world.seasonIndex = 2;
    world.day = 5;
    world.weather = 'sunny';
    world.coins = 46;
    world.energy = 38;
    world.seeds = { tomato: 3, carrot: 2, pumpkin: 1, sunflower: 1, berry: 2, herb: 2 };
    world.harvested = { tomato: 4, carrot: 3, pumpkin: 2, sunflower: 2, berry: 3, herb: 2 };
    world.selectedSeed = 'pumpkin';
    for (let i = 0; i < layout.length; i++) {
      stageBed(world, i, layout[i][0], layout[i][1], 40);
    }
    world.player.tool = 'harvest';
    world.player.x = 206;
    world.player.y = 352;
    world.player.facing = 'up';
    settle(world, 18);

    world.camera = { x: 424, y: 352, zoom: 1.02 };
    world.player.x = 206;
    world.player.y = 352;
    world.player.facing = 'up';
    world.player.tool = 'harvest';
    world.hoverBed = null;
    world.highlightBed = null;
    sparkleBed(world, world.beds[0], 5);
    world.updateParticles(0.03);

    world.coins = 142;
    world.stats.harvested = 12;
    world.stats.soldCoins = 96;
    world.stats.planted = 4;
    world.energyUsed = 42;
    world.day = 5;
    world.weather = 'sunny';
    world.screen = 'playing';
    world.sleep();
    world.summary.harvested = 12;
    world.summary.soldCoins = 96;
    world.summary.grown = 9;
    world.summary.rainWatered = 0;
    world.summary.energyUsed = 42;
    world.weather = 'sunny';
    world.summary.weather = 'sunny';
    world.summary.nextDay = 6;
    world.summary.nextSeasonName = 'Autumn';
    world.summary.coins = 142;
    world.screen = 'dayend';
    world.time = 2.4;
    return world;
  }

  world.screen = 'title';
  return world;
}

export const SHOT_NAMES = ['cover', 'grow', 'water', 'harvest'];
export { SEEDS };
