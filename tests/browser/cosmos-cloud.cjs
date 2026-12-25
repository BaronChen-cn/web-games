const { chromium } = require('playwright')
const { service } = require('../../server/cosmos.cjs')
const assert = require('node:assert/strict')
const { randomBytes } = require('node:crypto')
const base = 'http://127.0.0.1:29765'
;(async () => {
  const browser = await chromium.launch({ channel: 'chrome' })
  const server = service(':memory:', base).listen(29765, '127.0.0.1')
  try {
    const password = randomBytes(20).toString('hex')
    for (const registration of [true, false]) {
      const page = await browser.newPage({
        viewport: { width: 390, height: 844 },
      })
      page.setDefaultTimeout(6000)
      await page.route('**/*', (r) =>
        r.request().url().startsWith(base) ? r.continue() : r.abort(),
      )
      await page.goto(base + '/en/cosmos/')
      await page.click('#stats')
      if (registration) {
        await page.fill('input', 'StarPilot')
        await page.getByText('Save nickname', { exact: true }).click()
      }
      await page.click('#cloud')
      await page.fill('input[type=text]', 'pilot01')
      await page.fill('input[type=password]', password)
      await page
        .getByText(registration ? 'Register' : 'Sign in', { exact: true })
        .click()
      await page.waitForSelector('text=Upload local save')
      if (registration) {
        await page.click('text=Upload local save')
        await page.waitForSelector('text=Cloud revision 1')
      } else {
        page.once('dialog', (d) => d.accept())
        await page.click('text=Restore cloud save')
        await page.waitForSelector('#stats')
        assert((await page.innerText('#stats')).includes('StarPilot'))
      }
      await page.close()
    }
    console.log('Two browser contexts signed in and shared one cloud save')
  } finally {
    server.close()
    await browser.close()
  }
})()
