function createGame(){
 const p={x:200,y:260},map=[],rng=random(46)
 let target=null,r=13,time=75,score=0
 for(let i=0;i<145;i++){
  const w=[6,9,14,18,24,32][Math.floor(rng()**1.7*6)]
  map.push({x:32+rng()*736,y:32+rng()*736,w,h:w*(.6+rng()*2),col:colors[i%6]})
 }
 map.sort((a,b)=>a.y-b.y)
 const scale=()=>Math.max(.54,1.1-r/95),center=()=>({x:clamp(p.x,200/scale(),800-200/scale()),y:clamp(p.y,200/scale(),800-200/scale())})
 function steer(x,y){const q=center();target={x:q.x+(x-200)/scale(),y:q.y+(y-265)/scale()}}
 return {keyset:['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'],down:steer,move(x,y){if(target)steer(x,y)},up(){target=null},cancel(){target=null},
 tick(dt){
  time-=dt
  const [u,b,d,l]=this.keyset.map(k=>+keys.has(k))
  const t=target||{x:p.x+(b-l)*100,y:p.y+(d-u)*100},k=Math.min(1,dt*167/Math.max(1,dist(p,t)))
  p.x=clamp(p.x+(t.x-p.x)*k,0,800);p.y=clamp(p.y+(t.y-p.y)*k,0,800)
  for(const m of map){
   if(m.dead||m.w>r)continue
   const gap=dist(p,m)
   if(gap<r+12){m.x+=(p.x-m.x)*dt*9;m.y+=(p.y-m.y)*dt*9;m.h*=1-dt*5}
   if(gap<r*.66){m.dead=true;r=Math.min(64,r+m.w*.063);score+=m.w;tone(300+m.w*14)}
  }
  if(time<=0||map.every(m=>m.dead))finish(L('城市清扫','City sweep'),score)
 },draw(){
  const q=center(),s=scale()
  c.save();c.translate(200,265);c.scale(s,s);c.translate(-q.x,-q.y)
  box(0,0,800,800,10,'#596c87')
  for(let i=0;i<8;i++)for(let j=0;j<8;j++)box(i*100+6,j*100+6,88,88,8,'#789399')
  dot(p.x,p.y,r+4,'#abe7ff');dot(p.x,p.y,r,'#110f29')
  for(const m of map)if(!m.dead){
   const {x,y,w,h,col}=m
   box(x-w/2,y-h,w,h+w,1,'#274665');box(x-w/2,y-h,w,w,1,col)
   if(w>r)line(x-w/4,y-h+w/2,x+w/4,y-h+w/2,2,'#593651')
   for(let j=5;j<h;j+=8)line(x-w*.28,y-j+w,x+w*.25,y-j+w,2,'#fff4af')
  }
  c.restore()
  hud('◉ '+score,'⏱ '+Math.ceil(time))
  if(!started)text(L('拖动黑洞，从小楼开始','Drag to swallow small buildings first'),200,455,18)
 }}
}
