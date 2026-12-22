function createGame(){
 const {rng,level,win}=campaign(30)
 const items=shuffle(Array.from('🧸🛴🎻🎲📚📸🎈🎨🧲🧵🧢🎺🧤🍎🍐🍒🪴🧩💎🎀🧶👒🕰🔑🦋🎧👜📦🍁🔍🧁🪁🐦🐰🦊🔔🥁💼🥾🧦🪀🍓🍋💡🏀🌻📌🎾'),rng)
 const list=items.map((v,i)=>({v,x:25+i%8*49+rng()*7,y:93+Math.floor(i/8)*55+rng()*9,a:rng()-.5}))
 const targets=shuffle(list.slice(),rng).slice(0,7+level%5)
 let t=100-level,lit=0
 action(L('提示 −5秒','Hint −5s'),()=>{lit=2;t-=5})
 return {tick(dt){t-=dt;lit-=dt;if(t<=0)finish(L('时间到','Time up'),0)},down(x,y){
 const i=targets.findIndex(p=>dist({x,y},p)<23)
 if(i<0){t-=2;return}
 targets.splice(i,1)[0].done=true;tone()
 if(!targets.length)win(Math.ceil(t*10))
 },draw(){
 box(0,0,400,500,0,'#603c43');hud('🔍 '+level,'⏱ '+Math.max(0,Math.ceil(t)))
 for(let j=0;j<6;j++)box(0,116+j*55,400,11,3,'#db9363')
 for(const p of list)if(!p.done){
 if(lit>0&&targets[0]===p)dot(p.x,p.y,24,accent)
 c.save();c.translate(p.x,p.y);c.rotate(p.a);text(p.v,0,0,31);c.restore()
 }
 box(7,417,386,69,18,'#fbe3c5')
 targets.forEach((p,i)=>text(p.v,200+(i-(targets.length-1)/2)*33,452,26))
 }}
}
