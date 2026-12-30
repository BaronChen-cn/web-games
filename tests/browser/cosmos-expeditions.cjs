const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const base = process.argv[2] || 'http://127.0.0.1:8794/'
;(async () => {
  const b = await chromium.launch({
    channel: 'chrome',
    args: ['--disable-audio-output'],
  })
  try {
    const p = await b.newPage({ viewport: { width: 375, height: 805 } })
    p.setDefaultTimeout(base.includes('127.0') ? 7000 : 60000)
    await p.route('**/*', (r) =>
      r.request().url().startsWith(base) &&
      !r.request().url().includes('/vendor/')
        ? r.continue()
        : r.abort(),
    )
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    const go = async (path) => {
      console.log(path)
      assert(
        (await p.goto(base + path, { waitUntil: 'domcontentloaded' })).ok(),
      )
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      )
    }
    const click = (s) =>
      p
        .locator(s)
        .first()
        .evaluate((e) => e.click())
    for (const lang of ['es', 'de', 'fr']) {
      await go(lang + '/pocket-cosmos/')
      assert(
        (await p.locator('.play').getAttribute('href')).includes(
          'from=' + lang,
        ),
      )
    }
    await go('en/pocket-cosmos/clips/')
    assert.equal(await p.locator('video').count(), 15)
    await p
      .locator('video')
      .last()
      .evaluate((v) => v.play())
    await p.waitForFunction(
      () => document.querySelector('#map15 video').currentTime > 0,
    )
    await p.click('#map15 a:first-child')
    await p.waitForSelector('.main')
    assert.match(await p.innerText('h2'), /Twilight/)
    await p.addInitScript(() => {
      if (!document.URL.includes('cosmos/?')) return
      let cb, time
      window.requestAnimationFrame = (f) => {
        cb = f
        return 1
      }
      window.ticks = (n) => {
        time = Math.max(time || 0, performance.now())
        for (let i = 0; i < n; i++) cb((time += 104))
      }
    })
    await go('en/cosmos/?event=expeditions')
    assert.equal(await p.locator('.duels button').count(), 10)
    await click('#survival')
    await p.evaluate(() => ticks(150))
    assert.match(await p.innerText('h2'), /Try again/)
    await go('en/cosmos/?event=expeditions')
    await click('.duels button')
    await p.evaluate(() => ticks(2))
    assert.match(await p.innerText('#note'), /Warden/)
    await click('#pause')
    await click('#quality')
    await click('.main')
    await p.evaluate(() => ticks(2))
    assert.equal(await p.isVisible('#city'), false)
    await go('en/cosmos/?event=expeditions')
    await click('#endless')
    await p.evaluate(() => {
      let prior = ''
      for (let i = 0; i < 680; i++) {
        if (!document.querySelector('#panel').hidden) {
          if (
            !document.querySelector('.card h2').innerText.includes('evolution')
          )
            break
          document.querySelector('.card button').click()
          prior = ''
        }
        const dir = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'][
          Math.floor(i / 32) % 4
        ]
        if (dir !== prior) {
          if (prior)
            window.dispatchEvent(new KeyboardEvent('keyup', { code: prior }))
          window.dispatchEvent(new KeyboardEvent('keydown', { code: dir }))
          prior = dir
        }
        ticks(1)
        if (document.querySelector('#count').textContent.includes('∞ 2')) break
      }
    })
    assert.match(await p.innerText('#count'), /∞ 2/)
    await click('#bank')
    const save = () =>
      p.evaluate(() => JSON.parse(localStorage.getItem('wg_cosmos-v1')))
    const before = await save()
    assert.equal(before.voyage.days, 1)
    assert.equal(before.level, 1)
    assert.equal(before.voyage.bestWave, 2)
    assert(before.voyage.mask > 0)
    await go('en/cosmos/?event=rifts')
    assert.equal(await p.locator('.card button:disabled').count(), 4)
    await go('en/cosmos/?event=local')
    for (const s of ['#p1', '#p2']) {
      await click(s)
      await p.evaluate(() => ticks(460))
    }
    assert.match(await p.innerText('#matchResult'), /P2/)
    assert.deepEqual(await save(), before)
    await go('en/')
    await p.click('#passport summary')
    assert.match(await p.innerText('#passport'), /Active days 1/)
    const dl = p.waitForEvent('download')
    await p.click('#passport-card')
    assert.match((await dl).suggestedFilename(), /Mini-Games-LV/)
    assert.deepEqual(errors, [])
    console.log(
      'Portals, clips, survival, duel, lite, endless, rifts, local match, passport OK',
    )
  } finally {
    await b.close()
  }
})()
