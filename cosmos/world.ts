export function rng(seed: number) {
  return () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
}
export const sizes = [4, 8, 13, 23, 40]
export const limit = (v: number, l: number, h: number) =>
  Math.max(l, Math.min(h, v))
export type Item = {
  x: number
  z: number
  k: number
  hue: number
  sink: number
  rival?: boolean
}
export class World {
  x = 504
  z = 504
  vx = 0
  vz = 0
  radius = 7
  time: number
  elapsed = 0
  count = 0
  score = 0
  chain = 0
  best = 0
  last = -10
  dash = 0
  cool = 0
  inventory = [0, 0, 0]
  power = Array(8).fill(0)
  choices: number[] = []
  rank = 0
  objects: Item[] = []
  draws: () => number
  goal: number
  night: boolean
  level: number
  seed: number
  daily: boolean
  biome: number
  race: boolean
  opponent = {
    x: 850,
    z: 840,
    radius: 8,
    count: 0,
    target: null as Item | null,
  }
  impact = 0
  heat = 0
  get flow() {
    return this.biome === 2
      ? Math.sin(this.elapsed * 0.66 + this.level) * 38
      : 0
  }
  get erupting() {
    return this.biome === 4 && this.elapsed % 10 >= 6
  }
  constructor(level: number, seed: number, daily = false, race = false) {
    this.race = race
    this.biome = Math.floor((level - 1) / 10)
    this.level = level
    this.seed = seed
    this.daily = daily
    const random = rng(seed)
    this.draws = rng(seed + 71)
    this.time = race ? 90 : daily ? 60 : 180
    this.goal = daily
      ? 220
      : level <= 20
        ? 160 + level * 28
        : 510 + this.biome * 32 + ((level - 1) % 10) * 15
    this.night = this.biome === 1
    for (let a = 0; a < 32; a++)
      for (let b = 0; b < 32; b++) {
        const x = a * 32 + 16 + random() * 10 - 5,
          z = b * 32 + 16 + random() * 10 - 5
        const distance = Math.hypot(x - this.x, z - this.z)
        const q = random()
        const k =
          distance < 62
            ? 0
            : q < 0.3
              ? 0
              : q < 0.52
                ? 1
                : q < 0.7
                  ? 2
                  : q < 0.9
                    ? 3
                    : 4
        this.objects.push({ x, z, k, hue: Math.floor(random() * 5), sink: 0 })
      }
    this.objects.push({ x: 506, z: 505, k: 0, hue: 0, sink: 0 })
  }
  get done() {
    return (
      this.time <= 0 || this.count + this.opponent.count === this.objects.length
    )
  }
  boost() {
    if (this.cool <= 0) {
      this.dash = 1.25
      this.cool = 7 - this.power[5]
    }
  }
  choose(i: number) {
    if (!this.choices.includes(i)) return
    this.power[i]++
    if (i === 2) this.time += 10
    this.choices = []
  }
  // Both players consume the same objects. A captured item is immediately unavailable.
  private chase(dt: number) {
    const bot = this.opponent
    if (!bot.target || bot.target.sink) {
      let min = Infinity
      bot.target = null
      for (const o of this.objects) {
        if (o.sink || sizes[o.k] > bot.radius) continue
        const d = (o.x - bot.x) ** 2 + (o.z - bot.z) ** 2
        if (d < min) {
          min = d
          bot.target = o
        }
      }
    }
    if (!bot.target) return
    const dx = bot.target.x - bot.x,
      dz = bot.target.z - bot.z
    const speed = Math.min(
      1,
      (dt * (54 + 3 * this.biome + bot.radius * 0.48)) /
        Math.max(1, Math.hypot(dx, dz)),
    )
    bot.x += dx * speed
    bot.z += dz * speed
    for (const o of this.objects) {
      if (
        o.sink ||
        sizes[o.k] > bot.radius ||
        Math.abs(o.x - bot.x) > bot.radius + 6
      )
        continue
      if (Math.hypot(o.x - bot.x, o.z - bot.z) > bot.radius + 6) continue
      o.rival = true
      o.sink = 0.001
      bot.count++
      bot.radius = Math.min(65, bot.radius + 0.26)
    }
  }
  step(dt: number, dx: number, dz: number) {
    if (this.choices.length || this.done) return
    this.time = Math.max(0, this.time - dt)
    this.elapsed += dt
    this.cool -= dt
    this.dash -= dt
    this.impact = Math.max(0, this.impact - dt)
    this.heat = Math.max(0, this.heat - dt)
    if (
      this.erupting &&
      this.dash <= 0 &&
      (this.x % 128 < 7 ||
        this.x % 128 > 121 ||
        this.z % 128 < 7 ||
        this.z % 128 > 121)
    )
      this.heat = 0.55
    const traction = this.biome === 3 && this.dash <= 0 ? 3.6 : 12
    const speed =
      (this.heat > 0 && this.dash <= 0 ? 0.55 : 1) *
      (82 + this.radius * 0.8 + this.power[1] * 16) *
      (this.dash > 0 ? 1.85 : 1)
    this.vx += (dx * speed + this.flow - this.vx) * Math.min(1, dt * traction)
    this.vz += (dz * speed - this.vz) * Math.min(1, dt * traction)
    this.x = limit(this.x + this.vx * dt, 5, 1019)
    this.z = limit(this.z + this.vz * dt, 5, 1019)
    if (this.elapsed - this.last > 2) this.chain = 0
    const reach = this.radius + 7 + this.power[0] * 8 + (this.dash > 0 ? 10 : 0)
    for (const o of this.objects) {
      if (o.sink) {
        if (o.sink < 1)
          o.sink = Math.min(1, o.sink + dt * (o.k >= 3 ? 1.7 : 2.7))
        continue
      }
      if (Math.abs(o.x - this.x) > reach || Math.abs(o.z - this.z) > reach)
        continue
      const d = Math.hypot(o.x - this.x, o.z - this.z)
      if (d > reach || sizes[o.k] > this.radius + this.power[3] * 4) continue
      o.sink = 0.001
      if (o.k >= 3) this.impact = Math.max(this.impact, o.k === 4 ? 0.22 : 0.12)
      this.count++
      this.chain++
      this.best = Math.max(this.best, this.chain)
      this.last = this.elapsed
      this.inventory[o.k < 2 ? 0 : o.k === 2 ? 1 : 2]++
      this.score +=
        10 * (o.k + 1) + Math.min(20, this.chain - 1) * (1 + this.power[4])
      this.radius = Math.min(
        78,
        this.radius + (0.26 + o.k * 0.048) * (1 + this.power[6] * 0.28),
      )
    }
    if (this.race) this.chase(dt)
    if (
      this.count >= [8, 32, 80, 165, 300, 500, 750][this.rank] &&
      !this.done
    ) {
      this.rank++
      const pool = this.power.map((_, i) => i)
      if (this.power[5] >= 5) pool.splice(5, 1)
      if (this.daily || this.race) pool.splice(2, 1)
      while (this.choices.length < 3)
        this.choices.push(
          pool.splice(Math.floor(this.draws() * pool.length), 1)[0],
        )
    }
  }
}

// Shared ground-plane projection keeps the fallback and WebGL capture paths aligned.
export function capture(o: Item, w: World) {
  const center = o.rival ? w.opponent : w,
    t = o.sink,
    s = 1 - t,
    angle = t * 2.8
  const u = o.x - center.x,
    v = o.z - center.z
  return {
    x: center.x + s * (u * Math.cos(angle) - v * Math.sin(angle)),
    z: center.z + s * (u * Math.sin(angle) + v * Math.cos(angle)),
  }
}
