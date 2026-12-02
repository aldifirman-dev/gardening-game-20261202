let context = null;
let master = null;
let muted = false;
let musicTimer = null;
let musicStep = 0;

function audio() {
  if (!context) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = muted ? 0 : 0.18;
    master.connect(context.destination);
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

function tone(frequency, duration, waveform = 'sine', volume = 0.2, endFrequency = frequency) {
  const ctx = audio();
  if (!ctx || !master) return;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  const now = ctx.currentTime;
  oscillator.type = waveform;
  oscillator.frequency.setValueAtTime(frequency, now);
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, endFrequency), now + duration);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  oscillator.connect(gain);
  gain.connect(master);
  oscillator.start(now);
  oscillator.stop(now + duration);
}

export function unlockAudio() {
  audio();
  startMusic();
}

export function setMuted(value) {
  muted = value;
  if (master && context) master.gain.setTargetAtTime(muted ? 0 : 0.18, context.currentTime, 0.04);
}

export function isMuted() { return muted; }
export function playPlant() { tone(460, 0.09, 'sine', 0.16, 300); }
export function playWater() { tone(720, 0.16, 'triangle', 0.09, 390); }
export function playHarvest() { tone(520, 0.18, 'sine', 0.14, 760); tone(780, 0.25, 'triangle', 0.12, 1040); }
export function playPest() { tone(260, 0.12, 'square', 0.1, 150); }
export function playSeason() {
  tone(392, 0.22, 'sine', 0.12, 494);
  setTimeout(() => tone(494, 0.22, 'sine', 0.12, 587), 100);
  setTimeout(() => tone(587, 0.3, 'sine', 0.12, 784), 200);
}
export function playRain() { tone(320, 0.28, 'triangle', 0.08, 230); }

function startMusic() {
  if (musicTimer || !audio()) return;
  const notes = [392, 494, 587, 494, 440, 523, 659, 523, 349, 440, 523, 440, 392, 494, 587, 698];
  musicTimer = window.setInterval(() => {
    if (!muted) tone(notes[musicStep % notes.length], 0.42, 'sine', 0.035);
    musicStep += 1;
  }, 720);
}
