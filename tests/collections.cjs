const fs = require('node:fs'),
  assert = require('node:assert/strict')
const read = (file) => fs.readFileSync(file, 'utf8')
const links = Array.from(
  read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g),
  (m) => m[1],
)
assert.equal(new Set(links).size, links.length)
for (const prefix of ['', 'en/']) {
  const folders = fs
    .readdirSync(prefix + 'collections', { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name + '/')
  assert.equal(folders.length, 18)
  for (const slug of ['', ...folders]) {
    const path = prefix + 'collections/' + slug,
      url = 'https://play.mini-games.win/' + path
    const html = read(path + 'index.html')
    assert(links.includes(url))
    const json = JSON.parse(
      html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1],
    )
    assert.equal(json.url, url)
    assert(
      json.mainEntity.itemListElement.length >=
        (slug === 'learn-chinese/' ? 2 : 3),
    )
    for (const [, v] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const dest = new URL(v.replaceAll('&amp;', '&'), url)
      if (dest.origin !== 'https://play.mini-games.win') continue
      const file = dest.pathname.slice(1)
      assert(
        fs.existsSync(file + (dest.pathname.endsWith('/') ? 'index.html' : '')),
        path + ' ' + v,
      )
    }
  }
}
console.log(
  '38 bilingual collection pages, canonical URLs, schema and targets passed',
)
