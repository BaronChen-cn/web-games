const fs = require('node:fs')
const assert = require('node:assert/strict')

const game = fs.readFileSync('nightmarket/game.js', 'utf8')
const zh = fs.readFileSync('nightmarket/index.html', 'utf8')
const en = fs.readFileSync('en/nightmarket/index.html', 'utf8')

assert.match(game, /const goals=\[4,5,6,7,8\]/)
assert.match(game, /nightmarket-save/)
assert.match(game, /eventLog\('market_day'/)
assert.match(game, /upgrade\('speed'\)/)
assert.match(game, /upgrade\('stall'\)/)
assert.match(game, /upgrade\('decor'\)/)
assert.match(game, /Five days served/)
for (const html of [zh, en]) {
  assert.match(html, /shared\/monetization\.js/)
  assert.match(html, /adsbygoogle\.js\?client=ca-pub-4328689115224962/)
  assert.match(html, /application\/ld\+json/)
  assert.doesNotMatch(html, /placeholder|ca-pub-0{6,}/i)
}
console.log('nightmarket source, metadata and monetization checks passed')
