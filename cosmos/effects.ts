import type { World } from './world'

// Short, non-musical effects. Reuse one noise buffer per audio context.
let cached: AudioBuffer
export function effect(
  a: BaseAudioContext,
  kind: string,
  f: number,
  at = a.currentTime,
) {
  function voice(
    from: number,
    to: number,
    duration: number,
    volume: number,
    noise = false,
  ) {
    const amp = a.createGain()
    amp.gain.setValueAtTime(0.0001, at)
    amp.gain.exponentialRampToValueAtTime(volume, at + 0.009)
    amp.gain.exponentialRampToValueAtTime(0.0001, at + duration)
    amp.connect(a.destination)
    if (noise) {
      if (!cached || cached.sampleRate !== a.sampleRate) {
        cached = a.createBuffer(1, Math.floor(a.sampleRate * 0.7), a.sampleRate)
        const data = cached.getChannelData(0)
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      }
      const src = a.createBufferSource(),
        filter = a.createBiquadFilter()
      src.buffer = cached
      filter.type = 'bandpass'
      filter.Q.value = 0.8
      filter.frequency.setValueAtTime(from, at)
      filter.frequency.exponentialRampToValueAtTime(to, at + duration)
      src.connect(filter)
      filter.connect(amp)
      src.start(at)
      src.stop(at + duration)
    } else {
      const osc = a.createOscillator()
      osc.frequency.setValueAtTime(from, at)
      osc.frequency.exponentialRampToValueAtTime(to, at + duration)
      osc.connect(amp)
      osc.start(at)
      osc.stop(at + duration)
    }
  }
  if (kind === 'dash') {
    voice(3400, 160, 0.44, 0.28, true)
    voice(105, 400, 0.18, 0.07)
  } else if (kind === 'crush' || kind === 'boss') {
    voice(165, 34, 0.32, 0.19)
    voice(kind === 'boss' ? 4300 : 1700, 90, 0.5, 0.32, true)
  } else if (kind === 'evolve') {
    voice(290, 1550, 0.35, 0.09)
    voice(280, 3600, 0.47, 0.14, true)
  } else if (kind === 'wood') {
    voice(900, 230, 0.16, 0.14, true)
    voice(290, 100, 0.1, 0.095)
  } else if (kind === 'metal') {
    voice(1480, 810, 0.16, 0.04)
    voice(460, 120, 0.16, 0.07)
  } else voice(f, f * 0.42, 0.135, 0.08)
}

export function aura(
  c: CanvasRenderingContext2D,
  w: World,
  r: number,
  color: string,
  reduced: boolean,
) {
  const t = reduced ? 0 : w.elapsed
  c.save()
  c.scale(1, 0.8)
  const speed = Math.hypot(w.vx, w.vz)
  if (speed > 20 && !reduced) {
    c.rotate(Math.atan2(w.vz, w.vx))
    const span = r * (w.dash > 0 ? 3.1 : 1.55)
    for (let j = -3; j <= 3; j++) {
      const y = r * j * 0.26
      const tail = c.createLinearGradient(-r * 0.55, y, -r - span, y)
      tail.addColorStop(0, color)
      tail.addColorStop(1, color + '00')
      c.strokeStyle = tail
      c.lineWidth = Math.max(1, r * 0.08)
      c.beginPath()
      c.moveTo(-r * 0.55, y)
      c.lineTo(-r - span * (0.85 + 0.15 * Math.sin(t * 19 + j * 3)), y * 1.25)
      c.stroke()
    }
    c.rotate(-Math.atan2(w.vz, w.vx))
  }
  for (let i = 0; i < 16; i++) {
    const u = (i * 0.618 + t * 0.83) % 1,
      a = i * 2.4 + u * 2 + t
    const d = r * (1.1 + (1 - u) ** 2 * 1.55)
    c.fillStyle = i % 3 ? color : '#fff'
    c.globalAlpha = Math.sin(u * Math.PI) * 0.92
    c.beginPath()
    c.arc(d * Math.cos(a), d * Math.sin(a), Math.max(1, r * 0.043), 0, 7)
    c.fill()
  }
  c.restore()
}

export function guardian(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  w: World,
  reduced: boolean,
) {
  const phase = reduced ? 0 : w.boss.phase
  const armor = [
    '#ff83cd',
    '#78e8a3',
    '#70b3ff',
    '#e890ff',
    '#ffc865',
    '#44ecff',
    '#fff05d',
    '#83ffbf',
    '#ef90ff',
    '#ff8752',
  ][w.bossIndex]
  const spikes = 7 + w.bossIndex
  c.save()
  c.translate(x, y)
  const glow = c.createRadialGradient(0, 0, r * 0.62, 0, 0, r * 1.56)
  glow.addColorStop(0, '#ff554ddd')
  glow.addColorStop(1, '#ff2e6200')
  c.fillStyle = glow
  c.fillRect(-2 * r, -2 * r, 4 * r, 4 * r)
  for (let i = 0; i < spikes; i++) {
    c.save()
    c.rotate(phase * (w.enraged ? 1.9 : 0.75) + (i * Math.PI * 2) / spikes)
    const l = 1.33 + 0.12 * Math.sin(phase * 5 + i)
    c.beginPath()
    c.moveTo(-r * 0.27, -r * 0.9)
    c.lineTo(0, -r * l)
    c.lineTo(r * 0.27, -r * 0.9)
    c.fillStyle = i % 2 ? armor : w.enraged ? '#ff3253' : '#ffe6aa'
    c.fill()
    c.restore()
  }
  const face = c.createRadialGradient(-0.3 * r, -0.5 * r, 0, 0, 0, r)
  face.addColorStop(0, armor)
  face.addColorStop(0.62, '#a32462')
  face.addColorStop(1, '#42133f')
  c.fillStyle = face
  c.beginPath()
  c.arc(0, 0, r, 0, 7)
  c.fill()
  for (const i of [-1, 1]) {
    c.save()
    c.translate(i * r * 0.38, -r * 0.06)
    c.rotate(-i * 0.34)
    c.fillStyle = '#fff9c3'
    c.beginPath()
    c.ellipse(0, 0, r * 0.23, r * 0.15, 0, 0, 7)
    c.fill()
    c.fillStyle = '#401430'
    c.beginPath()
    c.arc(-i * r * 0.06, 0, r * 0.09, 0, 7)
    c.fill()
    c.restore()
  }
  c.strokeStyle = '#ffedb2'
  c.lineWidth = r * 0.09
  c.beginPath()
  c.arc(0, r * 0.64, r * 0.32, 3.5, 5.9)
  c.stroke()
  for (let j = 0; j < w.boss.hp; j++) {
    c.fillStyle = '#ffe6b7'
    c.fillRect((j - w.boss.hp * 0.5) * r * 0.32, -r * 1.65, r * 0.26, r * 0.1)
  }
  c.restore()
}

// Keep the target inside the safe area. A chevron points past the edge when clipped.
export function comet(
  c: CanvasRenderingContext2D,
  w: World,
  x: number,
  y: number,
  zoom: number,
  reduced: boolean,
) {
  const u = (w.beacon.x - w.x) * zoom,
    v = (w.beacon.z - w.z) * zoom * 0.8
  const scale = Math.min(
    1,
    Math.max(20, x - 27) / Math.max(1, Math.abs(u)),
    Math.max(24, y - (v < 0 ? 125 : 92)) / Math.max(1, Math.abs(v)),
  )
  const color = w.doubled ? '#ff80d7' : '#ffde59'
  c.save()
  c.translate(x + scale * u, y + scale * v)
  c.shadowColor = color
  c.shadowBlur = 10
  c.fillStyle = '#17163a'
  c.strokeStyle = color
  c.lineWidth = 2
  c.beginPath()
  c.arc(0, 0, 19, 0, Math.PI * 2)
  c.fill()
  c.stroke()
  c.shadowBlur = 0
  c.save()
  c.rotate(reduced ? 0 : Math.sin(w.elapsed * 5) * 0.18)
  c.beginPath()
  for (let j = 0; j < 10; j++) {
    const a = (Math.PI * j) / 5,
      r = j % 2 ? 7 : 15
    c.lineTo(Math.sin(a) * r, -Math.cos(a) * r)
  }
  c.closePath()
  c.fillStyle = color
  c.fill()
  c.restore()
  if (scale < 1) {
    c.rotate(Math.atan2(v, u))
    c.beginPath()
    c.moveTo(21, -7)
    c.lineTo(31, 0)
    c.lineTo(21, 7)
    c.lineWidth = 4
    c.strokeStyle = '#17163a'
    c.stroke()
    c.fillStyle = color
    c.fill()
  }
  c.restore()
}

// Screen-space cues stay visible when an encounter extends beyond the camera.
export function spectacle(
  c: CanvasRenderingContext2D,
  w: World,
  x: number,
  y: number,
  z: number,
  quiet: boolean,
) {
  c.save()
  const h = w.hazard
  if (h.left > 0) {
    const px = x + (h.x - w.x) * z,
      py = y + (h.z - w.z) * z * 0.8,
      r = h.r * z
    c.beginPath()
    c.ellipse(px, py, r, r * 0.8, 0, 0, Math.PI * 2)
    c.fillStyle = 'rgba(239,36,78,.21)'
    c.fill()
    c.strokeStyle = '#ff436e'
    c.lineWidth = 3
    c.stroke()
    const radius = Math.min(1, h.left) * r
    c.beginPath()
    c.ellipse(px, py, radius, radius * 0.8, 0, 0, Math.PI * 2)
    c.strokeStyle = '#fff0a7'
    c.lineWidth = 2
    c.stroke()
    c.save()
    c.translate(px, py)
    c.rotate(-0.6)
    c.fillStyle = '#ff9e48'
    c.beginPath()
    c.moveTo(-9, 0)
    c.lineTo(0, -30)
    c.lineTo(9, 0)
    c.fill()
    c.fillStyle = '#ffeaba'
    c.beginPath()
    c.arc(0, 0, 9, 0, 7)
    c.fill()
    c.restore()
  }
  if (w.fighting) {
    const u = (w.boss.x - w.x) * z,
      v = (w.boss.z - w.z) * z * 0.8
    const scale = Math.min(
      1,
      Math.max(32, x - 42) / Math.max(1, Math.abs(u)),
      Math.max(32, y - (v < 0 ? 160 : 90)) / Math.max(1, Math.abs(v)),
    )
    if (scale < 1) {
      c.save()
      c.translate(x + scale * u, y + scale * v)
      c.rotate(Math.atan2(v, u))
      c.fillStyle = '#ff4072'
      c.strokeStyle = '#ffefcd'
      c.lineWidth = 3
      c.beginPath()
      c.moveTo(18, 0)
      c.lineTo(-11, 13)
      c.lineTo(-6, 0)
      c.lineTo(-11, -13)
      c.closePath()
      c.fill()
      c.stroke()
      c.restore()
    }
  }
  for (let i = 0; i < w.echoes; i++) {
    const e = w.echo(i)
    c.save()
    c.translate(x + (e.x - w.x) * z, y + (e.z - w.z) * z * 0.8)
    c.fillStyle = '#26204f'
    c.strokeStyle = w.linked(8) ? '#ffd464' : '#79fafa'
    c.lineWidth = 2.5
    c.beginPath()
    c.arc(0, 0, 11, 0, 7)
    c.fill()
    c.stroke()
    c.fillStyle = 'white'
    for (const s of [-1, 1]) {
      c.beginPath()
      c.arc(s * 4, -1, 2, 0, 7)
      c.fill()
    }
    c.restore()
  }
  if (!quiet) {
    const age = w.elapsed - w.evolution
    if (age >= 0 && age < 1) {
      c.globalAlpha = 1 - age
      c.strokeStyle = '#aaffef'
      c.lineWidth = 4
      c.beginPath()
      c.arc(x, y, w.radius * z + age * 130, 0, 7)
      c.stroke()
      for (let i = 0; i < 22; i++) {
        const a = i * 2.4,
          d = w.radius * z + age * (90 + (i % 5) * 14)
        c.fillStyle = i % 2 ? '#fffbd7' : '#6ffadf'
        c.fillRect(x + d * Math.cos(a), y + d * Math.sin(a), 5, 5)
      }
      c.globalAlpha = 1
    }
    if (w.surge >= 0 || w.biome >= 10) {
      c.fillStyle =
        ['#91ffed', '#9caeff', '#fff292'][w.surge] ||
        ['#afffee', '#a9baff', '#83ffcb', '#ffb6e5', '#ffc685'][w.biome - 10]
      for (let i = 0; i < 38; i++) {
        const t = (i * 0.618 + w.elapsed * (0.09 + (i % 4) * 0.022)) % 1
        c.globalAlpha = Math.sin(t * Math.PI) * 0.55
        const a = i * 2.4 + t * 0.8
        c.fillRect(
          x + Math.cos(a) * (1 - t) * x * 1.5,
          y + Math.sin(a) * (1 - t) * y * 1.5,
          2 + (i % 3),
          2 + (i % 3),
        )
      }
    }
  }
  c.restore()
}
