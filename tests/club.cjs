const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const {points,rank,decode}=vm.runInNewContext(fs.readFileSync('shared/club.js','utf8')+';dailyClub')
assert.equal(points([8,18,5,35]),400)
assert.equal(points([1,9,1,0]),82)
const day=21000,code='MG1-21000-ABC123-8-18-5-35'
assert.equal(decode(code,day).score,400)
for(const invalid of [code+'0',code.replace('-8-','-9-'),code.replace('ABC123','<html>'),code.replace('-5-','-0.5-')]){
 assert.equal(decode(invalid,day),null)
}
assert.equal(decode(code,day+1),null)
const scores=rank([{tag:'A',score:10},{tag:'B',score:50},{tag:'B',score:20},{tag:'C',score:50}])
assert.equal(JSON.stringify(scores),JSON.stringify([{tag:'B',score:50,place:1},{tag:'C',score:50,place:1},{tag:'A',score:10,place:3}]))
console.log('Daily codes, goal bounds, expiry, deduplication and ties OK')
