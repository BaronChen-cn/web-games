const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..', 'wechatgame', 'pocket-cosmos');
const game = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
const cloud = fs.readFileSync(path.join(root, 'cloud.js'), 'utf8');
const required = [
  ['canvas bootstrap', 'wx.createCanvas()'],
  ['return to menu', "state.screen = 'menu'"],
  ['impact feedback', 'state.impact'],
  ['target silhouettes', "object.kind === 1"],
  ['dash interaction', "state.dash = 1.1"],
  ['evolution choices', 'state.choices'],
  ['cloud profile', "cosmos-save-profile"],
  ['cloud score', "cosmos-submit-score"],
  ['leaderboard', "cosmos-leaderboard"]
];
const missing = required.filter(([, token]) => !game.includes(token) && !cloud.includes(token));
if (missing.length) {
  console.error(JSON.stringify({ ok: false, missing: missing.map(([name]) => name) }));
  process.exit(1);
}
console.log(JSON.stringify({ ok: true, checks: required.length, status: 'gameplay-smoke-static' }));
