const assert = require('node:assert/strict')
const { World } = require('../cosmos/world.ts')
const {
  valid,
  festival,
  rewardHunt,
  festivalProgress,
  record,
} = require('../cosmos/season.ts')
const { available } = require('../cosmos/growth.ts')
const first = 28 * 750 - 3
const p = {
  stock: [0, 0, 0],
  built: [0, 0, 0],
  level: 1,
  stars: {},
  skin: 0,
  xp: 0,
  plays: 0,
}
assert(valid(p))
let low = Infinity,
  high = 0
for (let day = first; day < first + 84; day++) {
  const f = festival(day)
  assert.equal(f.week, Math.floor(((day - first) % 28) / 7))
  const w = new World(f.level, day, false, false, true)
  assert.equal(w.time, 45)
  assert.equal(w.mission, null)
  let doubled = false
  for (let i = 0; i < 460 && !w.done; i++) {
    const a = Math.atan2(w.beacon.z - w.z, w.beacon.x - w.x),
      before = w.stars
    w.step(0.1, Math.cos(a), Math.sin(a))
    if (w.stars > before) assert.equal(w.stars - before, w.doubled ? 2 : 1)
    doubled ||= w.stars - before === 2
    assert.equal(w.choices.length, 0)
  }
  assert(w.done && w.cleared && doubled)
  low = Math.min(low, w.stars)
  high = Math.max(high, w.stars)
  if (day === first) record(p, day, w, true)
}
assert.equal(p.history[0].mode, 'hunt')
assert(valid(p))
for (let i = 0; i < 7; i++) {
  assert.equal(rewardHunt(p, first + i), Math.min(20 + i * 10, 60))
  assert.equal(rewardHunt(p, first + i), 0)
  assert.equal(available(p)[10], i >= 2)
  assert.equal(available(p)[11], i >= 6)
}
assert.equal(p.xp, 320)
assert.equal(rewardHunt(p, first + 8), 20)
assert.equal(p.hunt.streak, 1)
assert.equal(p.hunt.wins, 8)
rewardHunt(p, first + 27)
assert.equal(rewardHunt(p, first + 28), 30)
assert.deepEqual(festivalProgress(p, first + 28), {
  today: true,
  wins: 1,
  streak: 2,
})
assert(available(p)[10] && available(p)[11])
assert(valid({ ...p, skin: 11 }))
assert(!valid({ ...p, skin: 11, eclipse: false }))
assert(!valid({ ...p, hunt: { last: 1, wins: 32, streak: 1 } }))
assert(!valid({ ...p, skin: 12 }))
console.log(
  '84 daily routes, double windows, XP, crossover, saves passed. Bot stars:',
  low,
  high,
)
