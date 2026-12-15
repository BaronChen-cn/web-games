function createGame(){
 const p=[{x:70,y:150},{x:330,y:330}],timers=[0,0],touch=new Map()
 let owner=0,time=40,lock=0,boost=[0,0],orb={x:200,y:240}
 const buttons=[['KeyA','KeyD','KeyW','KeyS'],['ArrowLeft','ArrowRight','ArrowUp','ArrowDown']]
 return {keyset:buttons.flat(),
 down(x,y,i){touch.set(i,{k:x<200?0:1,x,y,u:x,v:y})},
 move(x,y,i){const a=touch.get(i);if(a){a.u=x;a.v=y}},
 up(x,y,i){touch.delete(i)},cancel(){touch.clear()},
 tick(dt){
  time-=dt;lock-=dt
  p.forEach((q,i)=>{
   let [l,r,u,d]=buttons[i].map(k=>+keys.has(k)),dx=r-l,dy=d-u
   for(const a of touch.values())if(i===a.k){dx=(a.u-a.x)/26;dy=(a.v-a.y)/26}
   const s=(boost[i]>0?245:i===owner?129:174)*dt/Math.max(1,Math.hypot(dx,dy))
   q.x=clamp(q.x+dx*s,21,379);q.y=clamp(q.y+dy*s,80,405)
   boost[i]-=dt
   if(dist(q,orb)<25){boost[i]=1.4;orb={x:50+Math.random()*300,y:110+Math.random()*260};tone()}
  })
  if(lock<=0&&dist(...p)<40){owner=1-owner;lock=1.8;tone(890)}
  timers[owner]+=dt
  if(time<=0)finish(timers[0]>timers[1]?'狐狸获胜':'熊猫获胜',Math.round(Math.max(...timers)*10),'持有秒数 × 10')
 },draw(){
  hud('🦊 '+timers[0].toFixed(1),'🐼 '+timers[1].toFixed(1))
  text(Math.ceil(time),200,30,21)
  box(4,57,392,371,26,'#225e50')
  for(let i=0;i<10;i++)line(200,68+i*36,200,82+i*36,3,'#ffffff33')
  text('⚡',orb.x,orb.y,26)
  p.forEach((q,i)=>{
   dot(q.x,q.y,23,i?'#72eaff':'#ffa04d')
   if(boost[i]>0)dot(q.x,q.y,30,'#ffe36666')
   text(i?'🐼':'🦊',q.x,q.y,31)
   if(owner===i)text(lock>0?'🛡️':'👑',q.x,q.y-23,21)
   box(6+i*199,440,189,50,16,i?'#165878':'#803f35')
   text(i?'熊猫 · 方向键':'狐狸 · WASD',100+i*200,465,17)
  })
  for(const a of touch.values()){dot(a.x,a.y,29,'#ffffff45');line(a.x,a.y,a.u,a.v,6,'#ffffff88')}
  if(!started)text('左右各一指拖动 · 抢皇冠',200,300,20)
 }}
}
