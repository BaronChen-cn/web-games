const fs=require('node:fs'),assert=require('node:assert/strict')
const game=fs.readFileSync('twinsparks/game.js','utf8'),zh=fs.readFileSync('twinsparks/index.html','utf8'),en=fs.readFileSync('en/twinsparks/index.html','utf8'),home=fs.readFileSync('index.html','utf8')
assert.match(game,/twin-sparks-save/);assert.match(game,/const makeLevel=/);assert.match(game,/function finishLevel/);assert.match(game,/solo/);assert.match(game,/60/);assert.match(game,/goalA/);assert.match(home,/"path": "twinsparks\/index\.html"/)
for(const html of [zh,en]){assert.match(html,/shared\/monetization\.js/);assert.match(html,/adsbygoogle\.js\?client=ca-pub-4328689115224962/);assert.match(html,/application\/ld\+json/);assert.doesNotMatch(html,/placeholder|ca-pub-0{6,}/i)}
console.log('twin sparks source, co-op and entry checks passed')
