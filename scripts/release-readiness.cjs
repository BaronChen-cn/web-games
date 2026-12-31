#!/usr/bin/env node
/**
 * Offline release gate for the public H5 arcade.
 * It checks the parts we can verify without waiting for an ad-network or
 * platform approval.
 */
const fs = require('fs')
const path = require('path')

const root = path.resolve(__dirname, '..')
const checks = []
function check(name, ok, detail) {
  checks.push({ name, ok: Boolean(ok), detail })
}
function exists(relative) {
  return fs.existsSync(path.join(root, relative))
}
function read(relative) {
  return fs.readFileSync(path.join(root, relative), 'utf8')
}

const publisherId = 'pub-4328689115224962'
const adsTxt = read('ads.txt').trim()
check('ads.txt publisher record', adsTxt === `google.com, ${publisherId}, DIRECT, f08c47fec0942fa0`, adsTxt)

for (const page of ['privacy.html', 'en/privacy.html']) {
  const html = exists(page) ? read(page) : ''
  check(`${page} exists`, Boolean(html), page)
  check(`${page} names analytics and ads`, /Google Analytics/i.test(html) && /Google AdSense/i.test(html), 'Google Analytics + Google AdSense')
  check(`${page} explains local data`, /local storage|本地存储|browser keeps|浏览器.*保存/i.test(html), 'local storage disclosure')
}

for (const page of ['bus/index.html', 'cosmos/index.html', 'nightmarket/index.html', 'tide/index.html', 'aurora/index.html', 'en/bus/index.html', 'en/cosmos/index.html', 'en/nightmarket/index.html', 'en/tide/index.html', 'en/aurora/index.html', 'lightbound/index.html', 'en/lightbound/index.html', 'twinsparks/index.html', 'en/twinsparks/index.html', 'stardustdeck/index.html', 'en/stardustdeck/index.html', 'skyvolley/index.html', 'en/skyvolley/index.html', 'emberwatch/index.html', 'en/emberwatch/index.html']) {
  const html = exists(page) ? read(page) : ''
  check(`${page} monetization adapter`, html.includes('shared/monetization.js'), 'shared/monetization.js')
  check(`${page} analytics or game id`, /data-id=["'](?:bus|cosmos|nightmarket|tide|aurora|lightbound|twinsparks|stardustdeck|skyvolley|emberwatch)["']/.test(html), 'data-id attribute')
  check(`${page} no placeholder ad id`, !/placeholder|ca-pub-0{6,}/i.test(html), 'production ad configuration')
}

for (const asset of ['shared/monetization.js', 'shared/arcade.js', 'sitemap.xml', 'robots.txt']) {
  check(`${asset} exists`, exists(asset), asset)
}

for (const doc of [
  'docs/wechat-release/privacy-policy.md',
  'docs/wechat-release/test-plan.md',
  'docs/wechat-release/cloud-security-checklist.md',
  'docs/wechat-release/release-manifest.json'
]) {
  check(`${doc} exists`, exists(doc), doc)
}

const failures = checks.filter(item => !item.ok)
const result = {
  ok: failures.length === 0,
  checkedAt: new Date().toISOString(),
  checks,
  failures: failures.map(item => item.name)
}
console.log(JSON.stringify(result, null, 2))
if (failures.length) process.exitCode = 1
