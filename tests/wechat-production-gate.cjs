const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const gameRoot = path.join(root, 'wechatgame', 'pocket-cosmos');
const docsRoot = path.join(root, 'docs', 'wechat-release');
const project = JSON.parse(fs.readFileSync(path.join(gameRoot, 'project.config.json')));
const game = JSON.parse(fs.readFileSync(path.join(gameRoot, 'game.json')));
const requiredDocs = ['privacy-policy.md', 'test-plan.md', 'cloud-security-checklist.md'];
for (const file of requiredDocs) {
  if (!fs.existsSync(path.join(docsRoot, file))) throw new Error(`missing release document: ${file}`);
}
if (project.compileType !== 'game' || !project.appid || project.appid === 'touristappid') throw new Error('real game project configuration required');
if (!game.cloud || String(project.cloudfunctionRoot || '').replace(/\/+$/, '') !== 'cloudfunctions') throw new Error('cloud configuration incomplete');
if (project.setting.urlCheck !== true) throw new Error('production urlCheck must be enabled');
const functions = ['cosmos-save-profile', 'cosmos-submit-score', 'cosmos-leaderboard'];
for (const fn of functions) {
  const source = fs.readFileSync(path.join(gameRoot, 'cloudfunctions', fn, 'index.js'), 'utf8');
  if (/SECRET_ID|SECRET_KEY|APIKEY\s*=\s*['"]/i.test(source)) throw new Error(`credential literal found in ${fn}`);
  if (!source.includes('context')) throw new Error(`identity context missing in ${fn}`);
}
let clientBytes = 0;
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === '.DS_Store') continue;
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(file); else clientBytes += fs.statSync(file).size;
  }
}
walk(gameRoot);
if (clientBytes > 4 * 1024 * 1024) throw new Error(`client package exceeds 4 MiB: ${clientBytes}`);
console.log(JSON.stringify({ ok: true, appid: project.appid, clientBytes, clientMiB: Number((clientBytes / 1048576).toFixed(3)), urlCheck: project.setting.urlCheck, docs: requiredDocs.length, cloudFunctions: functions.length }));
