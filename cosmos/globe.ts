// Orthographic sphere. Cache the surface normals so dragging only resamples the terrain.
let yaw = 0,
  pitch = 0.2
export function globe(
  canvas: HTMLCanvasElement,
  built: number[],
  focus: number,
) {
  const c = canvas.getContext('2d')!,
    R = 177
  canvas.width = 580
  canvas.height = 420
  canvas.tabIndex = 0
  const face = c.createImageData(R * 2, R * 2)
  const normals: number[] = []
  for (let j = -R; j < R; j++)
    for (let i = -R; i < R; i++) {
      const x = i / R,
        y = j / R,
        z = Math.sqrt(1 - x * x - y * y)
      if (z > 0)
        normals.push(
          ((j + R) * 2 * R + i + R) * 4,
          x,
          y,
          z,
          0.61 + 0.44 * (-0.58 * x - 0.54 * y + 0.61 * z),
        )
    }
  const terrain = new Uint8Array(512 * 256)
  for (let i = 0; i < terrain.length; i++) {
    const u = ((i % 512) * Math.PI) / 256,
      v = (Math.floor(i / 512) * Math.PI) / 256
    const h =
      Math.sin(4 * u + Math.sin(v * 7)) +
      Math.cos(9 * v + Math.sin(u * 3) * 2) +
      0.36 * Math.sin(13 * u + v * 19) +
      0.2 * Math.cos(35 * u - 29 * v)
    terrain[i] =
      Math.abs(v - 1.57) > 1.18
        ? 4
        : h > 0.87
          ? 3
          : h > 0.45
            ? 2
            : h > 0.25
              ? 1
              : 0
  }
  const colors = [
    [37, 111, 206],
    [53, 201, 222],
    [242, 215, 130],
    [80, 195, 139],
    [224, 250, 255],
  ]
  const points = built.flatMap((n, k) =>
    Array.from({ length: n }, (_, j) => ({
      k,
      a: j * 2.4 + k * 2.09,
      b: 0.68 * Math.sin(j * 3.9 + k * 2),
    })),
  )
  if (focus >= 0) {
    const point = points.filter((p) => p.k === focus).pop()
    if (point) {
      yaw = point.a
      pitch = point.b
    }
  }
  function draw() {
    c.clearRect(0, 0, 580, 420)
    const cos = Math.cos(pitch),
      sin = Math.sin(pitch)
    const data = face.data
    for (let n = 0; n < normals.length; n += 5) {
      const i = normals[n],
        x = normals[n + 1],
        y = normals[n + 2],
        z = normals[n + 3],
        light = normals[n + 4]
      const u =
        Math.floor(((Math.atan2(x, z * cos - y * sin) + yaw) * 256) / Math.PI) &
        511
      const v = Math.min(
        255,
        Math.floor(
          128 +
            (Math.asin(Math.max(-1, Math.min(1, y * cos + z * sin))) * 256) /
              Math.PI,
        ),
      )
      const col = colors[terrain[v * 512 + u]]
      for (let k = 0; k < 3; k++)
        data[i + k] = col[k] * light + (1 - z) ** 4 * 110
      data[i + 3] = 255
    }
    c.putImageData(face, 290 - R, 210 - R)
    const sorted = points
      .map((p) => {
        const a = p.a - yaw,
          x = Math.sin(a) * Math.cos(p.b),
          y = Math.sin(p.b),
          z = Math.cos(a) * Math.cos(p.b)
        return { ...p, x, y: y * cos - z * sin, z: z * cos + y * sin }
      })
      .sort((a, b) => a.z - b.z)
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    for (const p of sorted) {
      const r = p.k === 1 ? 205 : 175
      if (p.z < 0 && r * Math.hypot(p.x, p.y) < R) continue
      const x = 290 + r * p.x,
        y = 210 + r * p.y
      c.beginPath()
      c.ellipse(x, y, 18, 9, 0, 0, Math.PI * 2)
      c.fillStyle = '#17224c70'
      c.fill()
      c.font = 30 + 18 * Math.max(0, p.z) + 'px system-ui'
      c.fillText(['🌳', '🛰️', '🏙️'][p.k], x, y - 13)
    }
  }
  let last: number[] | null = null
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId)
    last = [e.clientX, e.clientY]
  }
  canvas.onpointermove = (e) => {
    if (!last) return
    yaw -= (e.clientX - last[0]) * 0.014
    pitch = Math.max(
      -1.45,
      Math.min(1.45, pitch - (e.clientY - last[1]) * 0.014),
    )
    last = [e.clientX, e.clientY]
    draw()
  }
  canvas.onlostpointercapture = () => {
    last = null
  }
  canvas.onkeydown = (e) => {
    if (!e.key.startsWith('Arrow')) return
    e.preventDefault()
    yaw += e.key === 'ArrowLeft' ? -0.35 : e.key === 'ArrowRight' ? 0.35 : 0
    pitch = Math.max(
      -1.45,
      Math.min(
        1.45,
        pitch +
          (e.key === 'ArrowUp' ? -0.22 : e.key === 'ArrowDown' ? 0.22 : 0),
      ),
    )
    draw()
  }
  draw()
}
