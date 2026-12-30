const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const base = process.argv[2] || 'http://127.0.0.1:8794/'
;(async () => {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    for (const en of [true, false]) {
      const p = await browser.newPage({
        viewport: { width: 390, height: 844 },
        reducedMotion: 'reduce',
      })
      await p.route('**/*', (r) =>
        r.request().url().startsWith(base) ? r.continue() : r.abort(),
      )
      const errors = []
      p.on('pageerror', (e) => errors.push(e.message))
      await p.addInitScript((fallback) => {
        localStorage.setItem(
          'wg_cosmos-v1',
          JSON.stringify({
            level: 20,
            stars: { 20: true },
            built: [2, 2, 2],
            skin: 2,
          }),
        )
        if (!fallback) return
        const old = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (type, ...a) {
          return type.includes('webgl') ? null : old.call(this, type, ...a)
        }
        let tick
        window.requestAnimationFrame = (fn) => {
          tick = fn
          return 1
        }
        window.advance = () => {
          let time = performance.now()
          for (let i = 0; i < 915; i++) tick((time += 104))
        }
      }, !en)
      await p.goto(base + (en ? 'en/' : '') + 'cosmos/', {
        waitUntil: 'domcontentloaded',
        timeout: 60000,
      })
      assert((await p.innerText('.main')).includes('21'))
      await p.locator('.row button').first().click()
      assert.equal(await p.locator('.grid button').count(), 150)
      assert.equal(await p.locator('.grid button:enabled').count(), 21)
      await p.locator('.card > button').last().click()
      for (const i of en ? [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14] : [4]) {
        await p.locator('.card > button').nth(1).click()
        await p.locator('.card > button').nth(i).click()
        if (!en) {
          await p.evaluate(() => window.advance())
          assert((await p.innerText('.card')).includes('CPU'))
          const profile = await p.evaluate(() =>
            JSON.parse(localStorage.getItem('wg_cosmos-v1')),
          )
          assert.equal(profile.level, 21)
          assert.equal(profile.skin, 2)
          break
        }
        await p.waitForFunction(() =>
          document.querySelector('#count').innerText.includes('CPU'),
        )
        assert(await p.locator('#city').isVisible())
        if (process.env.SHOTS)
          await p.screenshot({ path: '/tmp/biome' + i + '.png' })
        if (await p.locator('#pause').isDisabled()) {
          assert.match(await p.innerText('.card'), /Choose evolution/)
          await p.locator('.card button').first().click()
        }
        await p.click('#pause')
        await p.locator('.card button').last().click()
      }
      assert.deepEqual(errors, [])
      await p.close()
      console.log(en ? 'WebGL biomes OK' : 'Fallback race settlement OK')
    }
  } finally {
    await browser.close()
  }
})()
