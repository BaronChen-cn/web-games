const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const root = process.argv[2] || 'http://127.0.0.1:8794/'
;(async () => {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const page = await browser.newPage({
      viewport: { width: 360, height: 720 },
    })
    page.setDefaultTimeout(60000)
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.route('**/*', (r) =>
      r.request().url().startsWith(root) ? r.continue() : r.abort(),
    )
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'share', {
        value: async (data) => {
          window.shared = data
        },
      })
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: async (url) => {
            window.link = url
          },
        },
      })
      const orig = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (t, ...a) {
        return t.includes('webgl') ? null : orig.call(this, t, ...a)
      }
      let cb
      window.requestAnimationFrame = (f) => {
        cb = f
        return 1
      }
      window.tickWithTime = (t) => cb(t)
      window.tick = (n) => {
        let t = performance.now()
        for (let i = 0; i < n; i++) cb((t += 104))
      }
    })
    const click = (s) =>
      page.evaluate((s) => document.querySelector(s).click(), s)
    const events = (n) =>
      page.evaluate(
        (n) => dataLayer.filter((e) => e[1] === n).map((e) => e[2]),
        n,
      )
    for (const lang of ['', 'en/']) {
      await page.goto(root + lang + 'pocket-cosmos/worlds/')
      assert.equal(await page.locator('tbody tr').count(), 150)
      assert.equal(await page.locator('td b').count(), 10)
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      )
      await page.click('#world-9 a')
      await page.waitForSelector('.main')
      await click('.main')
      await page.evaluate(() => tick(2))
      assert.equal((await events('game_start'))[0].mode, 'race')
      assert.equal(await page.innerText('#mission'), '')
      assert.equal((await events('game_start'))[0].channel, 'atlas')
    }
    await page.goto(root + 'en/cosmos/')
    await click('.main')
    await page.evaluate(() => tick(3))
    assert.match(await page.innerText('#note'), /rings/)
    assert.equal((await events('active_move')).length, 0)
    await page.evaluate(() => {
      const press = (type, code) =>
        window.dispatchEvent(new KeyboardEvent(type, { code }))
      let time = performance.now()
      for (let i = 0; i < 2000; i++) {
        if (!document.querySelector('#panel').hidden) {
          if (document.querySelector('#share')) break
          document.querySelector('.card button').click()
        }
        const key = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'][
          Math.floor(i / 32) % 4
        ]
        press('keydown', key)
        tickWithTime((time += 104))
        press('keyup', key)
        if (!document.querySelector('#bank').hidden) {
          document.querySelector('#bank').click()
          break
        }
      }
    })
    assert.equal((await events('active_move')).length, 1)
    assert.equal((await events('tutorial_complete')).length, 1)
    await click('#share')
    await click('#copyChallenge')
    const url = await page.evaluate(() => window.link)
    assert.equal(url, await page.evaluate(() => shared.url))
    assert.match(url, /via=friend/)
    assert(new URL(url).searchParams.has('deck'))
    await page.goto(url)
    assert.equal((await events('challenge_view')).length, 1)
    await click('.main')
    assert.equal((await events('challenge_accept')).length, 1)
    await page.evaluate(() => tick(1))
    assert.doesNotMatch(await page.innerText('#note'), /rings/)
    assert.match(await page.innerText('#mission'), /To win/)
    assert.equal((await events('game_start'))[0].channel, 'friend')
    await page.goto(root + 'cosmos/?stage=11&daily=20000&beat=42&via=friend')
    assert.match(await page.innerText('.card'), /过期/)
    assert.deepEqual(errors, [])
    console.log(
      'Atlas races, tutorial, share handoff and expired challenges passed',
    )
  } finally {
    await browser.close()
  }
})()
