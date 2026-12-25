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
    const angle = Math.atan2(64 + (i % 8) * 128 - w.z, (i % 2 ? 84 : 940) - w.x)
    w.step(1 / 30, Math.cos(angle), Math.sin(angle))
    if (f === 0) assert(w.count > 0)
    if (!goal && w.count >= w.goal) goal = w.elapsed
  }
  assert(w.done && w.count >= w.goal && first < 30)
  assert.equal(
    w.inventory.reduce((a, b) => a + b),
    w.count,
  )
  assert(w.count <= 1025)
  return [Math.round(first), Math.round(goal)]
}
const times = Array.from({ length: 20 }, (_, i) =>
  sweep(new World(i + 1, (i + 1) * 6079)),
)
const daily = new World(11, 21000, true)
assert.deepEqual(daily.objects, new World(11, 21000, true).objects)
sweep(daily)
assert(Math.abs(daily.elapsed - 60) < 0.05)
console.log(
  '20 levels and daily OK. Seconds to first upgrade and goal',
  times.map((t) => t.join('/')).join(' '),
)
