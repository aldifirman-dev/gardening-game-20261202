export const WIDTH = 1280;
export const HEIGHT = 720;
export const DAY_SECONDS = 24;
export const DAYS_PER_SEASON = 4;
export const WATER_MAX = 48;
export const WATER_REGEN = 0.42;
export const SUNNY_REGEN = 0.16;
export const WATER_COST = 1;
export const COMBO_WINDOW = 6;
export const COMBO_MAX = 5;
export const PLOT_POSITIONS = [
  { x: 345, y: 260 }, { x: 510, y: 260 }, { x: 675, y: 260 }, { x: 840, y: 260 },
  { x: 345, y: 375 }, { x: 510, y: 375 }, { x: 675, y: 375 }, { x: 840, y: 375 },
  { x: 345, y: 490 }, { x: 510, y: 490 }, { x: 675, y: 490 }, { x: 840, y: 490 },
];

export const CROPS = {
  carrot: { name: 'Carrot', color: '#f18532', leaf: '#519844', steps: 3, value: 10, seed: 1, key: '1' },
  tomato: { name: 'Tomato', color: '#e64b3c', leaf: '#398d4a', steps: 5, value: 25, seed: 2, key: '2' },
  pumpkin: { name: 'Pumpkin', color: '#efa03f', leaf: '#407d43', steps: 8, value: 60, seed: 3, key: '3' },
};
export const CROP_ORDER = ['carrot', 'tomato', 'pumpkin'];

export const SEASONS = [
  { name: 'Spring', crop: 'carrot', sky: '#b8e4a0', grass: '#8fca76', accent: '#f5e1a1', icon: '✿' },
  { name: 'Summer', crop: 'tomato', sky: '#a9db8a', grass: '#88bd62', accent: '#f5c55f', icon: '☀' },
  { name: 'Autumn', crop: 'pumpkin', sky: '#e8b979', grass: '#a7ad62', accent: '#dc8b49', icon: '❧' },
  { name: 'Winter', crop: null, sky: '#c4dfdf', grass: '#a9c5b7', accent: '#eaf2eb', icon: '❄' },
];

export const COLORS = {
  ink: '#3e5035',
  cream: '#fff8df',
  panel: '#fff5d8',
  panelEdge: '#886542',
  soil: '#95633b',
  soilDark: '#65442f',
  soilWet: '#493b32',
  grass: '#8fca76',
  gold: '#f8c64b',
};
