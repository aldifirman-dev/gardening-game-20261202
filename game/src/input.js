import { CROP_ORDER, CROPS, HEIGHT, WIDTH } from './config.js';
import { buySeeds, commandNearest, commandPlot, harvestCrop, plantSeed, shooPest, startGame, waterPlot } from './state.js';
import { unlockAudio, setMuted, playHarvest, playPlant, playPest, playWater } from './audio.js';

const keyMap = {
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
};

function canvasPoint(canvas, event) {
  const bounds = canvas.getBoundingClientRect();
  return { x: (event.clientX - bounds.left) * WIDTH / bounds.width, y: (event.clientY - bounds.top) * HEIGHT / bounds.height };
}

function nearestPest(state) {
  let best = null;
  let distance = 90;
  for (const pest of state.pests) {
    const d = Math.hypot(pest.x - state.gardener.x, pest.y - state.gardener.y);
    if (d < distance) { best = pest; distance = d; }
  }
  return best;
}

function plotAt(state, point) {
  return state.plots.find((plot) => Math.hypot(plot.x - point.x, plot.y - point.y) < 54);
}

function beginAction(state, plot, mode) {
  const cropBefore = plot?.crop;
  const did = plot ? commandPlot(state, plot.id, mode, true) : commandNearest(state, mode, 120);
  if (did && cropBefore) {
    if (cropBefore.growth >= CROPS[cropBefore.type].steps) playHarvest();
    else playWater();
  } else if (did) playPlant();
}

export function attachInput(canvas, state) {
  const keys = {};
  const held = { space: false, elapsed: 0, plotId: null };
  const announce = document.getElementById('status');

  function keydown(event) {
    if (keyMap[event.code]) {
      keys[keyMap[event.code]] = true;
      event.preventDefault();
    }
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) event.preventDefault();
    if (event.repeat) return;
    if (event.code === 'Space') {
      unlockAudio();
      if (state.screen === 'title' || state.screen === 'over') startGame(state);
      else if (state.screen === 'play' && !state.paused) beginAction(state, null, 'context');
    } else if (event.code === 'KeyE' && state.screen === 'play') {
      beginAction(state, null, 'harvest');
    } else if (/^Digit[123]$/.test(event.code)) {
      state.selectedSeed = CROP_ORDER[Number(event.code.slice(-1)) - 1];
    } else if (event.code === 'KeyX' && state.screen === 'play') {
      const pest = nearestPest(state);
      if (pest && shooPest(state, pest)) playPest();
    } else if (event.code === 'KeyB' && state.screen === 'play') {
      state.shopOpen = !state.shopOpen;
    } else if (event.code === 'KeyP' && state.screen === 'play') {
      state.paused = !state.paused;
    } else if (event.code === 'KeyM') {
      state.muted = !state.muted;
      setMuted(state.muted);
    } else if (event.code === 'KeyR' && (state.screen === 'over' || state.screen === 'title')) {
      window.location.reload();
    }
  }

  function keyup(event) {
    if (keyMap[event.code]) keys[keyMap[event.code]] = false;
    if (event.code === 'Space') held.space = false;
  }

  function pointerdown(event) {
    const point = canvasPoint(canvas, event);
    state.mouse = point;
    unlockAudio();
    if (state.screen === 'title' || state.screen === 'over') {
      startGame(state);
      return;
    }
    if (state.screen !== 'play' || state.paused) return;
    if (state.shopOpen) {
      const row = point.y >= 260 && point.y <= 470 ? Math.floor((point.y - 260) / 70) : -1;
      if (point.x > 430 && point.x < 850 && row >= 0 && row < 3) buySeeds(state, CROP_ORDER[row]);
      else if (point.x < 400 || point.x > 880 || point.y > 500) state.shopOpen = false;
      return;
    }
    if (point.x >= 410 && point.x <= 870 && point.y >= 610 && point.y <= 700) {
      const index = Math.floor((point.x - 420) / 145);
      if (index >= 0 && index < 3) state.selectedSeed = CROP_ORDER[index];
      return;
    }
    if (point.x > 1115 && point.y < 115) {
      state.shopOpen = true;
      return;
    }
    const pest = state.pests.find((item) => Math.hypot(item.x - point.x, item.y - point.y) < 25);
    if (pest) {
      if (shooPest(state, pest)) playPest();
      return;
    }
    const plot = plotAt(state, point);
    if (plot) {
      beginAction(state, plot, 'context');
      held.space = Boolean(plot.crop && plot.crop.growth < CROPS[plot.crop.type].steps);
      held.plotId = plot.id;
      held.elapsed = 0;
    } else if (point.y > 590 && point.x < 190) {
      // The well restores a little water when visited; the normal meter also refills naturally.
      state.water = Math.min(48, state.water + 5);
      state.gardener.target = { x: 1030, y: 380 };
    } else {
      state.gardener.target = { x: point.x, y: point.y };
    }
  }

  function pointerup() {
    held.space = false;
    held.plotId = null;
  }

  canvas.addEventListener('pointerdown', pointerdown);
  window.addEventListener('pointerup', pointerup);
  window.addEventListener('keydown', keydown);
  window.addEventListener('keyup', keyup);
  window.addEventListener('blur', () => { for (const key of Object.keys(keys)) keys[key] = false; held.space = false; });

  return {
    keys,
    update(dt) {
      if (!held.space || held.plotId === null || state.paused || state.screen !== 'play') return;
      held.elapsed += dt;
      if (held.elapsed >= 0.85) {
        held.elapsed = 0;
        const plot = state.plots[held.plotId];
        if (plot?.crop && waterPlot(state, plot)) playWater();
        else held.space = false;
      }
    },
    announce(text) {
      if (announce && state.lastAnnouncement !== text) {
        announce.textContent = text;
        state.lastAnnouncement = text;
      }
    },
  };
}
