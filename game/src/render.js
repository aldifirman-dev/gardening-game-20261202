import { COLORS, COMBO_WINDOW, CROPS, CROP_ORDER, HEIGHT, SEASONS, WIDTH } from './config.js';

const rounded = (ctx, x, y, w, h, r, fill, stroke = null, lineWidth = 2) => {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.lineWidth = lineWidth; ctx.strokeStyle = stroke; ctx.stroke(); }
};

function ellipse(ctx, x, y, rx, ry, fill, rotation = 0, stroke = null) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); }
}

function text(ctx, value, x, y, size, color, weight = 700, align = 'left', family = 'system-ui, sans-serif') {
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
}

function drawSky(ctx, state) {
  const season = SEASONS[state.season];
  const sky = ctx.createLinearGradient(0, 0, 0, 190);
  sky.addColorStop(0, season.sky);
  sky.addColorStop(1, '#e5f0bb');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, 210);
  ellipse(ctx, 1100, 70, 43, 43, state.season === 1 ? '#ffd65e' : '#ffe59a');
  ellipse(ctx, 1100, 70, 55, 55, 'rgba(255,235,153,.18)');
  for (let i = 0; i < 4; i += 1) {
    const cloudX = (95 + i * 275 + Math.sin(state.titleTime * 0.18 + i) * 13 + (state.elapsed * 2)) % 1360 - 35;
    ellipse(ctx, cloudX, 65 + (i % 2) * 30, 43, 15, 'rgba(255,255,255,.62)');
    ellipse(ctx, cloudX + 21, 59 + (i % 2) * 30, 31, 18, 'rgba(255,255,255,.68)');
    ellipse(ctx, cloudX + 44, 66 + (i % 2) * 30, 35, 13, 'rgba(255,255,255,.62)');
  }
}

function drawFenceAndFlowers(ctx, state) {
  const season = SEASONS[state.season];
  ctx.fillStyle = '#b7834e';
  ctx.fillRect(44, 185, 1192, 12);
  ctx.fillRect(44, 560, 1192, 12);
  for (let x = 56; x < 1240; x += 53) {
    rounded(ctx, x, 170, 12, 405, 5, '#d9ac72', '#956a43', 1);
    ctx.beginPath();
    ctx.moveTo(x, 171); ctx.lineTo(x + 6, 160); ctx.lineTo(x + 12, 171);
    ctx.fillStyle = '#e6bf89'; ctx.fill();
  }
  for (let x = 44; x < 1240; x += 53) {
    ctx.fillStyle = '#ad7948';
    ctx.fillRect(x, 205, 13, 7);
    ctx.fillRect(x, 547, 13, 7);
  }
  for (let i = 0; i < 26; i += 1) {
    const x = 74 + (i * 47) % 1120;
    const y = i % 2 === 0 ? 231 + (i % 3) * 12 : 533 - (i % 3) * 12;
    const sway = Math.sin(state.elapsed * 1.7 + i) * 2;
    ctx.strokeStyle = '#43884b'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y + 13); ctx.quadraticCurveTo(x + sway, y + 5, x + sway, y); ctx.stroke();
    for (let p = 0; p < 5; p += 1) {
      const a = p * Math.PI * 0.4;
      ellipse(ctx, x + sway + Math.cos(a) * 5, y + Math.sin(a) * 5, 3.8, 3.8, (state.season === 2 ? ['#fff0c1', '#fff8e6', '#ffd49d'] : ['#f4a8ba', '#fff3d4', '#d6a5d5'])[p % 3]);
    }
    ellipse(ctx, x + sway, y, 2.5, 2.5, '#efbc4c');
  }
  if (state.season === 3) {
    ctx.fillStyle = 'rgba(230,246,250,.18)';
    ctx.fillRect(0, 205, WIDTH, 355);
  }
}

function drawPond(ctx, state) {
  ellipse(ctx, 1085, 376, 93, 73, '#588d76');
  ellipse(ctx, 1085, 369, 84, 64, '#74c3c0');
  ellipse(ctx, 1060, 352, 32, 9, 'rgba(230,255,232,.48)', -0.25);
  ellipse(ctx, 1112, 390, 27, 8, 'rgba(230,255,232,.42)', -0.25);
  ellipse(ctx, 1085, 417, 57, 12, '#7b5736');
  rounded(ctx, 1031, 295, 101, 42, 12, '#ad8150', '#765439', 3);
  ctx.fillStyle = '#c99b5d';
  ctx.fillRect(1039, 300, 85, 7);
  rounded(ctx, 1047, 274, 68, 34, 10, '#d9ae70', '#806141', 3);
  text(ctx, 'WELL', 1080, 317, 12, '#fff3cf', 800, 'center');
  ellipse(ctx, 1043, 399, 24, 13, '#78a94e');
  ellipse(ctx, 1128, 425, 28, 12, '#79a84f');
  text(ctx, 'Little Dew Well', 1085, 463, 12, '#fff9dc', 700, 'center');
}

function drawGround(ctx, state) {
  drawSky(ctx, state);
  const season = SEASONS[state.season];
  const grass = ctx.createLinearGradient(0, 175, 0, 590);
  grass.addColorStop(0, season.grass);
  grass.addColorStop(1, state.season === 3 ? '#c1d3c6' : '#70aa5d');
  ctx.fillStyle = grass;
  ctx.fillRect(0, 178, WIDTH, HEIGHT - 178);
  for (let i = 0; i < 100; i += 1) {
    const x = (i * 131 + 28) % WIDTH;
    const y = 206 + (i * 83) % 355;
    ctx.strokeStyle = i % 3 ? 'rgba(41,104,57,.16)' : 'rgba(247,238,172,.2)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 4, y - 5); ctx.stroke();
  }
  drawFenceAndFlowers(ctx, state);
  drawPond(ctx, state);
}

function drawBed(ctx, row) {
  const y = 215 + row * 115;
  rounded(ctx, 237, y, 671, 97, 16, '#714a32', '#533a2e', 4);
  rounded(ctx, 246, y + 5, 653, 85, 11, '#9b6941', '#c79560', 3);
  for (let j = 0; j < 5; j += 1) {
    ctx.strokeStyle = 'rgba(65,46,34,.21)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(251, y + 18 + j * 14); ctx.quadraticCurveTo(560, y + 13 + j * 14, 891, y + 20 + j * 14); ctx.stroke();
  }
}

function leaf(ctx, x, y, size, color, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-size * 0.85, -size * 0.95, 0, -size * 1.55);
  ctx.quadraticCurveTo(size * 1.03, -size * 0.95, 0, 0);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = 'rgba(24,92,42,.35)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0, -1); ctx.lineTo(0, -size * 1.28); ctx.stroke();
  ctx.restore();
}

function drawFruit(ctx, type, x, y, size, ripe) {
  const crop = CROPS[type];
  const color = ripe ? crop.color : type === 'tomato' ? '#85a94e' : type === 'pumpkin' ? '#b5a34d' : '#d0a356';
  if (type === 'pumpkin') {
    ellipse(ctx, x, y, size, size * 0.74, color, 0, '#a35f33');
    ctx.strokeStyle = 'rgba(140,72,37,.58)'; ctx.lineWidth = 1.5;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath(); ctx.ellipse(x + i * size * 0.23, y, size * 0.32, size * 0.68, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.strokeStyle = '#427644'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y - size * 0.65); ctx.lineTo(x + 2, y - size * 0.94); ctx.stroke();
  } else {
    ellipse(ctx, x, y, size * 0.72, size * 0.78, color, 0, ripe ? '#b94427' : '#71844d');
    if (type === 'tomato') {
      ctx.fillStyle = '#418549';
      for (let i = 0; i < 5; i += 1) {
        ctx.beginPath(); ctx.moveTo(x, y - size * 0.47); ctx.lineTo(x + Math.cos(i * 1.25) * size * 0.55, y - size * 0.65 + Math.sin(i * 1.25) * size * 0.3); ctx.lineTo(x + Math.cos((i + 0.5) * 1.25) * size * 0.4, y - size * 0.38); ctx.fill();
      }
    }
    ellipse(ctx, x - size * 0.23, y - size * 0.25, size * 0.14, size * 0.2, 'rgba(255,255,224,.35)', -0.35);
  }
}

function drawCrop(ctx, state, plot) {
  const crop = plot.crop;
  if (!crop) {
    ellipse(ctx, plot.x, plot.y + 6, 17, 7, '#835738');
    return;
  }
  const type = crop.type;
  const settings = CROPS[type];
  const progress = crop.growth / settings.steps;
  const ready = crop.growth >= settings.steps;
  if (ready) {
    const glow = 0.23 + Math.sin(state.elapsed * 4 + plot.id) * 0.09;
    ctx.strokeStyle = `rgba(255,235,122,${glow + 0.24})`;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(plot.x, plot.y - 9, 31 + Math.sin(state.elapsed * 2 + plot.id) * 2, 39, 0, 0, Math.PI * 2); ctx.stroke();
    ellipse(ctx, plot.x, plot.y + 12, 29, 8, 'rgba(255,229,112,.23)');
  }
  if (crop.growth === 0) {
    ellipse(ctx, plot.x, plot.y + 6, 13, 5, '#775237');
    ellipse(ctx, plot.x, plot.y + 3, 8, 3, '#d4ae69');
    ellipse(ctx, plot.x, plot.y + 2, 2, 2, '#4b392a');
  } else {
    const scale = 0.48 + Math.min(1, progress) * 0.55;
    ctx.strokeStyle = '#428345'; ctx.lineWidth = Math.max(2, 3 * scale);
    ctx.beginPath(); ctx.moveTo(plot.x, plot.y + 12); ctx.quadraticCurveTo(plot.x - 1, plot.y - 8 * scale, plot.x, plot.y - 23 * scale); ctx.stroke();
    const leafCount = crop.growth === 1 ? 2 : crop.growth < settings.steps ? 4 : 6;
    for (let i = 0; i < leafCount; i += 1) {
      const side = i % 2 ? 1 : -1;
      const level = Math.floor(i / 2);
      leaf(ctx, plot.x + side * (3 + level * 4) * scale, plot.y - (5 + level * 9) * scale, (8 + level * 2) * scale, i % 3 ? settings.leaf : '#6eaf53', side * (0.65 + level * 0.12));
    }
    if (crop.growth >= Math.max(2, settings.steps - 1)) {
      if (type === 'carrot') {
        ctx.beginPath(); ctx.moveTo(plot.x - 2, plot.y + 4); ctx.lineTo(plot.x + 2, plot.y + 4); ctx.lineTo(plot.x, plot.y + 22); ctx.closePath();
        ctx.fillStyle = ready ? settings.color : '#b97c37'; ctx.fill();
        ctx.strokeStyle = '#cb8d48'; ctx.lineWidth = 1; ctx.stroke();
      } else {
        const fruits = type === 'pumpkin' ? [[-11, 6, 10], [10, 9, 11], [1, -3, 10]] : [[-10, 5, 7], [9, 8, 8], [0, -5, 7]];
        for (const [dx, dy, size] of fruits) drawFruit(ctx, type, plot.x + dx, plot.y + dy, size * scale, ready);
      }
    }
    if (ready && crop.sparkle > 0) {
      for (let i = 0; i < 3; i += 1) {
        const a = state.elapsed * 4 + i * Math.PI * 2 / 3;
        text(ctx, '✦', plot.x + Math.cos(a) * 25, plot.y - 15 + Math.sin(a) * 28, 12, '#fff2a1', 700, 'center');
      }
    }
  }
  if (crop.thirsty > 5 && !ready) {
    text(ctx, '·', plot.x + 25, plot.y - 24, 23, '#f7d478', 800, 'center');
  }
}

function drawPlots(ctx, state) {
  for (let row = 0; row < 3; row += 1) drawBed(ctx, row);
  for (const plot of state.plots) {
    const soil = plot.wet > 0.52 ? '#514034' : plot.wet > 0.12 ? '#795339' : '#a17449';
    ellipse(ctx, plot.x, plot.y + 15, 58, 12, 'rgba(41,54,34,.21)');
    rounded(ctx, plot.x - 53, plot.y - 29, 106, 69, 13, soil, 'rgba(211,166,103,.42)', 1);
    ellipse(ctx, plot.x, plot.y + 22, 38, 9, plot.wet > 0.52 ? '#44372f' : '#805a3b');
    drawCrop(ctx, state, plot);
    if (plot.crop) {
      const label = CROPS[plot.crop.type].name;
      text(ctx, label, plot.x, plot.y + 47, 10, '#fff0d0', 650, 'center');
    }
  }
}

function drawButterflies(ctx, state) {
  for (let i = 0; i < 3; i += 1) {
    const x = 165 + i * 370 + Math.sin(state.elapsed * 0.42 + i * 2) * 45;
    const y = 247 + Math.cos(state.elapsed * 0.8 + i) * 26;
    const wing = 3 + Math.abs(Math.sin(state.elapsed * 9 + i)) * 4;
    ellipse(ctx, x - 4, y, wing, 4, i === 1 ? '#ffdb83' : '#e8a4c2', -0.5);
    ellipse(ctx, x + 4, y, wing, 4, i === 1 ? '#ffdb83' : '#e8a4c2', 0.5);
    ctx.strokeStyle = '#584b45'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(x, y - 4); ctx.lineTo(x, y + 4); ctx.stroke();
  }
}

function drawGardener(ctx, state) {
  const g = state.gardener;
  const stride = g.walk ? Math.sin(g.walk) * 3 : 0;
  const side = g.facing || 1;
  ctx.save();
  ctx.translate(g.x, g.y);
  ctx.scale(side, 1);
  ellipse(ctx, 2, 19, 22, 8, 'rgba(39,53,35,.28)');
  ctx.strokeStyle = '#73513e'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-7, 7); ctx.lineTo(-8 + stride, 18); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(7, 7); ctx.lineTo(9 - stride, 18); ctx.stroke();
  ctx.strokeStyle = '#493f37'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-8 + stride, 18); ctx.lineTo(-15 + stride, 19); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(9 - stride, 18); ctx.lineTo(16 - stride, 19); ctx.stroke();
  rounded(ctx, -15, -16, 30, 28, 9, '#e18a4a', '#a85737', 2);
  rounded(ctx, -12, -9, 24, 14, 5, '#f3a761');
  ctx.strokeStyle = '#f2c99a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-13, -7); ctx.lineTo(-22, g.harvest > 0 ? -20 : 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(13, -6); ctx.lineTo(21, -1); ctx.stroke();
  ellipse(ctx, 0, -26, 13, 14, '#f2c498');
  ellipse(ctx, 4, -26, 2, 2, '#4b3c33');
  ctx.strokeStyle = '#745538'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(4, -21, 4, 0.1, 1.4); ctx.stroke();
  ctx.fillStyle = '#4f8650';
  ctx.beginPath(); ctx.ellipse(0, -38, 20, 6, -0.1, 0, Math.PI * 2); ctx.fill();
  rounded(ctx, -9, -49, 18, 12, 5, '#6e9e55', '#497347', 1);
  ctx.strokeStyle = '#795e40'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(16, -2); ctx.lineTo(24, 3); ctx.stroke();
  const canY = state.screen === 'play' && state.gardener.spray > 0 ? -8 : -2;
  ctx.save();
  ctx.translate(27, canY);
  ctx.rotate(-0.2);
  rounded(ctx, -7, -9, 23, 16, 5, '#72b6bb', '#357c81', 2);
  ctx.beginPath(); ctx.moveTo(15, -5); ctx.lineTo(23, -10); ctx.lineTo(24, -6); ctx.lineTo(15, 1); ctx.fillStyle = '#72b6bb'; ctx.fill(); ctx.strokeStyle = '#357c81'; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -3, 7, Math.PI, Math.PI * 2); ctx.strokeStyle = '#357c81'; ctx.lineWidth = 2; ctx.stroke();
  ellipse(ctx, 3, -5, 5, 2, '#bce6e6');
  ctx.restore();
  ctx.restore();
  if (g.spray > 0 && g.sprayTarget) {
    const startX = g.x + side * 30;
    const startY = g.y - 8;
    ctx.strokeStyle = 'rgba(191,238,250,.8)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(startX, startY); ctx.quadraticCurveTo((startX + g.sprayTarget.x) / 2, startY - 38, g.sprayTarget.x, g.sprayTarget.y - 8); ctx.stroke();
    for (let i = 0; i < 5; i += 1) {
      const t = (i + 1) / 6;
      const x = startX + (g.sprayTarget.x - startX) * t;
      const y = startY + (g.sprayTarget.y - 8 - startY) * t - Math.sin(t * Math.PI) * 29;
      ellipse(ctx, x + Math.sin(state.elapsed * 18 + i) * 3, y, 2.2, 3.4, '#e2fbff');
    }
  }
}

function drawPestsAndEffects(ctx, state) {
  for (const pest of state.pests) {
    const bob = Math.sin(pest.phase) * 3;
    ellipse(ctx, pest.x, pest.y + bob, 10, 7, '#6c9e39', 0, '#42662d');
    ellipse(ctx, pest.x - 2, pest.y - 1 + bob, 1.5, 2, '#f7f4bf');
    ellipse(ctx, pest.x + 3, pest.y - 1 + bob, 1.5, 2, '#f7f4bf');
    text(ctx, '!', pest.x + 13, pest.y - 11 + bob, 13, '#fff3ad', 900, 'center');
  }
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    if (p.kind === 'water') ellipse(ctx, p.x, p.y, p.size * 0.65, p.size, p.color);
    else ellipse(ctx, p.x, p.y, p.size, p.size, p.color);
  }
  ctx.globalAlpha = 1;
  for (const item of state.floats) {
    ctx.globalAlpha = Math.min(1, item.life * 1.6);
    text(ctx, item.text, item.x, item.y, 13, item.color, 800, 'center');
  }
  ctx.globalAlpha = 1;
}

function drawCalendar(ctx, state) {
  rounded(ctx, 295, 114, 690, 47, 17, 'rgba(255,250,226,.93)', '#8d714c', 2);
  const names = ['Spring', 'Summer', 'Autumn', 'Winter'];
  const seasons = ['✿', '☀', '❧', '❄'];
  for (let i = 0; i < 4; i += 1) {
    const x = 307 + i * 167;
    const active = state.season === i;
    rounded(ctx, x, 120, 157, 35, 12, active ? '#f5cb65' : 'rgba(255,255,255,.34)', active ? '#c28e37' : null, 1.5);
    text(ctx, `${seasons[i]}  ${names[i]}`, x + 78, 137, 16, active ? '#523b28' : '#6a6b55', active ? 800 : 650, 'center');
    if (active) {
      const dayX = x + 18 + ((state.day - 1) / 4) * 120;
      ellipse(ctx, dayX, 154, 4.5, 4.5, '#dc6951');
      text(ctx, `${names[i]} - Day ${state.day}/4`, 640, 174, 13, '#fff8da', 800, 'center');
    }
  }
}

function drawHud(ctx, state) {
  rounded(ctx, 22, 14, 242, 84, 18, 'rgba(255,248,222,.94)', '#806443', 2);
  text(ctx, 'DAY', 43, 39, 12, '#856548', 850);
  text(ctx, String(state.day).padStart(2, '0'), 44, 68, 30, '#59412e', 900);
  text(ctx, SEASONS[state.season].name.toUpperCase(), 92, 48, 16, '#527342', 850);
  text(ctx, state.weather.toUpperCase(), 92, 73, 11, state.weather === 'Rain' ? '#417e88' : '#8b764f', 750);
  rounded(ctx, 423, 8, 434, 93, 22, '#fff5ce', '#98734b', 3);
  text(ctx, '✦', 474, 45, 28, '#e7ac39', 900, 'center');
  text(ctx, String(state.coins).padStart(3, '0'), 640, 45, 46, '#4b452e', 900, 'center');
  text(ctx, 'COINS', 640, 78, 14, '#7c663b', 850, 'center');
  text(ctx, `BEST ${state.bestCoins}`, 640, 94, 10, '#887a58', 700, 'center');
  if (state.combo >= 2) {
    const frac = Math.max(0, state.comboTime / COMBO_WINDOW);
    rounded(ctx, 866, 14, 126, 84, 18, '#ffe08a', '#b07845', 2);
    text(ctx, `COMBO ×${state.combo}`, 929, 44, 20, '#7a4d1f', 900, 'center');
    rounded(ctx, 880, 64, 98, 10, 5, '#e8dcc0', '#a38a62', 1);
    rounded(ctx, 881, 65, 96 * frac, 8, 4, '#e88266');
    text(ctx, `${Math.ceil(state.comboTime)}s left`, 929, 88, 10, '#8a6a3f', 700, 'center');
  }
  rounded(ctx, 1000, 14, 257, 84, 18, 'rgba(255,248,222,.94)', '#806443', 2);
  text(ctx, `YEAR ${Math.floor(state.elapsed / 96) + 1}`, 1021, 39, 13, '#856548', 850);
  text(ctx, `${SEASONS[state.season].icon} ${SEASONS[state.season].name}`, 1021, 67, 20, '#4f733c', 850);
  text(ctx, `${Math.max(0, Math.ceil(24 - state.dayTime))}s till dawn`, 1235, 38, 11, '#8b7654', 700, 'right');
  drawCalendar(ctx, state);
  if (state.bannerTime > 0) {
    const alpha = Math.min(1, state.bannerTime);
    ctx.globalAlpha = alpha;
    rounded(ctx, 402, 183, 476, 30, 12, 'rgba(55,83,49,.86)');
    text(ctx, state.banner, 640, 198, 13, '#fff8d8', 750, 'center');
    ctx.globalAlpha = 1;
  }
  if (state.harvestFlash > 0) {
    ctx.globalAlpha = state.harvestFlash * 0.25;
    ctx.fillStyle = '#fff1aa'; ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.globalAlpha = 1;
  }
}

function drawWaterPanel(ctx, state) {
  rounded(ctx, 23, 592, 180, 103, 16, '#fff5d8', '#886542', 2);
  text(ctx, 'WATER CAN', 42, 610, 12, '#705638', 850);
  rounded(ctx, 41, 630, 143, 17, 8, '#d8d1b3', '#a38a62', 1);
  rounded(ctx, 43, 632, 139 * state.water / 48, 13, 6, state.water < 10 ? '#e88266' : '#62b8c2');
  text(ctx, `${Math.round(state.water)} / 48`, 112, 661, 12, '#486e6d', 800, 'center');
  text(ctx, 'Dew refills it slowly', 112, 681, 10, '#8a795c', 600, 'center');
  rounded(ctx, 146, 606, 27, 27, 8, '#71b9bf', '#397a7d', 2);
  text(ctx, '↻', 160, 620, 16, '#fff8df', 900, 'center');
}

function drawSeedPanel(ctx, state) {
  rounded(ctx, 216, 592, 394, 103, 16, '#fff5d8', '#886542', 2);
  text(ctx, 'SEED INVENTORY', 235, 610, 12, '#705638', 850);
  for (let i = 0; i < 3; i += 1) {
    const type = CROP_ORDER[i];
    const x = 229 + i * 124;
    const selected = state.selectedSeed === type;
    rounded(ctx, x, 622, 116, 50, 11, selected ? '#f6d36c' : '#f0e5c4', selected ? '#bd873b' : '#d1bc8f', selected ? 2.5 : 1);
    ellipse(ctx, x + 19, 647, 7, 7, CROPS[type].color);
    text(ctx, `${i + 1}`, x + 20, 632, 9, '#544332', 800, 'center');
    text(ctx, CROPS[type].name, x + 34, 641, 12, '#534c36', 800);
    text(ctx, `× ${state.seeds[type]}`, x + 34, 658, 12, '#776344', 750);
  }
  text(ctx, 'B opens seed shop', 412, 684, 9, '#8d7957', 650, 'center');
}

function drawHarvestPanel(ctx, state) {
  rounded(ctx, 623, 592, 634, 103, 16, '#fff5d8', '#886542', 2);
  text(ctx, 'HARVEST INVENTORY', 642, 610, 12, '#705638', 850);
  for (let i = 0; i < 3; i += 1) {
    const type = CROP_ORDER[i];
    const x = 645 + i * 194;
    ellipse(ctx, x + 10, 646, 8, 8, CROPS[type].color);
    text(ctx, CROPS[type].name, x + 27, 641, 12, '#534c36', 800);
    text(ctx, `${state.harvested[type]} harvested`, x + 27, 659, 11, '#78674a', 650);
    text(ctx, `+${CROPS[type].value} coins`, x + 27, 678, 10, '#9c793f', 750);
  }
}

function drawHelp(ctx, state) {
  rounded(ctx, 234, 569, 786, 19, 8, 'rgba(55,78,45,.8)');
  text(ctx, 'WASD / arrows move  ·  SPACE plant / water  ·  E harvest  ·  X shoo aphids  ·  1/2/3 seeds  ·  B shop  ·  P pause  ·  M mute  ·  COMBO ×5', 627, 579, 10, '#fff4d2', 650, 'center');
  if (state.paused) {
    rounded(ctx, 474, 278, 332, 116, 25, 'rgba(48,67,44,.92)', '#fff0bd', 2);
    text(ctx, 'GARDEN RESTING', 640, 318, 24, '#fff0bd', 900, 'center');
    text(ctx, 'Press P when you are ready to grow again', 640, 355, 14, '#ecf2d3', 650, 'center');
  }
}

function drawShop(ctx, state) {
  if (!state.shopOpen) return;
  ctx.fillStyle = 'rgba(39,52,36,.58)';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  rounded(ctx, 398, 205, 484, 313, 24, '#fff4d2', '#8a6340', 4);
  text(ctx, 'THE SEED SHED', 640, 239, 29, '#537243', 900, 'center');
  text(ctx, 'Three seeds for 12 coins · click a bundle', 640, 270, 14, '#826849', 650, 'center');
  CROP_ORDER.forEach((type, i) => {
    const y = 291 + i * 65;
    rounded(ctx, 442, y, 396, 53, 14, '#f5e6bf', '#c8a878', 1.5);
    ellipse(ctx, 476, y + 27, 11, 11, CROPS[type].color);
    text(ctx, `${CROPS[type].name} seeds`, 505, y + 20, 15, '#504a35', 800);
    text(ctx, `×${state.seeds[type]} owned`, 505, y + 39, 11, '#827354', 650);
    text(ctx, '12 coins', 797, y + 27, 14, '#8b6735', 800, 'right');
  });
  text(ctx, `You have ${state.coins} coins  ·  click outside to close`, 640, 493, 12, '#7f6d50', 650, 'center');
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(47,68,43,.26)';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  rounded(ctx, 339, 225, 602, 345, 32, 'rgba(255,248,220,.96)', '#8d6845', 4);
  text(ctx, 'SUNSPROUT', 640, 287, 60, '#4e8148', 950, 'center');
  text(ctx, 'A GARDEN THAT GROWS', 640, 330, 19, '#b07845', 850, 'center');
  ellipse(ctx, 640, 378, 6, 11, '#73a952', -0.55);
  ellipse(ctx, 652, 379, 6, 11, '#80b75b', 0.55);
  text(ctx, 'Plant a little. Water a lot. Watch the seasons bloom.', 640, 410, 16, '#5d6046', 650, 'center');
  rounded(ctx, 498, 437, 284, 52, 18, '#e3b94e', '#ac8137', 2);
  text(ctx, 'PRESS SPACE OR CLICK', 640, 463, 17, '#493d2d', 900, 'center');
  text(ctx, 'WASD / arrows move   ·   Space plant & water   ·   E harvest', 640, 515, 13, '#66704d', 700, 'center');
  text(ctx, '1 / 2 / 3 seeds   ·   X shoo aphids   ·   B seed shop   ·   P pause   ·   M mute', 640, 540, 12, '#66704d', 650, 'center');
  text(ctx, `Best garden: ${state.bestCoins} coins`, 640, 562, 12, '#966d36', 750, 'center');
}

function drawGameOver(ctx, state) {
  ctx.fillStyle = 'rgba(48,65,41,.48)';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  rounded(ctx, 358, 203, 564, 380, 28, '#fff5d8', '#866443', 4);
  text(ctx, 'THE HARVEST IS IN', 640, 254, 34, '#587943', 950, 'center');
  text(ctx, `${state.coins}`, 640, 326, 64, '#57432e', 950, 'center');
  text(ctx, 'COINS EARNED', 640, 372, 15, '#977b4f', 850, 'center');
  text(ctx, `${state.totalHarvested} crops harvested  ·  best season: ${state.bestSeason}  ·  best combo ×${Math.max(1, state.bestCombo)}`, 640, 417, 15, '#636148', 700, 'center');
  CROP_ORDER.forEach((type, i) => {
    text(ctx, `${CROPS[type].name}: ${state.harvested[type]}`, 460 + i * 180, 455, 13, '#786346', 700, 'center');
  });
  rounded(ctx, 500, 485, 280, 53, 17, '#e6bd54', '#af843b', 2);
  text(ctx, 'PLAY AGAIN  ·  R', 640, 511, 17, '#493d2d', 900, 'center');
}

function drawRain(ctx, state) {
  if (state.rainTime <= 0) return;
  ctx.strokeStyle = 'rgba(228,248,255,.58)';
  ctx.lineWidth = 1.6;
  for (const drop of state.rainDrops) {
    ctx.beginPath(); ctx.moveTo(drop.x, drop.y); ctx.lineTo(drop.x - 4, drop.y + 13); ctx.stroke();
    drop.y += drop.speed / 60;
    if (drop.y > 580) { drop.y = 190; drop.x = state.random.range(0, WIDTH); }
  }
}

export function drawGarden(ctx, state) {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  drawGround(ctx, state);
  drawPlots(ctx, state);
  drawButterflies(ctx, state);
  drawPestsAndEffects(ctx, state);
  drawGardener(ctx, state);
  drawRain(ctx, state);
  if (state.screen !== 'title') {
    drawHud(ctx, state);
    drawWaterPanel(ctx, state);
    drawSeedPanel(ctx, state);
    drawHarvestPanel(ctx, state);
    drawHelp(ctx, state);
    drawShop(ctx, state);
    if (state.screen === 'over') drawGameOver(ctx, state);
  } else {
    drawTitle(ctx, state);
  }
}

export function resizeCanvas(canvas, ctx) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = window.innerWidth;
  const height = window.innerHeight;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const scale = Math.min(width / WIDTH, height / HEIGHT);
  const x = (width - WIDTH * scale) / 2;
  const y = (height - HEIGHT * scale) / 2;
  ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * x, dpr * y);
  canvas.style.background = '#9fc978';
}

export function render(ctx, state) { drawGarden(ctx, state); }
