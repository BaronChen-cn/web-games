const fs = require('fs');
const path = require('path');
const root = path.join(process.cwd(), 'wechatgame/pocket-cosmos');
const files = fs.readdirSync(root);
for (const required of ['game.json', 'game.js', 'project.config.json', 'README.md']) {
  if (!files.includes(required)) throw new Error(`missing ${required}`);
}
if (!files.includes('levels.js') || !files.includes('skills.js') || !files.includes('modes.js') || !files.includes('social.js') || !files.includes('cloud.js')) throw new Error('missing game data');
const source = fs.readFileSync(path.join(root, 'game.js'), 'utf8');
for (const forbidden of ['document.', 'localStorage', 'fetch(', 'AudioContext']) {
  if (source.includes(forbidden)) throw new Error(`browser API found: ${forbidden}`);
}
const config = JSON.parse(fs.readFileSync(path.join(root, 'game.json'), 'utf8'));
if (!['portrait', 'landscape'].includes(config.deviceOrientation)) throw new Error('invalid orientation');
const bytes = fs.statSync(path.join(root, 'game.js')).size;
const levels = require(path.join(root, 'levels.js'));
if (levels.worlds.length !== 15 || levels.stage(150).id !== 150) throw new Error('invalid 150-level catalog');
const skills = require(path.join(root, 'skills.js'));
if (skills.length < 12) throw new Error('skill catalog incomplete');
const modes = require(path.join(root, 'modes.js'));
if (!['tour', 'endless', 'survival', 'duel', 'race'].every(mode => modes[mode])) throw new Error('mode catalog incomplete');
const social = fs.readFileSync(path.join(root, 'social.js'), 'utf8');
if (!social.includes('shareAppMessage') || !social.includes('wx.login')) throw new Error('social integration missing');
const cloud = fs.readFileSync(path.join(root, 'cloud.js'), 'utf8');
if (!cloud.includes('cosmos-save-profile') || !cloud.includes('cosmos-submit-score')) throw new Error('cloud integration missing');
for (const fn of ['cosmos-save-profile', 'cosmos-submit-score', 'cosmos-leaderboard']) {
  const fnSource = fs.readFileSync(path.join(root, 'cloudfunctions', fn, 'index.js'), 'utf8');
  if (!fnSource.includes('DYNAMIC_CURRENT_ENV') || !fs.existsSync(path.join(root, 'cloudfunctions', fn, 'package.json'))) throw new Error(`invalid cloud function: ${fn}`);
}
if (!source.includes('吞噬宇宙') || !source.includes('state.radius')) throw new Error('devour loop missing');
console.log(JSON.stringify({ ok: true, files: files.length, gameJsBytes: bytes, worlds: levels.worlds.length, stages: 150, skills: skills.length, modes: Object.keys(modes).length, orientation: config.deviceOrientation }));
