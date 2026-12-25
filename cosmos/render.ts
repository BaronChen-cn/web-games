import { World, Item } from './world'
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
      i === 0 ? 10000 : 1600,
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
      x = o.x * s + w.x * o.sink,
      z = o.z * s + w.z * o.sink,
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
      const r = o.sink * 2
      part(
        x + (a * Math.cos(r) - b * Math.sin(r)) * s,
        b * s + o.sink * 5,
        z + d * s,
        u * s,
        v * s,
        l * s,
        col,
        shape,
        r,
      )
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
        w.night ? 0x282444 : 0x509e8d,
        2,
      )
    if (k === 0) {
      block(0, 3, 0, 6, 6, 6, c, 1)
      block(0, 6, 0, 3, 2, 3, 0xfff7a6, 1)
    }
    if (k === 1) {
      block(0, 5, 0, 3, 10, 3, 0x995b45)
      block(0, 14, 0, 16, 22, 16, w.night ? 0x51d5c9 : 0x2aaf76, 1)
      block(-2, 20, 0, 10, 12, 10, 0x9ee65d, 1)
    }
    if (k === 2) {
      block(0, 4, 0, 18, 6, 10, c)
      block(0, 8, 0, 10, 5, 9, 0x2c466a)
      block(0, 11, 0, 11, 1, 10, c)
      for (const i of [-6, 6]) block(i, 2, 5, 4, 4, 2, 0x232437)
    }
    if (k === 3) {
      block(0, 8, 0, 21, 16, 18, 0xffe8bd)
      block(0, 18, 0, 24, 5, 21, c)
      block(4, 22, 0, 5, 5, 6, c)
      block(-4, 5, 9, 5, 10, 1, 0x725468)
      block(4, 9, 9, 6, 5, 1, 0x69bcdf)
    }
    if (k === 4) {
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
    part(512, -4, 512, 1024, 6, 1024, w.night ? 0x222243 : 0x577485)
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 8; j++) {
        const x = 64 + i * 128,
          z = 64 + j * 128
        part(x, -0.5, z, 114, 1, 114, w.night ? 0x514879 : 0x87d6a6)
        part(x, -0.8, z - 64, 24, 0.2, 1, 0xffdb96)
        part(x - 64, -0.8, z, 1, 0.2, 24, 0xffdb96)
      }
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
