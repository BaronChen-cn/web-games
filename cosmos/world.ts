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
export const pairs = [
  [0, 8],
  [1, 9],
  [2, 10],
  [3, 11],
  [4, 12],
  [5, 13],
  [6, 14],
  [7, 15],
  [16, 17],
  [18, 19],
  [20, 21],
  [22, 23],
]
export type Expedition = 'endless' | 'survival' | 'duel' | 'rift' | ''
export class World {
  expedition: Expedition = ''
  deck = 0
  shuffle(deck: number) {
    if (!this.advanced) return
    this.deck = deck
    this.draws = rng(this.seed + 71 + deck)
    this.randomEvent = rng(this.seed + 743 + deck)
  }
  wave = 1
  carried = 0
  hearts = 3
  hazard = { x: 0, z: 0, left: 0, r: 0 }
  nextStrike = 3
  strikes = 0
  surge = -1
  surgeEnd = 0
  nextSurge = 7
  evolution = -10
  private randomEvent = rng(1)
  get advanced() {
    return !this.daily && !this.hunt && !this.race
  }
  get total() {
    return this.carried + this.count
  }
  get bossIndex() {
    return this.level / 10 - 6
  }
  get enraged() {
    return this.fighting && this.boss.hp <= Math.ceil(this.maxHP / 2)
  }
  get maxHP() {
    return this.level === 100 || this.level === 150
      ? 5
      : this.level > 100
        ? 4
        : 3
  }
  get echoes() {
    return Math.min(2, this.power[16] + this.power[17])
  }
  echo(i: number) {
    const a = this.elapsed * 2.6 + Math.PI * i,
      d = this.radius + 38
    return { x: this.x + Math.cos(a) * d, z: this.z + Math.sin(a) * d }
  }
  linked(i: number) {
    return this.power[pairs[i][0]] > 0 && this.power[pairs[i][1]] > 0
  }
  get links() {
    return pairs.map((_, i) => i).filter((i) => this.linked(i))
  }
  get pulse() {
    return this.elapsed % 10 >= 6
  }
  get escape() {
    return this.expedition === 'survival'
  }
  get endless() {
    return this.expedition === 'endless'
  }
  get rift() {
    return this.expedition === 'rift'
  }
  get duel() {
    return this.expedition === 'duel'
  }
  configure(mode: Expedition, wave = 1) {
    this.expedition = mode
    this.wave = wave
    if (this.endless) {
      this.time = Math.max(32, 68 - wave * 3)
      this.goal = Math.min(580, 65 + wave * 25)
    }
    if (this.rift) {
      this.time = 50
      this.goal = 105 + this.biome * 7
      const id = this.biome - 10
      this.objects.forEach((o, i) => {
        const a = i * 2.39996,
          r = Math.sqrt(i) * 14
        let x = r * Math.cos(a),
          z = r * Math.sin(a)
        if (id === 0) {
          const ring = 60 + 55 * (i % 8)
          x = ring * Math.sin(a)
          z = ring * Math.cos(a)
        }
        if (id === 1) {
          x = ((i % 9) - 4) * 92
          z = ((i * 79) % 945) - 472
        }
        if (id === 2) {
          x = r * Math.cos(r / 25 + (i % 3) * 2.094)
          z = r * Math.sin(r / 25 + (i % 3) * 2.094)
        }
        if (id === 3) {
          x = x * 0.43 + Math.sign(x) * 175
          z = z * 0.43 + Math.sign(z) * 175
        }
        if (id === 4) {
          x = ((i * 83) % 940) - 470
          z = 140 * Math.sin(x / 90) + ((i % 5) - 2) * 64
        }
        if (i < 32) {
          x = i * 5
          z = i * 5
        }
        o.x = 504 + x
        o.z = 504 + z
        if (i < 90 || Math.hypot(x, z) < 100) o.k = 0
      })
    }
    if (this.escape) {
      this.time = 75
      this.goal = 75
    }
    if (this.duel) {
      this.time = 45
      this.goal = 0
      this.radius = 28
      this.objects = []
    }
    return this
  }
  nextWave() {
    if (!this.endless || !this.cleared) throw Error('Wave incomplete')
    const level = 1 + 10 * (this.wave % 15)
    const next = new World(level, this.seed + 257).configure(
      'endless',
      this.wave + 1,
    )
    next.shuffle(this.deck)
    next.score = this.score + 500 * this.wave
    next.carried = this.total
    next.inventory = this.inventory.slice()
    next.power = this.power.slice()
    next.best = this.best
    return next
  }
  private weather(dt: number) {
    if (
      (this.rift || this.escape || this.endless) &&
      this.elapsed >= this.nextSurge
    ) {
      this.surge = Math.floor(this.randomEvent() * 3)
      this.surgeEnd = this.elapsed + 6
      this.nextSurge = this.elapsed + 13 + this.randomEvent() * 4
    }
    if (this.elapsed >= this.surgeEnd) this.surge = -1
    if (!this.escape && !this.fighting) return
    const h = this.hazard
    if (this.elapsed >= this.nextStrike) {
      const boss = this.fighting
      const intensity = boss ? (this.enraged ? 1 : 0) : this.elapsed / 75
      const kind = boss
        ? this.bossIndex % 5
        : Math.floor(this.randomEvent() * 5)
      h.x = this.x + (kind === 1 ? this.vx * 0.55 : 0)
      h.z = this.z + (kind === 1 ? this.vz * 0.55 : 0)
      h.r = [69, 56, 82, 62, 74][kind] + intensity * 12
      h.left = [1.5, 1.25, 1.7, 1.15, 1.4][kind] - intensity * 0.22
      this.nextStrike = this.elapsed + 3.7 - intensity * 1.55
    }
    if (h.left > 0) {
      h.left -= dt
      if (
        h.left <= 0 &&
        this.dash <= 0 &&
        Math.hypot(this.x - h.x, this.z - h.z) < h.r
      ) {
        this.strikes++
        this.impact = 0.24
        if (this.escape) this.hearts--
        else {
          this.time = Math.max(0, this.time - 2)
          this.heat = 0.65
        }
      }
    }
  }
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
  hunt = false
  stars = 0
  beacon = { x: 504, z: 504 }
  get doubled() {
    return this.hunt && this.elapsed % 9 >= 6
  }
  get progress() {
    return this.escape
      ? Math.floor(this.elapsed)
      : this.duel
        ? this.maxHP - this.boss.hp
        : this.hunt
          ? this.stars
          : this.count
  }
  nextBeacon() {
    // Reflect the route at the edges so every pickup requires movement.
    const a = this.draws() * Math.PI * 2,
      d = 100 + this.draws() * 55
    const turn = (p: number, offset: number) =>
      p + offset < 30 || p + offset > 994 ? p - offset : p + offset
    this.beacon = {
      x: turn(this.x, Math.cos(a) * d),
      z: turn(this.z, Math.sin(a) * d),
    }
  }
  dashBites = 0
  bonus = 0
  get mission() {
    if (this.expedition || this.daily || this.race || this.hunt) return null
    const index = (this.level - 1) % 3
    const type = ['combo', 'dash', 'buildings'][index]
    const goal = [10 + this.biome * 3, 6 + this.biome * 2, 10 + this.biome * 5][
      index
    ]
    const value = [this.best, this.dashBites, this.inventory[2]][index]
    return {
      type,
      goal,
      value: Math.min(goal, value),
      reward: 500 + this.biome * 100,
    }
  }
  inventory = [0, 0, 0]
  power = Array(24).fill(0)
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
  boss = { x: 512, z: 512, hp: 3, phase: 0 }
  get finale() {
    return (
      !this.hunt &&
      !this.daily &&
      !this.race &&
      this.level >= 60 &&
      this.level % 10 === 0
    )
  }
  get fighting() {
    return this.finale && this.count >= this.goal && this.boss.hp > 0
  }
  get cleared() {
    return this.escape
      ? this.hearts > 0 && this.time <= 0
      : this.progress >= this.goal && !this.fighting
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
  constructor(
    level: number,
    seed: number,
    daily = false,
    race = false,
    hunt = false,
  ) {
    this.hunt = hunt
    this.race = race
    this.biome = Math.floor((level - 1) / 10)
    this.level = level
    if (!race) this.boss.hp = this.maxHP
    this.randomEvent = rng(seed + 743)
    this.seed = seed
    this.daily = daily
    const random = rng(seed)
    this.draws = rng(seed + 71)
    this.time = hunt ? 45 : race ? 90 : daily ? 60 : 180
    this.goal = hunt
      ? 16
      : daily
        ? 220
        : level > 100
          ? 710 + (this.biome - 10) * 24 + ((level - 1) % 10) * 12
          : level <= 20
            ? 160 + level * 28
            : this.biome >= 8
              ? 730 + (this.biome - 8) * 55 + ((level - 1) % 10) * 8
              : 510 + this.biome * 32 + ((level - 1) % 10) * 15
    if (hunt) this.nextBeacon()
    this.night = this.biome === 1 || this.biome >= 8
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
      this.time <= 0 ||
      this.hearts <= 0 ||
      (!this.escape &&
        !this.fighting &&
        this.count + this.opponent.count === this.objects.length) ||
      (this.finale && this.cleared)
    )
  }
  boost() {
    if (this.cool <= 0) {
      this.dash = 1.25 + this.power[9] * 0.32 + (this.linked(1) ? 0.45 : 0)
      this.cool = this.hunt
        ? 3
        : this.fighting
          ? 1.8
          : Math.max(
              1.4,
              7 -
                this.power[5] -
                (this.linked(5) ? 1.5 : 0) -
                (this.biome === 11 ? 2 : 0),
            )
    }
  }
  choose(i: number) {
    if (!this.choices.includes(i)) return
    this.power[i]++
    this.evolution = this.elapsed
    if (i === 2) this.time += 10
    if (i === 10) this.time += 6
    if (i === 20) this.time += 4
    if (i === 21) {
      this.score += 400
      this.cool = 0
    }
    if (i === 13) this.cool = 0
    if (i === 14) this.radius = Math.min(78, this.radius + 5)
    if ((i === 10 || i === 2) && this.linked(2)) this.time += 8
    if ((i === 20 || i === 21) && this.linked(10)) {
      this.time += 5
      this.score += 500
    }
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
    this.weather(dt)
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
    const current = this.biome === 5 ? Math.sin(this.elapsed * 0.9) * 48 : 0
    const boostLane =
      this.biome === 7 && (this.x % 128 < 10 || this.z % 128 < 10)
    const orbit = this.biome === 8 && this.dash <= 0 ? 0.085 : 0
    const pulse = this.biome === 9 && this.pulse
    const speed =
      (this.surge === 1 ? 1.4 : 1) *
      (this.biome === 12 && this.pulse ? 1.55 : 1) *
      (pulse ? 1.25 : 1) *
      (boostLane ? 1.55 : 1) *
      (this.heat > 0 && this.dash <= 0 ? 0.55 : 1) *
      (82 + this.radius * 0.8 + this.power[1] * 16 + this.power[13] * 8) *
      (this.dash > 0 ? 1.85 : 1)
    this.vx +=
      (dx * speed + this.flow - orbit * (this.z - 512) - this.vx) *
      Math.min(1, dt * traction)
    this.vz +=
      (dz * speed + current + orbit * (this.x - 512) - this.vz) *
      Math.min(1, dt * traction)
    if (this.biome === 13 && this.dash <= 0)
      this.vx += Math.sin(this.elapsed * 1.5) * dt * 540
    this.x = limit(this.x + this.vx * dt, 5, 1019)
    this.z = limit(this.z + this.vz * dt, 5, 1019)
    if (
      this.hunt &&
      Math.hypot(this.x - this.beacon.x, this.z - this.beacon.z) <=
        this.radius + 14
    ) {
      const value = this.doubled ? 2 : 1
      this.stars += value
      this.score += 250 * value
      this.nextBeacon()
    }
    if (
      this.elapsed - this.last >
      2 + 0.55 * this.power[12] + (this.biome === 14 ? 1 : 0)
    )
      this.chain = 0
    const reach =
      (this.advanced && this.count >= 700 ? 26 : 0) +
      (this.surge === 0 ? 26 : 0) +
      (this.biome === 10 && this.elapsed >= 6 && this.elapsed % 6 < 2
        ? 30
        : 0) +
      (this.elapsed % 6 < 3 ? this.power[8] * 14 : 0) +
      (this.linked(0) ? 14 : 0) +
      (pulse ? 26 : 0) +
      (this.biome === 6 && this.elapsed % 8 < 3 ? 20 : 0) +
      this.radius +
      7 +
      this.power[0] * 8 +
      (this.dash > 0 ? 10 : 0)
    const echoes = Array.from({ length: this.echoes }, (_, i) => this.echo(i))
    const echoReach = (this.linked(8) ? 26 : 12) + this.power[17] * 4
    const crush =
      this.radius +
      this.power[3] * 4 +
      (this.dash > 0 ? this.power[11] * 10 : 0) +
      (this.linked(3) ? 6 : 0)
    const combo = 1 + this.power[4] + (this.linked(4) ? 2 : 0)
    const rich = this.linked(9)
    const jackpot = this.linked(11)
    for (const o of this.objects) {
      if (o.sink) {
        if (o.sink < 1)
          o.sink = Math.min(1, o.sink + dt * (o.k >= 3 ? 1.7 : 2.7))
        continue
      }
      if (sizes[o.k] > crush) continue
      const inRange =
        Math.abs(o.x - this.x) <= reach &&
        Math.abs(o.z - this.z) <= reach &&
        Math.hypot(o.x - this.x, o.z - this.z) <= reach
      if (
        !inRange &&
        (!echoes.length ||
          !echoes.some((e) => Math.hypot(o.x - e.x, o.z - e.z) <= echoReach))
      )
        continue
      o.sink = 0.001
      if (o.k >= 3) this.impact = Math.max(this.impact, o.k === 4 ? 0.22 : 0.12)
      if (this.dash > 0) this.dashBites++
      this.count++
      this.chain++
      this.best = Math.max(this.best, this.chain)
      this.last = this.elapsed
      this.inventory[o.k < 2 ? 0 : o.k === 2 ? 1 : 2]++
      const bonus =
        (o.k === 0 ? this.power[18] * 14 : 0) +
        (o.k === 2 ? this.power[19] * 22 : 0) +
        (o.k >= 3 ? this.power[15] * 35 : 0) +
        (rich ? 12 : 0) +
        (this.dash > 0 ? this.power[22] * 18 : 0) +
        (this.chain % 10 === 0 ? this.power[23] * 100 : 0) +
        (jackpot && this.chain >= 10 ? 24 : 0)
      this.score +=
        (10 * (o.k + 1) + Math.min(20, this.chain - 1) * combo + bonus) *
        (this.surge === 2 ? 2 : 1)
      this.radius = Math.min(
        this.hunt ? 22 : 78,
        this.radius +
          (0.26 + o.k * 0.048) *
            (1 + this.power[6] * 0.28 + (this.linked(6) ? 0.4 : 0)),
      )
    }
    if (!this.bonus) {
      const m = this.mission
      if (m && m.value === m.goal) {
        this.bonus = m.reward
        this.score += m.reward
      }
    }
    if (this.fighting) {
      const b = this.boss
      if (!b.phase) {
        this.cool = 0
        this.time = Math.max(this.time, this.level === 100 ? 35 : 25)
      }
      b.phase += dt
      const path = this.bossIndex,
        angle = b.phase * (0.32 + 0.022 * path)
      b.x = 512 + Math.cos(angle) * (135 + path * 6)
      b.z = 512 + Math.sin(angle * (1 + (path % 3) * 0.35)) * (125 + path * 5)
      if (this.enraged) {
        b.x += Math.sin(b.phase * 1.6) * 33
        b.z += Math.cos(b.phase * 1.3) * 32
      }
      if (
        this.dash > 0 &&
        Math.hypot(this.x - b.x, this.z - b.z) < this.radius + 47
      ) {
        b.hp--
        this.dash = 0
        this.impact = 0.22
        this.score += 1500
      }
    }
    if (this.race) this.chase(dt)
    if (
      !this.hunt &&
      !this.escape &&
      this.count >= [8, 32, 80, 165, 300, 500, 750][this.rank] &&
      !this.done
    ) {
      this.rank++
      const pool = this.power
        .map((_, i) => i)
        .filter((i) =>
          this.advanced
            ? i === 2
              ? !this.power[i]
              : i < 8
                ? this.power[i] < 4
                : !this.power[i]
            : i < 8 && i !== 2 && !(i === 5 && this.power[5] >= 5),
        )
      if (this.advanced) {
        const mates = pool.filter((i) =>
          pairs.some(
            (pair) =>
              pair.includes(i) &&
              pair.some((j) => j !== i && this.power[j]) &&
              !this.power[i],
          ),
        )
        if (mates.length)
          this.choices.push(
            pool.splice(
              pool.indexOf(mates[Math.floor(this.draws() * mates.length)]),
              1,
            )[0],
          )
        if (pool.length < 3)
          for (const i of [0, 2, 4, 6, 7])
            if (!pool.includes(i) && !this.choices.includes(i)) pool.push(i)
      }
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
