const fs = require('node:fs')
const assert = require('node:assert/strict')
const vm = require('node:vm')
const read = path => fs.readFileSync(path,'utf8')
const home = read('index.html')
const urls = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1])
const schema = [...home.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
 .map(m=>JSON.parse(m[1])).find(o=>o['@type']==='ItemList')
const catalog = vm.runInNewContext(home.slice(home.indexOf('const GAMES = ['),home.indexOf('\n];',home.indexOf('const GAMES = ['))+3)+'\nGAMES')
assert.equal(schema.numberOfItems,catalog.length)
assert.equal(schema.itemListElement.length,catalog.length)
assert.equal(new Set(catalog.map(g=>g.path)).size,catalog.length)
for(const [i,game] of catalog.entries()){
 const page=read(game.path)
 const dir=game.path.split('/')[0]
 const link='https://play.mini-games.win/'+dir+'/'
 assert.equal(schema.itemListElement[i].url,link)
 assert.equal(schema.itemListElement[i].name,game.name)
 assert.equal(urls.filter(url=>url===link).length,1,link)
 if(page.includes('../shared/arcade.js')){
  assert(page.includes('data-id="'+dir+'"'))
  new vm.Script(read(dir+'/game.js'))
 }
}
console.log('Verified',catalog.length,'game entries')
