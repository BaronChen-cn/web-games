const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const source=p=>fs.readFileSync(p,'utf8')
const core=source('shared/arcade.js')
const math=core.slice(core.indexOf('const colors'),core.indexOf('function read'))
const data={},events=[],buttons={}
let now=21000*86400000
const env={Math,Date:{now:()=>now},console,id:'farm',clearInterval(){},setInterval(){},L:v=>v,tone(){},hint(){},paint(){},finish(){},eventLog:k=>events.push(k),
 read:(k,f)=>data[k]??f,write:(k,v)=>{data[k]=structuredClone(v);return true},
 document:{createElement:()=>({style:{},append(){}})},$:()=>({after(){},remove(){}}),
 action:(label,f)=>{buttons[label]=f;return {classList:{toggle(){},remove(){}}}}}
const run=(s)=>vm.runInNewContext(s,env)
run(math+source('shared/quests.js')+source('farm/game.js')+';let game=createGame()')
for(let i=0;i<8;i++){
 run('game.down(35,192);game.down(35,192)')
 now+=5600
 run('game.down(35,192)')
}
assert.equal(data['farm-v1'].stock[0],8)
assert.equal(data['quest-v1-farm'].streak,1)
run('game=createGame();game.down(160,73)')
assert.equal(data['farm-v1'].stock[0],6)
buttons['集市']()
run('game.down(80,210)')
now+=86400000
run('game=createGame()')
assert.equal(data['farm-v1'].gold,24+12-25+480)
run('const quest=mission(8,"","");for(let i=0;i<12;i++)quest()')
assert.equal(data['quest-v1-farm'].streak,2)
assert.equal(events.filter(v=>v==='quest_complete').length,2)
now+=2*86400000
run('for(let i=0;i<8;i++)quest()')
assert.equal(data['quest-v1-farm'].streak,1)
const pool={...env,Math:Object.assign(Object.create(Math),{random:()=>.5}),id:'pool',Matter:require('../shared/vendor/matter.min.js')}
vm.runInNewContext(math+source('shared/quests.js')+source('pool/game.js').replace('return {mode:', 'return {balls,status:()=>({moving,turn,shots}),mode:')+';poolMode=1;const table=createGame();table.down(200,364);table.up(320,364);for(let i=0;i<15000;i++)table.tick(1/90);result=table.status()',pool)
assert.ok(pool.result.shots>=2)
assert.equal(pool.result.turn,0)
assert.equal(pool.result.moving,false)
console.log('Farm harvest, offline cap, streak rollover and CPU turn OK')
