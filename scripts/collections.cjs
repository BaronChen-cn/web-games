const fs = require('node:fs')
const sections = [
  [
    'swallow-and-grow',
    '吞噬与成长',
    'Swallow and grow',
    'cosmos gravity forest',
    '想一局里不断变大，先试吞噬宇宙。喜欢规划清扫路线可以玩城市吞噬，想边走边反击就选森林生存。',
    'Pick Pocket Cosmos to grow and combine powers, Gravity Town to plan a route through buildings, or Grove Survival to fight while moving.',
  ],
  [
    'two-players',
    '同屏双人挑战',
    'Two players, one screen',
    'tails cosmos gomoku',
    '两个人同时操作就选追尾，想轮流比星星就用追星行动，准备静下心来对弈可以从五子棋开始。',
    'Play Tail Tag simultaneously or take turns in Star Hunt on the same device. For a slower contest, try lining up five stones.',
  ],
  [
    'sort-and-tidy',
    '整理与分类',
    'Sorting and tidying',
    'sand shelf tidy',
    '倒沙时留一只空瓶做缓冲，整理货架时留一处空格。如果想练眼力，就去房间里找出目标物品。',
    'Save a spare bottle in Sand Sort and a free shelf in Shelf Shuffle. For a visual challenge, spot the items that belong in each basket.',
  ],
  [
    'merge',
    '合成进阶',
    'Merge games',
    'island suika 2048',
    '三种合成的区别在于控制方式。先手动点选匹配物，再尝试有重力的水果，最后挑战每步移动整盘数字。',
    'Start by selecting pairs on an island. Then try fruit under gravity or move the entire number grid with each swipe.',
  ],
  [
    'logic',
    '线索推理',
    'Deduction games',
    'purr minesweeper sudoku',
    '从限制最多的格子开始。用猫咪检查相邻位置，用数字判断雷区，再挑战行、列与宫的组合约束。',
    'Start with the most constrained square. Test adjacency with cats, read mine counts or combine row, column and box constraints in Sudoku.',
  ],
  [
    'precision',
    '瞄准与弹射',
    'Aim and launch',
    'pool skybird bubble',
    '台球看反弹角度，弹射看抛物线，泡泡看落点颜色。每次只改变一个条件，更容易判断下一次该怎么瞄准。',
    'Study rebounds at the pool table, launch arcs with Skybird and color placement in Bubble Shooter. Change just one part of your aim between tries.',
  ],
  [
    'one-button',
    '单键节奏',
    'One-button timing',
    'jump stack swing',
    '按住蓄力、点击落下、松手游荡。三种操作都靠时机，先试短距离，再挑战连续命中。',
    'Hold to charge a jump, tap to drop a block or release an anchor to swing away. Start with short distances before you chase a streak.',
  ],
  [
    'sports',
    '运动挑战',
    'Sports challenges',
    'penalty alpine moto pool',
    '点球重预判，滑雪重路线，摩托重平衡。喜欢慢下来观察角度，可以选台球。',
    'Read the shooter in Goal Cup, trace a ski line or lean into uneven terrain. Take your time over a single shot in Pocket Pool.',
  ],
  [
    'route-planning',
    '路线规划',
    'Plan a route',
    'maze bus arrows citybus',
    '先画出迷宫出口，再处理互相阻挡的车辆和箭头。城市巴士还需要考虑刹车距离。',
    'Trace an exit in Maze. Then clear lanes in Bus Bay or Arrow Exit. City Bus Driver adds the challenge of braking at the right distance.',
  ],
  [
    'relax',
    '轻松创作',
    'Creative breaks',
    'pixel farm island',
    '想自由创作就画一座像素岛，喜欢完成小目标可以照顾一块田，想看连续变化就从两颗种子开始合成。',
    'Paint a pixel landscape, look after a crop or merge a pair of seeds. Choose between a blank canvas and a small goal to work toward.',
  ],
  [
    'board-strategy',
    '棋盘策略',
    'Board strategy',
    'chess xiangqi gomoku ludo',
    '先学五子棋的攻守，再比较两种象棋的走法。想体验随机局势，可以用骰子带棋子回家。',
    'Learn to block threats in Five in a Row, then compare chess with Chinese chess. For a little luck, race tokens home with a die.',
  ],
  [
    'fast-orders',
    '限时点单',
    'Food order games',
    'sushi hotpot nightmarket',
    '寿司考验配方顺序，火锅考验点击时机，夜市还要先备料。想冲连击，先记住下一份订单。',
    'Build sushi in order, time a tap at the hotpot or prep ingredients at the night market. Read the next ticket before you finish the current one.',
  ],
  [
    'build-a-business',
    '经营与建设',
    'Build a business',
    'farm rent market',
    '农场靠收成，出租屋靠出租率，超市靠周转。每次只升级一个环节，观察瓶颈是否转移。',
    'Compare harvests, occupied rooms and checkout queues. Upgrade one part of the business at a time and watch where the next bottleneck appears.',
  ],
  [
    'match-tiles',
    '配对与消除',
    'Tile matching',
    'tiles meadow lianliankhan match3',
    '先看哪些牌可以移动，再考虑配对顺序。三张消除需要管理暂存区，连连看要预留转弯空间。',
    'Check which tiles are free before choosing a pair. Manage a limited tray for triples or leave room for a path with two turns.',
  ],
  [
    'dodge',
    '走位与闪避',
    'Dodge and survive',
    'alpine frogger runner forest',
    '滑雪和跑酷需要提前看路，过河要等移动平台，森林生存则要在敌群之间保留退路。',
    'Look ahead on the slopes or the running track, wait for a moving log at the river or keep a retreat route open in the forest.',
  ],
  [
    'memory-and-observation',
    '记忆与观察',
    'Memory and observation',
    'memory hunt tidy',
    '先翻牌记位置，再从画面里找清单物品。想减少失误，可以把搜索范围按行分成几块。',
    'Remember card positions, scan a scene for listed objects and match items to baskets. Work across the screen in rows to avoid checking the same spot twice.',
  ],
  [
    'learn-chinese',
    '汉字与成语',
    'Learn Chinese through play',
    'hanzi idiom',
    '从字形提示认出单字，再玩成语接龙。记下上一个成语的末字，把它当作新一轮的起点。',
    'Recognize a character from clues, then practice Chinese idioms. Remember the last character of one expression to find the beginning of the next.',
  ],
  [
    'bricks-and-blocks',
    '方块与物理',
    'Blocks and physics',
    'garden stack demolition breakout',
    '铺满行列、堆高方块、找出支撑点或控制球的反弹。想练空间判断可先尝试静态摆放。',
    'Fill a row, balance a tower, knock away a support or bounce a ball through bricks. Start with static placement to practice spatial reasoning.',
  ],
]
module.exports = function (root, games, english) {
  const data = Object.fromEntries(games.map((g) => [g.path.split('/')[0], g]))
  const routes = []
  for (const en of [false, true]) {
    const base = en ? 'en/' : '',
      t = (a, b) => (en ? b : a)
    const tag = t('游戏专题', 'Game collections')
    const dir = base + 'collections/'
    const analytics = fs
      .readFileSync('cosmos/index.html', 'utf8')
      .match(
        /<script async src="https:\/\/www.googletagmanager[\s\S]*?<\/script>\s*<script>.*?<\/script>/,
      )[0]
    const esc = (s) =>
      s
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('"', '&quot;')
    function emit(path, title, desc, items, inner) {
      const folder = dir + path,
        link = root + folder
      const schema = {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: title,
        description: desc,
        url: link,
        inLanguage: en ? 'en' : 'zh-CN',
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: items.map((a, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: a.title,
            url: root + a.url,
          })),
        },
      }
      fs.mkdirSync(folder, { recursive: true })
      fs.writeFileSync(
        folder + 'index.html',
        `<!doctype html>
<html lang="${schema.inLanguage}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} · Mini Games</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${link}"><link rel="alternate" hreflang="zh-CN" href="${root}collections/${path}"><link rel="alternate" hreflang="en" href="${root}en/collections/${path}">
<meta property="og:image" content="${root}covers/${items[0].id}.webp">
<link rel="stylesheet" href="/shared/collections.css">
<script type="application/ld+json">${JSON.stringify(schema)}</script>${analytics}
</head><body><header><a href="/${base}">✦　MINI GAMES</a><a href="/${en ? '' : 'en/'}collections/${path}">${t('English', '中文')}</a></header>
<main>${path ? `<a href="/${dir}">‹ ${tag}</a>` : ''}<h1>${esc(title)}</h1><p>${esc(desc)}</p>
<div class="shelf">${items.map(({ id, url, title, desc, guide }, i) => `<article><a href="/${url}" data-pick="${id}"><img ${i > 1 ? 'loading="lazy"' : ''} width="840" height="480" src="/covers/${id}.webp" alt=""><h2>${esc(title)} ↗</h2></a><p>${esc(desc)}</p>${guide ? `<a href="/${base}guide/${id}/">${t('查看攻略', 'How to play')}</a>` : ''}</article>`).join('')}</div>
${inner}</main><footer><a href="/${base}">${t('全部游戏', 'All games')}</a><a href="/${base}privacy.html">${t('隐私政策', 'Privacy')}</a></footer>
<script>document.querySelectorAll('[data-pick]').forEach(a=>a.addEventListener('click',()=>gtag('event','collection_pick',{game_id:a.dataset.pick,source:'${path.slice(0, -1) || 'index'}',site_lang:'${t('zh', 'en')}'})))</script></body></html>\n`,
      )
      routes.push(folder)
    }
    const index = []
    for (const [slug, cn, label, keys, zh, enDesc] of sections) {
      const ids = keys.split(' '),
        title = t(cn, label),
        intro = t(zh, enDesc)
      index.push({ title, desc: intro, id: ids[0], url: dir + slug + '/' })
      const items = ids.map((id) => {
        if (!data[id] || !english[id]) throw Error(id)
        const [name, desc] = en ? english[id] : [data[id].name, data[id].desc]
        const local = slug === 'two-players' && id === 'cosmos'
        const url =
          base +
          id +
          '/' +
          (id === 'cosmos'
            ? '?via=collection' + (local ? '&event=local' : '')
            : '')
        return {
          title: local
            ? t('吞噬宇宙 · 双人追星', 'Pocket Cosmos · Pass & play')
            : name,
          id,
          url,
          desc: local
            ? t(
                '两人轮流在同一张地图收集星星，每人 45 秒。',
                'Take turns collecting stars on the same map. Each player gets 45 seconds.',
              )
            : desc,
          guide: true,
        }
      })
      const more = sections
        .filter(
          (row) =>
            row[0] !== slug && row[3].split(' ').some((i) => ids.includes(i)),
        )
        .slice(0, 3)
      emit(
        slug + '/',
        title,
        intro,
        items,
        `<nav><a href="/${dir}">‹ ${tag}</a>${more.map((row) => `<a href="/${dir + row[0]}/">${row[en ? 2 : 1]} →</a>`).join('')}</nav>`,
      )
    }
    emit(
      '',
      tag,
      t(
        '从双人追星到安静解谜，按心情选一组游戏。点击封面直接开玩，或先看看每款的玩法。',
        'From two-player challenges to quiet puzzles, pick a collection for your next break. Select a cover to start playing.',
      ),
      index,
      en
        ? '<nav><a href="/en/puzzle-games/">Puzzle games</a><a href="/en/cooking-and-management-games/">Cooking &amp; management</a></nav>'
        : '',
    )
  }
  return routes
}
