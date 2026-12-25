import { aura, effect, guardian, comet, spectacle } from './effects'
import {
  season,
  record,
  valid,
  festival,
  festivalProgress,
  rewardHunt,
  logVoyage,
} from './season'
import { globe } from './globe'
import {
  rank,
  claim,
  targets,
  rewards,
  available,
  dailyState,
  settle,
} from './growth'
import { World, limit, capture, pairs, type Expedition } from './world'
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
  xp: 0,
  record: 0,
  lastDay: 0,
  streak: 0,
  stars: {},
  daily: 0,
  best: 0,
  ...read('cosmos-v1', {}),
}
if (profile.level === 100 && profile.stars[100]) profile.level = 101
if (profile.level === 80 && profile.stars[80]) profile.level = 81
if (profile.level === 50 && profile.stars[50]) profile.level = 51
if (profile.level === 20 && profile.stars[20]) profile.level = 21
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let durable = true
function persist() {
  durable = save('cosmos-v1', profile)
}
const rings = [
  0x6df9ff, 0xff8dcc, 0xffd055, 0x89ff88, 0xff784b, 0x99ccff, 0xff69ae,
  0xb79eff, 0x54fff1, 0xffae31, 0x63eeff, 0xff86ca, 0x75f9ad, 0xd7bcff,
  0x44cfec, 0xff7c53, 0xffda85, 0x98fdee, 0xaaf773, 0xfc9479, 0xb087ff,
  0xffba48, 0x86c1fc, 0xf74fad, 0xa3f5ff, 0xfece96, 0x96efce, 0xffa0c9,
  0x9289ff, 0xffec9c,
]
const params = new URLSearchParams(location.search)
const source = params.get('via') || ''
const channel = [
  'brand',
  'clips',
  'guide',
  'passport',
  'collection',
  'friend',
  'atlas',
  'shorts',
  'tiktok',
  'instagram',
  'reddit',
  'bilibili',
].includes(source)
  ? source
  : 'direct'
function recordPlay() {
  const key = 'cosmos_play_cohort',
    today = day(),
    first = read(key, null)
  if (!first) {
    if (save(key, { day: today, lang: en ? 'en' : 'zh', channel, last: today }))
      event('cosmos_first_play', { cohort_day: today })
    return
  }
  const age = today - first.day
  if (
    (age === 1 || age === 7) &&
    today > first.last &&
    save(key, { ...first, last: today })
  ) {
    event('cosmos_d' + age, {
      site_lang: first.lang,
      channel: first.channel,
      cohort_day: first.day,
    })
  }
}
function event(name: string, extra = {}) {
  const from = params.get('from')
  ;(window as any).gtag?.('event', name, {
    game_id: 'cosmos',
    channel,
    site_lang: en ? 'en' : 'zh',
    portal_lang: ['de', 'es', 'fr'].includes(from || '')
      ? from
      : en
        ? 'en'
        : 'zh',
    level: w?.level,
    mode:
      (match ? 'local' : w?.expedition) ||
      (w?.hunt ? 'hunt' : w?.race ? 'race' : w?.daily ? 'daily' : 'tour'),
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
  t('潮汐 · 每 6 秒吸力 +14 持续 3 秒', 'Tide · +14 reach for 3s every 6s'),
  t('长跃 · 冲刺延长 0.32 秒', 'Vault · dash lasts 0.32s longer'),
  t('沙漏 · 时间 +6 秒', 'Hourglass · +6s'),
  t('破壁 · 冲刺时吞噬上限 +10', 'Breach · +10 size while dashing'),
  t('余温 · 连击窗口 +0.55 秒', 'Embers · combo window +0.55s'),
  t('轻羽 · 重置冲刺，移速 +8', 'Feather · reset dash, +8 speed'),
  t('巨核 · 体型立即 +5', 'Core · grow by 5 now'),
  t('拆解 · 建筑额外 +35 分', 'Salvage · +35 per building'),
  t('月伴 · 召唤环绕吞噬的小卫星', 'Moon · summon an orbiting collector'),
  t('引航 · 召唤卫星，采集范围 +4', 'Pilot · summon a moon, +4 moon reach'),
  t('晶矿 · 星尘 +14 分', 'Quartz · +14 per gem'),
  t('车队 · 车辆 +22 分', 'Convoy · +22 per car'),
  t('回溯 · 时间 +4 秒', 'Rewind · +4s'),
  t('跃迁 · +400 分并重置冲刺', 'Warp · +400 and reset dash'),
  t('穿梭 · 冲刺吞噬 +18 分', 'Slalom · +18 per dash bite'),
  t('十连 · 每十连击 +100 分', 'Decade · +100 every 10 combo'),
]
const links = [
  t('引力井 · 范围 +14', 'Gravity well · +14 reach'),
  t('彗尾 · 冲刺 +0.45 秒', 'Comet trail · dash +0.45s'),
  t('时光环 · 额外 +8 秒', 'Time loop · another 8s'),
  t('重锤 · 吞噬上限 +6', 'Hammer · +6 size limit'),
  t('狂热 · 连击系数 +2', 'Fever · +2 combo factor'),
  t('光速 · 冷却 −1.5 秒', 'Lightspeed · cooldown −1.5s'),
  t('巨化 · 成长系数 +40%', 'Titan · growth factor +40%'),
  t('回收站 · 资源 +50%', 'Recycler · +50% resources'),
  t('双月 · 卫星范围 +14', 'Twin moons · +14 moon reach'),
  t('商路 · 每件 +12 分', 'Trade route · +12 per bite'),
  t('时间囊 · +5 秒与 500 分', 'Capsule · +5s and 500 points'),
  t('连环 · 十连起每件 +24 分', 'Cascade · +24 per bite at combo 10+'),
]
const bosses = [
  t('深海守卫', 'Reef Warden'),
  t('岩甲龙', 'Stoneback'),
  t('脉冲机甲', 'Pulse Engine'),
  t('星环猎手', 'Orbit Hunter'),
  t('日冕之眼', 'Corona'),
  t('晶簇女王', 'Crystal Queen'),
  t('雷翼', 'Thunderwing'),
  t('极光鲸', 'Sky Whale'),
  t('旋风王', 'Cyclone'),
  t('暮光双星', 'Twilight Twins'),
]
const trips = {
  rift: t('隐藏星域', 'Secret rift'),
  endless: t('无尽远征', 'Endless'),
  survival: t('陨石生存', 'Survival'),
  duel: t('首领试炼', 'Boss trial'),
}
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
let lastFx = -1
function pop(f: number, kind = 'gem') {
  if (muted || !window.AudioContext) return
  audio ??= new AudioContext()
  if (audio.state === 'suspended') void audio.resume()
  if (
    kind !== 'boss' &&
    audio.currentTime - lastFx < 0.065 &&
    ['gem', 'wood', 'metal', 'crush'].includes(kind)
  )
    return
  lastFx = audio.currentTime
  effect(audio, kind, f)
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
  $('space').style.transform = ''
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
  [
    t('阳光小镇', 'Sunny Town'),
    t('霓虹都市', 'Neon City'),
    t('热带海岛', 'Tropical Isles'),
    t('冰雪王国', 'Frost Kingdom'),
    t('火山大陆', 'Lava Lands'),
    t('珊瑚深海', 'Coral Depths'),
    t('恐龙山谷', 'Dino Valley'),
    t('未来都市', 'Cyber City'),
    t('星环银河', 'Orbital Galaxy'),
    t('恒星之心', 'Solar Core'),
    t('水晶星窟', 'Crystal Grotto'),
    t('雷暴云海', 'Thunder Sea'),
    t('极光天幕', 'Aurora Sky'),
    t('风暴之眼', 'Storm Eye'),
    t('暮光星港', 'Twilight Port'),
  ][Math.floor((level - 1) / 10)]
const rules = [
  t('收集星尘，吞噬城市', 'Collect gems and devour the city'),
  t('留意雷达，寻找高楼', 'Follow the radar to towers'),
  t('海流左右摆动，逆流时冲刺', 'Dash against the shifting current'),
  t('冰面会滑行，提前转向', 'Ice is slippery. Turn early.'),
  t('冲刺穿过发亮的熔岩带', 'Dash across glowing lava lanes'),
  t('小心上下涌动的海流', 'Ride the vertical currents'),
  t('每 8 秒触发 3 秒强引力', 'Magnet surge every 8 seconds'),
  t('沿发光车道加速', 'Speed up on neon lanes'),
  t('冲刺摆脱轨道引力', 'Dash to break free of orbital pull'),
  t('恒星脉冲加速并扩大引力', 'Solar pulses boost speed and reach'),
  t('第 6 秒起，每 6 秒增强引力 2 秒', 'Crystal pull every 6s for 2s'),
  t('雷暴为冲刺缩短 2 秒冷却', 'Lightning cuts dash cooldown by 2s'),
  t('极光每 10 秒加速 4 秒', 'Aurora boosts speed for 4s every 10s'),
  t('左右强风，冲刺时不受影响', 'Dash through crosswinds'),
  t('暮光下连击时限延长 1 秒', 'Twilight extends combos by 1s'),
]
function races() {
  dialog('races', t('限时竞速', 'Time trial'))
  node(
    'p',
    t(
      '与电脑争抢同一张地图上的物体。90 秒内吞得更多就赢。',
      'Race the CPU for 90 seconds. Most objects swallowed wins.',
    ),
  )
  for (let i = 0; i < 15; i++) {
    const level = i * 10 + 1
    const button = btn(
      [
        '☀️',
        '🌃',
        '🌴',
        '❄️',
        '🌋',
        '🐠',
        '🦕',
        '🛸',
        '🪐',
        '☀️',
        '💎',
        '🌩',
        '🌌',
        '🌀',
        '🌆',
      ][i] +
        ' ' +
        region(level),
      () => start(level, false, 0, true),
    )
    node('small', rules[i], button)
  }
  btn(t('返回', 'Back'), menu)
}
const online = document.body.dataset.cloud === 'enabled'
const input = (hint: string, type = 'text') => {
  const box = node('input') as HTMLInputElement
  box.placeholder = hint
  box.type = type
  box.setAttribute('aria-label', hint)
  return box
}
function stats() {
  dialog('stats', t('我的战绩', 'Player log'))
  const nickname = input(t('昵称', 'Nickname'))
  nickname.maxLength = 16
  nickname.value = profile.nickname || 'MOMO'
  const feedback = node('small', t('保存在此浏览器', 'Stored in this browser'))
  btn(t('保存昵称', 'Save nickname'), () => {
    const value = nickname.value.trim()
    if (!/^[\p{L}\p{N}_ -]{1,16}$/u.test(value)) {
      feedback.textContent = t(
        '请使用 1–16 个字母、汉字或数字',
        'Use 1–16 letters or digits',
      )
      return
    }
    profile.nickname = value
    persist()
    feedback.textContent = durable
      ? t('已保存', 'Saved')
      : t('无法存档', 'Save failed')
  })
  const s = season(profile, day())
  node('p', t('第 ', 'Season ') + s.id + ' · ' + s.points + ' / 600 ✦')
  const bar = node('progress') as HTMLProgressElement
  bar.max = 600
  bar.value = s.points
  node(
    'small',
    t('赛季结束 ', 'Ends ') +
      new Date(((s.id + 1) * 28 - 3) * 86400000).toISOString().slice(0, 10) +
      ' UTC',
  )
  node(
    'small',
    t(
      '每吞 5 件 +1（上限 100），胜利 +50，每日或竞速 +25。600 分解锁极光。',
      'Earn 1 per 5 items (max 100), 50 per win and 25 for daily or CPU runs. Unlock Aurora at 600.',
    ),
  )
  node(
    'p',
    t('本季胜场 ', 'Season wins ') + s.wins + '/' + s.rounds + ' · ★ ' + s.top,
  )
  const modes: any = {
    ...trips,
    hunt: t('追星', 'Star hunt'),
    tour: t('旅程', 'Tour'),
    daily: t('每日', 'Daily'),
    race: t('竞速', 'Race'),
  }
  node(
    'small',
    t('各模式最高分 · ', 'High scores · ') +
      Object.keys(modes)
        .map((k) => modes[k] + ' ' + (profile.highs?.[k] || 0))
        .join(' · '),
  )
  if (online)
    btn(t('账号、云存档与每日榜', 'Account, saves & daily board'), () =>
      cloud(),
    ).id = 'cloud'
  const tools = node('div', '', card, 'orbit-tools')
  btn(
    t('导出存档', 'Export save'),
    () => {
      const link = document.createElement('a')
      link.href = URL.createObjectURL(
        new Blob([JSON.stringify(profile)], { type: 'application/json' }),
      )
      link.download = 'cosmos-save.json'
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 5000)
    },
    false,
    tools,
  )
  btn(
    t('导入存档', 'Import save'),
    () => {
      const file = document.createElement('input')
      file.type = 'file'
      file.accept = '.json'
      file.onchange = async () => {
        try {
          const data = file.files?.[0]
          if (!data || data.size > 60000) throw Error()
          restore(JSON.parse(await data.text()))
        } catch {
          feedback.textContent = t('存档不可用', 'Invalid save')
        }
      }
      file.click()
    },
    false,
    tools,
  )
  if (read('cosmos-previous', null))
    btn(t('恢复上次导入前的进度', 'Undo last import'), () =>
      restore(read('cosmos-previous', null)),
    )
  btn(t('返回', 'Back'), menu, true)
  node('p', t('最近十局', 'Last ten rounds'))
  for (const r of profile.history || []) {
    node(
      'small',
      new Date(r.day * 86400000).toISOString().slice(5, 10) +
        ' · ' +
        modes[r.mode] +
        ' ' +
        r.level +
        ' · ' +
        r.score +
        (r.won ? ' ✓' : ''),
    )
  }
}
function restore(data: any) {
  if (!valid(data)) throw Error()
  if (
    !confirm(
      t(
        '替换本机进度？将保留上一次备份。',
        'Replace local progress? A backup will be kept.',
      ),
    )
  )
    return
  if (!save('cosmos-previous', profile) || !save('cosmos-v1', data))
    throw Error()
  location.reload()
}
async function api(action: string, data = {}) {
  const res = await fetch('/api/cosmos/' + action, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw Error(String(res.status))
  return res.json()
}
let dailyRun: { day: number; steps: number[][] } | null = null
async function cloud() {
  dialog('cloud', t('云端与每日榜', 'Cloud & daily board'))
  const current = card,
    notice = node('small', t('正在连接', 'Connecting'))
  const back = () => btn(t('返回', 'Back'), stats, true)
  function action(label: string, fn: () => Promise<void>) {
    const b = btn(label, async () => {
      b.disabled = true
      try {
        await fn()
      } catch (e) {
        notice.textContent = String(e).includes('409')
          ? t(
              '版本冲突或用户名已存在，请刷新',
              'Conflict or name taken. Refresh first.',
            )
          : t(
              '操作失败，请检查输入或重新登录',
              'Check your input or sign in again',
            )
      } finally {
        b.disabled = false
      }
    })
  }
  try {
    const user = await api('status')
    if (card !== current) return
    notice.textContent =
      user.name + ' · ' + t('云存档版本 ', 'Cloud revision ') + user.rev
    action(t('上传本机进度', 'Upload local save'), async () => {
      if (user.rev && !confirm(t('覆盖云端存档？', 'Overwrite cloud save?')))
        return
      await api('upload', { rev: user.rev, profile })
      await cloud()
    })
    if (user.rev)
      action(t('恢复云端进度', 'Restore cloud save'), async () =>
        restore((await api('download')).profile),
      )
    if (dailyRun?.day === day())
      action(
        t('提交今日成绩并公开昵称', 'Post today’s run and public nickname'),
        async () => {
          await api('score', { ...dailyRun, nick: profile.nickname || 'MOMO' })
          dailyRun = null
          await cloud()
        },
      )
    action(t('退出账号', 'Sign out'), async () => {
      await api('logout')
      stats()
    })
    back()
    node('p', t('今日全球榜 · 前 20', 'Daily top 20 worldwide'))
    if (!user.board.length) node('small', t('暂无成绩', 'No entries yet'))
    user.board.forEach((r: any, i: number) =>
      node('p', '#' + (i + 1) + '  ' + r.nick + '  ★ ' + r.score),
    )
  } catch (e) {
    if (card !== current) return
    if (!String(e).includes('401')) {
      notice.textContent = t('服务不可用', 'Service unavailable')
      back()
      return
    }
    notice.textContent = t(
      '账号限 4–24 位英文、数字或下划线，密码至少 12 位。仅主动上传存档，提交成绩时发送操作记录。',
      'Use 4–24 letters A–Z, digits or underscores and a 12+ character password. Uploads are manual. Score submission sends gameplay inputs.',
    )
    const name = input(t('账号', 'Account')),
      password = input(t('密码', 'Password'), 'password')
    for (const [route, label] of [
      ['login', t('登录', 'Sign in')],
      ['register', t('注册', 'Register')],
    ])
      action(label, async () => {
        await api(route, { name: name.value, password: password.value })
        await cloud()
      })
    back()
  }
}

function growth() {
  const q = dailyState(profile, day())
  const ready = targets.filter(
    (v, i) => q.values[i] >= v && !q.claimed[i],
  ).length
  const line = node('div', '', card, 'orbit-tools')
  btn(
    '🎁 ' + t('任务', 'Tasks') + (ready ? ' · ' + ready : ''),
    tasks,
    false,
    line,
  ).id = 'tasks'
  btn(
    '✦ ' +
      t('图鉴', 'Skins') +
      ' ' +
      available(profile).filter(Boolean).length +
      '/' +
      rings.length,
    skins,
    false,
    line,
  ).id = 'skins'
  node(
    'small',
    'LV ' + rank(profile.xp) + '  ·  ' + (profile.xp % 100) + ' / 100 XP',
  )
}
function tasks() {
  dialog('tasks', t('每日补给', 'Daily supplies'))
  const today = day(),
    q = dailyState(profile, today)
  node(
    'p',
    'LV ' + rank(profile.xp) + '  ·  ' + (profile.xp % 100) + ' / 100 XP',
  )
  const days = profile.lastDay >= today - 1 ? profile.streak : 0
  node(
    'small',
    t('连续签到 ', 'Check-in streak ') +
      days +
      t(' 天 · 每满 7 天额外 80 XP', ' days · +80 XP every 7 days'),
  )
  const strip = node('div', '', card, 'week')
  for (let i = 1; i <= 7; i++)
    node(
      'span',
      i === 7 ? '★' : String(i),
      strip,
      i <= ((days - 1) % 7) + 1 ? 'on' : '',
    )
  const labels = [
    t('今日签到', 'Check in'),
    t('结算一局', 'Finish a round'),
    t('累计吞噬', 'Swallow items'),
    t('单局连击', 'Best combo'),
  ]
  targets.forEach((goal, i) => {
    const ready = q.values[i] >= goal
    const b = btn(
      labels[i] +
        '  ' +
        (q.claimed[i]
          ? '✓'
          : ready
            ? t('领取', 'Claim')
            : q.values[i] + '/' + goal),
      () => {
        if (day() !== today) {
          tasks()
          return
        }
        const xp = claim(profile, today, i)
        if (!xp) return
        persist()
        event('cosmos_reward', { reward_id: i, xp })
        pop(750)
        tasks()
      },
    )
    b.disabled = !ready || q.claimed[i]
    if (!b.disabled) b.className = 'claim'
    node(
      'small',
      '+' +
        rewards[i] +
        ' XP  ·  ' +
        ['🌱', '⚙️', '🏙'][i % 3] +
        ' +' +
        (i ? 6 : 12),
      b,
    )
  })
  node(
    'small',
    durable
      ? t(
          '每天 00:00 UTC 重置 · 结算后计入任务',
          'Resets at 00:00 UTC · Progress counts at round end',
        )
      : t('存档不可用', 'Storage unavailable'),
  )
  btn(t('返回', 'Back'), menu, true)
}
function skins() {
  dialog('skins', t('墨墨图鉴', 'MOMO collection'))
  const names = en
    ? [
        'Orbit',
        'Kitten',
        'Crown',
        'Moons',
        'Ember',
        'Frost',
        'Bloom',
        'Nova',
        'Aurora',
        'Solar',
        'Comet',
        'Eclipse',
      ]
    : [
        '初始',
        '猫耳',
        '皇冠',
        '卫星',
        '火焰',
        '冰晶',
        '繁花',
        '新星',
        '极光',
        '恒星',
        '流星',
        '月蚀',
      ]
  names.push(
    ...links.map((l) => l.split(' · ')[0]),
    ...(en
      ? ['Mist', 'Amber', 'Jade', 'Sakura', 'Nebula', 'Polaris']
      : ['薄雾', '琥珀', '翡翠', '樱花', '星云', '北极星']),
  )
  node(
    'small',
    t('已游玩 ', 'Active days ') +
      (profile.voyage?.days || 0) +
      t(
        ' 天 · 完成一局并主动移动计一天',
        ' · Move and finish a round to count a day',
      ),
  )
  const requirements = [0, 1, 5, 12, 2, 5, 3, 18]
  const shelf = node('div', '', card, 'closet')
  available(profile).forEach((ok, i) => {
    const b = btn(
      '',
      () => {
        profile.skin = i
        persist()
        event('cosmos_skin', { skin_id: i })
        skins()
      },
      false,
      shelf,
    )
    const icon = node('canvas', '', b) as HTMLCanvasElement
    icon.width = 152
    icon.height = 122
    const c = icon.getContext('2d')!
    c.translate(76, 66)
    const color = '#' + rings[i].toString(16)
    dress(c, i, 34, color, 0)
    c.beginPath()
    c.arc(0, 0, 34, 0, Math.PI * 2)
    c.fillStyle = '#141130'
    c.fill()
    c.lineWidth = 4
    c.strokeStyle = color
    c.stroke()
    for (const sign of [-1, 1]) {
      c.fillStyle = 'white'
      c.beginPath()
      c.ellipse(sign * 12, -4, 5, 8, 0, 0, 7)
      c.fill()
    }
    c.beginPath()
    c.arc(0, 6, 6, 0, Math.PI)
    c.stroke()
    node('strong', names[i], b)
    b.disabled = !ok
    const need =
      i >= 24
        ? t('累计游玩 ', 'Play on ') +
          [1, 2, 3, 7, 14, 28][i - 24] +
          t(' 天', ' days')
        : i >= 12
          ? t('激活联动 ', 'Activate ') + names[i]
          : i === 10
            ? t('追星连胜 3 天', 'Win hunts 3 days in a row')
            : i === 11
              ? t('本季追星胜利 7 天', 'Win hunts on 7 days this season')
              : i === 8
                ? t('赛季 600 分', '600 season pts')
                : i === 9
                  ? t('通关 100 关', 'Beat level 100')
                  : i === 6
                    ? t('连签 3 天', '3-day streak')
                    : i === 4 || i === 5
                      ? 'LV ' + requirements[i]
                      : t('建造 ', 'Build ') + requirements[i]
    node(
      'small',
      profile.skin === i
        ? t('已穿戴', 'Equipped')
        : ok
          ? t('穿戴', 'Equip')
          : need,
      b,
    )
    if (profile.skin === i) b.className = 'claim'
  })
  btn(t('返回', 'Back'), menu, true)
}
function dress(
  c: CanvasRenderingContext2D,
  i: number,
  r: number,
  color: string,
  time: number,
) {
  c.save()
  c.fillStyle = color
  if (i === 1)
    for (const s of [-1, 1]) {
      c.beginPath()
      c.moveTo(s * r * 0.25, -r * 0.94)
      c.lineTo(s * r * 0.87, -r * 1.42)
      c.lineTo(s * r * 0.95, -r * 0.42)
      c.fill()
    }
  if (i === 2) {
    c.beginPath()
    c.moveTo(-r * 0.6, -r * 0.8)
    for (let j = -2; j <= 2; j++)
      c.lineTo(j * r * 0.28, -r * (j % 2 === 0 ? 1.45 : 1.05))
    c.lineTo(r * 0.6, -r * 0.8)
    c.fill()
  }
  if (i >= 12) {
    const rays = 4 + ((i - 12) % 6),
      style = Math.floor((i - 12) / 6)
    c.rotate(time * (0.4 + style * 0.2))
    for (let j = 0; j < rays; j++) {
      c.rotate((Math.PI * 2) / rays)
      c.fillStyle = j % 2 === 0 ? color : '#fffbd6'
      c.beginPath()
      if (style === 0) {
        c.moveTo(0, -1.55 * r)
        c.lineTo(0.18 * r, -1.17 * r)
        c.lineTo(0, -0.98 * r)
        c.lineTo(-0.18 * r, -1.17 * r)
      } else if (style === 1)
        c.ellipse(0, -1.23 * r, r * 0.26, r * 0.12, 0.65, 0, 7)
      else {
        for (let k = 0; k < 8; k++) {
          const a = (k * Math.PI) / 4,
            d = (k % 2 ? 0.09 : 0.27) * r
          c.lineTo(Math.sin(a) * d, -1.27 * r + Math.cos(a) * d)
        }
      }
      c.fill()
    }
  } else if (i === 10 || i === 11) {
    c.rotate(i === 10 ? -0.6 : 0.42)
    for (const sign of [-1, 1]) {
      c.save()
      c.scale(sign, 1)
      if (i === 10) {
        for (let j = 0; j < 3; j++) {
          c.fillStyle = ['#55edff', '#91baff', '#f5ffff'][j]
          c.beginPath()
          c.moveTo(0.8 * r, (0.36 - j * 0.31) * r)
          c.quadraticCurveTo(
            1.3 * r,
            (0.28 - j * 0.38) * r,
            (1.58 + j * 0.14) * r,
            (-0.08 - j * 0.45) * r,
          )
          c.lineTo(0.82 * r, (0.58 - j * 0.3) * r)
          c.fill()
        }
      } else {
        c.beginPath()
        c.arc(0, 0, 1.36 * r, -1.2, 1.2)
        c.quadraticCurveTo(r * 1.67, 0, 0.49 * r, -1.27 * r)
        c.fill()
        c.fillStyle = '#ffeda9'
        c.beginPath()
        c.arc(1.54 * r, 0, 0.12 * r, 0, 7)
        c.fill()
      }
      c.restore()
    }
  } else if (i >= 3) {
    const n = [4, 9, 6, 10, 8, 12, 16][i - 3]
    c.rotate(time * (i === 3 ? 2 : 0.65))
    for (let j = 0; j < n; j++) {
      c.rotate((2 * Math.PI) / n)
      c.fillStyle = j % 2 && i >= 4 ? '#fff4bb' : color
      c.beginPath()
      if (i === 3 || i === 6)
        c.ellipse(0, r * 1.29, r * 0.14, r * (i === 6 ? 0.25 : 0.14), 0, 0, 7)
      else {
        c.moveTo(-r * 0.13, r)
        c.lineTo(i === 4 ? r * 0.3 : 0, r * (i === 7 && j % 2 ? 1.27 : 1.57))
        c.lineTo(r * 0.13, r)
      }
      c.fill()
    }
  }
  c.restore()
}
function poster() {
  const image = document.createElement('canvas')
  image.width = 900
  image.height = 1200
  const c = image.getContext('2d')!,
    bg = c.createLinearGradient(0, 0, 900, 1200)
  bg.addColorStop(0, '#35266b')
  bg.addColorStop(1, '#081634')
  c.fillStyle = bg
  c.fillRect(0, 0, 900, 1200)
  for (let i = 0; i < 130; i++) {
    c.fillStyle = '#bdefff88'
    c.fillRect((i * 173) % 900, (i * i * 43) % 1200, 3, 3)
  }
  c.textAlign = 'center'
  function label(text: string, y: number, size: number, color = '#ffffff') {
    c.fillStyle = color
    c.font = '800 ' + size + 'px system-ui'
    c.fillText(text, 450, y, 840)
  }
  label('POCKET COSMOS', 115, 62, '#93ffe2')
  label(
    region(w.level) +
      '   ·   ' +
      (w.expedition
        ? trips[w.expedition]
        : w.hunt
          ? t('追星行动', 'Star Hunt')
          : w.race
            ? 'CPU'
            : w.daily
              ? t('每日挑战', 'Daily')
              : t('第 ', 'Level ') + w.level),
    194,
    39,
  )
  c.save()
  c.translate(450, 455)
  const color = '#' + rings[profile.skin].toString(16)
  dress(c, profile.skin, 143, color, 0)
  c.beginPath()
  c.arc(0, 0, 143, 0, 7)
  c.fillStyle = '#110b31'
  c.fill()
  c.strokeStyle = color
  c.lineWidth = 10
  c.stroke()
  for (const s of [-1, 1]) {
    c.fillStyle = 'white'
    c.beginPath()
    c.ellipse(51 * s, -16, 24, 32, 0, 0, 7)
    c.fill()
  }
  c.beginPath()
  c.arc(0, 30, 28, 0, Math.PI)
  c.stroke()
  c.restore()
  label(profile.nickname || 'MOMO', 713, 38, '#9dfaed')
  label('★ ' + w.score, 825, 106, '#ffda82')
  label(
    t('吞噬 ', 'Swallowed ') +
      w.count +
      '   ·   ' +
      t('最佳连击 ', 'Best combo ') +
      w.best,
    925,
    39,
  )
  label(
    'play.mini-games.win/' + (en ? 'en/' : '') + 'cosmos/',
    1100,
    36,
    '#90eefa',
  )
  const a = document.createElement('a')
  a.download = 'Pocket-Cosmos-' + w.score + '.png'
  a.href = image.toDataURL()
  a.click()
}

const themes = [
  t('霓虹流星雨', 'Neon Showers'),
  t('月光潮汐', 'Moon Tides'),
  t('熔金星河', 'Golden Orbit'),
  t('晶体花园', 'Crystal Garden'),
  t('闪电回廊', 'Lightning Run'),
  t('极光回声', 'Aurora Echo'),
  t('风暴追踪', 'Storm Chasers'),
  t('暮光庆典', 'Twilight Festival'),
]
type Match = { seed: number; first?: number }
let match: Match | null = null
function localLobby() {
  dialog('local', t('同屏轮流追星', 'Pass & play'))
  node(
    'p',
    t(
      '两人轮流在同一台设备上玩 45 秒。使用同一张地图，星星多的人获胜。友谊赛不影响单人奖励。',
      'Take turns on this device. Each player has 45 seconds on the same map. Most stars wins. Friendly matches do not change solo rewards.',
    ),
  )
  btn(
    t('玩家一开始', 'Start player 1'),
    () => {
      const seed = day()
      start(festival(seed).level, false, 0, false, true, '', { seed })
    },
    true,
  ).id = 'p1'
  btn(t('返回', 'Back'), huntLobby)
}
function passResult(game: Match) {
  event('game_end', {
    score: w.score,
    stars: w.stars,
    seconds: Math.round(w.elapsed),
  })
  const a = game.first,
    b = w.stars
  if (a === undefined) {
    dialog('pass', t('交给玩家二', 'Pass to player 2'))
    node('p', t('玩家一获得 ', 'Player 1 collected ') + b + ' ★')
    btn(
      t('玩家二开始', 'Start player 2'),
      () =>
        start(w.level, false, 0, false, true, '', {
          seed: game.seed,
          first: b,
        }),
      true,
    ).id = 'p2'
  } else {
    const winner = a > b ? 1 : 2
    dialog(
      'match',
      a === b
        ? t('平局', 'Draw')
        : t('玩家' + winner + '获胜', 'Player ' + winner + ' wins'),
    )
    node('p', 'P1  ★ ' + a + '　·　P2  ★ ' + b).id = 'matchResult'
    btn(t('再比一场', 'Rematch'), localLobby, true)
    event('local_match', { margin: Math.abs(a - b) })
  }
  btn(t('主页', 'Home'), menu)
}
function huntLobby() {
  const now = day(),
    f = festival(now),
    p = festivalProgress(profile, now)
  dialog('festival', t('追星行动', 'Star Hunt'))
  const hero = node('div', '', card, 'festival theme' + f.theme)
  node('strong', '✦  ' + themes[f.theme], hero)
  node(
    'small',
    t('第 ', 'Week ') + (f.week + 1) + t(' 周 · ', ' · ') + region(f.level),
    hero,
  )
  node(
    'small',
    t('地图更新 ', 'Map changes ') +
      new Date((now + f.untilMap) * 86400000).toISOString().slice(0, 10) +
      ' UTC',
    hero,
  )
  node(
    'p',
    t(
      '45 秒收集 16 颗星。跟随金星，每 9 秒的最后 3 秒粉星计双倍。冲刺冷却 3 秒。',
      'Catch 16 stars in 45s. Follow the gold star. Pink stars count twice in the last 3s of each 9s cycle. Dash recharges in 3s.',
    ),
  )
  btn(
    t('开始追星 · 45 秒', 'Start hunt · 45s'),
    () => {
      if (now !== day()) {
        huntLobby()
        return
      }
      start(f.level, false, 0, false, true)
    },
    true,
  ).id = 'huntStart'
  btn(t('双人轮流挑战', 'Pass & play'), localLobby).id = 'passPlay'
  node(
    'small',
    p.today
      ? t(
          '今日首胜已领，仍可刷新纪录',
          'First win claimed. Chase a new high score!',
        )
      : t('今日首胜奖励 ', 'First win today ') +
          '+' +
          (20 + Math.min(p.streak, 4) * 10) +
          ' XP',
  )
  node(
    'small',
    t('追星最高分 ', 'Hunt best ') + '★ ' + (profile.highs?.hunt || 0),
  )
  const strip = node('div', '', card, 'week')
  for (let i = 1; i <= 7; i++)
    node('span', i <= p.wins ? '★' : String(i), strip, i <= p.wins ? 'on' : '')
  node(
    'p',
    t('连胜 ', 'Streak ') +
      p.streak +
      t(' 天 · 本季胜利 ', ' days · Season wins ') +
      p.wins +
      t(' 天', ' days'),
  )
  node(
    'small',
    (profile.comet ? '✓ ' : '') +
      t('流星 · 连续 3 天获胜', 'Comet · Win 3 days in a row'),
  )
  node(
    'small',
    (profile.eclipse ? '✓ ' : '') +
      t('月蚀 · 本赛季累计 7 天获胜', 'Eclipse · Win on 7 days this season'),
  )
  node(
    'small',
    t(
      '每天只计首次胜利，UTC 零点重置。跨季保留连胜和皮肤。本季剩余 ',
      'First win per UTC day. Streaks and skins carry over. Season days left: ',
    ) +
      f.remaining +
      t(' 天', ''),
  )
  btn(t('返回', 'Back'), menu)
}
function arcade() {
  dialog('arcade', t('星际探险', 'Expeditions'))
  node(
    'p',
    t(
      '每波达标自动换图。保留技能，倒计时逐波缩短。随时结算。',
      'Clear the target to warp. Keep your skills as the clock shrinks. Bank at any time.',
    ),
  )
  btn(
    '∞  ' + trips.endless,
    () => start(1, false, 0, false, false, 'endless'),
    true,
  ).id = 'endless'
  node(
    'p',
    t(
      '坚持 75 秒，避开红圈。冲刺免伤，三次命中结束。',
      'Survive 75s. Leave the red circles or dash at impact. Three hits end the run.',
    ),
  )
  btn('☄  ' + trips.survival, () =>
    start(71, false, 0, false, false, 'survival'),
  ).id = 'survival'
  node(
    'p',
    trips.duel +
      ' · ' +
      t('冲刺撞击，红圈命中扣 2 秒', 'Ram with Dash. Red hits cost 2s.'),
  )
  const grid = node('div', '', card, 'duels')
  bosses.forEach((name, i) =>
    btn(
      name,
      () => start(60 + i * 10, false, 0, false, false, 'duel'),
      false,
      grid,
    ),
  )
  btn(t('技能手册', 'Skill book'), book)
  btn(t('隐藏星域 · 5 张地图', 'Secret rifts · 5 maps'), rifts).id = 'rifts'
  btn(t('返回', 'Back'), menu)
}
function rifts() {
  dialog('rifts', trips.rift)
  node(
    'p',
    t(
      '主动移动并完成游戏，按累计游玩天数解锁。每张地图 50 秒起，可通过技能加时。',
      'Move and finish rounds to earn active days. Each map starts with 50 seconds. Skills can extend it.',
    ),
  )
  const labels = en
    ? ['Eight rings', 'Rail yard', 'Triple spiral', 'Four islands', 'Sine wave']
    : ['八重环', '平行航道', '三臂星旋', '四方群岛', '潮汐曲线']
  ;[1, 2, 3, 7, 14].forEach((d, i) => {
    const ok = (profile.voyage?.days || 0) >= d
    btn(
      (ok ? (profile.voyage.secrets & (1 << i) ? '✓ ' : '▶ ') : '🔒 ') +
        labels[i] +
        ' · ' +
        d +
        t(' 天', ' days'),
      () => start(101 + i * 10, false, 0, false, false, 'rift'),
    ).disabled = !ok
  })
  btn(t('返回', 'Back'), arcade)
}
function book() {
  dialog('book', t('技能联动', 'Skill combos'))
  node(
    'p',
    t(
      '闯关或无尽远征中集齐配对技能，自动激活联动。',
      'Pair upgrades in Tour or Endless for an automatic combo.',
    ),
  )
  const paths = [
    t('黑洞吸附', 'Gravity'),
    t('极速冲刺', 'Speed'),
    t('时空控制', 'Time'),
    t('巨型成长', 'Growth'),
    t('连击爆分', 'Combos'),
    t('卫星与采集', 'Collectors'),
  ]
  const builds = [
    [0, 9],
    [1, 5],
    [2, 10],
    [3, 6],
    [4, 11],
    [8, 7],
  ]
  builds.forEach((group, k) => {
    node('p', paths[k])
    group.forEach((i) => {
      const [a, b] = pairs[i]
      const box = node('div', '', card, 'pair')
      node(
        'strong',
        ((profile.voyage?.mask || 0) & (1 << i) ? '✓ ' : '') + links[i],
        box,
      )
      node('small', skills[a], box)
      node('small', skills[b], box)
    })
  })
  btn(t('返回', 'Back'), arcade, true)
}
function menu() {
  match = null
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
  btn(t('我的星球', 'Planet'), () => planet(), false, row)
  btn(t('🏁 90 秒人机竞速 · 十五张地图', '🏁 90s CPU race · 15 maps'), races)
  btn(
    t('∞  无尽远征 · 生存 · 首领试炼', '∞  Endless · Survival · Boss trials'),
    arcade,
  ).id = 'expeditions'
  const f = festival(day())
  const invite = btn(
    '✦ ' + t('追星行动', 'Star Hunt') + ' · ' + themes[f.theme] + ' · 45s',
    huntLobby,
  )
  invite.id = 'hunt'
  invite.className = 'festival theme' + f.theme
  growth()
  btn(
    (profile.nickname || 'MOMO') + ' · ' + t('赛季与战绩', 'Season & stats'),
    stats,
  ).id = 'stats'
  if (profile.daily === day())
    node('small', t('今日最佳 ', 'Daily best ') + profile.best)
  const link = node('a', t('玩法攻略', 'How to play')) as HTMLAnchorElement
  link.href = '../guide/cosmos/index.html'
  const atlas = node('a', t('关卡地图', 'Level atlas')) as HTMLAnchorElement
  atlas.href = '../pocket-cosmos/worlds/'
  atlas.style.cssText = 'display:inline-block;padding:4px 10px;font-size:13px'
  link.style.cssText =
    'display:inline-block;padding:4px 12px;margin-top:12px;font-size:13px'
  const trailer = node('a', t('观看预告', 'Watch trailer')) as HTMLAnchorElement
  trailer.href = '../pocket-cosmos/index.html'
  trailer.style.cssText = link.style.cssText
}
function levels() {
  dialog('levels', t('星际旅程', 'Star tour'))
  for (let j = 0; j < 15; j++) {
    node('p', region(j * 10 + 1))
    const grid = node('div', '', card, 'grid')
    for (let i = 1 + 10 * j; i <= 10 + j * 10; i++)
      btn(
        String(i) +
          (profile.stars[i] ? ' ★' : i >= 60 && i % 10 === 0 ? ' ♛' : ''),
        () => start(i),
        false,
        grid,
      ).disabled = i > profile.level
  }
  btn(t('返回', 'Back'), menu)
}
function planet(focus = -1) {
  dialog('planet', t('墨墨的星球', 'MOMO’s planet'))
  const canvas = node('canvas', '', card, 'planet') as HTMLCanvasElement
  canvas.setAttribute(
    'aria-label',
    t('拖动或按方向键旋转星球', 'Drag or use arrows to rotate'),
  )
  globe(canvas, profile.built, focus)
  const build = ['🌳', '🛰️', '🏙️']
  const n = profile.built.reduce((a: number, b: number) => a + b, 0)
  node(
    'small',
    t(
      '拖动星球旋转 · 吞噬物体获取材料',
      'Drag to rotate · Swallow objects for materials',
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
        planet(i)
      },
    ).disabled = max || profile.stock[i] < cost
  }
  btn(t('外观图鉴', 'Skin collection') + ' · ' + n + '/18', skins)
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
  node(
    'p',
    region(w.level) +
      ' · ' +
      w.progress +
      (w.race
        ? ' vs CPU ' + w.opponent.count
        : '/' + (w.duel ? w.maxHP : w.goal)),
  )
  node('small', rules[w.biome])
  if (w.hunt)
    node(
      'small',
      t(
        '倒计时结束时收集至少 16 颗星。',
        'Have at least 16 stars when time runs out.',
      ),
    )
  for (const [i, v] of w.power.entries())
    if (v) node('small', skills[i] + ' ×' + v)
  for (const i of w.links) node('small', '✦ ' + links[i])
  btn(t('继续', 'Resume'), resume, true)
  btn(
    t('画质 · ', 'Graphics · ') +
      (lite ? t('省电 2D', 'Lite 2D') : t('自动', 'Auto')),
    () => {
      lite = !lite
      save('cosmos_lite', lite)
      if (!lite) initView()
      $('city').hidden = lite || !render
      resize()
      draw(0)
      state = 'run'
      pause()
    },
  ).id = 'quality'
  btn(t('放弃本局', 'Abandon round'), menu)
}
$('pause').onclick = pause
let lite = !!read('cosmos_lite', false)
function initView() {
  if (lite) {
    $('city').hidden = true
    return
  }
  if (!render && (window as any).THREE) $('city').hidden = false
  if (!render && !$('city').hidden && (window as any).THREE)
    try {
      render = city($('city') as HTMLCanvasElement)
    } catch {
      $('city').hidden = true
    }
}
document
  .querySelector('script[src*="three.min.js"]')
  ?.addEventListener('load', () => {
    if (state === 'run') initView()
  })
let coaching = false,
  moved = false
function missionText() {
  const m = w.mission
  if (!m) return ''
  const label =
    m.type === 'combo'
      ? t('连击纪录', 'Best combo')
      : m.type === 'dash'
        ? t('冲刺吞噬', 'Dash bites')
        : t('吞噬建筑', 'Buildings')
  return (
    (w.bonus ? '✓ ' : '◇ ') +
    label +
    ' ' +
    m.value +
    '/' +
    m.goal +
    '  ★ +' +
    m.reward
  )
}
function coach(x: number, y: number) {
  if (w.rank === 0) {
    const gem = w.objects.reduce<(typeof w.objects)[number] | null>(
      (best, o) =>
        o.sink || o.k !== 0
          ? best
          : !best ||
              Math.hypot(o.x - w.x, o.z - w.z) <
                Math.hypot(best.x - w.x, best.z - w.z)
            ? o
            : best,
      null,
    )
    if (gem) {
      const u = (gem.x - w.x) * zoom,
        v = (gem.z - w.z) * zoom * 0.8
      const scale = Math.min(
        1,
        (x - 20) / Math.max(1, Math.abs(u)),
        (y - 20) / Math.max(1, Math.abs(v)),
      )
      ctx.save()
      ctx.translate(x + u * scale, y + v * scale)
      ctx.beginPath()
      ctx.arc(
        0,
        0,
        15 + (reduced.matches ? 0 : 2 * Math.sin(w.elapsed * 5)),
        0,
        Math.PI * 2,
      )
      ctx.strokeStyle = '#102349'
      ctx.lineWidth = 6
      ctx.stroke()
      ctx.strokeStyle = '#fff68b'
      ctx.lineWidth = 3
      ctx.stroke()
      ctx.restore()
    }
    $('note').textContent =
      t('拖动或按方向键 · 追黄圈进化 ', 'Drag or use arrows · Follow rings ') +
      w.count +
      '/8'
  } else if (w.rank === 1 && w.cool <= 0 && w.dashBites === 0) {
    $('note').textContent = t(
      '对准一排目标，点冲刺或按空格',
      'Aim along a row. Tap Dash or Space.',
    )
  }
}
function start(
  level: number,
  daily = false,
  challenge = 0,
  race = false,
  hunt = false,
  expedition: Expedition = '',
  vs: Match | null = null,
) {
  match = vs
  $('city').style.visibility = 'visible'
  w = new World(
    level,
    vs?.seed ?? (daily || hunt ? day() : level * 6079),
    daily,
    race,
    hunt,
  )
  if (expedition) w.configure(expedition)
  // Shuffle skill offers without changing the map or the competitive replay seed.
  if (w.advanced && !w.duel) {
    const deck = Number(params.get('deck'))
    w.shuffle(
      challenge
        ? Number.isSafeInteger(deck) && deck >= 0 && deck < 1000000
          ? deck
          : 0
        : Math.floor(Math.random() * 1000000),
    )
  }
  measured = false
  runMillis = frames = 0
  commands = []
  tickBudget = 0
  pendingBoost = 0
  pendingSkill = -1
  reel.length = 0
  target = challenge
  moved = false
  coaching =
    level === 1 &&
    !expedition &&
    !race &&
    !daily &&
    !profile.stars[1] &&
    !read('cosmos_coached', false)
  initView()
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
  event('game_start', { map_seed: w.seed, guided: +coaching })

  if (w.expedition) event('expedition_start')
  if (w.hunt && !match) event('hunt_start', { theme: festival(w.seed).theme })
  recordPlay()
  pop(470)
}
function finish() {
  if (match) {
    passResult(match)
    return
  }
  const won = w.endless
    ? w.wave > 1
    : w.race
      ? w.count > w.opponent.count
      : w.cleared
  if (
    won &&
    !w.expedition &&
    !w.hunt &&
    !w.race &&
    !w.daily &&
    w.level <= profile.level
  ) {
    profile.stars[w.level] = true
    profile.level = Math.max(profile.level, Math.min(150, w.level + 1))
  }
  if (w.daily) {
    profile.best = Math.max(
      w.score,
      profile.daily === w.seed ? profile.best : 0,
    )
    profile.daily = w.seed
  }
  const hadComet = profile.comet,
    hadEclipse = profile.eclipse
  const extra =
    w.hunt && won && day() === w.seed ? rewardHunt(profile, w.seed) : 0
  if (w.hunt)
    event('hunt_end', { stars: w.stars, first_win: +!!extra, success: +won })
  if (w.hunt && won) event('hunt_win')
  if (extra) event('hunt_first_win', { streak: profile.hunt.streak })
  const prior = available(profile)
  const oldDays = profile.voyage?.days || 0
  logVoyage(profile, day(), w, moved)
  if (profile.voyage.days > oldDays)
    event('voyage_day', { active_days: profile.voyage.days })
  const points = record(profile, day(), w, won)
  if (w.daily) dailyRun = { day: w.seed, steps: commands }
  profile.plays++
  const earned = settle(profile, day(), w.total, w.best, won)
  const gains = w.inventory.map((v) =>
    Math.floor(v * (1 + 0.5 * w.power[7] + (w.linked(7) ? 0.5 : 0))),
  )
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
  if (w.expedition) event('expedition_end', { wave: w.wave, success: +won })
  event('game_end', {
    score: w.score,
    items: w.total,
    wave: w.wave,
    links: w.links.length,
    ...(w.race ? { cpu_items: w.opponent.count } : {}),
    seconds: Math.round(w.elapsed),
    success: +won,
  })
  dialog(
    'end',
    w.expedition
      ? trips[w.expedition] +
          (w.endless
            ? ' · ' + t('第 ', 'Wave ') + w.wave
            : won
              ? ' ✓'
              : t(' · 未通过', ' · Try again'))
      : w.hunt
        ? won
          ? t('追星成功', 'Star hunt won')
          : t('追星结束', 'Hunt complete')
        : w.race
          ? won
            ? t('竞速获胜', 'Race won')
            : w.count === w.opponent.count
              ? t('平局', 'Draw')
              : t('电脑获胜', 'CPU wins')
          : won
            ? t('星际征服者', 'World devoured')
            : t('旅程结算', 'Round complete'),
  )
  node(
    'p',
    '★ ' +
      w.score +
      '  ·  ' +
      w.progress +
      (w.race
        ? ' vs CPU ' + w.opponent.count
        : '/' + (w.duel ? w.maxHP : w.goal)) +
      '  ·  ' +
      t('连击 ', 'Combo ') +
      w.best,
  )
  node('p', '🌱 +' + gains[0] + '   ⚙️ +' + gains[1] + '   🏙 +' + gains[2])
  node('small', '+' + earned + ' XP  ·  LV ' + rank(profile.xp))
  node('small', t('赛季积分 +', 'Season points +') + points)
  const newSkins = available(profile).filter(
    (ok, i) => i >= 12 && ok && !prior[i],
  ).length
  if (newSkins) {
    node(
      'small',
      t('新外观 +', 'New skins +') +
        newSkins +
        t(' · 前往图鉴穿戴', ' · Equip in Skins'),
    )
    event('skin_earned', { amount: newSkins })
  }
  if (w.hunt) {
    if (extra) node('p', t('今日首胜 +', 'First win +') + extra + ' XP')
    if (day() !== w.seed)
      node(
        'small',
        t(
          '日期已更新，本局不计今日首胜',
          'UTC day changed. Start a fresh hunt for today’s reward.',
        ),
      )
    if (!hadComet && profile.comet)
      node('p', t('解锁流星皮肤！', 'Comet unlocked!'))
    if (!hadEclipse && profile.eclipse)
      node('p', t('解锁月蚀皮肤！', 'Eclipse unlocked!'))
    btn(t('赛季进度', 'Season progress'), huntLobby, true)
  }
  if (w.links.length)
    node(
      'small',
      '✦ ' + w.links.map((i) => links[i].split(' · ')[0]).join(' + '),
    )
  if (w.endless) node('p', t('累计吞噬 ', 'Total bites ') + w.total)
  if (w.mission) node('small', missionText())
  if (target) event('challenge_result', { success: +(w.score > target) })
  if (target)
    node(
      'p',
      w.score > target
        ? t('挑战成功', 'Challenge won')
        : t('挑战目标 ', 'Beat ') + target,
    )
  if (!durable) node('small', t('存档不可用', 'Storage unavailable'))
  if (
    won &&
    !w.expedition &&
    !w.hunt &&
    !w.race &&
    !w.daily &&
    w.level < 150 &&
    profile.level > w.level
  )
    btn(t('下一关', 'Next level'), () => start(w.level + 1), true)
  btn(t('再玩一次', 'Replay'), () => {
    event('game_restart')
    if (w.expedition) {
      start(w.endless ? 1 : w.level, false, 0, false, false, w.expedition)
      return
    }
    if (w.hunt) {
      if (w.seed !== day()) huntLobby()
      else start(w.level, false, 0, false, true)
      return
    }
    start(w.level, w.daily, w.daily && w.seed !== day() ? 0 : target, w.race)
  })
  btn(t('精彩回放', 'Watch highlights'), playback).id = 'highlights'
  btn(t('保存战绩海报', 'Save score poster'), poster).id = 'poster'
  if (w.score > 0 && !w.hunt && !w.expedition) {
    const link = new URL(location.href)
    link.hash = ''
    link.search = ''
    link.searchParams.set('via', 'friend')
    link.searchParams.set('stage', String(w.level))
    if (w.advanced) link.searchParams.set('deck', String(w.deck))
    if (w.race) link.searchParams.set('race', '1')
    if (w.daily) link.searchParams.set('daily', String(w.seed))
    link.searchParams.set('beat', String(w.score))
    const text =
      region(w.level) +
      ' · ' +
      w.score +
      t(' 分，来超越我！', ' points. Can you beat me?')
    if (navigator.share)
      btn(t('发起好友挑战', 'Challenge a friend'), async () => {
        try {
          await navigator.share({
            title: t('吞噬宇宙', 'Pocket Cosmos'),
            text,
            url: link.href,
          })
          event('challenge_share')
        } catch (error) {
          if ((error as Error).name !== 'AbortError')
            prompt(t('复制链接', 'Copy link'), link.href)
        }
      }).id = 'share'
    btn(t('复制挑战链接', 'Copy challenge link'), async () => {
      try {
        await navigator.clipboard.writeText(link.href)
        event('challenge_copy')
        node('small', t('已复制', 'Copied'))
      } catch {
        prompt(t('复制链接', 'Copy link'), link.href)
      }
    }).id = 'copyChallenge'
  }
  const row = node('div', '', card, 'row')
  btn(t('建设星球', 'Build planet'), () => planet(), false, row)
  btn(t('任务', 'Tasks'), tasks, false, row)
  btn(t('主页', 'Home'), menu, false, row)
}
function resize() {
  width = field.clientWidth
  height = field.clientHeight
  const d = lite ? 1 : Math.min(1.6, devicePixelRatio)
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
  if (render && !lite)
    try {
      render(w, width, height, zoom, rings[profile.skin])
    } catch {
      render = null
      $('city').hidden = true
    }
  if (!render || lite) {
    ctx.fillStyle = [
      '#418b80',
      '#353763',
      '#f5c880',
      '#a5d6f7',
      '#583d59',
      '#16758f',
      '#719447',
      '#42387d',
      '#393273',
      '#59204e',
      '#183f4e',
      '#30365d',
      '#163148',
      '#492556',
      '#632247',
    ][w.biome]
    ctx.fillRect(
      x - w.x * zoom,
      y - w.z * zoom * 0.8,
      1024 * zoom,
      1024 * zoom * 0.8,
    )
    if (w.biome >= 2) {
      ctx.fillStyle = [
        '',
        '',
        '#199fc1',
        '#6aadda',
        w.erupting ? '#ff6332' : '#962f31',
        '#104867',
        '#ad8c42',
        '#704aff',
        '#181535',
        '#380f40',
        '#167c86',
        '#625caa',
        '#148575',
        '#7b54a7',
        '#d9656f',
      ][w.biome]
      for (let i = 0; i <= 8; i++) {
        ctx.fillRect(
          x + (128 * i - w.x - 7) * zoom,
          y - w.z * zoom * 0.8,
          14 * zoom,
          1024 * zoom * 0.8,
        )
        ctx.fillRect(
          x - w.x * zoom,
          y + (128 * i - w.z - 7) * zoom * 0.8,
          1024 * zoom,
          14 * zoom * 0.8,
        )
      }
    }
    for (const o of w.objects) {
      if (o.sink >= 1) continue
      const pos = o.sink ? capture(o, w) : o,
        u = x + (pos.x - w.x) * zoom,
        v = y + (pos.z - w.z) * zoom * 0.8
      if (u < -30 || u > width + 30 || v < -30 || v > height + 30) continue
      ctx.font =
        Math.ceil((10 + o.k * 5) * zoom * (1 - o.sink)) + 'px system-ui'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(
        [
          '⭐',
          [
            '🌳',
            '🌲',
            '🌴',
            '🎄',
            '🍁',
            '🐠',
            '🌿',
            '⚡',
            '☄️',
            '✨',
            '💎',
            '⚡',
            '🌱',
            '🌀',
            '🌟',
          ][w.biome],
          w.biome >= 8 ? '🚀' : '🚙',
          w.biome >= 8 ? '🛰️' : '🏠',
          [
            '🏢',
            '🏢',
            '🗼',
            '💎',
            '🌋',
            '🪸',
            '🦕',
            '🛸',
            '🪐',
            '☀️',
            '🔮',
            '🌩',
            '🌌',
            '🌪',
            '🌇',
          ][w.biome],
        ][o.k],
        u,
        v,
      )
    }
  }
  ctx.save()
  if (w.race) {
    const bot = w.opponent,
      bx = x + (bot.x - w.x) * zoom,
      by = y + (bot.z - w.z) * zoom * 0.8,
      br = bot.radius * zoom
    ctx.save()
    ctx.translate(bx, by)
    ctx.scale(1, 0.8)
    circle(0, 0, br * 1.1, '#ff576c')
    circle(0, 0, br, '#471334')
    for (const i of [-1, 1]) circle(i * br * 0.34, 0, br * 0.15, '#ffbd72')
    ctx.restore()
  }
  ctx.translate(x, y)
  aura(ctx, w, r, color, reduced.matches)
  const squeeze = reduced.matches ? 0 : Math.min(0.13, burst * 0.22)
  ctx.scale(1 + squeeze, 0.8 * (1 - squeeze))

  ctx.shadowColor = color
  ctx.shadowBlur = 14
  circle(0, 0, r * 1.1, color)
  ctx.shadowBlur = 0
  const core = ctx.createRadialGradient(-r * 0.25, -r * 0.52, 0, 0, 0, r)
  core.addColorStop(0, '#6742a2')
  core.addColorStop(0.53, '#271956')
  core.addColorStop(1, '#0b0826')
  ctx.fillStyle = core
  ctx.beginPath()
  ctx.arc(0, 0, r, 0, 7)
  ctx.fill()
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 2
    ctx.beginPath()
    const a = (reduced.matches ? 0 : w.elapsed * 3) + i * 2.09
    ctx.arc(0, 0, r * 1.16, a, a + 1)
    ctx.stroke()
  }
  dress(ctx, profile.skin, r, color, reduced.matches ? 0 : w.elapsed)
  for (const i of [-1, 1]) {
    if (w.dash > 0 || w.elapsed % 4.3 < 0.11) {
      ctx.beginPath()
      ctx.moveTo(r * 0.2 * i, 0)
      ctx.lineTo(r * 0.36 * i, -r * 0.18)
      ctx.lineTo(r * 0.5 * i, 0)
      ctx.stroke()
    } else {
      circle(r * 0.33 * i, -0.1 * r, r * 0.185, 'white')
      circle(
        r * 0.33 * i + w.vx * 0.0005 * r,
        -0.09 * r + w.vz * 0.0005 * r,
        r * 0.105,
        '#1a143b',
      )
    }
    if (w.dash <= 0)
      circle(r * 0.33 * i - 0.045 * r, -0.145 * r, r * 0.04, 'white')
    circle(r * 0.52 * i, r * 0.18, r * 0.08, '#ff7e97')
  }
  ctx.beginPath()
  if (w.impact > 0) circle(0, r * 0.27, r * 0.18, '#ff92af')
  else ctx.arc(0, r * 0.1, r * (w.chain > 8 ? 0.32 : 0.17), 0, Math.PI)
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
  if (w.impact > 0 && !reduced.matches) {
    const strength = w.impact / 0.22
    ctx.save()
    ctx.translate(x, y)
    ctx.globalAlpha = Math.min(1, strength * 2)
    for (let i = 0; i < 14; i++) {
      const a = 2.4 * i + strength,
        dist = r * 1.12 + (1 - strength) * (18 + i * 2)
      ctx.save()
      ctx.translate(Math.sin(a) * dist, Math.cos(a) * dist * 0.8)
      ctx.rotate(a + strength * 4)
      ctx.fillStyle = ['#ffd087', '#ff8769', '#a2f6ff'][i % 3]
      ctx.fillRect(-3, -2, 7, 4)
      ctx.restore()
    }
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
  if (w.race)
    circle(
      17 + w.opponent.x * 0.064,
      height - 83 + w.opponent.z * 0.064,
      4,
      '#ff546d',
    )
  spectacle(ctx, w, x, y, zoom, reduced.matches)
  const quota = w.duel ? w.maxHP : w.goal
  $('count').textContent =
    (w.endless
      ? '∞ ' + w.wave + ' · '
      : w.escape
        ? '♥' + w.hearts + ' · '
        : w.hunt
          ? '✦ '
          : '◉ ') +
    w.progress +
    (w.race ? '  CPU ' + w.opponent.count : '/' + (w.duel ? w.maxHP : w.goal))
  $('clock').textContent = '⏱ ' + Math.ceil(w.time)
  $('points').textContent = '★ ' + w.score
  const bar = $('bar') as HTMLProgressElement
  bar.max = w.race ? Math.max(1, w.count + w.opponent.count) : quota
  bar.value = w.progress
  $('note').textContent =
    w.elapsed < 5
      ? t('拖动移动 · 先找彩色星尘', 'Drag to move · Eat colorful gems')
      : w.chain >= 3
        ? '🔥 ×' + w.chain + '    ' + ['🌳', '🚙', '🏠', '🏢', '🌌'][stageMark]
        : w.cleared
          ? t('目标达成 · 继续冲分', 'Goal reached · Keep scoring')
          : t('下一目标 ', 'Next ') +
            ['🌳', '🚙', '🏠', '🏢', '🌌'][
              [8, 13, 23, 40, Infinity].findIndex(
                (k) => k > w.radius + w.power[3] * 4,
              )
            ]
  const gap = target - w.score
  const chase = target
    ? gap < 0
      ? t('领先 ', 'Ahead by ') + -gap
      : t('超越还需 ', 'To win +') + (gap + 1)
    : ''
  $('mission').textContent = [w.fighting ? '' : missionText(), chase]
    .filter(Boolean)
    .join(' · ')
  if (coaching && state === 'run' && w.rank < 2) coach(x, y)
  if (w.race && w.elapsed < 5)
    $('note').textContent = t(
      '红点是对手 · 比拼吞噬数量',
      'Red dot = CPU · Most items wins',
    )
  else if (w.biome >= 2 && w.elapsed < 6) $('note').textContent = rules[w.biome]
  else if (w.biome === 4 && w.erupting)
    $('note').textContent =
      w.heat > 0 ? t('减速！立即冲刺', 'Slowed! Dash now') : rules[4]
  else if (w.biome === 2)
    $('note').textContent = (w.flow > 0 ? '🌊 →' : '← 🌊') + '   🔥 ×' + w.chain
  else if (w.race && w.count >= w.goal)
    $('note').textContent = t(
      '冲刺争夺剩余目标',
      'Dash for the remaining items',
    )
  if (w.biome === 6 && w.elapsed > 6 && w.elapsed % 8 < 3)
    $('note').textContent = t('强引力爆发', 'Magnet surge')
  if (w.biome === 9 && w.elapsed % 10 >= 6) $('note').textContent = rules[9]
  if (
    w.advanced &&
    !w.expedition &&
    w.count >= 700 &&
    !w.fighting &&
    !w.cleared
  )
    $('note').textContent = t(
      '引力增强 · 扫清边缘',
      'Extra pull · Sweep the edges',
    )
  if (w.escape || w.endless || w.rift) {
    $('note').textContent = w.rift
      ? trips.rift + ' · ' + region(w.level)
      : w.escape
        ? t('避开红圈 · 冲刺免伤', 'Dodge red zones · Dash to shield')
        : t('第 ', 'Wave ') + w.wave + ' · ' + region(w.level)
    if (w.surge >= 0)
      $('mission').textContent =
        [
          t('引力风暴', 'Gravity storm'),
          t('彗星加速', 'Comet speed'),
          t('双倍得分', 'Double score'),
        ][w.surge] +
        ' · ' +
        Math.ceil(w.surgeEnd - w.elapsed) +
        's'
  }
  if (w.fighting) {
    const b = w.boss,
      u = x + (b.x - w.x) * zoom,
      v = y + (b.z - w.z) * zoom * 0.8,
      size = 50 * zoom
    guardian(ctx, u, v, size, w, reduced.matches)
    circle(17 + b.x * 0.064, height - 83 + b.z * 0.064, 5, '#ff6247')
    $('note').textContent =
      bosses[w.bossIndex] + (w.enraged ? ' Ⅱ ' : ' Ⅰ ') + '♥'.repeat(b.hp)
    $('mission').textContent = t(
      '冲刺撞首领 · 远离红圈',
      'Dash into the boss · Avoid red zones',
    )
  }
  if (w.hunt) {
    comet(ctx, w, x, y, zoom, reduced.matches)
    if (match)
      $('mission').textContent =
        match.first === undefined ? 'P1' : 'P2 · P1 ★ ' + match.first
    const cycle = w.elapsed % 9
    $('note').textContent =
      (w.cleared ? '✓ ' : '') +
      (w.doubled
        ? t('粉星双倍 ', 'Pink stars ×2 · ')
        : t('追金星 · 双倍倒计时 ', 'Follow ★ · Double in ')) +
      Math.ceil((w.doubled ? 9 : 6) - cycle) +
      's'
    circle(
      17 + w.beacon.x * 0.064,
      height - 83 + w.beacon.z * 0.064,
      3,
      w.doubled ? '#ff80d7' : '#ffe667',
    )
  }
  $('bank').hidden =
    !w.endless && (!!w.expedition || w.hunt || w.race || w.daily || !w.cleared)
  $('dash').textContent =
    w.cool > 0 ? '⚡ ' + Math.ceil(w.cool) : t('⚡ 冲刺', '⚡ Dash')
}
// Sample visual state only. Playback never runs physics, events or settlement.
function sample() {
  const {
    x,
    z,
    vx,
    vz,
    dash,
    cool,
    elapsed,
    radius,
    count,
    time,
    score,
    impact,
    heat,
    chain,
  } = w
  return {
    x,
    z,
    vx,
    vz,
    dash,
    cool,
    elapsed,
    radius,
    count,
    time,
    score,
    impact,
    heat,
    chain,
    zoom,
    stageMark,
    stars: w.stars,
    beacon: { ...w.beacon },
    best: w.best,
    dashBites: w.dashBites,
    bonus: w.bonus,
    inventory: w.inventory.slice(),
    boss: { ...w.boss },
    hazard: { ...w.hazard },
    hearts: w.hearts,
    surge: w.surge,
    surgeEnd: w.surgeEnd,
    evolution: w.evolution,
    opponent: { ...w.opponent },
    power: w.power.slice(),
    sink: Float32Array.from(w.objects, (o) => o.sink),
  }
}
const reel: ReturnType<typeof sample>[] = []
let leaveReplay: (() => void) | null = null
function playback() {
  if (state !== 'end' || !reel.length) return
  const final = w,
    oldZoom = zoom,
    oldMark = stageMark
  w = Object.assign(Object.create(World.prototype), final, {
    objects: final.objects.map((o) => ({ ...o })),
  })
  state = 'replay'
  panel.hidden = true
  hud.hidden = false
  burst = 0
  const begin = performance.now()
  let index = 0
  leaveReplay = () => {
    w = final
    zoom = oldZoom
    stageMark = oldMark
    panel.hidden = false
    hud.hidden = true
    state = 'end'
    leaveReplay = null
    $('dash').textContent = t('⚡ 冲刺', '⚡ Dash')
  }
  const stopThisReplay = leaveReplay
  function play(now: number) {
    if (leaveReplay !== stopThisReplay) return
    const time = reel[0].elapsed + (now - begin) / 1000
    while (index + 1 < reel.length && reel[index + 1].elapsed <= time) index++
    const f = reel[index]
    Object.assign(w, f)
    zoom = f.zoom
    stageMark = f.stageMark
    for (let i = 0; i < w.objects.length; i++) w.objects[i].sink = f.sink[i]
    draw(0)
    $('bank').hidden = true
    $('dash').textContent = t('退出回放', 'Exit replay')
    if (time > f.elapsed + 0.25 && index === reel.length - 1) stopThisReplay()
    else requestAnimationFrame(play)
  }
  requestAnimationFrame(play)
}

let commands: number[][] = [],
  tickBudget = 0,
  pendingBoost = 0,
  pendingSkill = -1
function boost() {
  if (w.cool <= 0) pop(150, 'dash')
  if (w.daily) pendingBoost = 1
  else w.boost()
}
let measured = false,
  runMillis = 0,
  frames = 0
function frame(now: number) {
  requestAnimationFrame(frame)
  if (state !== 'run') return
  if (!measured && now > previous && !document.hidden) {
    runMillis += now - previous
    frames++
    if (runMillis >= 5000) {
      measured = true
      const fps = Math.round((frames * 1000) / runMillis)
      event('frame_sample', { fps, renderer: lite || !render ? '2d' : 'webgl' })
      if (fps < 30) event('frame_slow')
    }
  }
  const dt = limit((now - previous) / 1000, 0, 0.1)
  previous = now
  const key = (a: string, b: string) => +(keys.has(a) || keys.has(b))
  const x = dx + key('ArrowRight', 'KeyD') - key('ArrowLeft', 'KeyA'),
    z = dz + key('ArrowDown', 'KeyS') - key('ArrowUp', 'KeyW'),
    len = Math.max(1, Math.hypot(x, z))
  if (!moved && (x || z)) {
    moved = true
    event('active_move', { seconds: Math.round(w.elapsed), guided: +coaching })
  }
  const oldStars = w.stars,
    oldBonus = w.bonus
  const hp = w.boss.hp,
    before = w.count,
    oldScore = w.score
  if (w.daily) {
    tickBudget += dt
    while (tickBudget >= 1 / 30 && !w.done && !w.choices.length) {
      const u = Math.round((100 * x) / len),
        v = Math.round((100 * z) / len),
        d = Math.max(100, Math.hypot(u, v))
      commands.push([u, v, pendingBoost, pendingSkill])
      if (pendingBoost) w.boost()
      pendingBoost = 0
      pendingSkill = -1
      w.step(1 / 30, u / d, v / d)
      tickBudget -= 1 / 30
      if (commands.length === 1800) w.time = 0
    }
  } else w.step(dt, x / len, z / len)
  if (w.stars > oldStars) pop(w.doubled ? 960 : 730, 'evolve')
  if (w.bonus && !oldBonus) {
    event('mission_complete', { mission_type: w.mission?.type })
    pop(760, 'evolve')
  }
  if (w.boss.hp < hp) {
    pop(110, 'boss')
    event('guardian_hit', { remaining: w.boss.hp })
  }
  const kick = reduced.matches || lite ? 0 : w.impact * 11
  $('space').style.transform = kick
    ? 'translate(' +
      kick * Math.sin(now * 0.08) +
      'px,' +
      kick * Math.cos(now * 0.06) +
      'px)'
    : ''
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
    const item = w.objects.find((o) => o.sink > 0 && o.sink < 0.002 && !o.rival)
    pop(
      330 + Math.min(15, w.chain) * 27,
      ['gem', 'wood', 'metal', 'crush', 'crush'][item?.k ?? 0],
    )
  }
  draw(dt)
  if (
    !reel.length ||
    w.elapsed - reel[reel.length - 1].elapsed >= 0.06 ||
    w.done
  ) {
    reel.push(sample())
    while (w.elapsed - reel[0].elapsed > 8) reel.shift()
  }
  if (w.endless && w.cleared) {
    event('wave_clear', { wave: w.wave })
    w = w.nextWave()
    reel.length = 0
    burst = delta = stageMark = 0
    pop(810, 'evolve')
  } else if (w.done) finish()
  else if (w.choices.length) {
    dialog('pick', t('选择进化', 'Choose evolution'))
    node(
      'small',
      t('进化等级 ', 'Evolution ') +
        w.rank +
        ' · ' +
        t('计时已暂停', 'Clock paused'),
    )
    for (const i of w.choices) {
      const pair = pairs.findIndex(
        (pair) =>
          pair.includes(i) && !w.power[i] && pair.some((k) => w.power[k]),
      )
      const pick = btn(skills[i], () => {
        if (w.daily) pendingSkill = i
        w.choose(i)
        if (pair >= 0) event('skill_combo', { combo_id: pair })
        if (coaching && w.rank === 1) {
          save('cosmos_coached', true)
          event('tutorial_complete', { seconds: Math.round(w.elapsed) })
        }
        event('skill_pick', { skill: i, seconds: Math.round(w.elapsed) })
        pop(940, 'evolve')
        resume()
      })
      if (pair >= 0) {
        pick.className = 'combo'
        node('small', '✦ ' + links[pair], pick)
      }
    }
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
  const distance = Math.hypot(dx, dz)
  if (distance < 0.1) {
    dx = dz = 0
    return
  }
  if (distance > 1.7) {
    anchor[0] += 32 * dx * (1 - 1.7 / distance)
    anchor[1] += 32 * dz * (1 - 1.7 / distance)
  }
  const len = Math.max(1, distance)
  dx /= len
  dz /= len
}
field.onpointercancel = stop
field.onlostpointercapture = (e) => {
  if (touch === e.pointerId) stop()
}
$('bank').textContent = t('结算', 'Bank run')
$('bank').onclick = () => {
  if (
    state === 'run' &&
    (w.endless ||
      (!w.expedition && !w.hunt && !w.race && !w.daily && w.cleared))
  )
    finish()
}
$('dash').onclick = () => {
  if (leaveReplay) {
    leaveReplay()
    return
  }
  if (state === 'run') boost()
}
window.onkeydown = (e) => {
  if (e.code === 'Escape') {
    if (leaveReplay) {
      leaveReplay()
      return
    }
    if (state === 'pause') resume()
    else pause()
    return
  }
  if (state !== 'run') return
  if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault()
  if (e.code === 'Space') boost()
  keys.add(e.code)
}
window.onkeyup = (e) => keys.delete(e.code)
window.onblur = pause
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause()
})
const level = Number(params.get('stage')),
  beat = Number(params.get('beat')),
  daily = params.has('daily'),
  race = params.has('race')
if (
  Number.isInteger(level) &&
  level >= 1 &&
  level <= 150 &&
  Number.isInteger(beat) &&
  beat > 0 &&
  beat < 1e7 &&
  (!race || (!daily && level % 10 === 1)) &&
  (!daily || (Number(params.get('daily')) === day() && level === 11))
) {
  dialog('challenge', t('好友挑战', 'Friend challenge'))
  event('challenge_view', {
    level,
    mode: race ? 'race' : daily ? 'daily' : 'tour',
  })
  node('p', region(level) + (race ? ' · CPU' : ' · ' + level) + '   ★ ' + beat)
  btn(
    t('接受挑战', 'Play challenge'),
    () => {
      if (daily && Number(params.get('daily')) !== day()) {
        location.reload()
        return
      }
      event('challenge_accept', {
        level,
        mode: race ? 'race' : daily ? 'daily' : 'tour',
      })
      start(level, daily, beat, race)
    },
    true,
  )
  btn(t('主页', 'Home'), menu)
} else if (
  daily &&
  level === 11 &&
  Number.isInteger(Number(params.get('daily'))) &&
  Number(params.get('daily')) > 0 &&
  Number(params.get('daily')) < day() &&
  Number.isInteger(beat) &&
  beat < 1e7 &&
  beat > 0 &&
  !race
) {
  dialog('expired', t('每日挑战已过期', 'Daily challenge expired'))
  node(
    'p',
    t(
      '今日地图已更新，旧成绩不参与比较。',
      'A new map is ready. Yesterday’s score won’t be compared.',
    ),
  )
  btn(t('玩今日地图', 'Play today’s map'), () => start(11, true), true)
  btn(t('主页', 'Home'), menu)
} else if (
  (channel === 'atlas' || channel === 'clips') &&
  Number.isInteger(level) &&
  level >= 1 &&
  level <= 141 &&
  level % 10 === 1
) {
  dialog('preview', region(level))
  node('p', rules[(level - 1) / 10])
  node(
    'small',
    t('90 秒内比电脑吞噬更多目标。', 'Eat more than the CPU in 90 seconds.'),
  )
  btn(t('开始竞速', 'Start race'), () => start(level, false, 0, true), true)
  btn(t('主页', 'Home'), menu)
} else if (params.get('event') === 'rifts') rifts()
else if (params.get('event') === 'expeditions') arcade()
else if (params.get('event') === 'skills') book()
else if (params.get('event') === 'local') localLobby()
else if (params.get('event') === 'hunt') huntLobby()
else menu()
const readyMs = Math.round(performance.now())
event('menu_ready', { ready_ms: readyMs })
if (readyMs > 2500) event('menu_slow')
requestAnimationFrame(frame)

window.addEventListener('storage', (e) => {
  if (e.key === 'wg_cosmos-v1' && e.newValue) {
    Object.assign(profile, read('cosmos-v1', {}))
    if (state === 'festival') huntLobby()
    if (state === 'tasks') tasks()
    if (state === 'menu') menu()
    if (state === 'planet') planet()
    if (state === 'skins') skins()
  }
})
