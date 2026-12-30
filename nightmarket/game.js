function createGame(){
  const key='nightmarket-save'
  const goals=[4,5,6,7,8]
  const recipes=[
    {emoji:'🍢',name:L('海风串烧','Seaside Skewers'),color:'#ffad68'},
    {emoji:'🧋',name:L('椰云冰饮','Coconut Cooler'),color:'#74d9ff'},
    {emoji:'🍜',name:L('渔港面档','Harbor Noodles'),color:'#ff7b9d'}
  ]
  const fresh=()=>({day:1,served:0,gold:28,rep:0,stock:[2,2,2],speed:0,stall:0,decor:0,orders:[]})
  let s=read(key,null)
  if(!s||!Array.isArray(s.stock)||s.stock.length!==3||s.day<1||s.day>5||
    ![...s.stock,s.day,s.served,s.gold,s.rep,s.speed,s.stall,s.decor].every(v=>Number.isSafeInteger(v)&&v>=0)){
    if(s)hint(L('存档数据异常，已恢复到第一天','Save data was reset safely'))
    s=fresh()
  }
  s.orders=Array.isArray(s.orders)?s.orders.filter(o=>o&&Number.isInteger(o.recipe)&&o.recipe>=0&&o.recipe<3):[]
  let particles=[],floaters=[],pulse=0,orderClock=0
  const scene=[L('海风初见','First Breeze'),L('灯火成街','Lantern Street'),L('潮声满席','Tide of Guests'),L('星光庆典','Starlit Festival'),L('海岛盛宴','Island Feast')]
  const save=()=>{s.last=Date.now();if(!write(key,s))hint(L('存储不可用，本局仅保留在当前页面','Storage unavailable. Progress stays on this page'))}
  const nextRecipe=()=>Math.floor(random((s.day*7919)+(s.served*131)+s.rep*17)()*3)
  function ensureOrders(){
    while(s.orders.length<Math.min(3,2+Math.floor(s.day/2)) && s.served<goals[s.day-1])s.orders.push({recipe:nextRecipe(),patience:100,serial:s.served+s.orders.length})
  }
  ensureOrders()
  function burst(x,y,color){for(let i=0;i<14;i++)particles.push({x,y,vx:(Math.random()-.5)*120,vy:-40-Math.random()*100,t:.75,color})}
  function upgrade(type){
    const value=s[type],cost=(value+1)*(type==='decor'?35:type==='stall'?50:40)
    if(value>=3)return hint(L('这项升级已达到最高级','This upgrade is already maxed'))
    if(s.gold<cost)return hint(L(`还需要 ${cost-s.gold} 枚金币`,`Need ${cost-s.gold} more coins`))
    s.gold-=cost;s[type]++;save();paint();tone(760);hint(L('夜市变得更有魅力了','The night market feels brighter'))
  }
  action(L('升级备料台','Upgrade prep'),()=>upgrade('speed'))
  action(L('扩建摊位','Expand stall'),()=>upgrade('stall'))
  action(L('装点夜市','Decorate'),()=>upgrade('decor'))
  function resetShop(){write(key,null);reset()}
  function restart(){
    if(ended)return resetShop()
    pause();dialog(L('重新开店？','Restart the market?'),L('将清除这家店的本地经营存档。','This clears the local market save.'),L('继续经营','Keep playing'),()=>{paused=false;closeDialog()})
    game.restart=()=>{if(paused)resetShop();else restart()}
  }
  function closeDay(){
    if(s.day>=5){const score=s.gold+s.rep*12+s.decor*20;write(key,null);finish(L('海岛夜市大获成功','Island Night Market is a hit'),score,L(`五天营业 · ${s.rep} 颗星`,`Five days served · ${s.rep} stars`));return}
    s.day++;s.served=0;s.stock=[2+s.speed,2+s.speed,2+s.speed];s.orders=[];ensureOrders();save();eventLog('market_day',{level:s.day});hint(L(`第 ${s.day} 天：${scene[s.day-1]}`,`Day ${s.day}: ${scene[s.day-1]}`));tone(880)
  }
  return {restart,
    down(x,y){
      if(s.served>=goals[s.day-1]){if(y>190&&y<285)closeDay();return}
      if(y>330&&y<455){const slot=clamp(Math.floor(x/133),0,2),amount=1+s.speed;s.stock[slot]=Math.min(12,s.stock[slot]+amount);burst(66+slot*134,390,recipes[slot].color);hint(L(`备好 ${recipes[slot].name}`,`Prepared ${recipes[slot].name}`));save();tone(520);return}
      if(y>105&&y<265){
        const slot=clamp(Math.floor((x-22)/119),0,2),order=s.orders[slot];if(!order)return
        const recipe=recipes[order.recipe]
        if(!s.stock[order.recipe]){hint(L(`先补充 ${recipe.name}`,`Restock ${recipe.name} first`));tone(220);return}
        s.stock[order.recipe]--;s.served++;s.gold+=12+s.speed*3+(order.patience>70?4:0);s.rep+=order.patience>60?1:0
        s.orders.splice(slot,1);ensureOrders();burst(80+slot*120,205,recipe.color);floaters.push({x:80+slot*120,y:250,text:L('+金币','+ coins'),t:1});hint(L('订单完成，客人很满意！','Order served. The guest is delighted!'));save();tone(820);return
      }
      save()
    },
    tick(dt){
      orderClock+=dt;pulse+=dt
      if(orderClock>.7){orderClock=0;s.orders.forEach((o,i)=>{o.patience=Math.max(18,o.patience-(.8+i*.15-s.speed*.12))})}
      particles=particles.filter(p=>(p.t-=dt)>0);particles.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=130*dt})
      floaters=floaters.filter(p=>(p.t-=dt)>0);floaters.forEach(p=>p.y-=18*dt)
    },
    draw(){
      const goal=goals[s.day-1],night=s.day>=3
      const sky=c.createLinearGradient(0,0,0,500);sky.addColorStop(0,night?'#152557':'#245b71');sky.addColorStop(.58,night?'#362957':'#e29268');sky.addColorStop(1,'#0e2439');c.fillStyle=sky;c.fillRect(0,0,400,500)
      for(let i=0;i<36;i++){const x=(i*83+17)%400,y=(i*47+21)%180;c.globalAlpha=.35+.25*Math.sin(pulse*2+i);dot(x,y,1.2,'#fff4bb')}c.globalAlpha=1
      dot(335,68,30,night?'#ffe7a0':'#fff2c7');dot(335,68,25,night?'#7f5d76':'#f6c58e')
      c.fillStyle=night?'#10294b':'#277e91';c.fillRect(0,300,400,200);for(let i=0;i<7;i++)line(0,320+i*26,400,320+i*26,2,'#ffffff18')
      box(0,284,400,40,0,night?'#4a2c38':'#ba654f');line(0,288,400,288,3,'#f8c178')
      hud(L(`第 ${s.day} 天 · ${s.served}/${goal}`,`Day ${s.day} · ${s.served}/${goal}`),`🪙 ${s.gold}  ⭐ ${s.rep}`)
      text(scene[s.day-1],200,83,20,'#fff7d1');text(L('先看订单，再准备对应食材','Read orders, then prepare ingredients'),200,104,12,'#ffe7bf')
      s.orders.forEach((o,i)=>{const x=15+i*128,r=recipes[o.recipe];box(x,122,116,151,16,'#07162dcc');box(x+5,127,106,54,12,r.color);text(r.emoji,x+58,154,31);text(['🐯','🐼','🦊','🐨'][(o.serial+s.day)%4],x+58,213,40);text(r.name,x+58,245,11,'#fff');box(x+14,258,88,6,3,'#ffffff30');box(x+14,258,88*o.patience/100,6,3,o.patience>60?'#82f2bd':'#ff8298');if(i===0)text(L('优先交付','NEXT'),x+58,276,10,'#ffe48c')})
      if(s.served>=goal){box(45,125,310,142,22,'#081a30e8');text(L('今日营业完成！','Shift complete!'),200,160,24,'#ffe4a0');text(L('收好摊位，准备迎接下一晚','Close the stall and prepare for tomorrow'),200,192,13,'#d6efff');tile(100,215,200,45,accent,L(s.day>=5?'完成夜市庆典 ›':'下一天 ›',s.day>=5?'Finish festival ›':'Next day ›'),18)}
      for(let i=0;i<3;i++){const r=recipes[i],x=8+i*134;box(x,326,118,126,17,'#06182bde');box(x+5,331,108,55,14,r.color);text(r.emoji,x+59,359,36);text(r.name,x+59,398,11,'#fff');text(L(`库存 ${s.stock[i]}`,`Stock ${s.stock[i]}`),x+59,422,13,'#fff6df');if(i<=s.stall)dot(x+101,342,6,'#ffe46e')}
      text(L(`备料效率 +${s.speed}　摊位 ${s.stall+1}/4　装饰 ${s.decor}/3`,`Prep +${s.speed}　Stalls ${s.stall+1}/4　Decor ${s.decor}/3`),200,474,12,'#e8f8ff')
      particles.forEach(p=>{c.globalAlpha=Math.max(0,p.t/.75);dot(p.x,p.y,3,p.color)});c.globalAlpha=1;floaters.forEach(p=>{c.globalAlpha=p.t;text(p.text,p.x,p.y,14,'#ffe071');c.globalAlpha=1})
    }}
}
