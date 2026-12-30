function createGame(){
 let keyboard=false,p={x:0,y:260},vx=145,vy=0,anchor=null,len=0,stars=0,lastStar=-1
 const point=i=>({x:100+i*165,y:125+32*Math.sin(i*3.4)})
 function hook(){
  anchor=point(Math.max(0,Math.ceil((p.x-80)/165)))
  len=dist(p,anchor)
 }
 function release(){anchor=null}
 return {keyset:['Space'],key(){keyboard=true;hook()},down:hook,up:release,cancel:release,
 tick(dt){
  if(keyboard&&!keys.has("Space")){release();keyboard=false}
  for(let i=0;i<4;i++){
   const h=dt/4
   vy+=530*h;vx=Math.max(85,vx-4*h)
   p.x+=vx*h;p.y+=vy*h
   if(anchor){
    const r=dist(p,anchor)
    if(r>len){
     const a=(p.x-anchor.x)/r,b=(p.y-anchor.y)/r
     p.x=anchor.x+a*len;p.y=anchor.y+b*len
     const speed=Math.max(0,vx*a+vy*b)
     vx-=speed*a;vy-=speed*b
    }
   }
   if(p.y<68){p.y=68;vy=Math.abs(vy)*.4}
   const k=Math.round((p.x-100)/165)
   if(k>=0&&k>lastStar&&dist(p,{x:point(k).x,y:point(k).y+145})<37){lastStar=k;stars++;tone()}
  }
  if(p.y>510)finish('星际漂流结束',Math.floor(p.x/10)+20*stars,'星星 × '+stars)
 },draw(){
  for(let i=0;i<18;i++)dot(400-((i*73+p.x*.35)%460),478+28*Math.sin(i),38,'#384674')
  const left=p.x-105
  for(let i=Math.max(0,Math.floor(left/165)-1);i<left/165+3;i++){
   const a=point(i),x=a.x-left
   line(x,0,x,a.y,2,'#425077')
   dot(x,a.y,17,'#8eeaff44');dot(x,a.y,9,accent)
   if(i>lastStar)text('⭐',x,a.y+145,22)
  }
  if(anchor)line(105,p.y,anchor.x-left,anchor.y,3,accent)
  dot(105,p.y,22,'#ffffff25');text('🪐',105,p.y,34)
  hud(Math.floor(p.x/10)+' 米','★ '+stars)
  if(!started)text('按住牵引，松手腾空',200,355,20)
 }}
}
