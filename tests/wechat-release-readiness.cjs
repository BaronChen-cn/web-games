const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', 'wechatgame', 'pocket-cosmos');
const project = JSON.parse(fs.readFileSync(path.join(root, 'project.config.json')));
const game = JSON.parse(fs.readFileSync(path.join(root, 'game.json')));
const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'docs', 'wechat-release', 'release-manifest.json')));
const required = ['cosmos-save-profile', 'cosmos-submit-score', 'cosmos-leaderboard'];
if (project.compileType !== 'game') throw new Error('compileType must be game');
if (!project.appid || project.appid === 'touristappid') throw new Error('real AppID required');
if (!game.cloud || String(project.cloudfunctionRoot || '').replace(/\/+$/, '') !== 'cloudfunctions') throw new Error('cloud function configuration missing');
for (const name of required) {
  const dir = path.join(root, 'cloudfunctions', name);
  if (!fs.existsSync(path.join(dir, 'index.js')) || !fs.existsSync(path.join(dir, 'package.json'))) throw new Error(`cloud function files missing: ${name}`);
}
if (manifest.appId !== project.appid || manifest.cloudEnv !== 'collective-manatee-d0cdj182e1937') throw new Error('release manifest mismatch');
console.log(JSON.stringify({ ok: true, appid: project.appid, functions: required.length, cloud: manifest.cloudEnv, status: manifest.releaseStatus }));
