/* 星辰吞吞 native WeChat Mini Game migration. Canvas only. */
const W = 360;
const H = 640;
const MAP = 1024;
const SAVE_KEY = 'devour_cosmos_wechat_v1';
const sizes = [4, 8, 13, 23, 40];
const levels = require('./levels');
const skills = require('./skills');
const modes = require('./modes');
const social = require('./social');
const cloud = require('./cloud');
const audio = require('./audio');
const system = wx.getSystemInfoSync();
const canvas = wx.createCanvas();
const ctx = canvas.getContext('2d');
const eventHorizonBg = wx.createImage ? wx.createImage() : null;
if (eventHorizonBg) eventHorizonBg.src = 'assets/event-horizon-bg.png';
const eventHorizonPlayer = wx.createImage ? wx.createImage() : null;
if (eventHorizonPlayer) eventHorizonPlayer.src = 'assets/event-horizon-player.png';
const eventHorizonBoss = wx.createImage ? wx.createImage() : null;
if (eventHorizonBoss) eventHorizonBoss.src = 'assets/event-horizon-boss.png';
const targetSprites = ['dust', 'satellite', 'planet', 'nebula', 'starcore'].map(name => {
  const image = wx.createImage ? wx.createImage() : null;
  if (image) image.src = `assets/event-horizon-target-${name}.png`;
  return image;
});
const scale = Math.min(system.windowWidth / W, system.windowHeight / H);
canvas.width = system.windowWidth;
canvas.height = system.windowHeight;
const saved = wx.getStorageSync(SAVE_KEY) || {};
const state = {
  screen: 'menu', mode: 'tour', wave: 1, level: Math.max(1, Math.min(150, saved.level || 1)),
  score: 0, best: saved.best || 0, count: 0, combo: 0, radius: 10,
  x: MAP / 2, z: MAP / 2, vx: 0, vz: 0, dash: 0, cooldown: 0,
  elapsed: 0, last: Date.now(), objects: [], stars: 0, choices: [],
  paused: false, feedback: '', feedbackUntil: 0, seed: 1, powers: saved.powers || [], particles: [], trail: [], shake: 0,
  boss: { x: 512, z: 512, hp: 3, phase: 0 }, hazard: { x: 0, z: 0, r: 0, left: 0 }, hearts: 3, opponent: 0,
  impact: 0, impactColor: '#7fe8ff', comboPulse: 0, bossFlash: 0
};
let touch = null;
function stage() { return levels.stage(state.level); }
function screenX(x) { return x * scale + (system.windowWidth - W * scale) / 2; }
function screenY(y) { return y * scale; }
function text(value, x, y, size, color = '#eaf4ff', align = 'left') {
  ctx.fillStyle = color; ctx.font = `${Math.round(size * scale)}px sans-serif`; ctx.textAlign = align;
  ctx.fillText(value, screenX(x), screenY(y));
}
function roundedRectPath(x, y, w, h, r) {
  const radius = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath(); ctx.moveTo(x + radius, y); ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius); ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h); ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius); ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y); ctx.closePath();
}
function random() {
  state.seed = (Math.imul(1664525, state.seed) + 1013904223) >>> 0;
  return state.seed / 4294967296;
}
function save() {
  wx.setStorageSync(SAVE_KEY, { level: state.level, best: state.best, powers: state.powers });
  cloud.persist({ level: state.level, best: state.best, powers: state.powers });
}
function resetStage() {
  const info = stage();
  state.screen = 'play'; state.paused = false; state.score = 0; state.count = 0; state.combo = 0;
  state.radius = 10; state.x = MAP / 2; state.z = MAP / 2; state.vx = 0; state.vz = 0;
  state.dash = 0; state.cooldown = 0; state.elapsed = 0; state.last = Date.now(); state.choices = [];
  state.hearts = 3; state.opponent = 0; state.hazard = { x: 0, z: 0, r: 0, left: 0 }; state.boss = { x: 512, z: 512, hp: 3, phase: 0 };
  state.feedback = state.mode === 'tour' ? `${info.world} · 第 ${info.id} 关` : modes[state.mode].name; state.feedbackUntil = Date.now() + 1400;
  state.seed = info.id * 9176 + 41; state.objects = []; state.particles = []; state.trail = []; state.shake = 0;
  for (let i = 0; i < 170; i++) {
    const x = 24 + random() * (MAP - 48), z = 24 + random() * (MAP - 48);
    const distance = Math.hypot(x - state.x, z - state.z);
    const q = random();
    const kind = distance < 90 ? 0 : q < 0.3 ? 0 : q < 0.52 ? 1 : q < 0.7 ? 2 : q < 0.9 ? 3 : 4;
    state.objects.push({ x, z, kind, sink: 0, hue: Math.floor(random() * 5) });
  }
}
function burst(x, y, color, amount = 12, label = '') {
  for (let i = 0; i < amount; i++) {
    const angle = random() * Math.PI * 2, speed = 30 + random() * 90;
    state.particles.push({ x, y, vx: Math.cos(angle) * speed, vz: Math.sin(angle) * speed, life: 0.55 + random() * 0.45, max: 0.55 + random() * 0.45, size: 2 + random() * 4, color, label: i === 0 ? label : '' });
  }
}
function start() { resetStage(); }
function newGame() { state.level = 1; state.powers = []; save(); resetStage(); }
function nextStage() { if (state.level < 150) state.level += 1; save(); resetStage(); }
function chooseMode(mode) { state.mode = mode; state.wave = 1; resetStage(); }
function fail() { audio.play('result'); state.screen = 'fail'; state.paused = false; }
function win() {
  audio.play('result');
  state.screen = 'win'; state.paused = false; state.best = Math.max(state.best, state.score);
  if (state.level >= saved.level) state.level = Math.min(150, state.level + 1);
  save();
  cloud.submitScore(state.score);
}
function choose(index) {
  if (!state.choices.length) return;
  const selected = state.choices[index];
  if (selected === undefined) return;
  if (!state.powers.includes(selected)) state.powers.push(selected);
  if (selected === 0) state.radius += 8;
  if (selected === 4) state.radius += 5;
  if (selected === 8) state.stageTimeBonus = 8;
  if (selected === 9) state.radius += 5;
  if (selected === 3) state.cooldown = 0;
  if (selected === 5) state.score += 300;
  save();
  state.choices = [];
  state.feedback = skills[selected].name;
  state.feedbackUntil = Date.now() + 1000;
}
function maybeEvolve() {
  const thresholds = [8, 32, 80];
  const idx = thresholds.indexOf(state.count);
  if (idx >= 0 && !state.choices.length) {
    const pool = skills.map((_, i) => i).filter(i => !state.powers.includes(i));
    state.choices = pool.sort(() => random() - 0.5).slice(0, 3);
  }
}
function move(inputX, inputY) {
  if (state.screen !== 'play' || state.paused || state.choices.length) return;
  const center = (system.windowWidth - W * scale) / 2;
  const x = (inputX - center) / scale;
  const y = inputY / scale;
  if (x < 58 && y < 78) { state.screen = 'menu'; state.paused = false; touch = null; state.feedback = ''; return; }
  if (x > 292 && y < 70) { social.share({ level: state.level, mode: state.mode, score: state.score }); return; }
  if (x > 286 && y > 548) {
    if (state.cooldown <= 0) { audio.play('dash'); state.dash = 1.1 + (state.powers.includes(6) ? 0.4 : 0); state.cooldown = Math.max(2.5, 5 - (state.powers.includes(3) ? 1.5 : 0)); }
    return;
  }
  touch = { x: Math.max(0, Math.min(W, x)), y: Math.max(95, Math.min(535, y)) };
}
function update(dt) {
  state.shake = Math.max(0, state.shake - dt * 10);
  state.impact = Math.max(0, state.impact - dt * 2.8);
  state.comboPulse = Math.max(0, state.comboPulse - dt * 3.2);
  state.bossFlash = Math.max(0, state.bossFlash - dt * 4.5);
  if (state.screen === 'play' && (Math.abs(state.vx) + Math.abs(state.vz) > 8)) { state.trail.unshift({ x: state.x, z: state.z, life: 0.42, max: 0.42 }); if (state.trail.length > 18) state.trail.pop(); }
  for (const t of state.trail) t.life -= dt;
  state.trail = state.trail.filter(t => t.life > 0);
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i]; p.life -= dt; p.x += p.vx * dt; p.y = (p.y || 0) + p.vz * dt; p.vz += 42 * dt;
    if (p.life <= 0) state.particles.splice(i, 1);
  }
  if (state.screen !== 'play' || state.paused || state.choices.length) return;
  const info = stage(); state.elapsed += dt;
  state.cooldown = Math.max(0, state.cooldown - dt); state.dash = Math.max(0, state.dash - dt);
  if (touch) {
    const targetX = (touch.x - 180) * 2.9, targetZ = (touch.y - 315) * 2.9;
    state.vx += (targetX - state.vx) * Math.min(1, dt * 6);
    state.vz += (targetZ - state.vz) * Math.min(1, dt * 6);
  } else {
    state.vx *= 0.94; state.vz *= 0.94;
  }
  const ice = info.biome === 3 && state.dash <= 0 ? 0.62 : 1;
  const current = info.biome === 5 ? Math.sin(state.elapsed * 0.9) * 0.18 : 0;
  const pulse = info.biome === 9 && state.elapsed % 10 >= 6 ? 1.28 : 1;
  const crosswind = info.biome === 13 && state.dash <= 0 ? Math.sin(state.elapsed * 1.5) * 0.16 : 0;
  const speed = (state.dash > 0 ? 1.85 : 1) * (state.powers.includes(1) ? 1.18 : 1) * ice * pulse;
  state.x = Math.max(8, Math.min(MAP - 8, state.x + state.vx * dt * speed));
  state.z = Math.max(8, Math.min(MAP - 8, state.z + (state.vz + crosswind * 100) * dt * speed));
  if (state.combo && state.elapsed - (state.lastBite || 0) > 2) state.combo = 0;
  if (state.mode === 'survival' && state.elapsed >= 3 && state.hazard.left <= 0) {
    state.hazard = { x: state.x + (random() - 0.5) * 260, z: state.z + (random() - 0.5) * 260, r: 72, left: 1.4 };
  }
  if (state.hazard.left > 0) {
    state.hazard.left -= dt;
    if (state.hazard.left <= 0 && Math.hypot(state.x - state.hazard.x, state.z - state.hazard.z) < state.hazard.r && state.dash <= 0) {
      state.hearts -= 1; state.feedback = '陨石命中'; state.feedbackUntil = Date.now() + 700;
      if (state.hearts <= 0) { fail(); return; }
    }
  }
  if (state.mode === 'race') state.opponent = Math.min(999, Math.floor(state.elapsed * (2.1 + info.biome * 0.12)));
  for (const object of state.objects) {
    if (object.sink) { object.sink = Math.min(1, object.sink + dt * 3); continue; }
    const limit = state.radius + (state.powers.includes(0) ? 8 : 0) + (state.dash > 0 ? 10 : 0);
    const crushLimit = limit + (state.powers.includes(2) ? 6 : 0);
    if (sizes[object.kind] > crushLimit) continue;
    if (Math.hypot(object.x - state.x, object.z - state.z) > limit + sizes[object.kind]) continue;
    object.sink = 0.01; state.count += 1; state.combo += 1; state.lastBite = state.elapsed;
    const gain = 10 * (object.kind + 1) + Math.min(20, state.combo - 1) + (state.powers.includes(5) ? 14 : 0) + (state.powers.includes(7) ? state.combo * 2 : 0) + (object.kind >= 3 && state.powers.includes(10) ? 35 : 0);
    state.score += gain; state.radius = Math.min(78, state.radius + 0.24 + object.kind * 0.05);
    audio.play('bite'); state.impact = Math.min(1, state.impact + 0.72); state.comboPulse = 1; state.impactColor = ['#ffe27a', '#62e6a8', '#68b9ff', '#ffb27d', '#cc8cff'][object.kind];
    burst(object.x, object.z, state.impactColor, object.kind >= 3 ? 18 : 11, `+${gain}`);
    if (state.powers.includes(4)) state.radius = Math.min(78, state.radius + 0.07);
    state.feedback = `吞噬 +${gain}`; state.feedbackUntil = Date.now() + 450; state.shake = Math.min(10, state.shake + 1.8);
    maybeEvolve();
  }
  const duel = state.mode === 'duel';
  if ((info.boss || duel) && (duel || state.count >= info.goal)) {
    state.boss.phase += dt;
    state.boss.x = 512 + Math.cos(state.boss.phase * 0.5) * 160;
    state.boss.z = 512 + Math.sin(state.boss.phase * 0.7) * 130;
    if (state.dash > 0 && Math.hypot(state.x - state.boss.x, state.z - state.boss.z) < state.radius + 44) {
      audio.play('bossHit'); state.boss.hp -= 1; state.dash = 0; state.score += 1500; state.bossFlash = 1; state.impact = 1; state.impactColor = '#ff496e'; state.feedback = '首领受到重创';
    }
    if (state.boss.hp <= 0) win();
  } else if (state.mode === 'race' && state.elapsed >= 90) {
    if (state.count >= state.opponent) win(); else fail();
  } else if (state.mode === 'survival' && state.elapsed >= 75) win();
  else if (state.mode === 'endless' && state.count >= 65 + state.wave * 25) {
    state.wave += 1; state.level = Math.min(150, state.level + 10); state.score += state.wave * 500; resetStage();
  } else if (state.mode === 'tour' && state.count >= info.goal) win();
  const timeLimit = (state.mode === 'survival' ? 80 : state.mode === 'endless' ? Math.max(32, 68 - state.wave * 3) : info.time) + (state.powers.includes(8) ? 8 : 0);
  if (state.elapsed >= timeLimit) fail();
}
function drawObject(object, cameraX, cameraZ, color) {
  const pull = object.sink ? Math.min(1, object.sink * 1.25) : 0;
  const drawX = object.x + (cameraX - object.x) * pull, drawZ = object.z + (cameraZ - object.z) * pull;
  const x = 180 + (drawX - cameraX) * 0.58, y = 315 + (drawZ - cameraZ) * 0.58;
  if (x < -40 || x > 400 || y < 70 || y > 570) return;
  const size = Math.max(9, sizes[object.kind] * 1.18) * (1 - object.sink * .92);
  const px = screenX(x), py = screenY(y), r = size * scale;
  const palette = [['#ffdd8a','#ff9f5c'],['#7cf5d2','#2cc9c4'],['#8bc8ff','#5275ff'],['#ffb5e8','#a66bff'],['#e5c8ff','#744dff']][object.kind];
  ctx.save(); ctx.globalAlpha = Math.max(0.2, 1 - object.sink * 0.8);
  const aura = ctx.createRadialGradient(px, py, r * .25, px, py, r * 2.2); aura.addColorStop(0, palette[0] + '55'); aura.addColorStop(1, palette[0] + '00'); ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(px, py, r * 2.2, 0, Math.PI * 2); ctx.fill();
  const orb = ctx.createRadialGradient(px - r*.38, py - r*.45, r*.08, px, py, r); orb.addColorStop(0, '#ffffff'); orb.addColorStop(.16, palette[0]); orb.addColorStop(.62, palette[1]); orb.addColorStop(1, '#11152f'); ctx.fillStyle = orb; ctx.shadowColor = palette[0]; ctx.shadowBlur = 16 * scale;
  ctx.beginPath();
  if (object.kind === 1) { for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + i * Math.PI / 3; const xx = px + Math.cos(a) * r, yy = py + Math.sin(a) * r; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.closePath(); }
  else if (object.kind === 2) { ctx.ellipse(px, py, r * 1.12, r * .82, -.32, 0, Math.PI * 2); }
  else if (object.kind >= 3) { for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + i * Math.PI / 4, rr = i % 2 ? r * .78 : r; const xx = px + Math.cos(a) * rr, yy = py + Math.sin(a) * rr; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.closePath(); }
  else ctx.arc(px, py, r, 0, Math.PI * 2);
  ctx.fill();
  const sprite = targetSprites[object.kind];
  if (sprite && sprite.width) { ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = .58; ctx.drawImage(sprite, px - r * 1.05, py - r * 1.05, r * 2.1, r * 2.1); ctx.restore(); }
  ctx.shadowBlur = 0; ctx.strokeStyle = '#ffffffaa'; ctx.lineWidth = Math.max(1, scale); ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = palette[0] + 'cc'; ctx.lineWidth = Math.max(1, 1.8 * scale); ctx.beginPath(); ctx.ellipse(px, py, r*1.38, r*.34, -0.28 + object.kind*.12, 0, Math.PI*2); ctx.stroke();
  if (object.kind >= 2) { ctx.strokeStyle = '#ffffff88'; ctx.lineWidth = Math.max(1, scale); ctx.beginPath(); ctx.arc(px, py, r*.48, 0.3, 2.3); ctx.stroke(); }
  ctx.restore();
}
function drawPlayerAura(playerX, playerY, pr) {
  const speed = Math.hypot(state.vx, state.vz);
  const angle = Math.atan2(state.vz, state.vx || 1);
  ctx.save();
  ctx.translate(playerX, playerY);
  if (speed > 8) {
    ctx.rotate(angle);
    const tail = ctx.createLinearGradient(-pr * 4.8, 0, pr * 0.2, 0);
    tail.addColorStop(0, '#69eaff00'); tail.addColorStop(0.5, '#69eaff22'); tail.addColorStop(1, '#d9ffffaa');
    ctx.fillStyle = tail;
    ctx.beginPath(); ctx.moveTo(-pr * 4.8, 0); ctx.lineTo(-pr * 0.1, -pr * .72); ctx.lineTo(pr * .2, 0); ctx.lineTo(-pr * 0.1, pr * .72); ctx.closePath(); ctx.fill();
    ctx.restore(); ctx.save(); ctx.translate(playerX, playerY);
  }
  for (let i = 0; i < 12; i++) {
    const t = (state.elapsed * (0.22 + i * 0.008) + i / 12) % 1;
    const orbit = pr * (1.45 + t * 1.8);
    const a = state.elapsed * (0.7 + i * 0.03) + i * 2.4;
    ctx.globalAlpha = (1 - t) * 0.52;
    ctx.fillStyle = i % 3 === 0 ? '#ffe4a6' : '#8cecff';
    ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 10 * scale;
    ctx.beginPath(); ctx.arc(Math.cos(a) * orbit, Math.sin(a) * orbit * .62, Math.max(1.2, pr * .045 * (1 - t)), 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
function drawWorld() {
  const info = stage();
  const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
  bg.addColorStop(0, info.biome % 2 ? '#17153d' : '#071a35'); bg.addColorStop(0.58, '#090f25'); bg.addColorStop(1, '#050817');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, canvas.width, canvas.height);
  drawTheme(info.biome);
  ctx.save();
  for (let i = 0; i < 34; i++) {
    const sx = screenX((i * 83 + info.id * 19) % 360), sy = screenY(116 + ((i * 47 + info.id * 11) % 410));
    const twinkle = 0.45 + 0.35 * Math.sin(state.elapsed * 1.8 + i);
    ctx.globalAlpha = twinkle; ctx.fillStyle = i % 5 === 0 ? '#8ff4ff' : '#ffffff';
    ctx.beginPath(); ctx.arc(sx, sy, (i % 3 ? 1.1 : 1.8) * scale, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  const cameraX = state.x, cameraZ = state.z;
  ctx.save(); if (state.shake > 0) ctx.translate((random() - 0.5) * state.shake * scale, (random() - 0.5) * state.shake * scale);
  ctx.save(); ctx.globalAlpha = 0.16; ctx.strokeStyle = info.color; ctx.lineWidth = 1;
  for (let z = -420; z <= 420; z += 84) { const yy = 315 + z * 0.58; ctx.beginPath(); ctx.moveTo(screenX(0), screenY(yy)); ctx.lineTo(screenX(360), screenY(yy)); ctx.stroke(); }
  ctx.globalAlpha = 0.28; for (let i = 0; i < 46; i++) { const sx = screenX((i * 73 + info.id * 11) % 360), sy = screenY(112 + ((i * 37 + info.id * 17) % 405)); ctx.fillStyle = i % 4 ? '#b9d8ff' : info.color; ctx.beginPath(); ctx.arc(sx, sy, (i % 3 ? 0.7 : 1.3) * scale, 0, Math.PI * 2); ctx.fill(); } ctx.restore();
  for (const object of state.objects) if (!object.sink || object.sink < 1) drawObject(object, cameraX, cameraZ, info.color);
  drawTrail(cameraX, cameraZ);
  drawParticles(cameraX, cameraZ);
  if (state.impact > 0) {
    const ir = (Math.max(14, state.radius * .9) + (1 - state.impact) * 92) * scale;
    ctx.save(); ctx.globalAlpha = state.impact * .7; ctx.strokeStyle = state.impactColor; ctx.lineWidth = Math.max(1, state.impact * 3 * scale);
    ctx.shadowColor = state.impactColor; ctx.shadowBlur = 18 * scale; ctx.beginPath(); ctx.arc(screenX(180), screenY(315), ir, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  }
  if (state.hazard.left > 0) {
    const hx = 180 + (state.hazard.x - cameraX) * 0.58, hy = 315 + (state.hazard.z - cameraZ) * 0.58;
    ctx.strokeStyle = '#ff436e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(screenX(hx), screenY(hy), state.hazard.r * 0.58 * scale, 0, Math.PI * 2); ctx.stroke();
    text('陨石预警', hx, hy - 44, 11, '#ff9d8c', 'center');
  }
  if (info.boss && state.count >= info.goal && state.boss.hp > 0) {
    const bx = 180 + (state.boss.x - cameraX) * 0.58, by = 315 + (state.boss.z - cameraZ) * 0.58;
    if (eventHorizonBoss && eventHorizonBoss.width) { ctx.save(); ctx.globalAlpha = state.bossFlash ? .55 + state.bossFlash * .45 : 1; ctx.globalCompositeOperation = state.bossFlash ? 'screen' : 'source-over'; ctx.drawImage(eventHorizonBoss, screenX(bx - 42), screenY(by - 42), 84 * scale, 84 * scale); ctx.restore(); }
    else { ctx.fillStyle = '#ff3253'; ctx.beginPath(); ctx.arc(screenX(bx), screenY(by), 26 * scale, 0, Math.PI * 2); ctx.fill(); }
    text(`首领 ${state.boss.hp}/3`, bx, by - 34, 12, '#ffb4c4', 'center');
  }
  const playerX = screenX(180), playerY = screenY(315), pr = Math.max(13, state.radius * 0.82) * scale;
  drawPlayerAura(playerX, playerY, pr);
  ctx.save();
  ctx.globalAlpha = 0.28 + Math.sin(state.elapsed * 4) * 0.08;
  ctx.strokeStyle = '#d9c7ff'; ctx.lineWidth = Math.max(1, 2 * scale); ctx.beginPath();
  ctx.arc(playerX, playerY, pr * (1.42 + Math.sin(state.elapsed * 3) * 0.06), 0, Math.PI * 2); ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.shadowColor = '#5de7ff'; ctx.shadowBlur = 30 * scale;
  const halo = ctx.createRadialGradient(playerX, playerY, pr*.3, playerX, playerY, pr*1.5); halo.addColorStop(0, '#baf7ff'); halo.addColorStop(.35, '#5de7ff'); halo.addColorStop(1, '#5de7ff00'); ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(playerX, playerY, pr * 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  if (eventHorizonPlayer && eventHorizonPlayer.width) {
    ctx.drawImage(eventHorizonPlayer, playerX - pr * 1.42, playerY - pr * 1.42, pr * 2.84, pr * 2.84);
  } else {
    const core = ctx.createRadialGradient(playerX - pr * 0.35, playerY - pr * 0.45, 0, playerX, playerY, pr);
    core.addColorStop(0, '#27385f'); core.addColorStop(0.45, '#080d1e'); core.addColorStop(1, '#010207');
    ctx.fillStyle = core; ctx.beginPath(); ctx.arc(playerX, playerY, pr, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#efe7ff'; ctx.lineWidth = Math.max(1.5, 2.5 * scale);
    ctx.beginPath(); ctx.ellipse(playerX, playerY, pr * 1.28, pr * 0.38, -0.25, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
  if (touch) {
    ctx.strokeStyle = '#ffffff66'; ctx.lineWidth = Math.max(1, scale); ctx.beginPath(); ctx.arc(screenX(touch.x), screenY(touch.y), 18 * scale, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.save();
  const vignette = ctx.createRadialGradient(screenX(180), screenY(305), 90 * scale, screenX(180), screenY(305), 360 * scale);
  vignette.addColorStop(0, '#00000000'); vignette.addColorStop(.7, '#00030b22'); vignette.addColorStop(1, '#00030bcc');
  ctx.fillStyle = vignette; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.restore();
  ctx.save(); ctx.fillStyle = '#08152dcc'; ctx.strokeStyle = '#8ed8ff44'; ctx.lineWidth = 1 * scale; roundedRectPath(screenX(10), screenY(12), 340 * scale, 105 * scale, 18 * scale); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.fillStyle = '#ffffff12'; roundedRectPath(screenX(10), screenY(18), 34 * scale, 30 * scale, 10 * scale); ctx.fill(); ctx.strokeStyle = '#bcecff55'; ctx.lineWidth = scale; ctx.stroke(); ctx.restore(); text('‹', 27, 40, 26, '#d9f3ff', 'center');
  text('星辰吞吞', 54, 34, 18); text(state.mode === 'tour' ? `第 ${info.id}/150 关 · ${info.world}` : `${modes[state.mode].name} · 波次 ${state.wave}`, 18, 60, 13, info.color);
  text('分享', 342, 34, 12, '#9bb9de', 'right');
  text(`吞噬 ${state.count}/${state.mode === 'race' ? state.opponent : info.goal}`, 18, 84, 13, '#ffd166'); text(`星尘 ${state.score}`, 342, 84, 13, '#eaf4ff', 'right');
  text(`体型 ${Math.floor(state.radius)}  ·  ${state.mode === 'survival' ? state.hearts + '♥' : state.mode === 'race' ? Math.max(0, Math.ceil(90 - state.elapsed)) + 's' : Math.max(0, Math.ceil(info.time - state.elapsed)) + 's'}`, 342, 108, 12, '#9bb9de', 'right');
  ctx.save(); const dashGrad = ctx.createLinearGradient(screenX(286), screenY(548), screenX(344), screenY(596)); dashGrad.addColorStop(0, '#33276c'); dashGrad.addColorStop(1, '#151d4b'); ctx.fillStyle = dashGrad; roundedRectPath(screenX(286), screenY(548), 58 * scale, 48 * scale, 14 * scale); ctx.fill(); ctx.restore();
  ctx.strokeStyle = state.cooldown <= 0 ? '#ffd166' : '#77729d'; ctx.strokeRect(screenX(286), screenY(548), 58 * scale, 48 * scale);
  text(state.cooldown <= 0 ? '冲刺' : `${Math.ceil(state.cooldown)}`, 315, 579, 15, '#ffd166', 'center');
  if (state.combo > 1) {
    const pulse = 1 + state.comboPulse * .16;
    ctx.save(); ctx.translate(screenX(18), screenY(108)); ctx.scale(pulse, pulse); ctx.textAlign = 'left'; ctx.font = `${Math.round(12 * scale)}px sans-serif`; ctx.fillStyle = state.combo >= 8 ? '#ff8bd8' : '#ffd166'; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 10 * scale; ctx.fillText(`连击 x${state.combo}`, 0, 0); ctx.restore();
  }
  if (state.feedback && state.feedbackUntil > Date.now()) text(state.feedback, 180, 140, 16, '#eaf4ff', 'center');
  ctx.restore();
}
function drawTrail(cameraX, cameraZ) {
  for (const t of state.trail) { const a = t.life / t.max; const x = screenX(180 + (t.x - cameraX) * 0.58), y = screenY(315 + (t.z - cameraZ) * 0.58); ctx.save(); ctx.globalAlpha = a * 0.28; ctx.fillStyle = '#9c6bff'; ctx.shadowColor = '#70e9ff'; ctx.shadowBlur = 18 * scale; ctx.beginPath(); ctx.arc(x, y, Math.max(4, state.radius * 0.52 * a) * scale, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
}

function drawTheme(biome) {
  const theme = [
    ['#6df9ff', '#ffdc7a'], ['#ff4da6', '#6742ff'], ['#45e0bd', '#ffe27a'], ['#b7f6ff', '#6b8cff'],
    ['#ff784b', '#ffcc66'], ['#2f92b7', '#9de7ff'], ['#ff69ae', '#8cff6a'], ['#8a6cff', '#55eaff'],
    ['#54fff1', '#9b7cff'], ['#ffae31', '#ff5e66'], ['#63eeff', '#d7bcff'], ['#ff86ca', '#7fe8ff'],
    ['#75f9ad', '#8ad7ff'], ['#d7bcff', '#ff86ca'], ['#44cfec', '#ffb15c']
  ][biome] || ['#7fe8ff', '#d7bcff'];
  const cx = screenX(180), cy = screenY(300);
  ctx.save(); ctx.globalAlpha = 0.16;
  const nebula = ctx.createRadialGradient(cx, cy, 0, cx, cy, 210 * scale);
  nebula.addColorStop(0, theme[0]); nebula.addColorStop(1, 'transparent'); ctx.fillStyle = nebula; ctx.beginPath(); ctx.arc(cx, cy, 230 * scale, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 0.28; ctx.strokeStyle = theme[1]; ctx.lineWidth = 2 * scale;
  if (biome === 0) {
    if (eventHorizonBg && eventHorizonBg.width) { ctx.save(); ctx.globalAlpha = .18; ctx.drawImage(eventHorizonBg, 0, 0, canvas.width, canvas.height); ctx.restore(); }
    const hx = screenX(292), hy = screenY(184);
    ctx.save(); ctx.globalAlpha = .34;
    const corona = ctx.createRadialGradient(hx, hy, 8 * scale, hx, hy, 92 * scale);
    corona.addColorStop(0, '#050611'); corona.addColorStop(.42, '#050611'); corona.addColorStop(.58, '#ffb96b55'); corona.addColorStop(1, '#ff76d000');
    ctx.fillStyle = corona; ctx.beginPath(); ctx.arc(hx, hy, 94 * scale, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = .62; ctx.strokeStyle = '#ffc078'; ctx.lineWidth = 2.2 * scale;
    ctx.beginPath(); ctx.ellipse(hx, hy, 68 * scale, 18 * scale, -.16, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = .24; ctx.lineWidth = 8 * scale;
    ctx.beginPath(); ctx.ellipse(hx, hy, 78 * scale, 24 * scale, -.16, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = .28; ctx.strokeStyle = '#6cecff'; ctx.lineWidth = 1 * scale;
    for (let i = 0; i < 5; i++) {
      const y = 132 + i * 46 + Math.sin(state.elapsed * .35 + i) * 8;
      ctx.beginPath(); ctx.moveTo(screenX(8), screenY(y)); ctx.lineTo(screenX(160 + i * 26), screenY(y - 14)); ctx.stroke();
    }
  } else if (biome === 2 || biome === 6) {
    ctx.beginPath(); ctx.moveTo(0, screenY(470));
    for (let i = 0; i <= 12; i++) ctx.lineTo(screenX(i * 30), screenY(455 - Math.sin(i * 1.7 + state.elapsed * 0.12) * (biome === 6 ? 35 : 18)));
    ctx.lineTo(canvas.width, canvas.height); ctx.lineTo(0, canvas.height); ctx.closePath(); ctx.fillStyle = theme[1]; ctx.fill();
  } else if (biome === 4 || biome === 9) {
    ctx.fillStyle = theme[0]; ctx.beginPath(); ctx.arc(screenX(304), screenY(178), 44 * scale, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = theme[1]; ctx.beginPath(); ctx.ellipse(screenX(304), screenY(178), 62 * scale, 14 * scale, -0.2, 0, Math.PI * 2); ctx.stroke();
  } else if (biome === 8 || biome === 10 || biome === 14) {
    ctx.strokeStyle = theme[0]; ctx.lineWidth = 1.5 * scale;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(screenX(180), screenY(290), (115 + i * 22) * scale, i * 0.5, Math.PI * 1.55 + i * 0.25); ctx.stroke(); }
  } else {
    ctx.fillStyle = theme[0]; ctx.globalAlpha = 0.2;
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(screenX(38 + i * 82), screenY(185 + (i % 2) * 80), (24 + i * 4) * scale, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.restore();
}
function drawParticles(cameraX, cameraZ) {
  for (const p of state.particles) {
    const x = 180 + (p.x - cameraX) * 0.58, y = 315 + (p.y - cameraZ) * 0.58;
    if (x < -20 || x > 380 || y < 70 || y > 570) continue;
    const alpha = Math.max(0, p.life / p.max); ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = p.color; ctx.shadowColor = p.color; ctx.shadowBlur = 8 * scale;
    ctx.beginPath(); ctx.arc(screenX(x), screenY(y), Math.max(1, p.size * scale * alpha), 0, Math.PI * 2); ctx.fill(); ctx.restore();
    if (p.label && alpha > 0.45) text(p.label, x, y - 16, 11, '#fff4cf', 'center');
  }
}
function drawOverlay(title, subtitle, color = '#7fe8ff') {
  const bg = ctx.createLinearGradient(0, 0, 0, canvas.height); bg.addColorStop(0, '#15194b'); bg.addColorStop(0.52, '#080d2b'); bg.addColorStop(1, '#030616'); ctx.fillStyle = bg; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.save(); ctx.globalAlpha = 0.22; ctx.fillStyle = color; ctx.shadowColor = color; ctx.shadowBlur = 60 * scale; ctx.beginPath(); ctx.arc(screenX(180), screenY(188), 74 * scale, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  ctx.save(); ctx.strokeStyle = color + '66'; ctx.lineWidth = 1.5 * scale; ctx.beginPath(); ctx.arc(screenX(180), screenY(188), 58 * scale, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  text(title, 180, 235, 32, color, 'center'); text(subtitle, 180, 273, 14, '#c1d3ee', 'center');
}
function draw() {
  if (state.screen === 'play') drawWorld();
  else if (state.screen === 'menu') {
    drawOverlay('星辰吞吞', '从一粒星尘成长到整座城市'); text(`当前进度 ${state.level}/150 关`, 180, 300, 14, '#9bb9de', 'center');
    Object.keys(modes).forEach((key, i) => { const y = 330 + i * 58; ctx.save(); const g = ctx.createLinearGradient(screenX(30), screenY(y), screenX(330), screenY(y + 44)); g.addColorStop(0, '#25255dcc'); g.addColorStop(1, '#101738dd'); ctx.fillStyle = g; roundedRectPath(screenX(30), screenY(y), 300 * scale, 44 * scale, 14 * scale); ctx.fill(); ctx.strokeStyle = modes[key].color + '66'; ctx.lineWidth = scale; ctx.stroke(); ctx.restore(); ctx.fillStyle = modes[key].color; ctx.beginPath(); ctx.arc(screenX(52), screenY(y + 22), 5 * scale, 0, Math.PI * 2); ctx.fill(); text(modes[key].name, 68, y + 28, 15, '#f2f6ff'); text(modes[key].desc, 316, y + 28, 11, '#aabbd6', 'right'); });
  }
  else if (state.screen === 'win') { drawOverlay('过关!', `第 ${Math.max(1, state.level - 1)} 关完成 · 得分 ${state.score}`, '#ffd166'); text('点击进入下一关', 180, 365, 20, '#7fe8ff', 'center'); text('分享成绩', 180, 405, 14, '#9bb9de', 'center'); }
  else if (state.screen === 'fail') { drawOverlay('时间到', `本关吞噬 ${state.count} 个目标`, '#ff9d8c'); text('点击重试', 180, 365, 20, '#7fe8ff', 'center'); text('分享成绩', 180, 405, 14, '#9bb9de', 'center'); }
  if (state.paused && state.screen === 'play') { ctx.fillStyle = '#071329cc'; ctx.fillRect(0, 0, canvas.width, canvas.height); text('已暂停', 180, 290, 28, '#7fe8ff', 'center'); text('回到微信继续吞噬', 180, 325, 14, '#9bb9de', 'center'); }
  if (state.choices.length) {
    ctx.fillStyle = '#071329ee'; ctx.fillRect(0, screenY(165), canvas.width, screenY(300));
    text('选择进化', 180, 205, 24, '#7fe8ff', 'center');
    state.choices.map(i => skills[i]).forEach((skill, i) => {
      ctx.save(); const cg = ctx.createLinearGradient(screenX(24 + i * 106), screenY(255), screenX(24 + i * 106), screenY(380)); cg.addColorStop(0, '#30306bdd'); cg.addColorStop(1, '#111737ee'); ctx.fillStyle = cg; roundedRectPath(screenX(24 + i * 106), screenY(255), 94 * scale, 125 * scale, 16 * scale); ctx.fill(); ctx.strokeStyle = skill.color + '88'; ctx.lineWidth = scale; ctx.stroke(); ctx.restore();
      text(`${i + 1}`, 71 + i * 106, 290, 24, skill.color, 'center'); text(skill.name, 71 + i * 106, 326, 12, '#eaf4ff', 'center'); text(skill.desc, 71 + i * 106, 348, 10, '#9bb9de', 'center');
    });
  }
}
function tap(x, y) {
  const logicalX = (x - (system.windowWidth - W * scale) / 2) / scale, logicalY = y / scale;
  if (state.screen !== 'menu' && logicalX < 58 && logicalY < 78) { state.screen = 'menu'; state.paused = false; touch = null; return; }
  if (state.screen === 'menu') { const keys = Object.keys(modes); const index = Math.floor((logicalY - 330) / 58); if (index >= 0 && index < keys.length) chooseMode(keys[index]); return; }
  if (state.screen === 'win') { if (y / scale > 390) social.share({ level: state.level - 1, mode: state.mode, score: state.score }); else nextStage(); return; }
  if (state.screen === 'fail') { if (y / scale > 390) social.share({ level: state.level, mode: state.mode, score: state.score }); else resetStage(); return; }
  if (state.choices.length) {
    const logicalX = (x - (system.windowWidth - W * scale) / 2) / scale;
    const index = logicalX < 130 ? 0 : logicalX < 240 ? 1 : 2; choose(index); return;
  }
  move(x, y);
}
wx.onTouchStart(e => { const p = e.touches && e.touches[0]; if (p) tap(p.clientX, p.clientY); });
wx.onTouchMove(e => { const p = e.touches && e.touches[0]; if (p) move(p.clientX, p.clientY); });
wx.onTouchEnd(() => { touch = null; });
wx.onHide(() => { if (state.screen === 'play') state.paused = true; });
wx.onShow(() => { state.last = Date.now(); });
social.init();
audio.init();
social.login(() => {});
cloud.init();
cloud.persist({ level: state.level, best: state.best, powers: state.powers }).then(profile => {
  if (!profile || !profile.ok) return;
  state.level = Math.max(state.level, profile.level || 1);
  state.best = Math.max(state.best, profile.best || 0);
  state.powers = Array.isArray(profile.powers) ? profile.powers : state.powers;
  wx.setStorageSync(SAVE_KEY, { level: state.level, best: state.best, powers: state.powers });
});
function frame() { const now = Date.now(); const dt = Math.min(0.05, (now - state.last) / 1000); state.last = now; update(dt); draw(); state.raf = requestAnimationFrame(frame); }
frame();
