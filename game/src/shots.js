import { CROPS, CROP_ORDER } from './config.js';
import {
  createGameState, harvestCrop, plantSeed, startGame, updateGame, waterPlot,
} from './state.js';

function pilot(state, duration, mode) {
  const dt = 1 / 30;
  let actionClock = 0;
  let cursor = 0;
  const rounds = mode === 'plant' ? 0 : mode === 'water' ? 1 : 2;
  for (let time = 0; time < duration; time += dt) {
    updateGame(state, dt);
    actionClock += dt;
    if (actionClock < (mode === 'plant' ? 0.18 : 0.13)) continue;
    actionClock = 0;
    if (mode === 'plant') {
      const empty = state.plots.find((plot) => !plot.crop);
      if (empty) {
        state.selectedSeed = CROP_ORDER[(cursor++) % 3];
        plantSeed(state, empty);
        state.gardener.x = empty.x - 36;
        state.gardener.y = empty.y - 20;
      }
      continue;
    }
    if (mode === 'water') {
      const candidates = state.plots.filter((plot) => plot.crop && plot.crop.growth < CROPS[plot.crop.type].steps);
      if (candidates.length && state.water >= 1) {
        const chosen = candidates[(cursor++ * 3 + rounds) % candidates.length];
        waterPlot(state, chosen);
        state.gardener.x = chosen.x - 34;
        state.gardener.y = chosen.y - 21;
      }
      continue;
    }
    const ready = state.plots.find((plot) => plot.crop && plot.crop.growth >= CROPS[plot.crop.type].steps);
    if (ready && cursor % 4 === 0) {
      harvestCrop(state, ready);
      state.gardener.x = ready.x - 34;
      state.gardener.y = ready.y - 20;
    } else {
      const growing = state.plots.find((plot) => plot.crop && plot.crop.growth < CROPS[plot.crop.type].steps);
      if (growing && state.water >= 1) waterPlot(state, growing);
    }
    cursor += 1;
  }
}

function prepareGarden(state, variety = true) {
  for (let index = 0; index < state.plots.length; index += 1) {
    state.selectedSeed = variety ? CROP_ORDER[index % 3] : 'carrot';
    plantSeed(state, index);
  }
}

export function stageShot(scene, seed) {
  const state = createGameState(seed);
  if (scene === 'start') {
    state.screen = 'title';
    for (let i = 0; i < 80; i += 1) updateGame(state, 1 / 30);
    return state;
  }
  startGame(state);
  if (scene === 'plant') {
    pilot(state, 6, 'plant');
    for (let i = 0; i < 5; i += 1) {
      const plot = state.plots[i];
      if (plot?.crop && i % 2 === 0) waterPlot(state, plot);
    }
    state.gardener.x = 510;
    state.gardener.y = 235;
    state.gardener.spray = 0.22;
    return state;
  }
  if (scene === 'water') {
    prepareGarden(state, true);
    for (const plot of state.plots) {
      const stages = [0, 1, 2, 3][plot.id % 4];
      for (let step = 0; step < stages; step += 1) waterPlot(state, plot);
    }
    state.gardener.x = 510;
    state.gardener.y = 350;
    state.gardener.spray = 3;
    state.gardener.sprayTarget = { x: 675, y: 375 };
    state.bannerTime = 0;
    state.particles.push(
      { x: 557, y: 327, vx: 15, vy: -42, life: 2.7, maxLife: 2.7, size: 4, color: '#c6f4ff', kind: 'water' },
      { x: 582, y: 316, vx: -14, vy: -58, life: 2.5, maxLife: 2.5, size: 3, color: '#e5fbff', kind: 'water' },
      { x: 610, y: 330, vx: 9, vy: -52, life: 2.8, maxLife: 2.8, size: 4, color: '#c6f4ff', kind: 'water' },
      { x: 637, y: 343, vx: -8, vy: -44, life: 2.6, maxLife: 2.6, size: 3, color: '#e5fbff', kind: 'water' },
    );
    return state;
  }
  const harvestTypes = ['carrot', 'tomato', 'pumpkin', 'carrot', 'tomato', 'pumpkin', 'carrot', 'tomato'];
  harvestTypes.forEach((type, index) => {
    state.selectedSeed = type;
    plantSeed(state, index);
  });
  for (const plot of state.plots) {
    if (!plot.crop) continue;
    for (let step = 0; step < CROPS[plot.crop.type].steps; step += 1) waterPlot(state, plot);
  }
  state.season = 1;
  for (let index = 0; index < 3; index += 1) harvestCrop(state, index);
  state.day = 3;
  state.dayTime = 18;
  state.elapsed = 66;
  state.bestSeason = 'Summer';
  const ready = state.plots.find((plot) => plot.crop && plot.crop.growth >= CROPS[plot.crop.type].steps);
  state.gardener.x = ready ? ready.x - 34 : 668;
  state.gardener.y = ready ? ready.y - 20 : 350;
  state.gardener.harvest = 2;
  state.gardener.spray = 0;
  state.gardener.sprayTarget = null;
  state.bannerTime = 0;
  return state;
}
