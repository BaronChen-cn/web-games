const { chromium } = require('playwright')
const { World } = require('../../cosmos/world.ts')
const { festival, valid } = require('../../cosmos/season.ts')
const assert = require('node:assert/strict')
const base = process.argv[2] || 'http://127.0.0.1:8794/'
const day = 28 * 750 + 4
const model = new World(festival(day).level, day, false, false, true)
const moves = []
while (!model.done) {
  const a = Math.atan2(model.beacon.z - model.z, model.beacon.x - model.x)
  const v = [Math.cos(a), Math.sin(a)]
  moves.push(v)
  model.step(0.1, ...v)
}
;(async () => {
  const b = await chromium.launch({ channel: 'chrome' })
  try {
    const p = await b.newPage({ viewport: { width: 375, height: 812 } })
    p.setDefaultTimeout(65000)
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    await p.route('**/*', (r) =>
      r.request().url().startsWith(base) &&
      !r.request().url().includes('/vendor/')
        ? r.continue()
        : r.abort(),
    )
    await p.addInitScript((today) => {
      Date.now = () => today * 86400000 + 300
      if (!localStorage.getItem('wg_cosmos-v1'))
        localStorage.setItem(
          'wg_cosmos-v1',
          JSON.stringify({
            level: 71,
            stars: {},
            hunt: { last: today - 1, streak: 2, wins: 6 },
          }),
        )
      let frame
      window.requestAnimationFrame = (f) => {
        frame = f
        return 1
      }
      window.run = (moves) => {
        const canvas = document.querySelector('#field')
        canvas.setPointerCapture = () => {}
        const pointer = (type, x, y) =>
          canvas.dispatchEvent(
            new PointerEvent('pointer' + type, {
              pointerId: 5,
              clientX: x,
              clientY: y,
            }),
          )
        pointer('down', 150, 350)
        let time = performance.now()
        for (const [x, y] of moves) {
          pointer('move', 150 + 32 * x, 350 + 32 * y)
          frame((time += 110))
        }
      }
    }, day)
    await p.goto(base + 'en/cosmos/?event=hunt', {
      waitUntil: 'domcontentloaded',
    })
    const click = (s) => p.evaluate((s) => document.querySelector(s).click(), s)
    const get = () =>
      p.evaluate(() => JSON.parse(localStorage.getItem('wg_cosmos-v1')))
    await p.waitForSelector('#huntStart')
    for (let i = 0; i < 2; i++) {
      await click('#huntStart')
      await p.evaluate((m) => run(m), moves)
      assert.match(await p.innerText('.card'), /Star hunt won/)
      assert.equal(await p.locator('#copyChallenge').count(), 0)
      const save = await get()
      assert(valid(save) && save.comet && save.eclipse)
      assert.equal(save.level, 71)
      assert.equal(save.hunt.wins, 7)
      assert.equal(save.history[0].mode, 'hunt')
      assert.equal(
        await p.evaluate(
          () => dataLayer.find((e) => e[1] === 'hunt_end')[2].first_win,
        ),
        1 - i,
      )
      await p.reload({ waitUntil: 'domcontentloaded' })
      await p.waitForSelector('#huntStart')
      assert.match(await p.innerText('.card'), /First win claimed/)
    }
    await click('.card button:last-child')
    await click('#skins')
    await p.locator('.closet button').nth(11).click()
    assert.equal((await get()).skin, 11)
    assert.deepEqual(errors, [])
    console.log(
      'Hunt via drag, 2 wins, reload, no tour advance, rare skins and first win passed',
    )
  } finally {
    await b.close()
  }
})()
