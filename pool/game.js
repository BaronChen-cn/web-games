let poolMode=0,felt=0
function createGame(){
 action('🎨',()=>{felt=(felt+1)%3;paint()})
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
 return {down(x,y){if(!moving&&!delay)drag={x,y}},move(x,y){if(drag)drag={x,y}},cancel(){drag=null},up(x,y){if(drag){drag=null;shoot(cue.position.x-x,cue.position.y-y)}},
 tick(dt){
 if(delay>0&&(delay-=dt)<=0){
 const q=balls.find(b=>b!==cue).position
 shoot(q.x-cue.position.x+Math.random()*8-4,q.y-cue.position.y)
 }
 if(!moving)return
 for(let t=dt*1000;t>0;t-=8){
 Engine.update(e,Math.min(t,8))
 for(const b of balls.slice())if(holes.some(h=>dist(h,b.position)<17)){
 Composite.remove(e.world,b);balls.splice(balls.indexOf(b),1)
 if(b===cue)cue=null;else{score[turn]++;potted=true;tone(840)}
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
 hud('P1 '+score[0]+'  :  '+score[1]+' P2','P'+(turn+1)+'   #'+shots)
 box(23,60,354,418,22,'#915031');box(43,80,314,375,11,['#107259','#185f98','#8a3050'][felt])
 for(const h of holes)dot(h.x,h.y,16,'#071929')
 if(drag&&cue){const p=cue.position;line(p.x,p.y,drag.x,drag.y,6,'#efbe7b');line(p.x,p.y,p.x*2-drag.x,p.y*2-drag.y,2,'#fff9')}
 for(const b of balls){const p=b.position;dot(p.x,p.y+3,11,'#183f3c');dot(p.x,p.y,11,b.i?colors[b.i%6]:'#fff');if(b.i)text(b.i,p.x,p.y,12,'#19233a')}
 }}
}
