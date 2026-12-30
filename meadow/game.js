let meadowDaily=false
function createGame(){
 const match=mission(18,'消除三连','Match triples')
 let points=0,combo=0,best=0,tip=null,helps=0,lastMatch=0
 const counted=new Set()
 const camp=campaign(40),rng=meadowDaily?random(daySeed):camp.rng
 const symbols=[...'ABCDEFGHI'].map((_,i)=>['🐏','🌽','🐄','🥕','🐣','🥬','🍒','🌻','🐝'][i])
 const pile=[],tray=[],history=[]
 // Each ascending layer has complete triples. Deal in groups of two triples.
 for(let z=0;z<3;z++){
  const ids=range(6).map(i=>(i+2*z)%9)
  const deal=shuffle(ids,rng).flatMap(i=>[i,i,i])
  for(let j=0;j<18;j+=6)shuffle(deal.splice(j,6),rng).forEach((v,k)=>deal.splice(j+k,0,v))
  for(let j=0;j<18;j++)pile.push({serial:pile.length,v:deal[j],z,x:21+j%6*58+z*9,y:98+Math.floor(j/6)*82+z*21})
 }
 const open=p=>!pile.some(q=>q.z>p.z&&Math.abs(q.x-p.x)<51&&Math.abs(q.y-p.y)<62)
 action(L('撤回','Undo'),()=>{if(history.length){const [i,p,t,score]=history.pop();points=score;combo=0;tip=null;helps++;pile.splice(i,0,p);tray.splice(0,99,...t);paint()}})
 action(meadowDaily?L('冒险','Journey'):L('每日','Daily'),()=>{meadowDaily=!meadowDaily;reset()})
 action(L('提示','Hint'),()=>{
  const candidates=pile.filter(open)
  const rank=p=>tray.filter(v=>v===p.v).length*10+candidates.filter(q=>q.v===p.v).length
  tip=candidates.sort((a,b)=>rank(b)-rank(a))[0];helps++;paint()
 })
 return {mode:meadowDaily?'daily':'journey',down(x,y){
  const i=pile.findLastIndex(p=>Math.abs(x-p.x-25)<26&&Math.abs(y-p.y-31)<32)
  if(i<0||!open(pile[i]))return
  const p=pile.splice(i,1)[0];tip=null;history.push([i,p,tray.slice(),points])
  tray.push(p.v);tray.sort()
  if(tray.filter(v=>v===p.v).length===3){tray.splice(tray.indexOf(p.v),3)
   combo=history.length-lastMatch<=3?combo+1:1;lastMatch=history.length
   points+=30+Math.min(5,combo-1)*10;best=Math.max(best,combo)
   const index=(54-pile.length-tray.length)/3
   if(!counted.has(index)){counted.add(index);match()}
   tone(650+Math.min(5,combo)*65)}
  if(!pile.length){const total=Math.max(1,points-helps*10);meadowDaily?finish(day,total,'×'+best):camp.win(total)}
  else if(tray.length>=7)finish(L('篮子已满','Basket full'),Math.max(0,points-helps*10))
 },draw(){
  countryside(meadowDaily||camp.level%2===0)
  hud(meadowDaily?day:'🌾 '+camp.level,'✿ '+Math.max(0,points-helps*10)+'   ×'+combo)
  for(const p of pile)tile(p.x,p.y,51,62,p===tip?'#fff979':open(p)?'#fff1ce':'#799381',symbols[p.v],31)
  box(15,351,370,39,15,'#23452edb')
  text(L('剩余 ','Left ')+pile.length+'   ·   '+L('最佳连击 ','Best streak ')+best+'   ·   −'+helps*10,200,370,15)
  range(7).forEach(i=>tile(8+i*55,406,51,64,'#e9b27d',symbols[tray[i]]||'',31))
 }}
}
