// Bloomstead — content and tuning data for the garden.
// One file holds every number a designer would tweak: the canvas size, the
// day length, the season goal, the crops with their prices and seasons, the
// upgrades and the weather. Nothing here touches the DOM or the canvas.

export const VIEW = { W: 1280, H: 720 };

export const DAY_SECONDS = 60;
export const TOTAL_DAYS = 12;
export const GOAL_EARNED = 400;
export const START_COINS = 40;
export const WILT_AFTER_SECONDS = 45;

export const SEASONS = [
  { id: 'spring', name: 'Spring', color: '#7cb95c', pale: '#dcefd2', sky: '#eef7e6' },
  { id: 'summer', name: 'Summer', color: '#e0a83c', pale: '#fbeec8', sky: '#fdf6da' },
  { id: 'autumn', name: 'Autumn', color: '#c96f35', pale: '#f6ddc4', sky: '#fbf0dd' },
  { id: 'winter', name: 'Winter', color: '#6d9dbd', pale: '#d5e5f0', sky: '#eaf2f7' },
];

export function seasonOf(day) {
  const index = Math.max(0, Math.min(SEASONS.length - 1, Math.floor((day - 1) / 3)));
  return SEASONS[index];
}

// Crops: seedCost is what one seed costs, sell is what one harvest pays,
// growSeconds is the time to maturity at full rate, seasons list where the
// crop thrives (anywhere else it sleeps), waterUse scales how fast the soil
// under it dries. shape/leaf/fruit drive the plant drawings in plants.js.
export const CROPS = {
  radish: {
    name: 'Radish', seedCost: 3, sell: 9, growSeconds: 30,
    seasons: ['spring', 'autumn', 'winter'], waterUse: 1.0,
    leaf: '#3f9e4d', fruit: '#e2556b', shape: 'root', blurb: 'Quick and hardy',
  },
  lettuce: {
    name: 'Lettuce', seedCost: 5, sell: 15, growSeconds: 46,
    seasons: ['spring', 'autumn'], waterUse: 1.0,
    leaf: '#79bd45', fruit: '#a8d94e', shape: 'ball', blurb: 'Leafy and light',
  },
  strawberry: {
    name: 'Strawberry', seedCost: 9, sell: 28, growSeconds: 55,
    seasons: ['spring', 'summer'], waterUse: 1.3,
    leaf: '#2f8f46', fruit: '#ef4d6d', shape: 'berry', blurb: 'Sweet and thirsty',
  },
  sunflower: {
    name: 'Sunflower', seedCost: 7, sell: 24, growSeconds: 70,
    seasons: ['summer'], waterUse: 0.7,
    leaf: '#4d9e3f', fruit: '#f7b500', shape: 'head', blurb: 'Tall sun-chaser',
  },
  tomato: {
    name: 'Tomato', seedCost: 8, sell: 27, growSeconds: 80,
    seasons: ['summer'], waterUse: 1.1,
    leaf: '#3d8b40', fruit: '#e8442e', shape: 'round', blurb: 'The summer classic',
  },
  pumpkin: {
    name: 'Pumpkin', seedCost: 12, sell: 46, growSeconds: 100,
    seasons: ['autumn'], waterUse: 1.2,
    leaf: '#4a8f3c', fruit: '#e8862e', shape: 'biground', blurb: 'Slow, heavy, golden',
  },
};

export const CROP_ORDER = ['radish', 'lettuce', 'strawberry', 'sunflower', 'tomato', 'pumpkin'];

export const UPGRADES = {
  bigcan: { name: 'Big Watering Can', cost: 45, blurb: 'Waters neighbours too' },
  compost: { name: 'Compost Bin', cost: 50, blurb: 'Growth +25%' },
  bed: { name: 'Extra Bed', cost: 60, blurb: 'Four more plots' },
  sprinkler: { name: 'Sprinkler', cost: 80, blurb: '+25 water each morning' },
};

export const UPGRADE_ORDER = ['bigcan', 'compost', 'bed', 'sprinkler'];

export const WEATHERS = {
  sunny: { name: 'Sunny', drain: 1.0, blurb: 'A bright growing day' },
  cloud: { name: 'Cloudy', drain: 0.8, blurb: 'Soft light, slow drying' },
  rain: { name: 'Rainy', drain: 0.0, blurb: 'Rain waters every plot +40' },
  heat: { name: 'Heatwave', drain: 1.8, blurb: 'Soil dries fast — water often' },
};

export const PLOT_COLS = 4;
export const BASE_PLOT_ROWS = 4;
export const EXTRA_BED_ROWS = 1;

export const PALETTE = {
  page: '#2e2a22',
  cream: '#f7f1e3',
  paper: '#fffaf0',
  ink: '#2e2a22',
  softInk: '#6b5f4c',
  soilDry: '#b98d5f',
  soilWet: '#7d5a38',
  soilLine: '#8a6a44',
  wood: '#8a5a33',
  woodDark: '#6e4525',
  grass: '#8fbf6a',
  grassDark: '#6da34e',
  terracotta: '#b4502e',
  terracottaDark: '#933d21',
  sage: '#5d8a4a',
  gold: '#e0a83c',
  panel: '#fffaf0',
  panelLine: '#e3d5b8',
};
