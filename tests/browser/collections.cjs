const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const base = process.argv[2] || 'http://127.0.0.1:8794/'
;(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--disable-audio-output'],
  })
  try {
    for (const lang of ['en/', '']) {
      const p = await browser.newPage({ viewport: { width: 360, height: 780 } })
      const errors = []
      p.setDefaultTimeout(base.includes('127.0') ? 9000 : 60000)
      p.on('pageerror', (e) => errors.push(e.message))
      await p.route('**/*', (r) =>
        r.request().url().startsWith(base) ? r.continue() : r.abort(),
      )
      await p.goto(base + lang + 'collections/', {
        waitUntil: 'domcontentloaded',
      })
      assert.equal(await p.locator('article').count(), 18)
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      )
      await p.click('a[href$="/two-players/"]')
      await p.waitForSelector('[data-pick="cosmos"]')
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      )
      await p.click('[data-pick="cosmos"]')
      await p.click('#p1')
      await p.waitForFunction(
        () => document.querySelector('#mission').innerText === 'P1',
      )
      assert.equal(
        await p.evaluate(
          () => dataLayer.find((v) => v[1] === 'game_start')[2].channel,
        ),
        'collection',
      )
      assert.equal(
        await p.evaluate(
          () => dataLayer.filter((v) => v[1] === 'menu_ready').length,
        ),
        1,
      )
      await p.waitForFunction(() =>
        dataLayer.some((v) => v[1] === 'frame_sample'),
      )
      console.log(
        lang || 'zh',
        await p.evaluate(() =>
          dataLayer
            .filter((e) => ['menu_ready', 'frame_sample'].includes(e[1]))
            .map((e) => [e[1], e[2].fps || e[2].ready_ms, e[2].renderer]),
        ),
      )
      assert.deepEqual(errors, [])
      await p.close()
    }
  } finally {
    await browser.close()
  }
})()
