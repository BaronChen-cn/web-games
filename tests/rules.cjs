const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const core=fs.readFileSync('shared/arcade.js','utf8')
function check(name,fields,run){
 const source=fs.readFileSync(name+'/game.js','utf8').replace(/return \{\s*(?=down\()/,'return {'+fields+',')
 const scope={assert,action(){},hint(){},tone(){},finish(){},paint(){}}
 vm.runInNewContext(core.slice(core.indexOf('const colors'),core.indexOf('function read'))+
 'let level=1;function campaign(){return {level,rng:random(level*5517),win(){}}}'+source+';'+run,scope)
 console.log(name,'ok')
}
check('xiangqi','board,moves,check,legal,can',`
const g=createGame()
assert.equal(g.moves.length,44)
const b=range(90).fill('')
b[4]='k';b[85]='K'
assert(g.check(b,1))
b[49]='R'
assert(!g.legal(b,1).some(([i,j])=>i===49&&j===48))
b[64]='H';b[55]='P'
assert(!g.can(b,64,45))
b[55]='';assert(g.can(b,64,45))
b[64]='C';b[46]='p';assert(!g.can(b,64,46))
b[55]='P';assert(g.can(b,64,46))
g.down(28,341);g.down(28,298)
`)
check('tiles','cards,open',`
for(level=1;level<=20;level++){
 const {cards,open}=createGame()
 assert(cards.every(p=>p.v))
 assert(cards.some(p=>open(p,cards)&&cards.some(q=>q!==p&&q.v===p.v&&open(q,cards))))
}
`)
