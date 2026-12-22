function createGame(){
 const {rng,level,win}=campaign(30)
 const items=shuffle(Array.from('🧸🛴🎻🎲📚📸🎈🎨🧲🧵🧢🎺🧤🍎🍐🍒🪴🧩💎🎀🧶👒🕰🔑🦋🎧👜📦🍁🔍🧁🪁🐦🐰🦊🔔🥁💼🥾🧦🪀🍓🍋💡🏀🌻📌🎾'),rng)
 const list=items.map((v,i)=>({v,x:25+i%8*49+rng()*7,y:93+Math.floor(i/8)*55+rng()*9,a:rng()-.5}))
 const targets=shuffle(list.slice(),rng).slice(0,7+level%5)
 let t=100-level,lit=0,chain=0,windowLeft=0,bonus=0,focus=false,freeze=0,charges=1
 function spend(n){
  t=Math.max(0,t-n)
  if(!t)finish(L('时间到','Time up'),0)
 }
 action(L('聚焦','Focus'),()=>{focus=!focus;paint()})
 action(L('冻结','Freeze'),()=>{if(charges){charges--;freeze=5;paint()}})
 action(L('提示 −5秒','Hint −5s'),()=>{lit=2;chain=0;spend(5);paint()})
 return {tick(dt){lit-=dt;windowLeft-=dt;if(windowLeft<=0)chain=0;freeze=Math.max(0,freeze-dt);if(!freeze)spend(dt)},down(x,y){
 const i=targets.findIndex(p=>dist({x,y},p)<23)
 if(i<0){chain=0;spend(2);return}
 chain++;windowLeft=4;lit=0
 bonus+=Math.min(5,chain-1)*10
 targets.splice(i,1)[0].done=true;tone()
 if(!targets.length)win(Math.ceil(t*10)+bonus)
 },draw(){
 box(0,0,400,500,0,['#603c43','#154653','#3c315e'][level%3])
 hud('🔍 '+level+'   ×'+chain+'   +'+bonus,(freeze?'❄ '+Math.ceil(freeze):charges?'❄ ×1':'')+'   ⏱ '+Math.ceil(t))
 if(windowLeft>0&&chain)box(12,53,376*windowLeft/4,4,2,'#ffdb78')
 for(let j=0;j<6;j++)box(0,116+j*55,400,11,3,'#db9363')
 for(const p of list)if(!p.done){
 if(lit>0&&targets[0]===p)dot(p.x,p.y,24,accent)
 c.save();c.translate(p.x,p.y);c.rotate(p.a);text(p.v,0,0,31);c.restore()
 }
 if(focus&&targets.length){
  box(7,390,386,108,16,'#142238')
  text(L('寻找','Find')+'  '+targets[0].v,200,444,42)
  return
 }
 box(7,417,386,69,18,'#fbe3c5')
 targets.forEach((p,i)=>text(p.v,200+(i-(targets.length-1)/2)*33,452,26))
 }}
}
