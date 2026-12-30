// Replay level solutions using the same game callbacks as the canvas.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const core=fs.readFileSync('shared/arcade.js','utf8')
for(const [name,fields,replay] of [
 ['sand','solution,tubes',`for(const [i,j] of g.solution){if(won)break;actions['演示一步']()}`],
 ['bus','seq,w',`for(const i of g.seq)g.down(20+(i+.5)*g.w,220)`],
 ['arrows','moves,w,n',`for(const [i] of g.moves)g.down(20+(i%g.n+.5)*g.w,82+(Math.floor(i/g.n)+.5)*g.w)`]
]){
 const source=fs.readFileSync(name+'/game.js','utf8').replace('return {down(', 'return {'+fields+',down(')
 for(let level=1;level<=20;level++){
  const test={level,won:false,actions:{},action:(k,f)=>test.actions[k]=f,hint(){},begin(){},paint(){},tone(){},finish(){throw Error('lost')}}
  vm.runInNewContext(core.slice(core.indexOf('const colors'),core.indexOf('function read'))+
  'function campaign(){return {level,rng:random(level*5517),win(){won=true}}}'+source+';const g=createGame();'+replay,test)
  assert.ok(test.won,name+' '+level)
 }
 console.log(name,20)
}
