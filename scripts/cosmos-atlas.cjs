const fs = require('node:fs')
const { World } = require('../cosmos/world.ts')
const worlds = [
  [
    '阳光小镇',
    'Sunny Town',
    '从出生点附近的星尘开始。连续吞下 8 个目标即可第一次进化。',
    'Sweep up the gems near spawn. Your first evolution comes after eight bites.',
  ],
  [
    '霓虹都市',
    'Neon City',
    '先沿路吞小车，体型够大后再折返清理高楼。',
    'Eat cars along the street. Circle back for the towers once you can swallow them.',
  ],
  [
    '热带海岛',
    'Tropical Isles',
    '海流左右摆动，顺流清一排，逆流时再冲刺。',
    'Clear a row with the current. Save your dash for the return trip against it.',
  ],
  [
    '冰雪王国',
    'Frost Kingdom',
    '冰面转向慢，在街角前松开原方向，提早转弯。',
    'Ice slows your turns. Release the old direction before the intersection.',
  ],
  [
    '火山大陆',
    'Lava Lands',
    '发光熔岩带会减速，留一次冲刺穿过去。',
    'Glowing lava lanes slow you down. Save a dash to cross them.',
  ],
  [
    '珊瑚深海',
    'Coral Depths',
    '上下潮汐会将你推离路线，顺着潮汐扫纵列。',
    'The tide pushes you up and down. Ride it to clear vertical lanes.',
  ],
  [
    '恐龙山谷',
    'Dino Valley',
    '每 8 秒有 3 秒强引力。进入密集区域时借引力一次清两排。',
    'Every eight seconds you get three seconds of extra reach. Pass between rows to collect both.',
  ],
  [
    '未来都市',
    'Cyber City',
    '利用加速车道穿越空地，接近密集区时转出。',
    'Use speed lanes to cross empty blocks. Turn off when you reach a dense cluster.',
  ],
  [
    '星环银河',
    'Orbital Galaxy',
    '越靠外圈偏移越明显，冲刺可暂时摆脱轨道牵引。',
    'Orbital drift is stronger near the edges. Dash to break free when lining up a run.',
  ],
  [
    '恒星之心',
    'Solar Core',
    '每 10 秒的最后 4 秒，速度与吞噬范围同时提升。',
    'For the last four seconds of each ten-second cycle, both speed and reach increase.',
  ],
  [
    '水晶星窟',
    'Crystal Grotto',
    '第 6 秒起，每 6 秒的前 2 秒拥有额外引力，瞄准两排晶体之间。',
    'After six seconds, crystal pull adds reach for two seconds out of six. Steer between two lines of gems.',
  ],
  [
    '雷暴云海',
    'Thunder Sea',
    '冲刺冷却减少 2 秒。利用每次加速切过空地。',
    'Dash recharges two seconds faster. Cross the empty lanes in short bursts.',
  ],
  [
    '极光天幕',
    'Aurora Sky',
    '每 10 秒后 4 秒移动加快，预留转向距离。',
    'You accelerate in the last four seconds of each ten. Start each turn early.',
  ],
  [
    '风暴之眼',
    'Storm Eye',
    '横风左右变化。用冲刺稳定方向，避开首领预警圈。',
    'Crosswinds change direction. Dash to hold your line outside the boss warning circle.',
  ],
  [
    '暮光星港',
    'Twilight Port',
    '连击窗口增加 1 秒，先寻找下一片目标再冲刺。',
    'You get an extra second between bites. Find the next cluster before you dash.',
  ],
]
module.exports = (root, en, analytics) => {
  const t = (a, b) => (en ? b : a),
    base = t('', 'en/'),
    route = base + 'pocket-cosmos/worlds/'
  const title = t(
    '吞噬宇宙 · 150 关地图与首领攻略',
    'Pocket Cosmos · All 150 Levels & Boss Guide',
  )
  const desc = t(
    '查看十五个世界的过关数量、奖励目标与首领血量，任选一张地图免费体验 90 秒竞速。',
    'Find every stage target, bonus and boss hit count. Try a free 90-second CPU race in any of the fifteen worlds.',
  )
  const labels = {
    combo: t('连击', 'Combo'),
    dash: t('冲刺吞噬', 'Dash bites'),
    buildings: t('建筑', 'Buildings'),
  }
  fs.mkdirSync(route, { recursive: true })
  fs.writeFileSync(
    route + 'index.html',
    `<!doctype html>
<html lang="${t('zh-CN', 'en')}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${desc}">
<link rel="canonical" href="${root + route}">
<link rel="alternate" hreflang="en" href="${root}en/pocket-cosmos/worlds/">
<link rel="alternate" hreflang="zh-CN" href="${root}pocket-cosmos/worlds/">
<meta property="og:image" content="${root}covers/cosmos.webp">
<link rel="stylesheet" href="/shared/cosmos-brand.css?v=8">${analytics}</head>
<body class="atlas"><header><a href="/${base}pocket-cosmos/">‹ POCKET COSMOS</a><a href="/${t('en/', '')}pocket-cosmos/worlds/">${t('English', '简体中文')}</a></header>
<main><strong>01 — 150　/　${t('星际旅程', 'STAR TOUR')}</strong><h1>${t('十五个世界，<em>150 关</em>', '15 worlds, <em>150 levels</em>')}</h1>
<p>${desc}</p>
<nav>${worlds.map((w, i) => `<a href="#world-${i}">${1 + i * 10} · ${w[+en]}</a>`).join('')}</nav>
<p>${t('闯关时，吞噬数量达标即可结算。奖励目标每局只加分一次，不影响过关。连击间隔不要超过 2 秒，冲刺吞噬可以分多次完成。', 'Reach the bite target to bank a run. Optional bonuses pay once per run. Keep gaps between bites within two seconds for a combo. Dash bites add up across dashes.')}</p>
<p>${t('首领关达标后，跟着雷达红点冲刺撞击首领，清空血量才能过关。竞速只比吞噬数量，不解锁闯关进度。', 'On boss stages, reach the target, then dash into the red radar dot until the boss runs out of hearts. CPU races compare bite counts and do not unlock stages.')}</p>
<a class="play" href="/${base}cosmos/?via=atlas">▶　${t('继续闯关', 'Play Star Tour')}</a>
<div class="maps">${worlds
      .map((w, i) => {
        const first = i * 10 + 1
        const rows = Array.from({ length: 10 }, (_, j) => {
          const level = first + j,
            game = new World(level, level * 6079),
            m = game.mission
          return `<tr><th scope="row">${level}</th><td>${game.goal}${game.finale ? ' <b>♥' + game.boss.hp + '</b>' : ''}</td><td>${labels[m.type]} ×${m.goal}</td><td>+${m.reward}</td></tr>`
        }).join('')
        return `<article id="world-${i}"><img width="540" height="360" loading="lazy" alt="" src="/cosmos/media/shorts/${i + 1}.webp"><strong>${first} – ${first + 9}</strong><h2>${w[+en]}</h2><p>${w[2 + Number(en)]}</p>
 <table aria-label="${w[+en]}"><thead><tr><th>${t('关', 'Lv')}</th><th>${t('吞噬', 'Bites')}</th><th>${t('奖励目标', 'Bonus goal')}</th><th>★</th></tr></thead><tbody>${rows}</tbody></table>
 <a href="/${base}cosmos/?via=atlas&amp;stage=${first}">▶　${t('体验竞速', 'Race the CPU')} · 90s</a>　<a href="../clips/#map${i + 1}">${t('实机短片', 'Preview')}</a></article>`
      })
      .join(
        '',
      )}</div></main><footer><a href="/${base}guide/cosmos/">${t('玩法攻略', 'How to play')}</a><a href="/${base}privacy.html">${t('隐私政策', 'Privacy')}</a></footer></body></html>\n`,
  )
  return route
}

module.exports.worlds = worlds
