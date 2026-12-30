const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const read=p=>fs.readFileSync(p,'utf8')
const {topics}=require('../scripts/features.cjs')
const site=read('sitemap.xml')
function check(path,type){
 const url='https://play.mini-games.win/'+path+'/'
 const page=read(path+'/index.html')
 assert.equal(site.split('<loc>'+url+'</loc>').length,2,url)
 assert(page.includes('rel="canonical" href="'+url+'"'))
 const meta=JSON.parse(page.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1])
 assert.equal(meta.url,url)
 assert.equal(meta['@type'],type)
 assert(meta.description.length>50)
 for(const [,path] of page.matchAll(/(?:href|src)="\/([^"]+)"/g)){
  assert(fs.existsSync(path.endsWith('/')?path+'index.html':path),path)
 }
 return page
}
for(const {slug,ids} of topics){
 const page=check('en/'+slug,'CollectionPage')
 assert(read('en/index.html').includes('/en/'+slug+'/'))
 for(const id of ids){
  const guide=check('en/guide/'+id,'Article')
  assert(guide.includes('/en/'+id+'/'))
  assert(page.includes('/en/guide/'+id+'/'))
  const game=read('en/'+id+'/index.html')
  assert(game.includes('/en/guide/'+id+'/')&&game.includes('/en/'+slug+'/'))
 }
}
const core=read('shared/arcade.js')
function run(id,scenario){
 const data={},buttons={}
 const env={assert,buttons,data,action:(label,fn)=>buttons[label]=fn,
  read:k=>data[k],write:(k,v)=>data[k]=structuredClone(v),
  finish:(_,score)=>{env.result=score},L:(_,en)=>en,paint(){},tone(){},reset(){}}
 const code=core.slice(core.indexOf('const colors'),core.indexOf('function read'))+
  'function campaign(){return {level:1,rng:random(5517),win:n=>finish("",n)}}\n'+
  read(id+'/game.js').replace('return {down(',id==='parking'?'return {cars,getStar:()=>star,down(':'return {bars,point,slots,down(').replace('return {tick(dt)','return {targets,tick(dt)')+
  '\nMath.random=()=>0;let g=createGame();'+scenario
 vm.runInNewContext(code,env,{timeout:1500})
}
run('parking',`
 const n=g.cars.length
 function best(){const p=g.getStar();g.down(70+p.i%6*52,118+Math.floor(p.i/6)*52)}
 best();buttons.Undo()
 while(g.cars.length)best()
 assert.equal(result,45*n)`)
run('screws',`
 function tap(i){const p=g.point(g.bars[i],1);g.down(p.x,p.y)}
 tap(8);tap(7);tap(6);assert.equal(g.slots.length,2)
 buttons.Undo();tap(7);tap(6);assert.equal(result,3)`)
run('hunt',`
 buttons.Freeze();g.tick(3)
 const n=g.targets.length
 while(g.targets.length){const p=g.targets[0];g.down(p.x,p.y)}
 assert.equal(result,990+Array.from({length:n},(_,i)=>Math.min(i,5)*10).reduce((a,b)=>a+b))`)
run('market',`
 for(let i=0;i<3;i++){g.tick(2.4);g.down(30,90)}
 assert.equal(data['shop-save'].gold,78)
 buttons['Aisle $60']()
 g.tick(60);assert.equal(result,80)
 g=createGame();g.down(20,195)
 assert.equal(data['shop-save'].gold,10)
 assert.equal(data['shop-save'].aisles,3)`)
run('sushi',`
 function rice(){g.down(20,360)}
 function fish(){g.down(160,360)}
 rice();rice();buttons['Undo ingredient']();fish();g.down(30,275)
 g.tick(86);assert.equal(result,20)
 buttons.Rush();g=createGame();assert.equal(g.mode,'rush')
 rice();fish();fish();g.down(30,275);g.tick(46);assert.equal(result,30)`)
console.log('Two collections, five guides and five gameplay scenarios passed')
