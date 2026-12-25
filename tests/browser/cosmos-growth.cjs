const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const base = process.argv[2] || 'http://127.0.0.1:8794/'
;(async () => {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const p = await browser.newPage({ viewport: { width: 390, height: 844 } })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    await p.route('**/*', (r) =>
      r.request().url().startsWith(base) ? r.continue() : r.abort(),
    )
    await p.addInitScript(() => {
      if (!localStorage.getItem('wg_cosmos-v1'))
        localStorage.setItem(
          'wg_cosmos-v1',
          JSON.stringify({
            level: 50,
            stars: { 50: true },
            built: [3, 2, 4],
            stock: [90, 90, 90],
          }),
        )
    })
    await p.goto(base + 'en/cosmos/', {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    })
    const get = () =>
      p.evaluate(() => JSON.parse(localStorage.getItem('wg_cosmos-v1')))
    assert((await p.innerText('.main')).includes('51'))
    await p.click('#tasks')
    await p.click('.claim')
    assert.equal((await get()).xp, 20)
    await p.reload({ waitUntil: 'domcontentloaded' })
    await p.click('#tasks')
    assert.equal(await p.locator('.claim').count(), 0)
    if (process.env.SHOTS) await p.screenshot({ path: '/tmp/rewards.png' })
    await p.click('.main')
    await p.click('#skins')
    assert.equal(await p.locator('.closet button').count(), 10)
    await p.locator('.closet button').nth(2).click()
    assert.equal((await get()).skin, 2)
    if (process.env.SHOTS) await p.screenshot({ path: '/tmp/skins.png' })
    await p.click('.main')
    await p.locator('.row button').last().click()
    const canvas = p.locator('canvas.planet')
    const before = await canvas.screenshot()
    await canvas.press('ArrowLeft')
    assert(!before.equals(await canvas.screenshot()))
    await p.locator('.card button').first().click()
    assert.equal((await get()).built[0], 4)
    if (process.env.SHOTS) await p.screenshot({ path: '/tmp/planet.png' })
    assert.deepEqual(errors, [])
    console.log('Migration, check-in reload, skins and planet OK')
  } finally {
    await browser.close()
  }
})()
