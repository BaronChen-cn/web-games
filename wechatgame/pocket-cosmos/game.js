/* Pocket Cosmos native WeChat Mini Game. No DOM/BOM dependency. */
const W = 360;
const H = 640;
const STORAGE_KEY = 'pocket_cosmos_wechat_poc';
const levels = require('./levels');

const system = wx.getSystemInfoSync();
const canvas = wx.createCanvas();
const ctx = canvas.getContext('2d');
const scale = Math.min(system.windowWidth / W, system.windowHeight / H);
canvas.width = system.windowWidth;
canvas.height = system.windowHeight;

const saved = wx.getStorageSync(STORAGE_KEY) || {};
const state = {
  score: 0, combo: 0, best: saved.best || 0, levelIndex: 0, stars: [], lane: 1,
  started: false, over: false, paused: false, startAt: 0, elapsed: 0,
  last: Date.now(), raf: 0, feedback: '', feedbackUntil: 0
};

function currentLevel() { return levels[state.levelIndex]; }
function dprX(x) { return x * scale + (system.windowWidth - W * scale) / 2; }
function dprY(y) { return y * scale; }
function text(value, x, y, size, color = '#eaf4ff', align = 'left') {
  ctx.fillStyle = color; ctx.font = `${Math.round(size * scale)}px sans-serif`; ctx.textAlign = align;
  ctx.fillText(value, dprX(x), dprY(y));
}
function reset() {
  state.score = 0; state.combo = 0; state.stars = []; state.lane = 1;
  state.levelIndex = 0; state.started = true; state.over = false; state.paused = false;
  state.startAt = Date.now(); state.last = Date.now(); state.feedback = '';
}
function spawn() {
  const level = currentLevel();
  state.stars.push({
    lane: Math.floor(Math.random() * 3), y: -20,
    speed: level.speedMin + Math.random() * (level.speedMax - level.speedMin)
  });
}
function finish() {
  state.over = true; state.paused = false;
  if (state.score > state.best) {
    state.best = state.score;
    wx.setStorageSync(STORAGE_KEY, { best: state.best });
  }
}
function advanceLevelIfNeeded() {
  if (state.levelIndex >= levels.length - 1) return;
  if (state.elapsed >= currentLevel().duration) {
    state.levelIndex += 1;
    state.feedback = `进入 ${currentLevel().name}`;
    state.feedbackUntil = Date.now() + 1400;
  }
}
function draw() {
  const level = currentLevel();
  ctx.fillStyle = '#071329'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  const offset = (system.windowWidth - W * scale) / 2;
  ctx.save(); ctx.translate(offset, 0); ctx.scale(scale, scale);
  ctx.strokeStyle = '#17396b'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(60 + i * 80, 0); ctx.lineTo(60 + i * 80, H); ctx.stroke(); }
  for (const star of state.stars) {
    ctx.fillStyle = level.color; ctx.beginPath(); ctx.arc(100 + star.lane * 80, star.y, 10, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(100 + state.lane * 80, 555, 18, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  text('POCKET COSMOS · 微信验证版', 18, 34, 16);
  text(`星尘 ${state.score}`, 18, 62, 14, '#ffd166');
  text(`最佳 ${state.best}`, 342, 62, 14, '#9bb9de', 'right');
  text(`关卡 ${level.id} · ${level.name}`, 18, 88, 12, level.color);
  if (state.combo > 1) text(`连击 x${state.combo}`, 342, 88, 12, '#ffd166', 'right');
  if (!state.started) { text('点击开始', 180, 290, 28, '#7fe8ff', 'center'); text('左右滑动或点击三条轨道', 180, 325, 14, '#9bb9de', 'center'); }
  if (state.paused) { text('已暂停', 180, 290, 28, '#7fe8ff', 'center'); text('回到微信继续挑战', 180, 325, 14, '#9bb9de', 'center'); }
  if (state.over) { text('本轮结束', 180, 290, 28, '#ff9d8c', 'center'); text('再次点击重新挑战', 180, 325, 14, '#9bb9de', 'center'); }
  if (state.feedback && state.feedbackUntil > Date.now()) text(state.feedback, 180, 145, 16, '#eaf4ff', 'center');
}
function frame() {
  const now = Date.now();
  const dt = Math.min((now - state.last) / 1000, 0.05);
  state.last = now;
  if (state.started && !state.over && !state.paused) {
    state.elapsed = (now - state.startAt) / 1000;
    advanceLevelIfNeeded();
    const level = currentLevel();
    if (Math.random() < dt * level.spawnRate) spawn();
    for (const star of state.stars) star.y += star.speed * dt;
    state.stars = state.stars.filter(star => {
      if (star.y > 540 && star.lane === state.lane) {
        state.score += 1 + Math.min(state.combo, 4); state.combo += 1;
        state.feedback = `+${1 + Math.min(state.combo - 1, 4)}`; state.feedbackUntil = now + 500;
        return false;
      }
      if (star.y > 540 && star.lane !== state.lane) state.combo = 0;
      return star.y < 680;
    });
    if (state.elapsed >= levels.reduce((sum, item) => sum + item.duration, 0)) finish();
  }
  draw(); state.raf = requestAnimationFrame(frame);
}
function tap(x) {
  if (!state.started || state.over) { reset(); return; }
  if (state.paused) return;
  state.lane = Math.max(0, Math.min(2, Math.floor((x - (system.windowWidth - W * scale) / 2) / (80 * scale))));
}
wx.onTouchStart(e => { const p = e.touches && e.touches[0]; if (p) tap(p.clientX); });
wx.onTouchMove(e => { const p = e.touches && e.touches[0]; if (p && state.started && !state.over) tap(p.clientX); });
wx.onHide(() => { if (state.started && !state.over) state.paused = true; });
wx.onShow(() => { state.last = Date.now(); });
frame();
