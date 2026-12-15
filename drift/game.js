function createGame(){
 let x=200,d=0,held=false,coins=0,near=0,trail=[],velocity=0
 const road=t=>200+93*Math.sin(t/163)+30*Math.sin(t/93)
 let skin=read('drift-skin',0)
 action('换车色',()=>{skin=(skin+1)%6;write('drift-skin',skin);paint()})
 return {keyset:['Space'],down(){held=true},up(){held=false},cancel(){held=false},
 tick(dt){
  const speed=120+Math.min(155,d/32)
  velocity+=((held||keys.has('Space')?1:-1)*speed-velocity)*Math.min(1,dt*13)
  x+=velocity*dt;d+=speed*dt
  trail.push([x,d]);if(trail.length>40)trail.shift()
  const edge=Math.abs(x-road(d))
  near=edge>42?near+dt:0
  if(near>.35){coins++;near=0;tone()}
  const k=Math.round(d/250)
  if(k>0&&d>=k*250&&d-speed*dt<k*250&&edge<28){coins+=3;tone()}
  if(edge>64)finish('冲出云端',Math.floor(d/10)+coins*5,'收集 '+coins+' 枚星币')
 },
 draw(){
  const sky=c.createLinearGradient(0,0,0,500);sky.addColorStop(0,'#5c70c7');sky.addColorStop(1,'#ffbd96');box(0,0,400,500,0,sky)
  for(let i=0;i<24;i++)dot(i*117%400,(i*71+d*.25)%600-60,38,'#ffffff37')
  for(const [w,color] of [[151,'#224070'],[143,'#fff6e3'],[129,'#323d59'],[3,'#ffffff65']]){
   c.beginPath()
   for(let y=-20;y<525;y+=5)c.lineTo(road(d+370-y),y)
   c.strokeStyle=color;c.lineWidth=w;c.setLineDash(w===3?[13,18]:[]);c.lineDashOffset=-d;c.stroke()
  }c.setLineDash([])
  for(let k=Math.floor(d/250)+1;k*250<d+400;k++)text('🪙',road(k*250),370+d-k*250,25)
  trail.forEach(([u,t],i)=>dot(u,385+d-t,3,'#ffffff60'))
  c.save();c.translate(x,370);c.rotate(velocity/340)
  for(const u of [-17,10])for(const v of [-18,8])box(u,v,7,12,3,'#101729')
  tile(-13,-24,26,47,colors[skin]);box(-10,-13,20,11,4,'#133051');box(-10,9,20,6,2,'#344667')
  c.restore();hud(Math.floor(d/10)+' 米','🪙 '+coins)
  if(!started)text('按住右转 · 松开左转',200,265,21)
 }}
}
