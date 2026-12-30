const $ = (s) => document.querySelector(s)
const today = Math.floor(Date.now() / 86400000)
const events = [
  'brand_view',
  'trailer_play',
  'brand_play',
  'game_start',
  'first_swallow',
  'game_end',
  'cosmos_first_play',
  'cosmos_d1',
  'cosmos_d7',
  'active_move',
  'tutorial_complete',
  'mission_complete',
  'challenge_copy',
  'challenge_share',
  'challenge_view',
  'challenge_accept',
  'hunt_start',
  'hunt_end',
  'hunt_win',
  'hunt_first_win',
  'expedition_start',
  'expedition_end',
  'wave_clear',
  'skill_combo',
  'voyage_day',
  'skin_earned',
  'world_preview',
  'game_restart',
  'local_match',
  'menu_ready',
  'menu_slow',
  'frame_sample',
  'frame_slow',
]
const fields = [
  'country',
  'site_lang',
  'game_id',
  'cohort_day',
  'event_name',
  'event_count',
  'channel',
]
function sample() {
  const lines = ['# SYNTHETIC', fields.join(',')]
  for (const [country, lang, channel, age, counts] of [
    [
      'United States',
      'en',
      'shorts',
      10,
      [250, 140, 95, 138, 116, 81, 80, 16, 6],
    ],
    ['Germany', 'en', 'instagram', 4, [100, 68, 49, 64, 55, 43, 40, 6]],
    ['Canada', 'en', 'reddit', 1, [80, 20, 14, 19, 17, 14, 12]],
    ['China', 'zh', 'bilibili', 12, [140, 90, 65, 96, 76, 60, 50, 9, 2]],
  ]) {
    for (const [j, count] of [0.9, 0.31, 0.23, 0.1, 0.06].entries()) {
      lines.push(
        [
          country,
          lang,
          'cosmos',
          '',
          events[9 + j],
          Math.floor(counts[3] * count),
          channel,
        ].join(','),
      )
    }
    counts.forEach((count, i) =>
      lines.push(
        [
          country,
          lang,
          'cosmos',
          i >= 6 ? today - age : '',
          events[i],
          count,
          channel,
        ].join(','),
      ),
    )
  }
  lines.push(
    'United States,en,cosmos,,hunt_start,42,shorts',
    'United States,en,cosmos,,hunt_end,36,shorts',
    'United States,en,cosmos,,hunt_win,24,shorts',
    'United States,en,cosmos,,hunt_first_win,18,shorts',
    'United States,en,cosmos,,expedition_start,25,shorts',
    'United States,en,cosmos,,expedition_end,20,shorts',
    'United States,en,cosmos,,wave_clear,22,shorts',
    'United States,en,cosmos,,skill_combo,14,shorts',
    'United States,en,cosmos,,voyage_day,33,shorts',
    'United States,en,cosmos,,skin_earned,17,shorts',
    'United States,en,cosmos,,world_preview,14,clips',
    'United States,en,cosmos,,game_restart,8,shorts',
    'Canada,en,cosmos,,challenge_view,12,friend',
    'Canada,en,cosmos,,challenge_accept,9,friend',
  )
  return lines.join('\n')
}
function parse(text) {
  const lines = text
    .trim()
    .split(/\r?\n/)
    .filter((l) => l.trim() && !l.startsWith('#'))
  const split = (l) =>
    l
      .split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/)
      .map((v) => v.trim().replace(/^"|"$/g, '').replace(/""/g, '"'))
  const cols = split(lines.shift() || '')
  if (!fields.slice(0, -1).every((c) => cols.includes(c)))
    throw Error('缺少必填表头，请参考示例 CSV。')
  const rows = []
  for (const line of lines) {
    const values = split(line)
    const row = Object.fromEntries(
      fields.map((f) => [f, values[cols.indexOf(f)]]),
    )
    if (row.game_id !== 'cosmos' || !events.includes(row.event_name)) continue
    const count = Number(row.event_count?.replace(/,/g, ''))
    const cohort = Number(row.cohort_day)
    if (
      values.length !== cols.length ||
      !row.event_count ||
      !Number.isSafeInteger(count) ||
      count < 0
    )
      throw Error('事件次数或列数异常。')
    if (
      row.event_name.startsWith('cosmos_') &&
      (!Number.isInteger(cohort) || cohort <= 0 || cohort > today)
    )
      throw Error('缺少有效的首次开局日期编号。')
    rows.push({ ...row, count, cohort, channel: row.channel || 'unknown' })
  }
  if (!rows.length) throw Error('没有找到 cosmos 相关事件。')
  return rows
}
const pct = (a, b) =>
  a > b ? '检查数据' : b ? ((100 * a) / b).toFixed(1) + '%' : '—'
function metrics(rows) {
  const n = (i, minAge = -1) =>
    rows.reduce(
      (s, r) =>
        s +
        (r.event_name === events[i] && (minAge < 0 || today - r.cohort > minAge)
          ? r.count
          : 0),
      0,
    )
  function rate(d) {
    const a = n(d === 1 ? 7 : 8, d),
      b = n(6, d)
    return pct(a, b) + ' (' + a + '/' + b + ')'
  }
  return [
    n(0),
    n(1),
    n(2),
    pct(n(2), n(0)),
    n(3),
    n(4),
    n(5),
    n(6),
    rate(1),
    rate(7),
    n(9),
    pct(n(9), n(3)),
    n(10),
    n(11),
    n(12),
    n(13),
    n(14),
    n(15),
    pct(n(15), n(14)),
    n(16),
    n(17),
    pct(n(17), n(16)),
    n(18),
    pct(n(18), n(17)),
    n(19),
    n(20),
    n(21),
    pct(n(21), n(20)),
    n(22),
    n(23),
    n(24),
    n(25),
    n(26),
    n(27),
    n(28),
    n(29),
    pct(n(30), n(29)),
    n(31),
    pct(n(32), n(31)),
  ]
}
const names = [
  '品牌访问',
  '预告播放',
  '试玩点击',
  '点击率',
  '开局',
  '首次吞噬',
  '结算',
  '首玩',
  'D1',
  'D7',
  '主动移动',
  '移动率',
  '引导完成',
  '奖励完成',
  '复制链接',
  '系统分享',
  '挑战打开',
  '接受挑战',
  '接受率',
  '追星开局',
  '追星结算',
  '追星完局率',
  '追星获胜',
  '追星胜率',
  '追星首胜',
  '探险开局',
  '探险结算',
  '探险完局率',
  '远征过波',
  '技能联动',
  '活跃人天',
  '外观解锁局',
  '短片播放',
  '重开次数',
  '双人赛完赛',
  '入口就绪',
  '超 2.5 秒占比',
  '帧率样本',
  '低于 30 FPS',
]
function add(parent, tag, text) {
  const el = document.createElement(tag)
  el.textContent = text
  parent.append(el)
  return el
}
function table(id, rows, key) {
  const box = $(id)
  box.replaceChildren()
  const t = add(box, 'table', '')
  const byDate = key === 'cohort',
    start = byDate ? 7 : 0
  function line(tag, items) {
    const tr = add(t, 'tr', '')
    items.forEach((s) => add(tr, tag, s))
  }
  line('th', [
    byDate ? '首玩日' : '国家',
    ...names.slice(start, byDate ? 10 : undefined),
  ])
  const groups = new Map()
  for (const r of rows) {
    if (byDate && !r.event_name.startsWith('cosmos_')) continue
    if (!groups.has(r[key])) groups.set(r[key], [])
    groups.get(r[key]).push(r)
  }
  for (const k of [...groups.keys()].sort().reverse()) {
    line('td', [
      byDate ? new Date(k * 86400000).toISOString().slice(0, 10) : k,
      ...metrics(groups.get(k)).slice(start, byDate ? 10 : undefined),
    ])
  }
}
function load(text, demo) {
  $('main').hidden = true
  try {
    const rows = parse(text)
    $('#status').textContent =
      (demo || text.trim().startsWith('# SYNTHETIC')
        ? '模拟数据 · 非真实流量'
        : '已导入 · 文件数据') +
      '　' +
      rows.length +
      ' 条汇总记录'
    const filters = $('#filters')
    filters.replaceChildren()
    const selects = []
    function render() {
      const data = rows.filter((r) =>
        selects.every(([key, s]) => !s.value || r[key] === s.value),
      )
      const cards = $('#cards')
      cards.replaceChildren()
      metrics(data).forEach((v, i) => {
        const el = add(cards, 'article', names[i])
        const [num, base] = String(v).split(' ')
        add(el, 'b', num)
        if (base) add(el, 'small', base)
      })
      table('#markets', data, 'country')
      table('#dates', data, 'cohort')
    }
    for (const [key, label] of [
      ['country', '国家'],
      ['site_lang', '语言'],
      ['channel', '渠道'],
    ]) {
      const s = add(filters, 'select', '')
      s.setAttribute('aria-label', label)
      s.add(new Option('全部' + label, ''))
      for (const v of new Set(rows.map((r) => r[key]))) s.add(new Option(v, v))
      s.onchange = render
      selects.push([key, s])
    }
    render()
    $('main').hidden = false
  } catch (e) {
    $('#status').textContent = '导入失败 · ' + e.message
  }
}
$('#demo').onclick = () => load(sample(), true)
$('input').onchange = async (e) => {
  const file = e.target.files[0]
  if (!file) return
  e.target.value = ''
  await file.text().then(
    (text) => load(text, false),
    () => load('', false),
  )
}
$('#sample').onclick = () => {
  const a = document.createElement('a')
  a.download = 'cosmos-synthetic.csv'
  a.href = URL.createObjectURL(new Blob([sample()], { type: 'text/csv' }))
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
