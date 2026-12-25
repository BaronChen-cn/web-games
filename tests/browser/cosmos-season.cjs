const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const base = process.argv[2] || 'http://127.0.0.1:8794/'
;(async () => {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    for (const en of [false, true]) {
      const p = await browser.newPage({ viewport: { width: 390, height: 844 } })
      const errors = []
      p.on('pageerror', (e) => errors.push(e.message))
      p.setDefaultTimeout(12000)
      await p.route('**/*', (r) => {
        const url = r.request().url()
        if (!url.startsWith(base) || (!en && url.includes('three.min.js')))
          return r.abort()
        return r.continue()
      })
      await p.addInitScript(() => {
        if (!localStorage.getItem('wg_cosmos-v1'))
          localStorage.setItem(
            'wg_cosmos-v1',
            JSON.stringify({ level: 80, stars: { 80: true } }),
          )
      })
      await p.goto(
        base + (en ? 'en/' : '') + 'cosmos/' + (process.env.CHECK || ''),
        { waitUntil: 'domcontentloaded', timeout: 35000 },
      )
      assert((await p.innerText('.main')).includes('81'))
      await p.click('#stats')
      assert.equal(await p.locator('#cloud').count(), 0)
      await p.fill('input', 'Nova')
      const action = (name) => p.getByText(name, { exact: true }).click()
      await action(en ? 'Save nickname' : '保存昵称')
      const dl = p.waitForEvent('download')
      await action(en ? 'Export save' : '导出存档')
      const path = await (await dl).path()
      assert.equal(JSON.parse(fs.readFileSync(path)).nickname, 'Nova')
      await p.fill('input', 'Comet')
      await action(en ? 'Save nickname' : '保存昵称')
      const choose = p.waitForEvent('filechooser')
      await action(en ? 'Import save' : '导入存档')
      p.once('dialog', (d) => d.accept())
      await (await choose).setFiles(path)
      await p.locator('#stats').filter({ hasText: 'Nova' }).waitFor()
      await p.click('.main')
      await p.waitForFunction(() =>
        document.querySelector('#count').textContent.includes('/'),
      )
      if (en)
        await p.waitForFunction(
          () => document.querySelector('#city').width > 300,
        )
      assert.deepEqual(errors, [])
      console.log(
        en ? 'English' : 'Chinese',
        'level 81, nickname, export/import and start passed',
      )
      await p.close()
    }
  } finally {
    await browser.close()
  }
})()
