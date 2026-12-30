const fs = require('node:fs')
const copy = {
  zh: [
    '吞噬宇宙 · 15 个世界的竞速短片',
    '在 90 秒内和电脑争抢同一地图的目标。选一段 6 秒实机短片，查看路线提示，再挑战这张地图。',
    '竞速挑战',
    '下载',
    '墨墨的探险手册',
    '无尽远征、生存与首领试炼',
    '开始探险',
    '挑战电脑',
    '关卡地图',
    '更多游戏',
  ],
  en: [
    'Pocket Cosmos · 15 world previews',
    'Race the CPU for 90 seconds on a shared map. Watch six seconds of gameplay, read a route tip and try the same world.',
    'Race',
    'Download',
    'Momo’s expedition guide',
    'Endless, survival and boss trials',
    'Start an expedition',
    'Race the CPU',
    'Level atlas',
    'More games',
  ],
}
const portals = {
  de: [
    'Pocket Cosmos kostenlos spielen',
    'Wachse vom Sternenstaub zum schwarzen Loch. Erkunde 150 Level in 15 Welten direkt im Browser. Das Spiel ist auf Englisch.',
    'Auf Englisch spielen',
    'Steuerung',
    'Ziehe zum Lenken oder nutze die Pfeiltasten. Mit der Leertaste sprintest du. Sammle acht kleine Objekte, um deine erste Fähigkeit zu wählen.',
    'Endlosmodus',
    'Erreiche das Ziel vor Ablauf der Zeit. Deine Fähigkeiten bleiben in der nächsten Welle erhalten. Sichere deine Punkte mit „Bank run“.',
    'Bosskampf',
    'Weiche den roten Kreisen aus und sprinte in den Boss. In Phase zwei folgen die Angriffe schneller.',
    'Expedition starten',
    'Alle Spiele',
  ],
  es: [
    'Juega gratis a Pocket Cosmos',
    'Empieza con polvo de estrellas y crece hasta devorar ciudades. Explora 150 niveles en 15 mundos. El juego está en inglés.',
    'Jugar en inglés',
    'Controles',
    'Arrastra para moverte o usa las flechas. Pulsa espacio para acelerar. Recoge ocho objetos pequeños para elegir tu primera habilidad.',
    'Modo infinito',
    'Alcanza la meta antes de que se acabe el tiempo. Conservas las habilidades entre oleadas. Usa «Bank run» para guardar tus puntos.',
    'Jefes',
    'Evita los círculos rojos y embiste al jefe al acelerar. En la segunda fase los ataques son más frecuentes.',
    'Empezar expedición',
    'Todos los juegos',
  ],
  fr: [
    'Jouer à Pocket Cosmos gratuitement',
    'Commencez par de la poussière d’étoiles et grandissez jusqu’à engloutir des villes. Explorez 150 niveaux dans 15 mondes. Le jeu est en anglais.',
    'Jouer en anglais',
    'Commandes',
    'Faites glisser le doigt ou utilisez les flèches pour avancer. Appuyez sur espace pour accélérer. Absorbez huit objets pour choisir votre première capacité.',
    'Mode infini',
    'Atteignez l’objectif avant la fin du compte à rebours. Vos capacités restent actives entre les vagues. Choisissez « Bank run » pour garder vos points.',
    'Boss',
    'Évitez les cercles rouges et foncez sur le boss. Les attaques se rapprochent pendant la deuxième phase.',
    'Lancer une expédition',
    'Tous les jeux',
  ],
}
const strategies = [
  [
    '无尽远征',
    'Endless',
    '第一波限时 65 秒，吞噬 90 件即可换图。体型会重置，技能和资源继续保留。先选超级引力和潮汐，激活引力井后沿两排目标之间移动。换图奖励为当前波数乘 500 分。',
    'Eat 90 items in 65 seconds to clear wave one. Your size resets but skills and resources carry over. Pair Magnet with Tide, then run between two rows. Each transfer adds 500 points per wave number.',
  ],
  [
    '陨石生存',
    'Meteor survival',
    '坚持 75 秒。预警圈内的金色圆环收缩到底时判定命中。能走出圈就先移动，冲刺留给来不及转弯的时候。连中三次结束。',
    'Stay alive for 75 seconds. The gold ring shrinks to mark the impact time. Move out early and save Dash for tight corners. The third hit ends your run.',
  ],
  [
    '首领试炼',
    'Boss trials',
    '每局 45 秒。跟随红色箭头靠近首领，用冲刺撞击。首领进入第二阶段后移动更快，预警变短。每次被红圈击中会损失 2 秒。',
    'You have 45 seconds. Follow the red arrow and dash into the boss. In phase two, it moves faster and warnings shorten. A hit from a red zone costs two seconds.',
  ],
  [
    '卫星收集',
    'Orbital collectors',
    '月伴和引航同时装备会激活双月。卫星的采集范围额外增加 14，适合在弯道外侧收集星尘。',
    'Moon and Pilot activate Twin Moons. Both collectors gain 14 extra reach. Turn just inside a row to let the satellites sweep the outside.',
  ],
  [
    '冲刺得分',
    'Dash scoring',
    '穿梭配合十连激活连环。达到十连后，每次连续吞噬额外获得 24 分。优先选密集路段，避免在空地上中断连击。',
    'Slalom and Decade activate Cascade. Each bite from combo ten onward adds 24 points. Look for a second dense patch before you leave the first one.',
  ],
  [
    '稀有皮肤',
    'Rare skins',
    '追星行动需要 45 秒内集齐 16 颗星。粉星值两颗。连续三天达标解锁流星，同一赛季累计七天达标解锁月蚀。每日按 UTC 日期计数。',
    'Collect 16 stars in 45 seconds in Star Hunt. Pink stars count twice. Win on three consecutive UTC days for Comet, or seven days in one season for Eclipse.',
  ],
]
module.exports = (root, analytics, worlds) => {
  const routes = []
  function publish(lang, slug, title, desc, body, langs, script = '') {
    const route = (lang === 'zh' ? '' : lang + '/') + 'pocket-cosmos/' + slug
    const alt = langs
      .map(
        (l) =>
          `<link rel="alternate" hreflang="${l === 'zh' ? 'zh-CN' : l}" href="${root + (l === 'zh' ? '' : l + '/')}pocket-cosmos/${slug}">`,
      )
      .join('\n')
    fs.mkdirSync(route, { recursive: true })
    fs.writeFileSync(
      route + 'index.html',
      `<!doctype html>
<html lang="${lang === 'zh' ? 'zh-CN' : lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${desc}"><link rel="canonical" href="${root + route}">
${alt}
<meta property="og:image" content="${root}covers/cosmos.webp">
<link rel="stylesheet" href="/shared/cosmos-brand.css?v=8">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': slug === 'clips/' ? 'CollectionPage' : slug ? 'Article' : 'WebPage', name: title, headline: title, description: desc, url: root + route, image: root + 'covers/cosmos.webp', inLanguage: lang })}</script>
${analytics}</head><body class="atlas">
${body}${script}</body></html>\n`,
    )
    routes.push(route)
  }
  for (const lang of ['zh', 'en']) {
    const e = Number(lang === 'en'),
      base = e ? '/en/' : '/',
      other = e ? '/' : '/en/',
      c = copy[lang]
    const layout = (slug, title, desc, body) =>
      `<header><a href="${base}pocket-cosmos/">‹ POCKET COSMOS</a><a href="${other}pocket-cosmos/${slug}">${e ? '简体中文' : 'English'}</a></header><main><h1>${title}</h1><p>${desc}</p>${body}</main><footer><a href="${base}pocket-cosmos/worlds/">${c[8]}</a><a href="${base}">${c[9]}</a></footer>`
    const media = '/cosmos/media/shorts/'
    const gallery = worlds
      .map(
        (
          w,
          i,
        ) => `<article id="map${i + 1}"><video controls playsinline preload="none" aria-label="${w[e]}" poster="${media}${i + 1}.webp" src="${media}${lang}-${i + 1}.mp4"></video>
 <h2>${i + 1} · ${w[e]}</h2><p>${w[2 + e]}</p><div><a href="${base}cosmos/?via=clips&amp;stage=${i * 10 + 1}">▶ ${c[2]}</a><a href="${media}${lang}-${i + 1}.mp4" download>↓ ${c[3]}</a></div></article>`,
      )
      .join('\n')
    publish(
      lang,
      'clips/',
      c[0],
      c[1],
      layout('clips/', c[0], c[1], `<div class="clip-grid">${gallery}</div>`),
      ['zh', 'en'],
      `<script>
 const items=Array.from(document.querySelectorAll('video'))
 items.forEach((v,i)=>v.addEventListener('play',()=>{
 items.forEach(o=>{if(o!==v)o.pause()})
 gtag('event','world_preview',{game_id:'cosmos',site_lang:'${lang}',channel:'clips',world:i+1})
 }))
 </script>`,
    )
    const intro = e
      ? 'Learn how to survive meteor strikes, beat ten bosses and combine upgrades in Pocket Cosmos.'
      : '从躲避陨石到挑战十位首领，掌握技能联动、远征换图和稀有皮肤的解锁方法。'
    const entries = strategies
      .map(
        (row, i) =>
          `<article><strong>0${i + 1}</strong><h2>${row[e]}</h2><p>${row[2 + e]}</p><a href="${base}cosmos/?via=guide&amp;event=${i === 5 ? 'hunt' : i >= 3 ? 'skills' : 'expeditions'}">▶ ${e ? 'Open in game' : '进入游戏'}</a></article>`,
      )
      .join('')
    publish(
      lang,
      'expeditions/',
      c[5] + ' · ' + c[4],
      intro,
      layout(
        'expeditions/',
        c[5],
        intro,
        `<a class="play" href="${base}cosmos/?via=guide&amp;event=expeditions">${c[6]}</a><div class="maps">${entries}</div>`,
      ),
      ['zh', 'en'],
    )
  }
  for (const [lang, c] of Object.entries(portals)) {
    const link = '/en/cosmos/?via=guide&amp;from=' + lang
    publish(
      lang,
      '',
      c[0],
      c[1],
      `<header><a href="/${lang}/">‹ ${c[10]}</a><a href="/en/pocket-cosmos/">English</a></header><main><h1>${c[0]}</h1><p>${c[1]}</p>
 <a class="play" href="${link}">▶ ${c[2]}</a><a href="${link}&amp;event=expeditions">${c[9]} ↗</a>
 <div class="maps">${[3, 5, 7].map((j, i) => `<article><img src="/cosmos/media/shorts/${[1, 11, 15][i]}.webp" alt=""><h2>${c[j]}</h2><p>${c[j + 1]}</p></article>`).join('')}</div></main>
 <footer><a href="/${lang}/">${c[10]}</a><a href="/en/privacy.html">Privacy</a></footer>`,
      Object.keys(portals),
    )
  }
  return routes
}
