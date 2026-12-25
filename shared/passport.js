// The same browser stores game progress. No identifiers or names are included in cards.
;(() => {
  const en = document.documentElement.lang === 'en',
    t = (a, b) => (en ? b : a)
  const panel = document.getElementById('passport')
  const summary = panel.querySelector('summary'),
    body = panel.querySelector('div')
  function add(root, tag, txt, cls = '') {
    const el = document.createElement(tag)
    el.textContent = txt
    el.className = cls
    root.append(el)
    return el
  }
  function show() {
    const p = load('cosmos-v1', {}),
      v = p.voyage || {},
      badges = load('badges', {})
    const games = GAMES.filter(
      (g) => load('cohort_' + slug(g), 0) > 0 || badges[slug(g)],
    )
    const days = v.days || 0
    const stamps = GAMES.filter((g) => badges[slug(g)]).length
    const levels = Object.keys(p.stars || {}).length
    const links = (v.mask || 0).toString(2).split('1').length - 1
    const tasks = [
      [t('试玩三款游戏', 'Try three games'), games.length, 3],
      [t('收集五枚体验勋章', 'Collect five badges'), stamps, 5],
      [t('征服十个关卡', 'Clear ten stages'), levels, 10],
      [t('点亮三组技能联动', 'Find three combos'), links, 3],
      [t('远征到达第五波', 'Reach wave five'), v.bestWave || 0, 5],
      [
        t('通关五个隐藏星域', 'Clear five secret rifts'),
        (v.secrets || 0).toString(2).split('1').length - 1,
        5,
      ],
      [t('累计游玩十四天', 'Play Cosmos on 14 days'), days, 14],
      [t('累计游玩二十八天', 'Play Cosmos on 28 days'), days, 28],
    ]
    const done = tasks.filter(([, n, max]) => n >= max).length
    const xp =
      10 * games.length +
      stamps * 20 +
      levels * 5 +
      links * 30 +
      done * 100 +
      days * 10
    const level = 1 + Math.floor(xp / 100)
    const title =
      days >= 28
        ? t('北极星领航员', 'Polaris pilot')
        : days >= 14
          ? t('星云探险家', 'Nebula scout')
          : done >= 4
            ? t('星际队长', 'Star captain')
            : done >= 1
              ? t('轨道旅人', 'Orbit traveler')
              : t('新星', 'Rising star')
    summary.textContent =
      '✦  ' +
      t('玩家护照', 'Player passport') +
      '  ·  LV ' +
      level +
      '  ·  ' +
      title
    body.replaceChildren()
    const hero = add(body, 'div', '', 'pass-info')
    add(
      hero,
      'strong',
      t('游戏体验 ', 'Games tried ') + games.length + ' / ' + GAMES.length,
    )
    add(hero, 'strong', t('勋章 ', 'Badges ') + stamps)
    add(hero, 'strong', t('成就 ', 'Goals ') + done + ' / ' + tasks.length)
    const bar = add(body, 'progress', '')
    bar.max = 100
    bar.value = xp % 100
    bar.setAttribute('aria-label', t('护照等级', 'Passport level'))
    add(
      body,
      'p',
      xp +
        ' XP · ' +
        t('下一级还需 ', 'Next level in ') +
        (100 - (xp % 100)) +
        ' XP',
    )
    const grid = add(body, 'div', '', 'pass-goals')
    for (const [name, n, max] of tasks) {
      const a = add(
        grid,
        'a',
        (n >= max ? '✓ ' : '◇ ') + name + '  ' + Math.min(n, max) + '/' + max,
        n >= max ? 'received' : '',
      )
      const idx = grid.children.length - 1
      a.href =
        idx < 2
          ? '#filters'
          : 'cosmos/?via=passport' +
            (idx === 4
              ? '&event=expeditions'
              : idx === 5
                ? '&event=rifts'
                : idx === 3
                  ? '&event=skills'
                  : '')
    }
    add(
      body,
      'p',
      t('吞噬宇宙 · 累计游玩 ', 'Pocket Cosmos · Active days ') +
        days +
        t(' 天。主动移动并结算才计入。', ' · Move and finish to count.'),
    )
    const next = [1, 2, 3, 7, 14, 28].find((n) => n > days)
    if (next)
      add(
        body,
        'p',
        t('再玩 ', 'Play on ') +
          (next - days) +
          t(' 天解锁新外观。', ' more days for a skin.'),
      )
    const action = add(body, 'button', t('下载我的名片', 'Download my card'))
    action.id = 'passport-card'
    action.onclick = () => {
      const canvas = document.createElement('canvas')
      canvas.width = 1080
      canvas.height = 1350
      const ctx = canvas.getContext('2d')
      const bg = ctx.createLinearGradient(0, 0, 1080, 1350)
      bg.addColorStop(0, '#131849')
      bg.addColorStop(0.55, '#473989')
      bg.addColorStop(1, '#09182b')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, 1080, 1350)
      for (let i = 0; i < 160; i++) {
        ctx.fillStyle = ['#ffda8f', '#80ebff', '#f7f5ff'][i % 3]
        ctx.fillRect(
          (i * 283) % 1080,
          (i * i * 177) % 1350,
          2 + (i % 5),
          2 + (i % 5),
        )
      }
      ctx.textAlign = 'center'
      const line = (str, y, size, color = '#f3f5ff') => {
        ctx.font = '800 ' + size + 'px system-ui'
        ctx.fillStyle = color
        ctx.fillText(str, 540, y, 930)
      }
      line('MINI GAMES    /    PLAYER PASSPORT', 135, 39, '#9bfff1')
      for (let j = 0; j < 3; j++) {
        ctx.strokeStyle = ['#ffffff45', '#aef7ff77', '#f9d28188'][j]
        ctx.lineWidth = 6
        ctx.beginPath()
        ctx.ellipse(540, 480, 320, 134, (j - 1) * 0.82, 0, 7)
        ctx.stroke()
      }
      ctx.fillStyle = '#151e45'
      ctx.beginPath()
      ctx.arc(540, 480, 156, 0, 7)
      ctx.fill()
      line('LV ' + level, 506, 78, '#9bfff1')
      line(title, 870, 86)
      line(
        t('游戏 ', 'Games ') +
          games.length +
          '    ·    ' +
          t('勋章 ', 'Badges ') +
          stamps +
          '    ·    ' +
          xp +
          ' XP',
        990,
        48,
        '#ffe29e',
      )
      line(t('来挑战我的星际纪录', 'Take on the Star Tour'), 1160, 44)
      line('play.mini-games.win' + (en ? '/en/' : '/'), 1250, 40, '#9bfff1')
      const a = document.createElement('a')
      a.download = 'Mini-Games-LV' + level + '.png'
      a.href = canvas.toDataURL()
      a.click()
      window.gtag?.('event', 'passport_card', {
        game_id: 'home',
        site_lang: en ? 'en' : 'zh',
        level,
      })
    }
    add(
      body,
      'p',
      t(
        '护照仅保存在本浏览器。试玩按首次互动记录，护照等级综合体验、勋章和闯关进度，独立于游戏等级。名片不含昵称。',
        'Stored in this browser. First interactions count as trials. Passport XP combines game trials, badges and progress, separate from game levels. Your card omits your nickname.',
      ),
    )
  }
  panel.addEventListener('toggle', () => {
    if (panel.open)
      window.gtag?.('event', 'passport_open', {
        game_id: 'home',
        site_lang: en ? 'en' : 'zh',
      })
  })
  window.addEventListener('pageshow', show)
  window.addEventListener('storage', show)
  show()
})()
