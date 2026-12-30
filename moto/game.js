function createGame(){
 const {Engine,Bodies,Body,Composite,Constraint}=Matter,e=Engine.create()
 const {level,win}=campaign(12)
 const floor=x=>365+Math.sin(x/110)*38+Math.sin(x/47)*Math.min(level*1.6,15)
 const mask={collisionFilter:{group:-1,category:1,mask:0xffffffff}}
 const wheels=[70,128].map(x=>Bodies.circle(x,330,17,{...mask,friction:1}))
 const frame=Bodies.rectangle(99,302,80,15,mask)
 const ground=[]
 for(let x=-200;x<=3400;x+=20){
 const y=floor(x),dy=floor(x+20)-y
 ground.push(Bodies.rectangle(x+10,y+dy/2+12,Math.hypot(20,dy)+2,24,{isStatic:true,angle:Math.atan2(dy,20),friction:1}))
 }
 Composite.add(e.world,[...ground,...wheels,frame,...wheels.map((b,i)=>Constraint.create({bodyA:b,bodyB:frame,pointB:{x:i?29:-29,y:22},length:4,stiffness:.85}))])
 let pending=0,gas=0,lean=0
 function input(x){gas=x>200?1:-1;lean=(x-200)/200}
 return {keyset:['ArrowUp','ArrowLeft','ArrowRight','ArrowDown'],down:input,move(x){if(gas)input(x)},up(){gas=lean=0},cancel(){gas=lean=0},
 tick(dt){
 for(pending+=dt*1000;pending>=8;pending-=8){
 for(const w of wheels)Body.setAngularVelocity(w,(gas||keys.has('ArrowUp')-keys.has('ArrowDown'))*.34)
 const pitch=Math.atan2(floor(frame.position.x+29)-floor(frame.position.x-29),58)
 const steer=lean||keys.has('ArrowRight')-keys.has('ArrowLeft')
 const target=pitch+steer*.36
 Body.setAngularVelocity(frame,frame.angularVelocity*.73+(target-frame.angle)*.075)
 const throttle=gas||keys.has('ArrowUp')-keys.has('ArrowDown')
 if(throttle&&wheels.some(w=>w.position.y>floor(w.position.x)-26))
 Body.setVelocity(frame,{x:clamp(frame.velocity.x+throttle*.65,-4,6),y:frame.velocity.y})
 Engine.update(e,8)
 }
 if(frame.position.x>=3000)win(100*level)
 else if(frame.position.y>520||frame.position.x<0||Math.cos(frame.angle)<-.5)finish(L('翻车','Wipeout'),Math.floor(frame.position.x/10))
 },draw(){
 const scroll=frame.position.x-112
 dot(315,128,45,'#ffd390')
 for(let i=0;i<=400;i+=3){const y=floor(i+scroll);box(i,y,4,500-y,0,'#653f44');box(i,y,4,9,0,accent)}
 for(const b of wheels){const x=b.position.x-scroll,y=b.position.y;dot(x,y,18,'#020715');dot(x,y,11,'#697692');line(x,y,frame.position.x-scroll,frame.position.y,6,colors[1])}
 c.save();c.translate(112,frame.position.y);c.rotate(frame.angle);tile(-40,-8,80,15,colors[2]);text('⛑️',0,-22,25);c.restore()
 hud('🏁 '+level,Math.floor(frame.position.x/10)+' / 300m')
 tile(10,438,185,51,colors[2],L('刹车','Brake'));tile(205,438,185,51,accent,L('油门','Gas'))
 }}
}
