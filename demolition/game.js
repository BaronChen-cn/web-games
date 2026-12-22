function createGame(){
 const {Bodies,Engine,Composite,Body}=Matter,e=Engine.create(),{level,win}=campaign(25)
 const blocks=[],frames=[]
 Composite.add(e.world,Bodies.rectangle(200,472,420,30,{isStatic:true}))
 let shots=3,time=0,slow=false,replay=-1
 for(let row=0;row<9;row++){
 const n=row%2?3:5
 for(let i=0;i<n;i++){
 const w=n===5?47:22,x=200+(i-(n-1)/2)*(n===5?48:93)
 const b=Bodies.rectangle(x,439-row*37,w,36,{density:(i+level)%3===0?.004:.001})
 b.w=w;b.start=b.position.y;b.col=colors[(i+row+level)%6];blocks.push(b);Composite.add(e.world,b)
 }}
 const cleared=()=>blocks.filter(b=>b.gone||b.position.y>b.start+40||b.position.x<0||b.position.x>400).length
 action('½×',()=>{slow=!slow})
 action(L('回放','Replay'),()=>{if(frames.length)replay=0})
 return {down(x,y){
 if(replay>=0||!shots)return
 const b=blocks.find(b=>!b.gone&&Matter.Vertices.contains(b.vertices,{x,y}))
 if(!b)return
 b.gone=true;Composite.remove(e.world,b);shots--;time=0
 for(const q of blocks)if(!q.gone&&dist(q.position,{x,y})<100)Body.setVelocity(q,{x:(q.position.x-x)*.18,y:-6})
 },tick(dt){
 if(replay>=0){replay+=dt*30;if(replay>=frames.length)replay=-1;return}
 const step=dt*(slow?500:1000)
 for(let t=step;t>0;t-=10)Engine.update(e,Math.min(t,10))
 if(shots===3)return
 time+=step
 frames.push(blocks.map(b=>[b.position.x,b.position.y,b.angle,b.gone]))
 if(frames.length>360)frames.shift()
 if(time>3000){if(cleared()>=20)win(cleared()*10+shots*50);else if(!shots)finish(L('再试一次','Try again'),cleared()*10)}
 },draw(){
 hud('◆ '+level+'  '+(replay>=0?'▶':slow?'½×':''),'⚡ '+shots+'   '+cleared()+'/20')
 box(0,457,400,43,0,'#2a455c')
 blocks.forEach((b,i)=>{
 const [x,y,a,hidden]=frames[Math.floor(replay)]?.[i]||[b.position.x,b.position.y,b.angle,b.gone]
 if(hidden)return
 c.save();c.translate(x,y);c.rotate(a);box(-b.w/2,-18,b.w,36,4,b.col);line(0,-10,0,10,4,'#0002');c.restore()
 })
 }}
}
