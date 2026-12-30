const fs=require('fs'),vm=require('vm'),assert=require('assert/strict')
const core=fs.readFileSync('shared/arcade.js','utf8')
const helpers=core.slice(core.indexOf('const colors'),core.indexOf('function read'))
for(const [id,fields,max,test] of [
 ['meadow','pile,open',40,'while(g.pile.length&&!ended){let p=g.pile.findLast(q=>g.open(q));g.down(p.x+25,p.y+30)}'],
 ['parking','cars,free',30,'while(g.cars.length&&!ended){let p=g.cars.find(g.free);assert(p);g.down(70+p.i%6*52,118+Math.floor(p.i/6)*52)}'],
 ['hunt','targets',30,'while(g.targets.length&&!ended){let p=g.targets[0];g.down(p.x,p.y)}'],
 ['screws','bars,point',24,'for(const b of g.bars.slice().reverse())for(const d of [1,-1]){const p=g.point(b,d);g.down(p.x,p.y)}']
]){
 const source=fs.readFileSync(id+'/game.js','utf8').replace(/return \{(?=mode:|down\(|tick\()/,'return {'+fields+',')
 for(let level=1;level<=max;level++){
 const env={mission:()=>()=>{},level,ended:false,assert,won:false,L:z=>z,tone(){},action(){},finish(){env.ended=true}}
 vm.runInNewContext(helpers+'function campaign(){return {level,rng:random(level*5517),win(){won=ended=true}}}'+source+';const g=createGame();'+test,env,{timeout:500})
 assert(env.won,id+level)
 }
 console.log(id,max)
}
for(const id of ['moto','demolition']){
 const code=fs.readFileSync(id+'/game.js','utf8')
 for(const level of [1,12]){
  const env={Matter:require('../shared/vendor/matter.min.js'),level,L:z=>z,tone(){},action(){},finish(){env.ended=true},ended:false,won:false,keys:new Set()}
  vm.runInNewContext(helpers+'function campaign(){return {level,win(){won=ended=true}}}'+code+';const g=createGame();'+(id==='moto'?'g.down(300);':'g.down(200,439);')+'for(let i=0;i<1500&&!ended;i++)g.tick(1/60)',env)
  assert(env.won,id+level)
 }
 console.log(id,'physics OK')
}
