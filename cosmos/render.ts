import { World, Item, capture } from './world'
declare const THREE: any
const shades = [0xff8668, 0x7885ef, 0xffc44f, 0x39c4c2, 0xe96ea6]
export function city(canvas: HTMLCanvasElement) {
  const T = THREE,
    renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
  const scene = new T.Scene(),
    eye = new T.OrthographicCamera(-1, 1, 1, -1, 1, 4000)
  const sun = new T.DirectionalLight(0xfff4da, 2.15)
  sun.position.set(-5, 10, 4)
  scene.add(sun, new T.HemisphereLight(0xffffff, 0xac98de, 1.8))
  const temp = new T.Object3D(),
    tint = new T.Color()
  const groups = [
    new T.BoxGeometry(),
    new T.IcosahedronGeometry(0.5),
    new T.CylinderGeometry(0.5, 0.5, 1, 48),
  ].map((geom, i) => {
    const mesh = new T.InstancedMesh(
      geom,
      new T.MeshLambertMaterial(),
      i === 0 ? 10000 : 2600,
    )
    mesh.frustumCulled = false
    scene.add(mesh)
    return mesh
  })
  function part(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    shape = 0,
    tilt = 0,
  ) {
    const m = groups[shape]
    temp.position.set(x, y, z)
    temp.scale.set(w, h, d)
    temp.rotation.z = tilt
    temp.updateMatrix()
    m.setMatrixAt(m.count, temp.matrix)
    m.setColorAt(m.count++, tint.set(color))
  }
  function model(o: Item, w: World) {
    const s = 1 - o.sink,
      { x, z } = o.sink ? capture(o, w) : o,
      k = o.k,
      c = shades[o.hue]
    const block = (
      a: number,
      b: number,
      d: number,
      u: number,
      v: number,
      l: number,
      col: number,
      shape = 0,
    ) => {
      const r = o.sink * (o.x > w.x ? 1.45 : -1.45)
      const fall = k >= 3 ? 1 - Math.min(1, o.sink * 1.35) ** 2 : 1
      part(
        x + (a * Math.cos(r) - b * Math.sin(r)) * s,
        (b * Math.cos(r) + a * Math.sin(r)) * s * fall + o.sink * 5,
        z + d * s,
        u * s,
        v * s,
        l * s,
        col,
        shape,
        r,
      )
    }
    if (o.sink && k >= 3) {
      const t = o.sink
      for (let j = 0; j < 9; j++) {
        const a = j * 2.4 + t * 4,
          dist = 42 * t * s * (1 + (j % 3))
        part(
          x + Math.cos(a) * dist,
          2 + 110 * t * s,
          z + Math.sin(a) * dist,
          5 * s,
          8 * s,
          6 * s,
          j % 2 ? c : 0xffdc89,
          0,
          a,
        )
      }
    }
    const span = [6, 14, 17, 24, 26][k]
    if (!o.sink)
      part(
        x + 2,
        0.15,
        z - 1,
        span,
        0.18,
        span * 0.83,
        [0x509e8d, 0x282444, 0xd1aa6e, 0x87b9dc, 0x39304d][w.biome],
        2,
      )
    if (k === 0) {
      block(0, 3, 0, 6, 6, 6, c, 1)
      block(0, 6, 0, 3, 2, 3, 0xfff7a6, 1)
    }
    if (k === 1) {
      block(0, 5, 0, 3, 10, 3, 0x995b45)
      if (w.biome === 2) {
        for (let i = -1; i <= 1; i++)
          block(i * 7, 13, 0, 14, 6, 12, 0x16b682, 1)
      } else
        block(
          0,
          14,
          0,
          16,
          22,
          16,
          [0x2aaf76, 0x51d5c9, 0x2aaf76, 0x559cc4, 0xe37336][w.biome],
          1,
        )
      block(
        -2,
        20,
        0,
        10,
        12,
        10,
        [0x9ee65d, 0x9795ff, 0x95dd66, 0xf7ffff, 0xffaa33][w.biome],
        1,
      )
    }
    if (k === 2) {
      block(0, 4, 0, 18, 6, 10, c)
      block(0, 8, 0, 10, 5, 9, 0x2c466a)
      block(0, 11, 0, 11, 1, 10, c)
      for (const i of [-6, 6]) block(i, 2, 5, 4, 4, 2, 0x232437)
    }
    if (k === 3) {
      block(0, 8, 0, 21, 16, 18, 0xffe8bd)
      block(0, 18, 0, 24, 5, 21, w.biome === 3 ? 0xf4ffff : c)
      block(-5, 21, 0, 9, 2, 17, w.biome === 3 ? 0xc1eaff : 0xffc98c)
      block(4, 22, 0, 5, 5, 6, c)
      block(-4, 5, 9, 5, 10, 1, 0x725468)
      block(4, 9, 9, 6, 5, 1, 0x69bcdf)
    }
    if (k === 4 && w.biome === 2) {
      for (let i = 0; i < 5; i++)
        block(
          0,
          4 + i * 8,
          0,
          22 - i * 2,
          8,
          22 - i * 2,
          i % 2 ? 0xf65443 : 0xfff5d3,
          2,
        )
      block(0, 41, 0, 18, 3, 18, 0x335178, 2)
      block(0, 46, 0, 11, 8, 11, 0xffdc58, 2)
      block(0, 51, 0, 16, 4, 16, 0xf75c54, 2)
      block(0, 55, 0, 8, 5, 8, 0xed5249, 2)
    } else if (k === 4 && w.biome === 3) {
      block(0, 4, 0, 25, 8, 25, 0xdafaff, 2)
      for (let i = -1; i <= 1; i++) {
        const h = i === 0 ? 57 : 32
        block(i * 9, h / 2, 0, 14, h, 16, i === 0 ? 0x42b3f7 : 0x8689f5, 1)
        block(i * 9, h * 0.78, 0, 7, 10, 8, 0xb8faff, 1)
      }
    } else if (k === 4 && w.biome === 4) {
      for (let i = 0; i < 5; i++)
        block(
          0,
          3 + i * 6,
          0,
          32 - i * 4,
          6,
          32 - i * 4,
          i % 2 ? 0x583553 : 0x422b47,
          2,
        )
      block(0, 31, 0, 13, 2, 13, 0xff5932, 2)
      for (let i = 0; i < 3; i++) {
        const phase = (w.elapsed + i / 3 + o.hue * 0.14) % 1
        block(
          (i - 1) * phase * 11,
          32 + phase * (1 - phase) * (w.erupting ? 84 : 24),
          0,
          5,
          6,
          5,
          i % 2 ? 0xff6f28 : 0xffcc42,
          1,
        )
      }
    } else if (k === 4) {
      block(0, 25, 0, 24, 50, 24, w.night ? 0x545082 : 0x687dae)
      block(0, 51, 0, 25, 3, 25, c)
      block(3, 55, 0, 10, 6, 12, 0xcddef9)
      for (let j = 7; j < 50; j += 9)
        block(0, j, 12, 18, 4, 1, w.night ? 0xffcb76 : 0xc7f6ff)
    }
  }
  return (
    w: World,
    width: number,
    height: number,
    zoom: number,
    ring: number,
  ) => {
    if (renderer.getContext().isContextLost()) throw Error('WebGL lost')
    const px = Math.min(devicePixelRatio, 1.5)
    if (
      canvas.width !== Math.floor(width * px) ||
      canvas.height !== Math.floor(height * px)
    )
      renderer.setSize(width * px, height * px, false)
    const a = width / zoom / 2,
      b = height / zoom / 2
    eye.left = -a
    eye.right = a
    eye.top = b
    eye.bottom = -b
    eye.updateProjectionMatrix()
    eye.position.set(w.x, 1600, w.z + 1200)
    eye.lookAt(w.x, 0, w.z)
    for (const m of groups) m.count = 0
    part(
      512,
      -4,
      512,
      1024,
      6,
      1024,
      [
        0x577485,
        0x222243,
        0x16adce,
        0x66b7e9,
        w.erupting ? 0xff5128 : 0x822f32,
      ][w.biome],
    )
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 8; j++) {
        const x = 64 + i * 128,
          z = 64 + j * 128
        part(
          x,
          -0.5,
          z,
          114,
          1,
          114,
          [0x87d6a6, 0x514879, 0xffdd90, 0xd9f1ff, 0x67526d][w.biome],
        )
        const stripe = [0xffdb96, 0xff66f1, 0x94faff, 0xfaffff, 0xffb137][
          w.biome
        ]
        part(x + (w.biome === 2 ? w.flow : 0), -0.8, z - 64, 24, 0.2, 1, stripe)
        part(x - 64, -0.8, z, 1, 0.2, 24, stripe)
      }
    sun.position.x = -5 + Math.sin(w.elapsed * 0.3) * 2
    sun.intensity = w.night ? 1.3 : w.erupting ? 2.7 : 2.15
    const r = w.radius
    part(w.x, 0.6, w.z, r * 2.25, 1, r * 2.25, ring, 2)
    part(w.x, 1.35, w.z, r * 2, 0.9, r * 2, 0x10092d, 2)
    for (const o of w.objects)
      if (
        o.sink < 1 &&
        (o.sink ||
          (Math.abs(o.x - w.x) < a + 44 && Math.abs(o.z - w.z) < b * 1.25 + 90))
      )
        model(o, w)
    for (const m of groups) {
      m.instanceMatrix.needsUpdate = true
      if (m.instanceColor) m.instanceColor.needsUpdate = true
    }
    renderer.render(scene, eye)
  }
}
