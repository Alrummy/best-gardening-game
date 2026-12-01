// Sunpatch Garden — configuration: palette, crops, seasons, grid and UI layout.
export const VIEW = { w: 1280, h: 720 };

export const COLORS = {
  grass: '#7da84e',
  grassDark: '#5c8638',
  grassDeep: '#476b2b',
  grassLight: '#9cc267',
  soil: '#7a5434',
  soilLight: '#8f6743',
  soilDark: '#573a24',
  soilWet: '#4a3220',
  soilWetLight: '#5d422b',
  cream: '#f7e9c9',
  creamDim: '#ead7ae',
  parchment: '#f3e3bd',
  ink: '#33241a',
  inkSoft: '#5a4633',
  wood: '#8b5f3b',
  woodLight: '#b07d51',
  woodDark: '#5c3d26',
  gold: '#e2a83f',
  goldDark: '#b47f26',
  leaf: '#4f7d3a',
  leafLight: '#76a94f',
  red: '#c8503c',
  redDark: '#943627',
  blue: '#7fa8b8',
  water: '#78b4d2',
  waterLight: '#b6e0f0',
  pink: '#d98a96',
  purple: '#8a6aa8',
  orange: '#d97a2f',
  shadow: 'rgba(40, 28, 16, 0.28)',
  outline: '#3a291c',
  panelGreen: '#4d6b3a',
  panelGreenDark: '#3a5230',
  autumn: '#c47b3a',
  winter: '#8fa9bd',
};

export const FONTS = {
  display: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif",
  body: "'Trebuchet MS', 'Segoe UI', Verdana, sans-serif",
  mono: "'Courier New', monospace",
};

export const GRID = {
  cols: 6,
  rows: 4,
  x: 56,
  y: 140,
  cw: 122,
  ch: 100,
  gx: 8,
  gy: 8,
};

export const BED_COUNT = GRID.cols * GRID.rows;

export const SEEDS = [
  { id: 'tomato', name: 'Tomato', color: '#c8503c', seasons: ['spring', 'summer'], growthDays: 4, waterNeed: 30, cost: 8, sell: 16, yield: 2, blurb: 'Juicy and quick' },
  { id: 'carrot', name: 'Carrot', color: '#d97a2f', seasons: ['spring', 'autumn'], growthDays: 3, waterNeed: 24, cost: 5, sell: 10, yield: 2, blurb: 'Crunchy roots' },
  { id: 'pumpkin', name: 'Pumpkin', color: '#e08a2e', seasons: ['autumn'], growthDays: 6, waterNeed: 40, cost: 18, sell: 38, yield: 1, blurb: 'Autumn prize' },
  { id: 'sunflower', name: 'Sunflower', color: '#ecc24a', seasons: ['summer', 'autumn'], growthDays: 5, waterNeed: 34, cost: 12, sell: 24, yield: 1, blurb: 'Tall and golden' },
  { id: 'berry', name: 'Berry', color: '#9a5a8c', seasons: ['summer'], growthDays: 4, waterNeed: 28, cost: 10, sell: 20, yield: 3, blurb: 'Sweet clusters' },
  { id: 'herb', name: 'Herb', color: '#5f9948', seasons: ['spring', 'summer'], growthDays: 3, waterNeed: 20, cost: 4, sell: 8, yield: 2, blurb: 'Fragrant leaves' },
];

export const CROPS = SEEDS.reduce((map, seed) => {
  map[seed.id] = seed;
  return map;
}, {});

export const CROP_IDS = SEEDS.map((s) => s.id);

export const SEASONS = [
  { id: 'spring', name: 'Spring', growth: 1.15, rain: 0.34, tint: 'rgba(150, 205, 120, 0.05)', sky: '#a9cd7d', note: 'Soft rains, quick sprouts' },
  { id: 'summer', name: 'Summer', growth: 1.05, rain: 0.12, tint: 'rgba(255, 190, 90, 0.08)', sky: '#c9d77a', note: 'Long golden days' },
  { id: 'autumn', name: 'Autumn', growth: 1.0, rain: 0.3, tint: 'rgba(220, 140, 60, 0.12)', sky: '#c9a464', note: 'Pumpkin weather' },
  { id: 'winter', name: 'Winter', growth: 0.6, rain: 0.24, tint: 'rgba(170, 205, 230, 0.16)', sky: '#93a9b8', note: 'The garden rests' },
];

export const SEASON_LENGTH = 7;
export const DAYS_PER_SEASON = SEASON_LENGTH;

export const ENERGY_MAX = 100;
export const ENERGY_COST = { till: 6, plant: 4, water: 4, harvest: 5 };

export const TOOLS = [
  { id: 'hoe', name: 'Hoe', key: '1', hint: 'Till empty soil' },
  { id: 'seeds', name: 'Seeds', key: '2', hint: 'Plant the selected seed' },
  { id: 'water', name: 'Watering Can', key: '3', hint: 'Soak a bed' },
  { id: 'harvest', name: 'Basket', key: '4', hint: 'Pick mature crops' },
];

export const STAGE_NAMES = ['Seedling', 'Sprout', 'Young', 'Flowering', 'Mature'];

// Screen layout shared by the renderer and the input hit-tester.
export const UI = {
  topbar: { x: 0, y: 0, w: 1280, h: 72 },
  coinChip: { x: 468, y: 16, w: 152, h: 40 },
  dayChip: { x: 630, y: 16, w: 260, h: 40 },
  weatherChip: { x: 900, y: 16, w: 118, h: 40 },
  sleep: { x: 1028, y: 14, w: 122, h: 44 },
  help: { x: 1160, y: 14, w: 68, h: 44 },
  seedPanel: { x: 856, y: 84, w: 400, h: 232 },
  seedRowX: 864,
  seedRowY: 122,
  seedRowW: 384,
  seedRowH: 28,
  seedRowGap: 31,
  seedBuyX: 1194,
  seedBuyW: 46,
  seedBuyH: 22,
  harvestPanel: { x: 856, y: 324, w: 400, h: 146 },
  sellBtn: { x: 864, y: 428, w: 384, h: 32 },
  calendarPanel: { x: 856, y: 476, w: 400, h: 116 },
  toolbar: { x: 24, y: 608, w: 1232, h: 100 },
  toolX: 44,
  toolY: 620,
  toolW: 92,
  toolH: 76,
  toolGap: 104,
  energyBar: { x: 468, y: 642, w: 340, h: 18 },
  statusX: 840,
};

export const GARDEN_VIEW = { x: 24, y: 78, w: 816, h: 520 };
export const FENCE = { x: 34, y: 90, w: 800, h: 496 };
export const START_COINS = 40;
export const START_SEEDS = { tomato: 3, carrot: 3, pumpkin: 1, sunflower: 1, berry: 1, herb: 2 };

export const SEASON_CAL_CELL = { x: 944, y: 524, w: 38, h: 16, gapX: 0, gapY: 19 };
