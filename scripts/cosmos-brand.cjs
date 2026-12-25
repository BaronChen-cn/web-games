const fs = require('node:fs')
module.exports = function build(url) {
  return [false, true].flatMap((en) => {
    const t = (a, b) => (en ? b : a),
      lang = t('zh', 'en'),
      base = t('', 'en/'),
      route = base + 'pocket-cosmos/',
      name = t('吞噬宇宙', 'Pocket Cosmos')
    const desc = t(
      '拖动墨墨，从一粒星尘吃到整座城市。穿越十五个世界，免费挑战 150 关。',
      'Drag Momo from specks of stardust to entire city blocks. Take on 150 free levels across 15 worlds.',
    )
    const media = '/cosmos/media/'
    const analytics = fs
      .readFileSync('cosmos/index.html', 'utf8')
      .match(
        /<script async src="https:\/\/www.googletagmanager[\s\S]*?<\/script>\s*<script>.*?<\/script>/,
      )[0]
    fs.mkdirSync(route, { recursive: true })
    fs.writeFileSync(
      route + 'index.html',
      `<!doctype html>
<html lang="${t('zh-CN', 'en')}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${name} · ${t('预告片与免费试玩', 'Trailer & Free Browser Game')}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${url + route}">
<link rel="alternate" hreflang="en" href="${url}en/pocket-cosmos/">
<link rel="alternate" hreflang="zh-CN" href="${url}pocket-cosmos/">
<meta property="og:image" content="${url}covers/cosmos.webp">
<meta property="og:title" content="${name}"><meta property="og:description" content="${desc}">
<meta property="og:url" content="${url + route}">
<link rel="stylesheet" href="/shared/cosmos-brand.css?v=8">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'VideoGame', name, description: desc, url: url + base + 'cosmos/', gamePlatform: 'Web browser', isAccessibleForFree: true, image: url + 'covers/cosmos.webp' })}</script>
${analytics}
</head><body>
<header><a href="/${base}">✦　MINI GAMES</a><a id="language" href="/${t('en/', '')}pocket-cosmos/">${t('English', '简体中文')}</a></header>
<main>
<section><div><strong>★　${t('POCKET COSMOS', 'MINI GAMES ORIGINAL')}</strong>
<h1>${t('吞噬<em>宇宙</em>', 'Pocket<br><em>Cosmos</em>')}</h1>
<p>${desc}</p>
<a class="play" href="/${base}cosmos/?via=brand">▶　${t('免费开玩', 'Play free')}</a><a href="/${base}guide/cosmos/">${t('玩法攻略', 'How to play')} ↗</a>
<br><a class="atlasLink" id="huntLink" href="/${base}cosmos/?event=hunt&amp;via=brand">✦　${t('追星行动 · 45 秒挑战，收集稀有皮肤', 'Star Hunt · 45s challenge for rare skins')} →</a>
<br><a class="atlasLink" href="worlds/">${t('150 关地图与首领攻略', 'All 150 levels & boss guide')} →</a>
</div>
<figure><video aria-label="${t('游戏预告', 'Gameplay trailer')}" controls playsinline preload="none" poster="${media}poster-${lang}.jpg" src="${media}preview-${lang}.mp4"></video>
<figcaption><a href="${media}trailer-${lang}.mp4" download>↓　${t('下载竖屏预告', 'Download trailer')} · 15s</a></figcaption></figure></section>
<nav style="display:flex;gap:20px;flex-wrap:wrap;margin-bottom:25px;color:#82ffe3"><a href="expeditions/">✦ ${t('无尽、生存与首领攻略', 'Endless, survival & boss guide')}</a><a href="clips/">▶ ${t('15 个世界的实机短片', '15 gameplay clips')}</a><a href="/de/pocket-cosmos/">DE</a><a href="/es/pocket-cosmos/">ES</a><a href="/fr/pocket-cosmos/">FR</a></nav>
<div class="worlds">${[0, 1, 2, 3, 4].map((i) => `<article><img alt="" width="540" height="360" src="${media}world${i}.webp"><h2>${t(['沿街觅食', '吞噬城市', '沙漠进化', '星际冲刺', '每日竞速'][i], ['Start small', 'Eat the city', 'Evolve', 'Star dash', 'Daily race'][i])}</h2>${t(['沿街寻找星尘，积攒体型。', '从树木和小车吃到高楼。', '每次进化从三种能力里选一项。', '看准目标，按空格或点冲刺。', '在每天更新的地图里挑战 60 秒纪录。'][i], ['Follow the streets to gather stardust.', 'Move up from trees and cars to towers.', 'Pick one of three powers as you grow.', 'Line up your target and tap Dash or press Space.', 'Beat your best in 60 seconds on a new map each day.'][i])}</article>`).join('')}</div>
</main><footer>POCKET COSMOS<a href="/${base}privacy.html">${t('隐私政策', 'Privacy')}</a></footer>
<script>
const via=new URLSearchParams(location.search).get('via')
const channel=['shorts','tiktok','instagram','reddit','bilibili'].includes(via)?via:'brand'
const play=document.querySelector('.play')
play.href='/${base}cosmos/?via='+channel
document.querySelector('#language').href+='?via='+channel
const track=name=>gtag('event',name,{game_id:'cosmos',site_lang:'${lang}',channel})
track('brand_view')
const hunt=document.querySelector('#huntLink')
hunt.href='/${base}cosmos/?event=hunt&via='+channel
let clicked=false
for(const link of [play,hunt])link.addEventListener('click',()=>{if(!clicked)track('brand_play');clicked=true})
document.querySelector('video').addEventListener('playing',()=>track('trailer_play'),{once:true})
</script></body></html>
`,
    )
    const atlas = require('./cosmos-atlas.cjs')
    return [
      route,
      atlas(url, en, analytics),
      ...(en
        ? []
        : require('./cosmos-discovery.cjs')(url, analytics, atlas.worlds)),
    ]
  })
}
