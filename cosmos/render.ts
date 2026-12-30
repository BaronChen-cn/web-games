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
    new T.CylinderGeometry(0.5, 0.5, 1, 36),
    new T.ConeGeometry(0.7, 1, 4, 1, false, Math.PI / 4),
  ].map((geom, i) => {
    const mesh = new T.InstancedMesh(
      geom,
      new T.MeshLambertMaterial(),
      i === 0 ? 10000 : 3600,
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
        [
          0x509e8d, 0x282444, 0xd1aa6e, 0x87b9dc, 0x39304d, 0x126480, 0x558155,
          0x292049, 0x171741, 0x400e43, 0x125364, 0x161f68, 0x103859, 0x431960,
          0x7f3858,
        ][w.biome],
        2,
      )
    if (k === 0) {
      block(0, 4 + Math.sin(w.elapsed * 3 + o.hue), 0, 7, 9, 7, c, 1)
      block(-1, 6 + Math.sin(w.elapsed * 3 + o.hue), 1, 3, 3, 3, 0xfff7a6, 1)
    }
    if (w.biome >= 10 && k === 4) {
      const variant = w.biome - 10,
        gem = [0x7afcff, 0xf6e986, 0x7cffbb, 0xe882ff, 0xffac8d][variant]
      for (let j = 0; j < variant + 3; j++) {
        const a = (j * 2 * Math.PI) / (variant + 3) + w.elapsed * 0.35
        block(
          10 * Math.cos(a),
          12 + j * 3,
          10 * Math.sin(a),
          9,
          16 + 4 * variant,
          9,
          gem,
          1,
        )
      }
      block(0, 16, 0, 15, 32, 15, 0x57509c, 2)
      block(0, 38 + Math.sin(w.elapsed * 2) * 3, 0, 17, 22, 17, gem, 1)
      return
    }
    if (w.biome >= 8 && k === 2) {
      block(0, 6, 0, 8, 7, 19, 0xd5dcff, 1)
      block(0, 10, -2, 6, 5, 9, c, 1)
      for (const sign of [-1, 1]) {
        block(sign * 6, 5, 3, 7, 3, 9, c)
        block(sign * 4, 6, 10, 3, 3, 6, 0x74ffff)
      }
      return
    }
    if (w.biome >= 8 && k === 3) {
      block(0, 8, 0, 11, 16, 11, 0xbecdef, 2)
      block(0, 17, 0, 8, 6, 8, c, 1)
      for (const sign of [-1, 1]) {
        block(sign * 10, 9, 0, 10, 2, 16, 0x6975ff)
        for (const j of [-5, 0, 5]) block(sign * 10, 10, j, 10, 1, 1, 0xbbeeff)
      }
      return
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
          [
            0x2aaf76, 0x51d5c9, 0x2aaf76, 0x559cc4, 0xe37336, 0xff8ca0,
            0x318641, 0x7b5bff, 0x77caff, 0xfc6b58, 0x54daca, 0x868cff,
            0x71f8bb, 0xff8bdd, 0xffb165,
          ][w.biome],
          1,
        )
      block(
        -2,
        20,
        0,
        10,
        12,
        10,
        [
          0x9ee65d, 0x9795ff, 0x95dd66, 0xf7ffff, 0xffaa33, 0xffcc8b, 0xb8e158,
          0x38ebff, 0xac92ff, 0xffdc61, 0xf1fffe, 0xf4efff, 0x9bffc9, 0xe4c2ff,
          0xffcc88,
        ][w.biome],
        1,
      )
    }
    if (k === 2) {
      block(0, 4, 0, 18, 6, 10, c)
      block(0, 8, 0, 10, 5, 9, 0x2c466a)
      block(0, 11, 0, 11, 1, 10, c)
      block(8, 5, 4, 3, 2, 3, 0xfff5bc)
      block(-8, 5, 4, 3, 2, 3, 0xd8344d)
      block(0, 8, 4.6, 1, 5, 1, c)
      for (const i of [-6, 6]) block(i, 2, 5, 4, 4, 2, 0x232437)
    }
    if (k === 3) {
      block(0, 8, 0, 21, 16, 18, 0xffe8bd)
      block(0, 21, 0, 26, 12, 23, w.biome === 3 ? 0xf4ffff : c, 3)
      block(4, 9, 9.7, 0.7, 5, 1, 0xffffff)
      block(6, 21, -3, 4, 10, 4, 0xb06962)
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
    } else if (k === 4 && w.biome === 5) {
      block(0, 6, 0, 24, 10, 24, 0xffab78, 2)
      for (let j = -1; j <= 1; j++) {
        const h = 28 + 10 * Math.cos(j * 2)
        block(j * 8, h / 2, 0, 7, h, 8, 0xff7390, 2)
        block(j * 8, h, 0, 9, 10, 9, 0xffc075, 1)
      }
    } else if (k === 4 && w.biome === 6) {
      block(0, 12, 0, 24, 20, 21, 0x6fba61, 1)
      block(6, 25, 0, 9, 30, 10, 0x86c95e)
      block(10, 40, 0, 16, 11, 13, 0xb4db5c)
      block(11, 41, 7, 3, 4, 1, 0x121634)
      for (const j of [-6, 6]) block(j, 5, 6, 5, 10, 5, 0x609546)
      block(-12, 14, 0, 15, 5, 5, 0x609546)
    } else if (k === 4 && w.biome === 7) {
      block(0, 27, 0, 14, 54, 14, 0x6372d9)
      for (let i = 0; i < 4; i++)
        block(0, 12 + i * 12, 0, 24 - i * 2, 3, 24 - i * 2, 0x63ffff, 2)
      block(0, 60 + Math.sin(w.elapsed * 2), 0, 13, 18, 13, 0xff68cf, 1)
    } else if (k === 4 && w.biome >= 8) {
      const solar = w.biome === 9
      const y = 21 + Math.sin(w.elapsed * 1.8 + o.hue) * 3
      block(0, y, 0, 26, 26, 26, solar ? 0xff8533 : c, 1)
      block(0, y, 0, 36, 2, 36, solar ? 0xffdd77 : 0x9aefff, 2)
      for (let j = 0; j < 3; j++) {
        const a = w.elapsed * 1.6 + j * 2.094
        block(
          Math.cos(a) * 16,
          y + Math.sin(a) * 8,
          Math.sin(a) * 14,
          5,
          5,
          5,
          solar ? 0xffdd65 : 0xeacbff,
          1,
        )
      }
    } else if (k === 4) {
      block(0, 25, 0, 24, 50, 24, w.night ? 0x464779 : 0x60779b)
      for (const j of [-6, 0, 6])
        block(j, 25, 12.6, 1, 50, 1, w.night ? 0x39305d : 0x56688a)
      block(-6, 58, 0, 1.4, 13, 1.4, 0xb8d1ee)
      block(-6, 65, 0, 3, 3, 3, 0xff5566, 1)
      block(0, 51, 0, 25, 3, 25, c)
      block(3, 55, 0, 10, 6, 12, 0xcddef9)
      for (let j = 7; j < 50; j += 9)
        block(0, j, 12, 18, 4, 1, w.night ? 0xffcb76 : 0xc7f6ff)
    }
  }
  let px = Math.min(devicePixelRatio, 1.5),
    slow = 0,
    last = 0
  return (
    w: World,
    width: number,
    height: number,
    zoom: number,
    ring: number,
  ) => {
    if (renderer.getContext().isContextLost()) throw Error('WebGL lost')
    const now = performance.now()
    slow =
      now - last > 38 && now - last < 200 ? slow + 1 : Math.max(0, slow - 1)
    last = now
    if (slow >= 20) {
      px = Math.max(0.8, px - 0.25)
      slow = 0
    }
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
        0x094571,
        0xb89951,
        0x5134c7,
        0x151237,
        0x340e40,
        0x113b4a,
        0x151956,
        0x072f38,
        0x381556,
        0x57203c,
      ][w.biome],
    )
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 8; j++) {
        const x = 64 + i * 128,
          z = 64 + j * 128
        if (w.biome >= 8) {
          for (let n = 0; n < 9; n++) {
            const u = x + ((j * 29 + n * 53) % 124) - 62,
              v = z + ((i * 73 + n * 31) % 124) - 62
            if (Math.abs(u - w.x) > a + 20 || Math.abs(v - w.z) > b * 1.25 + 20)
              continue
            const sz = 1.1 + Math.sin(n + w.elapsed * 2 + i) * 0.65
            part(u, -0.6, v, sz, 0.25, sz, n % 3 ? 0xc6ccff : 0xffd984)
          }
          continue
        }
        part(
          x,
          -0.5,
          z,
          114,
          1,
          114,
          [
            0x87d6a6, 0x514879, 0xffdd90, 0xd9f1ff, 0x67526d, 0x218cad,
            0x90b952, 0x343069, 0x363468, 0x562752,
          ][w.biome],
        )
        if (w.biome === 0 || w.biome === 1) {
          for (const shift of [-5, -2, 1, 4]) {
            part(x + shift, -0.7, z - 64, 1.7, 0.3, 10, 0xdce8ec)
            part(x - 64, -0.7, z + shift, 10, 0.3, 1.7, 0xdce8ec)
          }
        }
        const stripe = [
          0xffdb96, 0xff66f1, 0x94faff, 0xfaffff, 0xffb137, 0x8dffff, 0xffebb1,
          0x32faff, 0x95bcff, 0xffcc77,
        ][w.biome]
        part(
          x + (w.biome === 2 ? w.flow : w.biome <= 1 ? 30 : 0),
          -0.8,
          z - 64,
          24,
          0.2,
          1,
          stripe,
        )
        part(x - 64, -0.8, z + (w.biome <= 1 ? 30 : 0), 1, 0.2, 24, stripe)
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
      if (!m.count) continue
      m.instanceMatrix.addUpdateRange(0, m.count * 16)
      m.instanceColor?.addUpdateRange(0, m.count * 3)
      m.instanceMatrix.needsUpdate = true
      if (m.instanceColor) m.instanceColor.needsUpdate = true
    }
    renderer.render(scene, eye)
  }
}
