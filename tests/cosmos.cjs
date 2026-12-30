const assert = require('node:assert/strict')
const { World } = require('../cosmos/world.ts')
function sweep(w) {
  let first = 0,
    goal = 0
  for (let f = 0; f < 10000 && !w.done; f++) {
    if (w.choices.length) {
      assert.equal(new Set(w.choices).size, 3)
      if (w.daily) assert(!w.choices.includes(2))
      const seconds = w.time
      w.step(1, 0, 1)
      assert.equal(w.time, seconds)
      if (!first) first = w.elapsed
      w.choose(w.choices[0])
    }
    const i = Math.floor(w.elapsed / 9)
    if (w.fighting) w.boost()
    const angle = w.fighting
      ? Math.atan2(w.boss.z - w.z, w.boss.x - w.x)
      : Math.atan2(64 + (i % 8) * 128 - w.z, (i % 2 ? 84 : 940) - w.x)
    w.step(1 / 30, Math.cos(angle), Math.sin(angle))
    if (f === 0) assert(w.count > 0)
    if (!goal && w.count >= w.goal) goal = w.elapsed
  }
  assert(w.done && w.cleared && first < 30, String(w.level))
  assert.equal(
    w.inventory.reduce((a, b) => a + b),
    w.count,
  )
  assert(w.count <= 1025)
  return [Math.round(first), Math.round(goal)]
}
const times = Array.from({ length: 150 }, (_, i) =>
  sweep(new World(i + 1, (i + 1) * 6079)),
)
const daily = new World(11, 21000, true)
assert.deepEqual(daily.objects, new World(11, 21000, true).objects)
sweep(daily)
assert(Math.abs(daily.elapsed - 60) < 0.05)
console.log(
  '150 levels and daily OK. Seconds to first upgrade and goal',
  times.map((t) => t.join('/')).join(' '),
)
for (const level of [
  1, 11, 21, 31, 41, 51, 61, 71, 81, 91, 101, 111, 121, 131, 141,
]) {
  const w = new World(level, level * 6079, false, true)
  while (!w.done) {
    if (w.choices.length) {
      assert(!w.choices.includes(2))
      const count = w.opponent.count
      w.step(0.1, 1, 0)
      assert.equal(w.opponent.count, count)
      w.choose(w.choices[0])
    }
    const i = Math.floor(w.elapsed / 9)
    if (w.fighting) w.boost()
    const angle = w.fighting
      ? Math.atan2(w.boss.z - w.z, w.boss.x - w.x)
      : Math.atan2(64 + (i % 8) * 128 - w.z, (i % 2 ? 84 : 940) - w.x)
    w.step(1 / 30, Math.cos(angle), Math.sin(angle))
  }
  assert.equal(w.objects.filter((o) => o.rival).length, w.opponent.count)
  assert.equal(w.objects.filter((o) => o.sink && !o.rival).length, w.count)
  assert(w.opponent.count > 0 && w.count > 0 && w.elapsed < 90.05)
  console.log('Race', level, w.count, w.opponent.count)
}
const lava = new World(41, 1)
lava.elapsed = 7
lava.x = 128
lava.step(0.05, 1, 0)
assert(lava.heat > 0)
lava.boost()
lava.step(0.05, 1, 0)
assert(lava.vx > 85)
const ice = new World(31, 1)
ice.vx = 100
ice.step(0.1, 0, 0)
assert(ice.vx > 50)
