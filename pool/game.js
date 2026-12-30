let poolMode=0,felt=0
function createGame(){
 action('🎨',()=>{felt=(felt+1)%3;paint()})
 const pocket=mission(5,'进球','Pocket balls')
 let guide=true,pending=0
 action(L('辅助线','Guide'),()=>{guide=!guide;paint()})
 const {Bodies,Engine,Composite,Body}=Matter,e=Engine.create();e.gravity.y=0
 const wall=(x,y,w,h)=>Bodies.rectangle(x,y,w,h,{isStatic:true,restitution:.93})
 Composite.add(e.world,[wall(200,73,320,15),wall(200,461,320,15),wall(38,265,15,400),wall(362,265,15,400)])
 const balls=[],holes=[54,346].flatMap(x=>[90,265,444].map(y=>({x,y})))
 function ball(x,y,i){const b=Bodies.circle(x,y,11,{frictionAir:.016,friction:0,restitution:.98});b.i=i;balls.push(b);Composite.add(e.world,b);return b}
 let cue=ball(200,364,0),drag=null,moving=false,turn=0,score=[0,0],shots=0,potted=false,delay=0
 for(let j=0;j<4;j++)for(let i=0;i<=j;i++)ball(200+(i-j/2)*24,205-j*22,balls.length)
 action(L(['练习','人机','双人'],['Practice','CPU','Local'])[poolMode],()=>{poolMode=(poolMode+1)%3;reset()})
 function shoot(dx,dy){
 const n=Math.hypot(dx,dy);if(n<4)return
 const k=Math.min(.076,10/n)
 Body.setVelocity(cue,{x:dx*k,y:dy*k});moving=true;potted=false;shots++;drag=null
 }
 function clear(a,b,ignore){
  const dx=b.x-a.x,dy=b.y-a.y
  return balls.every(o=>{
   if(o===cue||o===ignore)return true
   const t=clamp(((o.position.x-a.x)*dx+(o.position.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1)
   return dist(o.position,{x:a.x+t*dx,y:a.y+t*dy})>22
  })
 }
 function aimCPU(){
  let best=Infinity,aim
  const p=cue.position
  for(const o of balls)if(o!==cue)for(const hole of holes){
   const q=o.position,d=dist(q,hole),u=(hole.x-q.x)/d,v=(hole.y-q.y)/d
   const contact={x:q.x-22*u,y:q.y-22*v}
   if(contact.x<56||contact.x>344||contact.y<92||contact.y>442)continue
   const len=dist(p,contact),cos=((contact.x-p.x)*u+(contact.y-p.y)*v)/len
   if(cos<.45||!clear(p,contact,o)||!clear(q,hole,o))continue
   const cost=(d+len)/cos
   if(cost<best){best=cost;aim=contact}
  }
  const q=aim||balls.filter(o=>o!==cue).sort((a,b)=>dist(a.position,p)-dist(b.position,p))[0].position
  const f=140/Math.max(1,dist(p,q))
  shoot((q.x-p.x)*f+Math.random()*3-1.5,(q.y-p.y)*f+Math.random()*3-1.5)
 }
 function drawAim(){
  const p=cue.position,n=dist(p,drag)
  if(n<4)return
  const u=(p.x-drag.x)/n,v=(p.y-drag.y)/n
  const power=Math.min(1,n/132)
  box(40,482,320,8,4,'#213149');box(40,482,320*power,8,4,power>.88?'#ff9d75':accent)
  line(p.x-u*17,p.y-v*17,drag.x-u*50,drag.y-v*50,6,'#f9d39c')
  if(!guide)return
  let length=Math.min(u>0?(343-p.x)/u:u<0?(57-p.x)/u:999,v>0?(442-p.y)/v:v<0?(92-p.y)/v:999)
  let hit
  for(const o of balls)if(o!==cue){
   const x=o.position.x-p.x,y=o.position.y-p.y,d=x*u+y*v,offset=x*v-y*u
   if(d<=0||Math.abs(offset)>=22)continue
   const t=d-Math.sqrt(484-offset*offset)
   if(t<length){length=Math.max(0,t);hit=o.position}
  }
  const x=p.x+u*length,y=p.y+v*length
  c.save();c.setLineDash([5,5]);line(p.x,p.y,x,y,2,'#ffffffbd');c.restore()
  dot(x,y,11,'#ffffff66')
  if(hit)line(hit.x,hit.y,hit.x+(hit.x-x)*3,hit.y+(hit.y-y)*3,2,'#ffde75')
 }
 return {mode:'table'+poolMode,down(x,y){if(!moving&&delay<=0)drag={x,y}},move(x,y){if(drag)drag={x,y}},cancel(){drag=null},up(x,y){if(drag){drag=null;shoot(cue.position.x-x,cue.position.y-y)}},
 tick(dt){
 if(delay>0&&(delay-=dt)<=0){
 aimCPU()
 }
 if(!moving)return
 for(pending+=dt*1000;pending>=8;pending-=8){
 Engine.update(e,8)
 for(const b of balls.slice())if(holes.some(h=>dist(h,b.position)<17)){
 Composite.remove(e.world,b);balls.splice(balls.indexOf(b),1)
 if(b===cue)cue=null;else{if(turn===0||poolMode===2)pocket();score[turn]++;potted=true;tone(840)}
 }
 }
 if(balls.every(b=>b.speed<.12)){
 moving=false;balls.forEach(b=>Body.setVelocity(b,{x:0,y:0}))
 if(!cue){let y=360;while(balls.some(b=>dist({x:200,y},b.position)<23))y-=24;cue=ball(200,y,0);potted=false}
 if(balls.length===1){finish(poolMode?'P1 '+score.join(' : ')+' P2':L('清台','Clear'),poolMode?score[0]*100:Math.max(0,2000-shots*20));return}
 if(poolMode&&!potted)turn=1-turn
 if(poolMode===1&&turn)delay=.7
 }
 },draw(){
 hud(poolMode?'P1 '+score[0]+' : '+score[1]+(poolMode===1?' CPU':' P2'):'● '+score[0]+' / 10',(turn&&poolMode===1?'CPU':'P'+(turn+1))+'   #'+shots)
 box(23,60,354,418,22,'#915031');box(43,80,314,375,11,['#107259','#185f98','#8a3050'][felt])
 for(const h of holes)dot(h.x,h.y,16,'#071929')
 for(let i=1;i<=7;i++)for(const x of [33,367])if(i!==4)dot(x,81+i*46,2,'#ffdfa2')
 if(drag&&cue)drawAim()
 for(const b of balls){
  const p=b.position,col=b.i===8?'#162031':b.i?colors[b.i%6]:'#fff'
  dot(p.x+2,p.y+4,11,'#06162088')
  const g=c.createRadialGradient(p.x-4,p.y-5,1,p.x,p.y,12)
  g.addColorStop(0,'white');g.addColorStop(.4,col);g.addColorStop(1,'#192c4699')
  dot(p.x,p.y,11,col);dot(p.x,p.y,11,g)
  if(b.i){dot(p.x,p.y,6,'#fff');text(b.i,p.x,p.y,10,'#19233a')}
 }
 }}
}
