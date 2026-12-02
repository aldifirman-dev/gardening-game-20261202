import {
  COMBO_MAX, COMBO_WINDOW, CROPS, CROP_ORDER, DAY_SECONDS, DAYS_PER_SEASON, PLOT_POSITIONS,
  SEASONS, SUNNY_REGEN, WATER_COST, WATER_MAX, WATER_REGEN,
} from './config.js';
import { createRandom } from './random.js';

const clamp = (number, min, max) => Math.max(min, Math.min(max, number));

export function createGameState(seed = Date.now()) {
  const random = createRandom(seed);
  return {
    random, seed, screen: 'title', paused: false, muted: false, shopOpen: false,
    elapsed: 0, day: 1, season: 0, dayTime: 0, coins: 0, bestCoins: 0,
    bestSeason: 'Spring', water: WATER_MAX, sunnySpell: 0, weather: 'Sunny',
    weatherTime: 0, rainTime: 0, rainAnnounce: 0, banner: 'A new garden is waiting!',
    bannerTime: 3, seeds: { carrot: 4, tomato: 4, pumpkin: 4 }, selectedSeed: 'carrot',
    harvested: { carrot: 0, tomato: 0, pumpkin: 0 }, gardener: {
      x: 208, y: 385, facing: 1, speed: 205, target: null, queuedAction: null,
      spray: 0, sprayTarget: null, harvest: 0, walk: 0, blink: 0,
    },
    plots: PLOT_POSITIONS.map((pos, index) => ({
      id: index, x: pos.x, y: pos.y, crop: null, wet: 0, dryTime: 0, glow: 0,
    })),
    pests: [], particles: [], floats: [], butterflies: [], clouds: [],
    rainDrops: [], nextPest: 16, pestId: 0, nextWeather: 30,
    harvestFlash: 0, titleTime: 0, totalHarvested: 0, combo: 0, comboTime: 0,
    bestCombo: 0, audio: null,
    actionLog: [], mouse: { x: 0, y: 0 }, lastAnnouncement: '',
  };
}

export function currentSeason(state) { return SEASONS[state.season]; }
export function seasonBonus(state, cropType) {
  return currentSeason(state).crop === cropType ? 2 : 1;
}

export function setBanner(state, message, duration = 2.4) {
  state.banner = message;
  state.bannerTime = duration;
}

export function startGame(state) {
  state.screen = 'play';
  state.paused = false;
  setBanner(state, 'A little water, a lot of wonder.', 3);
}

export function plantSeed(state, plotOrId, cropType = state.selectedSeed) {
  const plot = typeof plotOrId === 'number' ? state.plots[plotOrId] : plotOrId;
  if (!plot || plot.crop || !CROPS[cropType] || state.seeds[cropType] <= 0) return false;
  state.seeds[cropType] -= 1;
  plot.crop = { type: cropType, growth: 0, thirsty: 0, plantedAt: state.elapsed, sparkle: 0 };
  plot.wet = 0.28;
  addParticles(state, plot.x, plot.y, '#e8c77d', 5, 'dust');
  addFloat(state, plot.x, plot.y - 28, `${CROPS[cropType].name} planted`, '#fff3c6');
  state.actionLog.push({ type: 'plant', plot: plot.id, cropType });
  return true;
}

export function waterPlot(state, plotOrId) {
  const plot = typeof plotOrId === 'number' ? state.plots[plotOrId] : plotOrId;
  if (!plot || !plot.crop || plot.crop.growth >= CROPS[plot.crop.type].steps || state.water < WATER_COST) return false;
  state.water = Math.max(0, state.water - WATER_COST);
  plot.crop.growth += 1;
  plot.crop.thirsty = 0;
  plot.wet = 1;
  plot.glow = 0.7;
  plot.crop.sparkle = 0.8;
  state.gardener.spray = 0.55;
  state.gardener.sprayTarget = { x: plot.x, y: plot.y };
  addParticles(state, plot.x, plot.y - 7, '#c6f4ff', 9, 'water');
  addFloat(state, plot.x, plot.y - 35, plot.crop.growth >= CROPS[plot.crop.type].steps ? 'Ready!' : 'Growing!', '#e7fbff');
  state.actionLog.push({ type: 'water', plot: plot.id });
  return true;
}

export function harvestCrop(state, plotOrId) {
  const plot = typeof plotOrId === 'number' ? state.plots[plotOrId] : plotOrId;
  if (!plot?.crop || plot.crop.growth < CROPS[plot.crop.type].steps) return false;
  const type = plot.crop.type;
  // Harvest combo: panen beruntun dalam jendela COMBO_WINDOW menaikkan
  // pengali koin sampai COMBO_MAX. Rantai putus kalau timer habis.
  state.combo = state.comboTime > 0 ? Math.min(state.combo + 1, COMBO_MAX) : 1;
  state.comboTime = COMBO_WINDOW;
  const value = CROPS[type].value * seasonBonus(state, type) * state.combo;
  state.coins += value;
  state.bestCoins = Math.max(state.bestCoins, state.coins);
  state.bestCombo = Math.max(state.bestCombo, state.combo);
  state.harvested[type] += 1;
  state.totalHarvested += 1;
  plot.crop = null;
  plot.wet = 0.25;
  plot.glow = 0;
  state.harvestFlash = 0.65;
  state.gardener.harvest = 0.55;
  addParticles(state, plot.x, plot.y - 10, CROPS[type].color, 14, 'harvest');
  addFloat(state, plot.x, plot.y - 35, state.combo > 1 ? `+${value} coins  ×${state.combo} COMBO!` : `+${value} coins`, '#fff2a1');
  if (state.combo === 2) setBanner(state, 'Combo ×2! Keep harvesting to raise it — up to ×5!', 2.6);
  state.actionLog.push({ type: 'harvest', plot: plot.id, cropType: type });
  return true;
}

export function shooPest(state, pestOrId) {
  const index = typeof pestOrId === 'number' ? state.pests.findIndex((pest) => pest.id === pestOrId) : state.pests.indexOf(pestOrId);
  if (index < 0) return false;
  const [pest] = state.pests.splice(index, 1);
  state.coins += 5;
  state.bestCoins = Math.max(state.bestCoins, state.coins);
  addParticles(state, pest.x, pest.y, '#fff3b1', 12, 'poof');
  addFloat(state, pest.x, pest.y - 18, '+5', '#fff0a1');
  state.actionLog.push({ type: 'shoo', pest: pest.id });
  return true;
}

export function buySeeds(state, type) {
  if (!CROPS[type] || state.coins < 12) return false;
  state.coins -= 12;
  state.seeds[type] += 3;
  setBanner(state, `Three ${CROPS[type].name.toLowerCase()} seeds for 12 coins!`);
  return true;
}

function addParticles(state, x, y, color, count, kind) {
  for (let i = 0; i < count; i += 1) {
    const angle = state.random.range(-Math.PI, Math.PI);
    const speed = state.random.range(28, kind === 'water' ? 100 : 65);
    state.particles.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - (kind === 'water' ? 30 : 18),
      life: state.random.range(0.35, 0.9), maxLife: 0, size: state.random.range(2, 5), color, kind,
    });
    state.particles[state.particles.length - 1].maxLife = state.particles[state.particles.length - 1].life;
  }
}

function addFloat(state, x, y, text, color) {
  state.floats.push({ x, y, text, color, life: 1.1 });
}

function spawnPest(state) {
  const candidates = state.plots.filter((plot) => plot.crop && plot.crop.growth > 0 && plot.crop.growth < CROPS[plot.crop.type].steps);
  if (!candidates.length) return;
  const plot = state.random.pick(candidates);
  state.pests.push({ id: ++state.pestId, plotId: plot.id, x: plot.x + state.random.range(-20, 20), y: plot.y - 40, life: 10, phase: state.random.range(0, 6) });
  setBanner(state, 'Aphids! Tap X nearby or click them to shoo them away.', 3.2);
}

function updateWeather(state, dt) {
  state.weatherTime += dt;
  state.rainAnnounce = Math.max(0, state.rainAnnounce - dt);
  if (state.rainTime > 0) {
    state.rainTime -= dt;
    state.weather = 'Rain';
    state.water = Math.min(WATER_MAX, state.water + dt * 12);
    for (const plot of state.plots) {
      plot.wet = Math.min(1, plot.wet + dt * 0.45);
      if (plot.crop) plot.crop.thirsty = Math.max(0, plot.crop.thirsty - dt * 0.75);
    }
    if (state.rainTime <= 0) {
      state.weather = 'Clearing';
      state.rainAnnounce = 2;
      setBanner(state, 'The rain has passed. The garden is refreshed!');
    }
  } else {
    state.weather = state.sunnySpell > 0 ? 'Hot sun' : 'Sunny';
    state.water = Math.min(WATER_MAX, state.water + dt * (state.sunnySpell > 0 ? SUNNY_REGEN : WATER_REGEN));
    if (state.sunnySpell > 0) state.sunnySpell -= dt;
    state.nextWeather -= dt;
    if (state.nextWeather <= 0) {
      if (state.random.next() < 0.68) {
        state.rainTime = 5 + state.random.range(0, 4);
        state.weather = 'Rain';
        setBanner(state, 'A gentle shower! Every plot drinks, and your can refills.', 3.5);
      } else {
        state.sunnySpell = 12;
        state.weather = 'Hot sun';
        setBanner(state, 'Sunny spell! The beds dry faster; water your thirsty crops.', 3.5);
      }
      state.nextWeather = state.random.range(32, 54);
    }
  }
}

function updatePlotDrying(state, dt) {
  for (const plot of state.plots) {
    plot.wet = Math.max(0, plot.wet - dt * (state.sunnySpell > 0 ? 0.2 : 0.085));
    plot.glow = Math.max(0, plot.glow - dt);
    if (!plot.crop) continue;
    plot.crop.sparkle = Math.max(0, plot.crop.sparkle - dt);
    if (plot.crop.growth < CROPS[plot.crop.type].steps) {
      plot.crop.thirsty += dt * (plot.wet > 0.2 ? 0.3 : 1);
    }
  }
}

function updatePests(state, dt) {
  state.nextPest -= dt;
  if (state.nextPest <= 0) {
    spawnPest(state);
    state.nextPest = state.random.range(18, 30);
  }
  for (let i = state.pests.length - 1; i >= 0; i -= 1) {
    const pest = state.pests[i];
    pest.life -= dt;
    pest.phase += dt * 7;
    if (pest.life <= 0) {
      const plot = state.plots[pest.plotId];
      if (plot?.crop) {
        plot.crop.growth = Math.max(0, plot.crop.growth - 1);
        plot.crop.thirsty = 0;
        addParticles(state, pest.x, pest.y, '#96bb60', 8, 'poof');
        setBanner(state, `An aphid nibbled a ${CROPS[plot.crop.type].name.toLowerCase()} stage!`);
      }
      state.pests.splice(i, 1);
    }
  }
}

function updateMovement(state, dt, keys = {}) {
  const gardener = state.gardener;
  let dx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  let dy = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
  const target = gardener.target;
  if (!dx && !dy && target) {
    dx = target.x - gardener.x;
    dy = target.y - gardener.y;
    const distance = Math.hypot(dx, dy);
    if (distance < 7) {
      gardener.x = target.x;
      gardener.y = target.y;
      gardener.target = null;
      if (gardener.queuedAction) {
        const action = gardener.queuedAction;
        gardener.queuedAction = null;
        performPlotAction(state, action.plotId, action.mode);
      }
      return;
    }
    dx /= distance;
    dy /= distance;
  }
  if (dx || dy) {
    const length = Math.hypot(dx, dy);
    gardener.x = clamp(gardener.x + dx / length * gardener.speed * dt, 85, 1095);
    gardener.y = clamp(gardener.y + dy / length * gardener.speed * dt, 205, 555);
    if (dx) gardener.facing = Math.sign(dx);
    gardener.walk += dt * 12;
  }
  gardener.blink += dt;
}

export function performPlotAction(state, plotId, mode = 'context') {
  const plot = state.plots[plotId];
  if (!plot) return false;
  if (mode === 'plant') return plantSeed(state, plot);
  if (mode === 'water') return waterPlot(state, plot);
  if (mode === 'harvest') return harvestCrop(state, plot);
  if (plot.crop) {
    if (plot.crop.growth >= CROPS[plot.crop.type].steps) return harvestCrop(state, plot);
    return waterPlot(state, plot);
  }
  return plantSeed(state, plot);
}

export function commandPlot(state, plotId, mode = 'context', walk = true) {
  const plot = state.plots[plotId];
  if (!plot) return false;
  if (!walk || Math.hypot(plot.x - state.gardener.x, plot.y - 20 - state.gardener.y) < 70) {
    return performPlotAction(state, plotId, mode);
  }
  state.gardener.target = { x: plot.x - state.gardener.facing * 28, y: plot.y - 22 };
  state.gardener.queuedAction = { plotId, mode };
  return true;
}

export function commandNearest(state, mode = 'context', maxDistance = Infinity) {
  let chosen = null;
  let distance = maxDistance;
  for (const plot of state.plots) {
    const d = Math.hypot(plot.x - state.gardener.x, plot.y - 20 - state.gardener.y);
    if (d < distance) { chosen = plot; distance = d; }
  }
  if (chosen) return commandPlot(state, chosen.id, mode, true);
  return false;
}

function advanceDay(state) {
  state.dayTime = 0;
  state.day += 1;
  for (const crop of CROP_ORDER) state.seeds[crop] += 2;
  for (const plot of state.plots) {
    if (plot.crop) plot.crop.thirsty = Math.max(0, plot.crop.thirsty - 1);
  }
  if (state.day > DAYS_PER_SEASON) {
    state.day = 1;
    changeSeason(state);
    return;
  }
  setBanner(state, `Day ${state.day}: the seed basket has been restocked.`);
}

function changeSeason(state) {
  state.season = (state.season + 1) % SEASONS.length;
  const season = currentSeason(state);
  setBanner(state, `${season.name} arrives! ${season.crop ? `${CROPS[season.crop].name}s earn double.` : 'A quiet season to tend your garden.'}`, 4);
  state.bestSeason = season.name;
}

export function endYear(state) {
  state.screen = 'over';
  state.paused = false;
}

function updateParticles(state, dt) {
  for (let i = state.particles.length - 1; i >= 0; i -= 1) {
    const particle = state.particles[i];
    particle.life -= dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += (particle.kind === 'water' ? 65 : 28) * dt;
    if (particle.life <= 0) state.particles.splice(i, 1);
  }
  for (let i = state.floats.length - 1; i >= 0; i -= 1) {
    state.floats[i].life -= dt;
    state.floats[i].y -= dt * 22;
    if (state.floats[i].life <= 0) state.floats.splice(i, 1);
  }
  state.gardener.spray = Math.max(0, state.gardener.spray - dt);
  state.gardener.harvest = Math.max(0, state.gardener.harvest - dt);
  state.harvestFlash = Math.max(0, state.harvestFlash - dt);
  state.bannerTime = Math.max(0, state.bannerTime - dt);
  if (state.comboTime > 0) {
    state.comboTime = Math.max(0, state.comboTime - dt);
    if (state.comboTime === 0) state.combo = 0;
  }
}

export function updateGame(state, dt, keys = {}) {
  if (state.screen !== 'play' || state.paused) {
    if (state.screen === 'title') state.titleTime += dt;
    updateParticles(state, dt);
    return;
  }
  dt = Math.min(dt, 0.05);
  state.elapsed += dt;
  state.dayTime += dt;
  if (state.dayTime >= DAY_SECONDS) {
    advanceDay(state);
    if (state.season === 0 && state.day === 1 && state.elapsed >= DAY_SECONDS * DAYS_PER_SEASON * SEASONS.length) {
      endYear(state);
      return;
    }
  }
  updateWeather(state, dt);
  updatePlotDrying(state, dt);
  updatePests(state, dt);
  updateMovement(state, dt, keys);
  updateParticles(state, dt);
  for (const butterfly of state.butterflies) butterfly.phase += dt;
}

export function resetForReplay(state) {
  const fresh = createGameState(state.seed);
  fresh.bestCoins = state.bestCoins;
  Object.assign(state, fresh);
}

export function seedGameState(state, seed) {
  const fresh = createGameState(seed);
  Object.assign(state, fresh);
}

export function makeRainDrops(state, count = 60) {
  state.rainDrops = Array.from({ length: count }, () => ({
    x: state.random.range(0, 1280), y: state.random.range(0, 720), speed: state.random.range(250, 470),
  }));
}
