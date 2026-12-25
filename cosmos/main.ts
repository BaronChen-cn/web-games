import { World, limit } from './world'
import { city } from './render'
const en = document.documentElement.lang === 'en',
  t = (a: string, b: string) => (en ? b : a)
const $ = (id: string) => document.getElementById(id)!
const panel = $('panel'),
  hud = $('hud'),
  field = $('field') as HTMLCanvasElement,
  ctx = field.getContext('2d')!
const day = () => Math.floor(Date.now() / 86400000)
function read(key: string, fallback: any) {
  try {
    return JSON.parse(localStorage.getItem('wg_' + key) || 'null') ?? fallback
  } catch {
    return fallback
  }
}
function save(key: string, v: any) {
  try {
    localStorage.setItem('wg_' + key, JSON.stringify(v))
    return true
  } catch {
    return false
  }
}
const profile = {
  level: 1,
  stock: [0, 0, 0],
  built: [0, 0, 0],
  skin: 0,
  plays: 0,
  stars: {},
  daily: 0,
  best: 0,
  ...read('cosmos-v1', {}),
}
let durable = true
function persist() {
  durable = save('cosmos-v1', profile)
}
const rings = [0x6df9ff, 0xff8dcc, 0xffd055, 0x89ff88]
const params = new URLSearchParams(location.search)
function event(name: string, extra = {}) {
  const from = params.get('from')
  ;(window as any).gtag?.('event', name, {
    game_id: 'cosmos',
    site_lang: en ? 'en' : 'zh',
    portal_lang: ['de', 'es', 'fr'].includes(from || '')
      ? from
      : en
        ? 'en'
        : 'zh',
    level: w?.level,
    mode: w?.daily ? 'daily' : 'tour',
    ...extra,
  })
}
const skills = [
  t('超级引力 · 吸附范围 +8', 'Magnet · +8 reach'),
  t('疾行 · 移速 +16', 'Velocity · +16 speed'),
  t('时空折叠 · 额外 10 秒', 'Time warp · +10 seconds'),
  t('粉碎 · 提前吞噬大物体', 'Crush · swallow larger objects'),
  t('连锁 · 提高连击分数', 'Chain · higher combo scores'),
  t('闪现 · 冲刺冷却 −1 秒', 'Flash · dash cooldown −1s'),
  t('膨胀 · 成长速度 +28%', 'Expansion · grow 28% faster'),
  t('星尘 · 结算资源 +50%', 'Stardust · +50% resources'),
]
let w: World,
  state = 'menu',
  audio: AudioContext | undefined,
  muted = read('mute', true),
  render: ReturnType<typeof city> | null = null
let width = 0,
  height = 0,
  zoom = 1,
  previous = 0,
  dx = 0,
  dz = 0,
  touch: number | null = null,
  anchor = [0, 0],
  target = 0
const keys = new Set<string>()
let burst = 0,
  delta = 0,
  stageMark = 0
const thresholds = [8, 13, 23, 40]
function sound() {
  $('sound').textContent = muted ? '♬ ×' : '♬'
  $('sound').setAttribute(
    'aria-label',
    muted ? t('开启音效', 'Enable sound') : t('关闭音效', 'Mute'),
  )
}
function pop(f: number) {
  if (muted || !window.AudioContext) return
  audio ??= new AudioContext()
  const osc = audio.createOscillator(),
    gain = audio.createGain()
  osc.frequency.value = f
  osc.frequency.exponentialRampToValueAtTime(
    f * 0.48,
    audio.currentTime + 0.095,
  )
  osc.connect(gain)
  gain.connect(audio.destination)
  gain.gain.value = 0.06
  gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.12)
  osc.start()
  osc.stop(audio.currentTime + 0.13)
}
$('sound').onclick = () => {
  muted = !muted
  save('mute', muted)
  sound()
  pop(500)
}
sound()
$('back').textContent = t('‹ 合集', '‹ Games')
$('pause').setAttribute('aria-label', t('暂停', 'Pause'))
function stop() {
  keys.clear()
  dx = dz = 0
  touch = null
}
function node(tag: string, text = '', parent: HTMLElement = card, cls = '') {
  const n = document.createElement(tag)
  n.textContent = text
  n.className = cls
  parent.append(n)
  return n
}
let card: HTMLElement
function dialog(kind: string, title: string) {
  state = kind
  stop()
  panel.hidden = false
  hud.hidden = true
  panel.replaceChildren()
  panel.scrollTop = 0
  card = node('div', '', panel, 'card')
  node('h2', title)
  $('pause').disabled = true
}
function btn(text: string, fn: () => void, main = false, parent = card) {
  const b = node(
    'button',
    text,
    parent,
    main ? 'main' : '',
  ) as HTMLButtonElement
  b.onclick = fn
  return b
}
const region = (level: number) =>
  level > 10 ? t('霓虹都市', 'Neon City') : t('阳光小镇', 'Sunny Town')
function menu() {
  ctx.clearRect(0, 0, width, height)
  $('city').style.visibility = 'hidden'
  dialog('menu', t('吞噬宇宙', 'Pocket Cosmos'))
  const cover = document.createElement('img')
  cover.src = (en ? '../../' : '../') + 'covers/cosmos.webp'
  cover.alt = 'MOMO'
  card.prepend(cover)
  node(
    'p',
    t(
      '拖动或按方向键移动。从星尘开始，吞掉整座城。',
      'Drag or use arrows. Start with stardust. Swallow the city.',
    ),
  )
  btn(
    '▶  ' + region(profile.level) + ' · ' + profile.level,
    () => start(profile.level),
    true,
  )
  const row = node('div', '', card, 'row')
  btn(t('关卡', 'Levels'), levels, false, row)
  btn(t('每日 60 秒', 'Daily 60s'), () => start(11, true), false, row)
  btn(t('我的星球', 'Planet'), planet, false, row)
  if (profile.daily === day())
    node('small', t('今日最佳 ', 'Daily best ') + profile.best)
  const link = node('a', t('玩法攻略', 'How to play')) as HTMLAnchorElement
  link.href = '../guide/cosmos/index.html'
  link.style.cssText =
    'display:inline-block;padding:4px 12px;margin-top:12px;font-size:13px'
}
function levels() {
  dialog('levels', t('星际旅程', 'Star tour'))
  for (let j = 0; j < 2; j++) {
    node('p', region(j * 10 + 1))
    const grid = node('div', '', card, 'grid')
    for (let i = 1 + 10 * j; i <= 10 + j * 10; i++)
      btn(
        String(i) + (profile.stars[i] ? ' ★' : ''),
        () => start(i),
        false,
        grid,
      ).disabled = i > profile.level
  }
  btn(t('返回', 'Back'), menu)
}
function planet() {
  dialog('planet', t('墨墨的星球', 'MOMO’s planet'))
  const globe = node('div', '', card, 'planet'),
    build = ['🌳', '🛰️', '🏙️']
  let n = 0
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < profile.built[i]; j++) {
      const r = Math.sqrt(n) * 15,
        a = n++ * 2.4
      node('span', build[i], globe).style.cssText =
        'left:' +
        (77 + r * Math.cos(a)) +
        'px;top:' +
        (77 + r * Math.sin(a)) +
        'px'
    }
  node(
    'small',
    t(
      '吞噬植物、汽车、建筑获取材料',
      'Gather resources from plants, cars and buildings',
    ),
  )
  for (let i = 0; i < 3; i++) {
    const cost = [12, 4, 6][i] * (profile.built[i] + 1)
    const max = profile.built[i] >= 6
    btn(
      build[i] +
        '  ' +
        t(['森林', '卫星', '城市'][i], ['Forest', 'Satellite', 'City'][i]) +
        '  ' +
        profile.built[i] +
        '/6  ·  ' +
        (max ? '✓' : profile.stock[i] + ' / ' + cost),
      () => {
        profile.stock[i] -= cost
        profile.built[i]++
        persist()
        event('planet_build', { building: i })
        planet()
      },
    ).disabled = max || profile.stock[i] < cost
  }
  const row = node('div', '', card, 'row')
  for (let i = 0; i < 4; i++) {
    const need = [0, 1, 5, 12][i]
    const b = btn(
      n < need ? '🔒 ' + need : profile.skin === i ? '✓' : '●',
      () => {
        profile.skin = i
        persist()
        planet()
      },
      false,
      row,
    )
    b.disabled = n < need
    b.style.color = '#' + rings[i].toString(16)
  }
  node(
    'small',
    t('建设解锁光环 · 已建 ', 'Build to unlock rings · Built ') + n + '/18',
  )
  if (!durable) node('small', t('存档不可用', 'Storage unavailable'))
  btn(t('返回', 'Back'), menu, true)
}
function resume() {
  previous = performance.now()
  state = 'run'
  hud.hidden = false
  panel.hidden = true
  $('pause').disabled = false
  field.focus({ preventScroll: true })
}
function pause() {
  if (state !== 'run') return
  dialog('pause', t('暂停', 'Paused'))
  node('p', region(w.level) + ' · ' + w.count + '/' + w.goal)
  for (const [i, v] of w.power.entries())
    if (v) node('small', skills[i] + ' ×' + v)
  btn(t('继续', 'Resume'), resume, true)
  btn(t('放弃本局', 'Abandon round'), menu)
}
$('pause').onclick = pause
function start(level: number, daily = false, challenge = 0) {
  $('city').style.visibility = 'visible'
  w = new World(level, daily ? day() : level * 6079, daily)
  target = challenge
  if (!render && !$('city').hidden)
    try {
      render = city($('city') as HTMLCanvasElement)
    } catch {
      $('city').hidden = true
    }
  burst = delta = stageMark = 0
  resize()
  zoom = Math.min(width, height) / 220
  save(
    'recent',
    [
      'cosmos',
      ...read('recent', []).filter((k: string) => k !== 'cosmos'),
    ].slice(0, 12),
  )
  resume()
  event('game_start', { map_seed: w.seed })
  pop(470)
}
function finish() {
  const won = w.count >= w.goal
  if (won && !w.daily && w.level <= profile.level) {
    profile.stars[w.level] = true
    profile.level = Math.max(profile.level, Math.min(20, w.level + 1))
  }
  if (w.daily) {
    profile.best = Math.max(
      w.score,
      profile.daily === w.seed ? profile.best : 0,
    )
    profile.daily = w.seed
  }
  profile.plays++
  const gains = w.inventory.map((v) => Math.floor(v * (1 + 0.5 * w.power[7])))
  gains.forEach((v, i) => (profile.stock[i] += v))
  persist()
  save('badges', { ...read('badges', {}), cosmos: true })
  const scores = read('scores_cosmos', {}),
    today = day(),
    week = Math.floor((today + 3) / 7)
  save('scores_cosmos', {
    today,
    week,
    daily: Math.max(w.score, scores.today === today ? scores.daily : 0),
    weekly: Math.max(w.score, scores.week === week ? scores.weekly : 0),
    best: Math.max(w.score, scores.best || 0),
  })
  event('game_end', {
    score: w.score,
    items: w.count,
    seconds: Math.round(w.elapsed),
    success: +won,
  })
  dialog(
    'end',
    won ? t('星际征服者', 'World devoured') : t('旅程结算', 'Round complete'),
  )
  node(
    'p',
    '★ ' +
      w.score +
      '  ·  ' +
      w.count +
      '/' +
      w.goal +
      '  ·  ' +
      t('连击 ', 'Combo ') +
      w.best,
  )
  node('p', '🌱 +' + gains[0] + '   ⚙️ +' + gains[1] + '   🏙 +' + gains[2])
  if (target)
    node(
      'p',
      w.score > target
        ? t('挑战成功', 'Challenge won')
        : t('挑战目标 ', 'Beat ') + target,
    )
  if (!durable) node('small', t('存档不可用', 'Storage unavailable'))
  if (won && !w.daily && w.level < 20 && profile.level > w.level)
    btn(t('下一关', 'Next level'), () => start(w.level + 1), true)
  btn(t('再玩一次', 'Replay'), () => {
    event('game_restart')
    start(w.level, w.daily, target)
  })
  btn(t('复制挑战链接', 'Copy challenge link'), async () => {
    const link = new URL(location.href)
    link.search = ''
    link.searchParams.set('stage', String(w.level))
    if (w.daily) link.searchParams.set('daily', String(w.seed))
    link.searchParams.set('beat', String(w.score))
    try {
      await navigator.clipboard.writeText(link.href)
      event('challenge_copy')
      node('small', t('已复制', 'Copied'))
    } catch {
      prompt(t('复制链接', 'Copy link'), link.href)
    }
  })
  const row = node('div', '', card, 'row')
  btn(t('建设星球', 'Build planet'), planet, false, row)
  btn(t('主页', 'Home'), menu, false, row)
}
function resize() {
  width = field.clientWidth
  height = field.clientHeight
  const d = Math.min(1.6, devicePixelRatio)
  field.width = width * d
  field.height = height * d
  ctx.setTransform(d, 0, 0, d, 0, 0)
}
window.addEventListener('resize', resize)
function circle(x: number, y: number, r: number, color: string) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()
}
function draw(dt: number) {
  zoom += (Math.min(width, height) / (220 + w.radius * 6) - zoom) * dt * 3
  const x = width / 2,
    y = height / 2,
    r = w.radius * zoom,
    color = '#' + rings[profile.skin].toString(16)
  ctx.clearRect(0, 0, width, height)
  if (render)
    try {
      render(w, width, height, zoom, rings[profile.skin])
    } catch {
      render = null
      $('city').hidden = true
    }
  if (!render) {
    ctx.fillStyle = w.night ? '#353763' : '#418b80'
    ctx.fillRect(
      x - w.x * zoom,
      y - w.z * zoom * 0.8,
      1024 * zoom,
      1024 * zoom * 0.8,
    )
    for (const o of w.objects) {
      if (o.sink >= 1) continue
      const u = x + (o.x - w.x) * zoom * (1 - o.sink),
        v = y + (o.z - w.z) * zoom * 0.8 * (1 - o.sink)
      if (u < -30 || u > width + 30 || v < -30 || v > height + 30) continue
      ctx.font =
        Math.ceil((10 + o.k * 5) * zoom * (1 - o.sink)) + 'px system-ui'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(['⭐', '🌳', '🚙', '🏠', '🏢'][o.k], u, v)
    }
  }
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(1, 0.8)
  ctx.shadowColor = color
  ctx.shadowBlur = 14
  circle(0, 0, r * 1.1, color)
  ctx.shadowBlur = 0
  circle(0, 0, r, '#130c2e')
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 2
    ctx.beginPath()
    const a = w.elapsed * 3 + i * 2.09
    ctx.arc(0, 0, r * 1.16, a, a + 1)
    ctx.stroke()
  }
  for (const i of [-1, 1]) {
    circle(r * 0.33 * i, -0.1 * r, r * 0.145, 'white')
    circle(
      r * 0.33 * i + w.vx * 0.0005 * r,
      -0.09 * r + w.vz * 0.0005 * r,
      r * 0.076,
      '#1a143b',
    )
    circle(r * 0.52 * i, r * 0.18, r * 0.08, '#ff7e97')
  }
  ctx.beginPath()
  ctx.arc(0, r * 0.1, r * 0.17, 0, Math.PI)
  ctx.stroke()
  ctx.restore()
  if (burst > 0) {
    burst = Math.max(0, burst - dt)
    const u = 1 - burst / 0.55
    ctx.save()
    ctx.globalAlpha = 1 - u
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6 + w.elapsed
      circle(
        x + Math.cos(a) * (r + 40 * u),
        y + Math.sin(a) * (r + 40 * u) * 0.8,
        3 * (1 - u),
        i % 2 ? '#ffe283' : color,
      )
    }
    ctx.textAlign = 'center'
    ctx.fillStyle = '#ffffff'
    ctx.shadowBlur = 4
    ctx.shadowColor = '#10143b'
    ctx.font = '900 20px system-ui'
    ctx.fillText('+' + delta, x, y - r - 15 - 26 * u)
    ctx.restore()
  }
  if (touch !== null) {
    circle(anchor[0], anchor[1], 33, '#ffffff50')
    circle(anchor[0] + dx * 26, anchor[1] + dz * 26, 13, '#ffffffca')
  }
  ctx.fillStyle = '#0c183bbb'
  ctx.fillRect(14, height - 86, 72, 72)
  for (const o of w.objects)
    if (!o.sink && o.k > 1) {
      ctx.fillStyle = '#c8dbff88'
      ctx.fillRect(17 + o.x * 0.064, height - 83 + o.z * 0.064, 2, 2)
    }
  circle(17 + w.x * 0.064, height - 83 + w.z * 0.064, 4, color)
  $('count').textContent = '◉ ' + w.count + '/' + w.goal
  $('clock').textContent = '⏱ ' + Math.ceil(w.time)
  $('points').textContent = '★ ' + w.score
  const bar = $('bar') as HTMLProgressElement
  bar.max = w.goal
  bar.value = w.count
  $('note').textContent =
    w.elapsed < 5
      ? t('拖动移动 · 先找彩色星尘', 'Drag to move · Eat colorful gems')
      : w.chain >= 3
        ? '🔥 ×' + w.chain + '    ' + ['🌳', '🚙', '🏠', '🏢', '🌌'][stageMark]
        : w.count >= w.goal
          ? t('目标达成 · 继续冲分', 'Goal reached · Keep scoring')
          : t('下一目标 ', 'Next ') +
            ['🌳', '🚙', '🏠', '🏢', '🌌'][
              [8, 13, 23, 40, Infinity].findIndex(
                (k) => k > w.radius + w.power[3] * 4,
              )
            ]
  $('bank').hidden = w.daily || w.count < w.goal
  $('dash').textContent =
    w.cool > 0 ? '⚡ ' + Math.ceil(w.cool) : t('⚡ 冲刺', '⚡ Dash')
}
function frame(now: number) {
  requestAnimationFrame(frame)
  if (state !== 'run') return
  const dt = limit((now - previous) / 1000, 0, 0.1)
  previous = now
  const key = (a: string, b: string) => +(keys.has(a) || keys.has(b))
  const x = dx + key('ArrowRight', 'KeyD') - key('ArrowLeft', 'KeyA'),
    z = dz + key('ArrowDown', 'KeyS') - key('ArrowUp', 'KeyW'),
    len = Math.max(1, Math.hypot(x, z))
  const before = w.count,
    oldScore = w.score
  w.step(dt, x / len, z / len)
  if (w.count > before) {
    if (burst < 0.32) {
      burst = 0.55
      delta = w.score - oldScore
    } else delta += w.score - oldScore
    while (w.radius + w.power[3] * 4 >= thresholds[stageMark]) {
      stageMark++
      event('size_up', { tier: stageMark, seconds: Math.round(w.elapsed) })
    }
    if (!before) event('first_swallow', { seconds: w.elapsed })
    pop(330 + Math.min(15, w.chain) * 27)
  }
  draw(dt)
  if (w.done) finish()
  else if (w.choices.length) {
    dialog('pick', t('选择进化', 'Choose evolution'))
    node(
      'small',
      t('进化等级 ', 'Evolution ') +
        w.rank +
        ' · ' +
        t('计时已暂停', 'Clock paused'),
    )
    for (const i of w.choices)
      btn(skills[i], () => {
        w.choose(i)
        event('skill_pick', { skill: i, seconds: Math.round(w.elapsed) })
        pop(940)
        resume()
      })
  }
}
field.onpointerdown = (e) => {
  if (state !== 'run' || touch !== null) return
  field.setPointerCapture(e.pointerId)
  touch = e.pointerId
  const rect = field.getBoundingClientRect()
  anchor = [e.clientX - rect.left, e.clientY - rect.top]
}
field.onpointermove = (e) => {
  if (touch !== e.pointerId) return
  const rect = field.getBoundingClientRect()
  dx = (e.clientX - rect.left - anchor[0]) / 32
  dz = (e.clientY - rect.top - anchor[1]) / 32
  const len = Math.max(1, Math.hypot(dx, dz))
  dx /= len
  dz /= len
}
field.onlostpointercapture = (e) => {
  if (touch === e.pointerId) stop()
}
$('bank').textContent = t('结算', 'Bank run')
$('bank').onclick = () => {
  if (state === 'run' && !w.daily && w.count >= w.goal) finish()
}
$('dash').onclick = () => {
  if (state === 'run') w.boost()
}
window.onkeydown = (e) => {
  if (e.code === 'Escape') {
    if (state === 'pause') resume()
    else pause()
    return
  }
  if (state !== 'run') return
  if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault()
  if (e.code === 'Space') w.boost()
  keys.add(e.code)
}
window.onkeyup = (e) => keys.delete(e.code)
window.onblur = pause
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause()
})
const level = Number(params.get('stage')),
  beat = Number(params.get('beat')),
  daily = params.has('daily')
if (
  Number.isInteger(level) &&
  level >= 1 &&
  level <= 20 &&
  Number.isInteger(beat) &&
  beat > 0 &&
  beat < 1e7 &&
  (!daily || (Number(params.get('daily')) === day() && level === 11))
) {
  dialog('challenge', t('好友挑战', 'Friend challenge'))
  node('p', region(level) + ' · ' + level + '   ★ ' + beat)
  btn(t('接受挑战', 'Play challenge'), () => start(level, daily, beat), true)
  btn(t('主页', 'Home'), menu)
} else menu()
requestAnimationFrame(frame)
