function createGame(){
 let x=200,target=null,meters=0,hp=3,stars=0,immune=0
 const objects=[]
 function spawn(y){
  const lane=Math.floor(Math.random()*5)
  for(let i=0;i<5;i++)if(i===lane||Math.random()<.43)objects.push({x:50+i*75,y,star:i===lane})
 }
 for(let y=170;y>-500;y-=125)spawn(y)
 return {keyset:['ArrowLeft','ArrowRight'],down(u){target=u},move(u){if(target!==null)target=u},up(){target=null},cancel(){target=null},
 tick(dt){
  const step=dt*(155+Math.min(190,meters*.38));meters+=step/10;immune-=dt
  const dx=target===null?(keys.has('ArrowRight')-keys.has('ArrowLeft'))*100:target-x
  x=clamp(x+clamp(dx,-dt*315,dt*315),23,377)
  for(const o of objects){
   o.y+=step
   if(!o.used&&Math.abs(o.x-x)<27&&Math.abs(o.y-394)<21){
    o.used=true
    if(o.star){stars++;tone()}
    else if(immune<=0){hp--;immune=1.4;tone(165)}
   }
  }
  while(objects[0].y>545)objects.shift()
  if(objects.at(-1).y>-110)spawn(objects.at(-1).y-125)
  if(!hp)finish(L('雪道结束','End of the run'),Math.floor(meters)+stars*20)
 },draw(){
  box(0,0,400,500,0,'#d7f1ff')
  for(let i=0;i<45;i++)dot(i*79%400,(i*33+meters*10)%500,4,'#fff')
  for(const o of objects)if(!o.used)text(o.star?'⭐':'🌲',o.x,o.y,o.star?26:46)
  if(immune>0)dot(x,394,29,'#52a9ff88')
  text('🏂',x,394,45)
  hud('♥'.repeat(hp)+'   ★ '+stars,Math.floor(meters)+' m')
 }}
}
