const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const env={}
vm.runInNewContext(fs.readFileSync('bus/levels.js','utf8'),env)
for(const level of env.BUS_LEVELS){
 let waiting=[],queue=[],moves=0,won=false,maxWaiting=0
 const stacks=level.stacks.map(a=>a.slice())
 const copies=level.stacks.map(a=>a.slice())
 level.order.forEach(lane=>queue.push(copies[lane].shift()))
 for(const lane of level.order){
  waiting.push(stacks[lane].shift());moves++
  while(queue.length&&waiting.includes(queue[0]))waiting.splice(waiting.indexOf(queue.shift()),1)
  maxWaiting=Math.max(maxWaiting,waiting.length)
  assert.ok(waiting.length<3,`level ${level.id} deadlocked`)
 }
 won=queue.length===0
 assert.equal(won,true,`level ${level.id} did not finish`)
 assert.equal(moves,level.order.length,`level ${level.id} move count`)
 assert.ok(maxWaiting<=2,`level ${level.id} buffer overflow`)
}
console.log('bus playthrough 1-60 complete, max waiting buffer 2')
