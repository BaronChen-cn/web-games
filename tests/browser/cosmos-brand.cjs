const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const base = process.argv[2] || 'http://127.0.0.1:8794/'
;(async () => {
  const b = await chromium.launch({
    channel: 'chrome',
    args: ['--disable-audio-output'],
  })
  try {
    const p = await b.newPage({ viewport: { width: 375, height: 812 } })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    await p.route('**/*', (r) =>
      r.request().url().startsWith(base) ? r.continue() : r.abort(),
    )
    const go = async (path) => {
      console.log(path)
      const response = await p.goto(base + path, {
        waitUntil: 'domcontentloaded',
      })
      assert(response.ok())
    }
    const events = (name) =>
      p.evaluate(
        (n) =>
          Array.from(window.dataLayer)
            .filter((e) => e[1] === n)
            .map((e) => e[2]),
        name,
      )
    for (const lang of ['', 'en/']) {
      await go(lang + 'pocket-cosmos/?via=shorts')
      assert.equal((await events('brand_view'))[0].channel, 'shorts')
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      )
      await p.locator('video').evaluate((v) => v.play())
      await p.waitForFunction(
        () => document.querySelector('video').currentTime > 0,
      )
      assert.equal((await events('trailer_play')).length, 1)
      await p.locator('video').evaluate((v) => v.pause())
    }
    await p.click('.play')
    await p.waitForSelector('.card .main')
    assert(p.url().includes('via=shorts'))
    assert.equal((await events('cosmos_first_play')).length, 0)
    await p.click('.card .main')
    const first = (await events('cosmos_first_play'))[0]
    assert.equal(first.channel, 'shorts')
    for (const [day, n] of [
      [0, 0],
      [1, 1],
      [1, 0],
      [3, 0],
      [7, 1],
      [7, 0],
    ]) {
      await go('cosmos/')
      await p.waitForSelector('.card .main')
      await p.evaluate((day) => {
        Date.now = () => day * 86400000 + 200
      }, first.cohort_day + day)
      await p.click('.card .main')
      assert.equal((await events('cosmos_first_play')).length, 0)
      const ret = await events('cosmos_d' + day)
      assert.equal(ret.length, n)
      if (n) {
        assert.equal(ret[0].channel, 'shorts')
        assert.equal(ret[0].site_lang, 'en')
        assert.equal(ret[0].cohort_day, first.cohort_day)
      }
    }
    await go('cosmos/insights/')
    await p.click('#demo')
    assert.match(await p.innerText('#cards'), /18[.]2%/)
    assert.match(await p.innerText('#cards'), /6.2%/)
    assert.match(await p.innerText('#cards'), /85[.]7%/)
    await p.selectOption('[aria-label="渠道"]', 'friend')
    assert.match(await p.innerText('#cards'), /75[.]0%/)
    await p.selectOption('[aria-label="渠道"]', 'shorts')
    assert.match(await p.innerText('#cards'), /7.5%/)
    const csv =
      '\uFEFFcountry,site_lang,game_id,cohort_day,event_name,event_count\n"US, West",en,cosmos,19000,cosmos_first_play,12\n"US, West",en,cosmos,19000,cosmos_d7,3'
    const send = (text) =>
      p.setInputFiles('input', {
        name: 'test.csv',
        mimeType: 'text/csv',
        buffer: Buffer.from(text),
      })
    await send(csv)
    await p.waitForSelector('#markets :text("US, West")')
    assert.match(await p.innerText('#cards'), /25.0%/)
    await send('bad')
    await p.waitForSelector('#status:text("导入失败")')
    assert.deepEqual(errors, [])
    console.log('Trailers, attribution, D1/D7 dedupe and CSV reporting passed')
  } finally {
    await b.close()
  }
})()
