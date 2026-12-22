let meadowDaily=false
function createGame(){
 const camp=campaign(40),rng=meadowDaily?random(daySeed):camp.rng
 const symbols=[...'ABCDEFGHI'].map((_,i)=>['🐏','🌽','🐄','🥕','🐣','🥬','🍒','🌻','🐝'][i])
 const pile=[],tray=[],history=[]
 // Each ascending layer has complete triples. Deal in groups of two triples.
 for(let z=0;z<3;z++){
  const ids=range(6).map(i=>(i+2*z)%9)
  const deal=shuffle(ids,rng).flatMap(i=>[i,i,i])
  for(let j=0;j<18;j+=6)shuffle(deal.splice(j,6),rng).forEach((v,k)=>deal.splice(j+k,0,v))
  for(let j=0;j<18;j++)pile.push({v:deal[j],z,x:21+j%6*58+z*9,y:98+Math.floor(j/6)*82+z*21})
 }
 const open=p=>!pile.some(q=>q.z>p.z&&Math.abs(q.x-p.x)<51&&Math.abs(q.y-p.y)<62)
 action(L('撤回','Undo'),()=>{if(history.length){const [i,p,t]=history.pop();pile.splice(i,0,p);tray.splice(0,99,...t);paint()}})
 action(meadowDaily?L('冒险','Journey'):L('每日','Daily'),()=>{meadowDaily=!meadowDaily;reset()})
 return {down(x,y){
  const i=pile.findLastIndex(p=>Math.abs(x-p.x-25)<26&&Math.abs(y-p.y-31)<32)
  if(i<0||!open(pile[i]))return
  const p=pile.splice(i,1)[0];history.push([i,p,tray.slice()])
  tray.push(p.v);tray.sort()
  if(tray.filter(v=>v===p.v).length===3){tray.splice(tray.indexOf(p.v),3);tone(840)}
  if(!pile.length)meadowDaily?finish(day,540):camp.win(camp.level*540)
  else if(tray.length>=7)finish(L('篮子已满','Basket full'),(54-pile.length-tray.length)*10)
 },draw(){
  box(0,0,400,500,0,'#275a50')
  hud(meadowDaily?day:'🌾 '+camp.level,'✿ '+pile.length)
  for(const p of pile)tile(p.x,p.y,51,62,open(p)?'#fff1c2':'#7a9283',symbols[p.v],31)
  range(7).forEach(i=>tile(8+i*55,406,51,64,'#e9b27d',symbols[tray[i]]||'',31))
 }}
}
