let hero=0,biome=0,gear=0
function createGame(){
 const heroes=['🧙','🧝','🛡️'],maps=['🌲','🏜️','❄️']
 const loadout=['⚔️','🧲','💚']
 action(loadout[gear],()=>{gear=(gear+1)%3;reset()})
 action(heroes[hero],()=>{hero=(hero+1)%3;reset()})
 action(maps[biome],()=>{biome=(biome+1)%3;reset()})
 const rank=Math.min(5,Math.floor(read('forest-best-classic',0)/300))
 const p={x:200,y:270}
 let time=0,hp=6+rank,shield=0,xp=0,level=1,kills=0,spawn=0,cd=0,damage=2,rate=.58,pull=65,count=1
 let frost=0,chain=0,ring=0
 let enemies=[],gems=[],beams=[],boss=false,choose=null,target=null
 if(gear===0)damage++
 if(gear===1)pull+=65
 if(gear===2)hp+=3
 if(hero===1){rate=.41;hp-=2}
 if(hero===2){hp+=5;damage++}
 const upgrades=[
 [L('寒霜','Frost'),L('命中减速','Slow targets on hit'),()=>frost+=1],
 [L('连锁','Chain'),L('闪电跳向附近敌人','Shock nearby foes'),()=>chain+=1],
 [L('星环','Orbit'),L('星环自动攻击','Orbiting stars deal damage'),()=>ring+=1],
 ['雷光','伤害 +2',()=>damage+=2],['疾风','攻击间隔缩短 20%',()=>rate=Math.max(.13,rate*.8)],
 ['藤蔓','同时多攻击一个目标',()=>count++],['甘露','恢复 4 点生命',()=>hp+=4],
 ['磁石','拾取范围扩大',()=>pull+=52],['荆棘','近身护盾增强',()=>{hp+=2;damage++}]
 ]
 function add(big){
  const a=Math.random()*6.28
  const elite=!big&&time>30&&Math.random()<.12
  const health=big?160:elite?14:2+Math.floor(time/26)*2
  enemies.push({x:p.x+Math.cos(a)*445,y:p.y+Math.sin(a)*445,hp:health,big,elite,speed:(big?48:elite?72:36+time*.25)*[1,1.22,.85][biome]})
 }
 function move(q,t,s){
  const k=Math.min(1,s/Math.max(.01,dist(q,t)))
  q.x+=(t.x-q.x)*k;q.y+=(t.y-q.y)*k
 }
 const orbit=i=>({x:p.x+65*Math.cos(time*3+i*6.28/ring),y:p.y+65*Math.sin(time*3+i*6.28/ring)})
 const keyset=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS']
 return {keyset,down(x,y){
  if(choose){
   const i=Math.floor((y-148)/88)
   if(choose[i]){choose[i][2]();choose=null;
    if(frost&&chain&&level>=4&&ring===0){ring=1;hint(L('霜雷共鸣 · 解锁星环','Frost + Chain unlocked Orbit'))}
    tone(900)}
  }else target={x,y}
 },move(x,y){if(target)target={x,y}},up(){target=null},cancel(){target=null},
 tick(dt){
  if(choose)return
  time+=dt;spawn-=dt;cd-=dt;shield-=dt
  const [l,r,u,d]=range(4).map(i=>+(keys.has(keyset[i])||keys.has(keyset[i+4])))
  if(target)move(p,target,170*dt)
  else move(p,{x:p.x+(r-l)*20,y:p.y+(d-u)*20},160*dt)
  p.x=clamp(p.x,17,383);p.y=clamp(p.y,82,478)
  if(spawn<=0&&enemies.length<90){add(false);spawn=Math.max(.29,1.15-time*.008)}
  if(time>=90&&!boss){add(true);boss=true;hint('树妖现身，击败它保护森林！')}
  beams=beams.filter(b=>(b.life-=dt)>0)
  if(cd<=0){
   const targets=enemies.filter(q=>dist(q,p)<215).sort((a,b)=>dist(a,p)-dist(b,p)).slice(0,count)
   if(targets.length)cd=rate
   for(const q of targets){
    beams.push({x:q.x,y:q.y,life:.105});q.hp-=damage
    if(frost)q.frozen=.6+frost*.35
    if(chain){
     for(const other of enemies.filter(o=>o!==q&&dist(o,q)<85).slice(0,chain)){
      other.hp-=frost&&other.frozen?damage:damage/2
      beams.push({x:other.x,y:other.y,life:.13})
     }
    }
   }
   for(let i=0;i<ring;i++){
    const orb=orbit(i)
    for(const q of enemies)if(dist(q,orb)<26)q.hp-=dt*14
   }
   for(const q of enemies){
    if(q.hp<=0){
     kills++;gems.push({x:q.x,y:q.y})
     if(q.big){finish('森林守护者',kills*10+500);return}
    }
   }
   enemies=enemies.filter(q=>q.hp>0)
  }
  for(const q of enemies){
   q.frozen=Math.max(0,(q.frozen||0)-dt);move(q,p,dt*q.speed*(q.frozen?.48:1))
   if(shield<=0&&dist(q,p)<(q.big?36:22)){
    hp--;shield=1;tone(180)
    if(hp<=0){finish('守住了 '+Math.floor(time)+' 秒',kills*10,'击退 '+kills+' 只');return}
   }
  }
  gems=gems.filter(g=>{
   if(dist(p,g)<pull)move(g,p,dt*275)
   if(dist(p,g)<15){xp++;return false}return true
  })
  if(xp>=3+level){
   xp-=3+level++;target=null
   choose=shuffle(upgrades.slice()).slice(0,3)
  }
 },draw(){
  box(0,0,400,500,0,['#113832','#77483a','#325385'][biome])
  for(let i=0;i<42;i++)text(biome?maps[biome]:i%2?'🌿':'☘️',i*451%400,i*91%500,14)
  for(let i=0;i<ring;i++){const o=orbit(i);dot(o.x,o.y,9,'#ffd54e')}
  for(const g of gems)dot(g.x,g.y,5,'#9bffff')
  for(const b of beams)line(p.x,p.y,b.x,b.y,4,'#ccf7ff')
  for(const q of enemies){
   text(q.big?'👹':q.elite?'🦂':'🍄',q.x,q.y,q.big?56:q.elite?36:26)
   if(q.big)box(q.x-30,q.y-36,60*q.hp/160,5,2,'#ff835c')
  }
  if(shield>0)dot(p.x,p.y,27,'#94fcea99')
  text(heroes[hero],p.x,p.y,31)
  hud('♥ '+hp+'   Lv.'+level,Math.floor(time)+'s  ·  '+kills+' 击退')
  box(14,53,372*xp/(level+3),6,3,accent)
  if(!started)text('拖动开始 · 90 秒后首领现身',200,350,19)
  if(choose){
   box(0,0,400,500,0,'#08132bef');text('升级 · 选择一项',200,101,24)
   choose.forEach(([a,b],i)=>tile(35,148+88*i,330,73,colors[i],a+'  ·  '+b,18))
  }
 }}
}
