const { World, pairs } = require('../cosmos/world.ts')
const { valid, record } = require('../cosmos/season.ts')
const assert = require('node:assert/strict')
const seen = new Set()
for (const [i, pair] of pairs.entries()) {
  const w = new World(1, 3)
  for (const power of pair) {
    w.choices = [power]
    w.choose(power)
    seen.add(power)
  }
  assert.deepEqual(w.links, [i])
}
assert.equal(seen.size, 24)
const profile = {
  level: 150,
  plays: 3,
  stock: [1, 2, 3],
  built: [0, 1, 2],
  skin: 0,
  xp: 100,
  stars: { 150: true },
}
for (let i = 60; i <= 150; i += 10) {
  const w = new World(i, i * 6079).configure('duel')
  let phase = false
  while (!w.done) {
    phase ||= w.enraged
    const a = Math.atan2(w.boss.z - w.z, w.boss.x - w.x)
    w.boost()
    w.step(0.05, Math.cos(a), Math.sin(a))
  }
  assert(w.cleared && phase && w.boss.hp === 0)
  record(profile, 21000, w, true)
}
assert(valid(profile))
assert.equal(profile.history[0].mode, 'duel')
for (const shield of [false, true]) {
  const w = new World(71, 12).configure('survival')
  while (!w.done) {
    if (shield && w.hazard.left > 0 && w.hazard.left < 0.2) w.boost()
    const a = w.elapsed * 0.47
    w.step(0.05, shield ? Math.cos(a) : 0, shield ? Math.sin(a) : 0)
  }
  assert.equal(w.cleared, shield)
}
let w = new World(1, 6079).configure('endless')
let old = 0
for (let n = 1; n <= 45; n++) {
  assert.equal(w.wave, n)
  w.count = w.goal
  w.inventory[0] += w.goal
  w.power[0] = 3
  const next = w.nextWave()
  assert.equal(next.power[0], 3)
  assert.equal(next.total, old + w.goal)
  assert(next.time >= 32 && next.score > w.score)
  old = next.total
  w = next
}
console.log(
  '24 upgrades, 12 combos, 10 boss duels, survival timing, 45 wave transfers and saves passed',
)
const { logVoyage, festival } = require('../cosmos/season.ts')
const { available } = require('../cosmos/growth.ts')
const p = { ...profile, level: 1 }
const themes = new Set()
for (let i = 0; i < 224; i++) themes.add(festival(744 * 28 - 3 + i).theme)
assert.equal(themes.size, 8)
for (let i = 0; i < 28; i++) {
  const day = 21000 + i
  const rift = new World(101 + 10 * (i % 5), day).configure('rift')
  assert(
    rift.objects.every(
      (o) => o.x >= 0 && o.z >= 0 && o.x <= 1024 && o.z <= 1024,
    ),
  )
  while (!rift.done) {
    if (rift.choices.length) rift.choose(rift.choices[0])
    const target = rift.objects
      .filter((o) => !o.sink && [4, 8, 13, 23, 40][o.k] <= rift.radius)
      .sort(
        (a, b) =>
          Math.hypot(a.x - rift.x, a.z - rift.z) -
          Math.hypot(b.x - rift.x, b.z - rift.z),
      )[0]
    if (!target) break
    const a = Math.atan2(target.z - rift.z, target.x - rift.x)
    rift.step(0.1, Math.cos(a), Math.sin(a))
    if (rift.cleared) break
  }
  assert(rift.cleared, 'rift ' + i)
  for (const id of pairs[i % 12]) rift.power[id] = 1
  logVoyage(p, day, rift, true)
  logVoyage(p, day, rift, true)
  assert.equal(p.voyage.days, i + 1)
  assert(valid(p))
}
assert(available(p).slice(12).every(Boolean))
assert.equal(p.voyage.secrets, 31)
assert(valid({ ...p, skin: 29 }))
assert(!valid({ ...p, skin: 30 }))
console.log(
  'Five secret routes, 28 active days, 18 unlocks and 8 seasons passed',
)
function draft(deck) {
  const sim = new World(1, 6079)
  sim.shuffle(deck)
  sim.count = 8
  sim.step(0.01, 0, 0)
  return sim.choices
}
assert.deepEqual(draft(1511), draft(1511))
assert.notDeepEqual(draft(1511), draft(71313))
