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
  constructor(level: number, seed: number, daily = false) {
    this.level = level
    this.seed = seed
    this.daily = daily
    const random = rng(seed)
    this.draws = rng(seed + 71)
    this.time = daily ? 60 : 180
    this.goal = daily ? 220 : 160 + level * 28
    this.night = level > 10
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
    return this.time <= 0 || this.count === this.objects.length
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
  step(dt: number, dx: number, dz: number) {
    if (this.choices.length || this.done) return
    this.time = Math.max(0, this.time - dt)
    this.elapsed += dt
    this.cool -= dt
    this.dash -= dt
    const speed =
      (82 + this.radius * 0.8 + this.power[1] * 16) * (this.dash > 0 ? 1.85 : 1)
    this.vx += (dx * speed - this.vx) * Math.min(1, dt * 12)
    this.vz += (dz * speed - this.vz) * Math.min(1, dt * 12)
    this.x = limit(this.x + this.vx * dt, 5, 1019)
    this.z = limit(this.z + this.vz * dt, 5, 1019)
    if (this.elapsed - this.last > 2) this.chain = 0
    const reach = this.radius + 7 + this.power[0] * 8 + (this.dash > 0 ? 10 : 0)
    for (const o of this.objects) {
      if (o.sink) {
        o.sink = Math.min(1, o.sink + dt * 2.7)
        continue
      }
      if (Math.abs(o.x - this.x) > reach || Math.abs(o.z - this.z) > reach)
        continue
      const d = Math.hypot(o.x - this.x, o.z - this.z)
      if (d > reach || sizes[o.k] > this.radius + this.power[3] * 4) continue
      o.sink = 0.001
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
    if (
      this.count >= [8, 32, 80, 165, 300, 500, 750][this.rank] &&
      !this.done
    ) {
      this.rank++
      const pool = this.power.map((_, i) => i)
      if (this.power[5] >= 5) pool.splice(5, 1)
      if (this.daily) pool.splice(2, 1)
      while (this.choices.length < 3)
        this.choices.push(
          pool.splice(Math.floor(this.draws() * pool.length), 1)[0],
        )
    }
  }
}
