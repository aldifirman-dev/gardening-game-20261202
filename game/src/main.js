import { createGameState, updateGame } from './state.js';
import { attachInput } from './input.js';
import { render, resizeCanvas } from './render.js';
import { stageShot } from './shots.js';
import { playRain, playSeason, setMuted } from './audio.js';

const canvas = document.getElementById('garden');
const context = canvas.getContext('2d', { alpha: false });
const status = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const scene = params.get('shot');
const seed = Number.parseInt(params.get('seed') || '1', 10) || 1;
const state = scene ? stageShot(scene, seed) : createGameState(seed);
const input = attachInput(canvas, state);

if (!scene) {
  try {
    state.bestCoins = Number(window.localStorage.getItem('sunsprout-best') || 0);
    state.bestCombo = Number(window.localStorage.getItem('sunsprout-best-combo') || 0);
  } catch {
    state.bestCoins = 0;
    state.bestCombo = 0;
  }
}
setMuted(state.muted);

let previousTime = 0;
let season = state.season;
let raining = state.rainTime > 0;

function frame(timestamp) {
  const dt = previousTime ? Math.min((timestamp - previousTime) / 1000, 0.05) : 0;
  previousTime = timestamp;
  input.update(dt);
  updateGame(state, dt, input.keys);
  if (state.season !== season) {
    season = state.season;
    playSeason();
  }
  const rain = state.rainTime > 0;
  if (rain && !raining) playRain();
  raining = rain;
  render(context, state);
  if (status && state.screen === 'play') {
    input.announce(`${state.coins} coins. ${state.seeds.carrot} carrot seeds, ${state.seeds.tomato} tomato seeds, ${state.seeds.pumpkin} pumpkin seeds. ${state.weather}.`);
  }
  if (state.screen === 'over') {
    try {
      window.localStorage.setItem('sunsprout-best', String(state.bestCoins));
      window.localStorage.setItem('sunsprout-best-combo', String(state.bestCombo));
    } catch {
      // The game remains playable when storage is disabled.
    }
  }
  requestAnimationFrame(frame);
}

resizeCanvas(canvas, context);
window.addEventListener('resize', () => resizeCanvas(canvas, context));
requestAnimationFrame(frame);
