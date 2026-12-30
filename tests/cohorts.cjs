const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const code=fs.readFileSync('shared/locale.js','utf8')
const events=[],storage=new Map()
for(const day of [100,100,101,101,102,107,107]){
 const listeners={}
 const link={}
 const document={currentScript:{dataset:{page:'tidy'}},documentElement:{lang:'zh'},addEventListener(k,f){listeners[k]=f},removeEventListener(k){delete listeners[k]},createElement(){return link},body:{append(){}},querySelector(){return null}}
 vm.runInNewContext(code,{document,Date:{now:()=>day*86400000},location:{search:day===100?'?from=de':''},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,String(v))},window:{gtag:(type,name,p)=>events.push([name,p.cohort_day,p.portal_lang])}})
 listeners.DOMContentLoaded()
 listeners.pointerdown({target:{}})
}
assert.deepEqual(events.filter(e=>e[1]),[['arcade_first',100,'de'],['arcade_return_d1',100,'de'],['arcade_return_d7',100,'de']])
console.log('Cohort and repeat-visit deduplication OK')
