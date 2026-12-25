const { chromium } = require('playwright')
const assert = require('node:assert/strict')
;(async () => {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const p = await browser.newPage({ viewport: { width: 390, height: 844 } })
    const base = process.argv[2] || 'http://127.0.0.1:8794/'
    await p.route('**/*', (r) =>
      r.request().url().startsWith(base) ? r.continue() : r.abort(),
    )
    p.on('pageerror', (e) => console.log(e))
    await p.addInitScript(() => {
      const old = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (t, ...a) {
        return t.includes('webgl') ? null : old.call(this, t, ...a)
      }
      let next,
        time = 0
      window.requestAnimationFrame = (cb) => {
        next = cb
        return 1
      }
      window.resetClock = () => { time = performance.now() }
      window.runTicks = (n) => {
        time = Math.max(time, performance.now())
        for (let i = 0; i < n; i++) next((time += 103))
      }
    })
    await p.goto(base + 'en/cosmos/')
    const download = p.waitForEvent('download')
    const result = await p.evaluate(() => {
      const click = (s) => document.querySelector(s).click(),
        event = (type, code) =>
          window.dispatchEvent(new KeyboardEvent(type, { code }))
      click('.main')
      let key = ''
      for (let i = 0; i < 1900; i++) {
        if (!document.getElementById('panel').hidden) {
          if (!document.querySelector('#panel small')) break
          click('.card button')
          key = ''
        }
        const dir = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'][
          Math.floor(i / 32) % 4
        ]
        if (key !== dir) {
          if (key) event('keyup', key)
          key = dir
          event('keydown', key)
        }
        runTicks(1)
        if (!document.querySelector('#bank').hidden) {
          click('#bank')
          break
        }
      }
      const end = document.querySelector('.card').innerText
      const before = JSON.parse(localStorage.getItem('wg_cosmos-v1') || 'null')
      if (before) {
        click('#poster')
        window.resetClock()
        click('#highlights')
        runTicks(1)
        if (document.getElementById('hud').hidden) throw Error('No playback')
        click('#dash')
        if (JSON.stringify(before) !== localStorage.getItem('wg_cosmos-v1'))
          throw Error('Replay changed save')
        click('.row button')
        click('.card button')
      }
      return [
        end,
        before,
        JSON.parse(localStorage.getItem('wg_cosmos-v1') || 'null'),
      ]
    })
    const file = await download
    assert.match(file.suggestedFilename(), /^Pocket-Cosmos-.*\.png$/)
    assert.equal(await file.failure(), null)
    assert(result[1].xp > 0)
    console.log('Replay, poster, progression and construction OK')
    assert.equal(result[1].level, 2)
    assert.equal(result[2].built[0], 1)
  } finally {
    await browser.close()
  }
})()
