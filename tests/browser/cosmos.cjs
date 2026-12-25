const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const base = process.argv[2] || 'http://127.0.0.1:8794/'
;(async () => {
  const b = await chromium.launch({ channel: 'chrome' })
  try {
    for (const en of [true, false]) {
      const p = await b.newPage({
        viewport: { width: 390, height: 844 },
        locale: en ? 'en-US' : 'zh-CN',
      })
      const errors = []
      p.on('pageerror', (e) => {
        console.log(e.message)
        errors.push(e.message)
      })
      p.setDefaultTimeout(15000)
      await p.route('**/*', (r) =>
        r.request().url().startsWith(base) ? r.continue() : r.abort(),
      )
      if (!en)
        await p.addInitScript(() => {
          const old = HTMLCanvasElement.prototype.getContext
          HTMLCanvasElement.prototype.getContext = function (type, ...args) {
            return type.includes('webgl') ? null : old.call(this, type, ...args)
          }
        })
      await p.goto(base + (en ? 'en/' : '') + 'index.html', { timeout: 45000 })
      await p.locator('.orbit').click()
      await p.waitForSelector('.card .main')
      if (process.env.SHOTS) await p.screenshot({ path: '/tmp/orbit-menu.png' })
      await p.click('.card .main')
      await p.waitForFunction(
        () =>
          document
            .querySelector('#count')
            .textContent.split('/')[0]
            .replace('◉ ', '') > 0,
      )
      if (process.env.SHOTS)
        await p.screenshot({ path: '/tmp/orbit-' + en + '.png' })
      assert.equal(await p.locator('#city').isVisible(), en)
      await p.keyboard.down('ArrowRight')
      await p.waitForTimeout(900)
      await p.keyboard.up('ArrowRight')
      if (await p.locator('#panel').isVisible())
        await p.locator('.card button').first().click()
      await p.click('#pause')
      await p.click('.card .main')
      await p.click('#pause')
      await p.locator('.card button').last().click()
      await p.locator('.row button').last().click()
      assert(await p.locator('.planet').isVisible())
      await p.click('.card .main')
      await p.locator('.row button').nth(1).click()
      await p.waitForFunction(() =>
        document.querySelector('#count').textContent.includes('/220'),
      )
      assert.deepEqual(errors, [])
      console.log(
        en ? 'English WebGL' : 'Chinese fallback',
        'home, tour, pause, planet, daily OK',
      )
      await p.close()
    }
  } finally {
    await b.close()
  }
})()
