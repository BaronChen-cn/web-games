const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=p=>fs.readFileSync(p,'utf8')
const core=read('shared/arcade.js')
for(const id of ['purr','escape','tidy','trick']){
 const source=read(id+'/game.js')
 const max={purr:300,escape:20,tidy:30,trick:100}[id]
 for(let level=1;level<=max;level++){
  const env={keys:new Set(),level,won:false,action(){},tone(){},paint(){},L:s=>s,assert}
  const data={purr:'solution,count',escape:'board,free',tidy:'pieces,active',trick:'platforms'}[id]
  const test={
   purr:'assert.equal(g.count(),1);g.solution.forEach((x,y)=>g.down(20+(x+.5)*360/g.solution.length,79+(y+.5)*360/g.solution.length))',
   escape:'while(g.board.some(Boolean)){const i=g.board.findIndex((v,j)=>v&&g.free(j));assert(i>=0);const n=Math.sqrt(g.board.length),x=39+(i%n+.5)*322/n,y=89+(Math.floor(i/n)+.5)*322/n;g.down(x,y);g.down(x,y)}',
   tidy:'for(let k=0;k<30;k++){let p=g.pieces.find(p=>g.active().includes(p.i));g.down(p.x,p.y);g.up(p.x,p.y)}',
   trick:'g.down(200,445);for(let k=0;k<5;k++){g.key("Space");g.down(200,445);for(let i=0;i<90;i++){if(i===52)g.up();g.tick(1/120)}}'
  }[id]
  vm.runInNewContext(core.slice(core.indexOf('const colors'),core.indexOf('function read'))+
    'function campaign(){return {level,rng:random(level*5517),win(){won=true}}}'+
    source.replace('return {down(', 'return {'+data+',down(')+';const g=createGame();'+test,env)
  assert.ok(env.won,id+' level '+level)
 }
 console.log(id,max)
}
const site=read('sitemap.xml')
for(const row of read('shared/english.txt').trim().split('\n')){
 const [id,name]=row.split('|')
 const page=read('en/'+id+'/index.html')
 assert(page.includes('<title>'+name+' | Mini Games'),id)
 assert(site.includes('/en/'+id+'/</loc>'),id)
 for(const [,src] of page.matchAll(/src="([^"]+)"/g))if(!src.includes(':')&&!src.includes('$'))assert(fs.existsSync('en/'+id+'/'+src.split(/[?#]/)[0]),src)
}
