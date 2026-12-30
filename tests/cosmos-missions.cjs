const assert = require('node:assert/strict')
const { World } = require('../cosmos/world.ts')
for (let level = 1; level <= 150; level++) {
  const world = new World(level, level * 6079)
  const { type, goal, reward } = world.mission
  const k = type === 'buildings' ? 3 : 0
  world.objects = Array.from({ length: goal + 2 }, (_, i) => ({
    k,
    x: i < goal ? 504 : 10,
    z: 504,
    sink: 0,
    hue: 1,
  }))
  world.radius = 42
  if (type === 'dash') world.boost()
  world.step(1 / 30, 0, 0)
  assert.equal(world.mission.value, goal)
  assert.equal(world.bonus, reward)
  const points = world.score
  world.choose(world.choices.find((i) => i !== 21))
  world.step(1 / 30, 0, 0)
  assert.equal(world.score, points)
  assert.equal(
    points,
    Array.from(
      { length: goal },
      (_, i) => 10 * (k + 1) + Math.min(20, i),
    ).reduce((a, b) => a + b, 0) + reward,
  )
}
for (const daily of [true, false]) {
  const world = new World(11, 20000, daily, !daily)
  world.best = 100
  world.step(1 / 30, 0, 0)
  assert.equal(world.mission, null)
  assert.equal(world.bonus, 0)
}
console.log(
  'All 150 bonus thresholds, single payouts and competitive exclusions passed',
)
