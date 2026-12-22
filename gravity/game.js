let district=0
function createGame(){
 const swallow=mission(35,'吞噬建筑','Swallow buildings')
 let view=null
 try{view=cityRenderer()}catch{}
 let three=!!view
 let cooldown=0,boost=0
 action(['🌊','🌅','🌃'][district],()=>{district=(district+1)%3;reset()})
 if(view)action('2D / 3D',()=>{three=!three;paint()})
 action(L('冲刺','Dash'),()=>{if(!cooldown){cooldown=6;boost=1.6}})
 const p={x:200,y:260},map=[],rng=random(46+district*67)
 let target=null,r=13,time=75,score=0
 for(let i=0;i<145;i++){
  const w=[6,9,14,18,24,32][Math.floor(rng()**1.7*6)]
  map.push({x:32+rng()*736,y:32+rng()*736,w,h:w*(.6+rng()*2),col:colors[i%6]})
 }
 map.sort((a,b)=>a.y-b.y)
 const rival={x:70,y:50,r:10,score:0}
 const debris=[]
 const scale=()=>Math.max(.54,1.1-r/95),center=()=>({x:clamp(p.x,200/scale(),800-200/scale()),y:clamp(p.y,200/scale(),800-200/scale())})
 function steer(x,y){const q=center();target={x:q.x+(x-200)/scale(),y:q.y+(y-(three?250:265))/scale()/(three?.8:1)}}
 return {keyset:['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'],down:steer,move(x,y){if(target)steer(x,y)},up(){target=null},cancel(){target=null},
 tick(dt){
  time-=dt;cooldown=Math.max(0,cooldown-dt);boost=Math.max(0,boost-dt)
  const prey=map.filter(m=>!m.dead&&m.w<=rival.r).sort((a,b)=>dist(a,rival)-dist(b,rival))[0]
  if(prey){
   const gap=dist(prey,rival),k=Math.min(1,dt*62/(gap||1))
   rival.x+=(prey.x-rival.x)*k;rival.y+=(prey.y-rival.y)*k
   if(gap<8){prey.dead=true;rival.r=Math.min(48,rival.r+.6);rival.score+=prey.w}
  }
  for(const f of debris){f.life-=dt;f.x+=f.v*dt;f.y-=dt*75}
  while(debris[0]?.life<0)debris.shift()
  const [u,b,d,l]=this.keyset.map(k=>+keys.has(k))
  const t=target||{x:p.x+(b-l)*100,y:p.y+(d-u)*100},k=Math.min(1,dt*(boost?306:167)/Math.max(1,dist(p,t)))
  p.x=clamp(p.x+(t.x-p.x)*k,0,800);p.y=clamp(p.y+(t.y-p.y)*k,0,800)
  for(const m of map){
   if(m.dead||m.w>r)continue
   const gap=dist(p,m)
   if(gap<r+12){m.x+=(p.x-m.x)*dt*9;m.y+=(p.y-m.y)*dt*9;m.h*=1-dt*5}
   if(gap<r*.66){for(let j=0;j<7;j++)debris.push({x:m.x,y:m.y,life:.42,v:(j-3)*22});m.dead=true;r=Math.min(64,r+m.w*.063);score+=m.w;swallow();tone(300+m.w*14)}
  }
  if(time<=0||map.every(m=>m.dead))finish(score>rival.score?L('城市冠军','City champion'):L('城市清扫','City sweep'),score,'CPU '+rival.score)
 },draw(){
  const q=center(),s=scale()
  if(!three||!view.draw(q,s,p,r,rival,map,debris,district)){
  three=false
  c.save();c.translate(200,265);c.scale(s,s);c.translate(-q.x,-q.y)
  box(0,0,800,800,10,'#596c87')
  for(let i=0;i<8;i++)for(let j=0;j<8;j++)box(i*100+6,j*100+6,88,88,8,'#789399')
  dot(rival.x,rival.y,rival.r+4,'#ff869a');dot(rival.x,rival.y,rival.r,'#361933')
  dot(p.x,p.y,r+4,'#abe7ff');dot(p.x,p.y,r,'#110f29')
  for(const m of map)if(!m.dead){
   const {x,y,w,h,col}=m
   prism(x-w/2,y+w/2,w,w,h,col)
   if(w>r)line(x-w/4+h*.32,y-h*.76,x+w/4+h*.32,y-h*.76,2,'#593651')
   for(let j=5;j<h*.76;j+=8)line(x-w*.28+j*.42,y-j+w/2,x+w*.25+j*.42,y-j+w/2,2,'#fff4af')
  }
  for(const f of debris)dot(f.x,f.y,4*f.life,'#fff');c.restore()
  }
  box(11,431,60,60,7,'#091129da')
  for(const m of map)if(!m.dead&&m.w<=r)dot(15+m.x*.065,435+m.y*.065,1,'#ffecab')
  for(const v of [p,rival])dot(15+v.x*.065,435+v.y*.065,3,v===p?'#68fff6':'#ff6d92')
  box(278,463,111,27,12,'#101d3ed9')
  box(285,482,97*(1-cooldown/6),3,2,accent)
  text(cooldown?'⚡ '+Math.ceil(cooldown)+'s':'⚡ '+L('就绪','Ready'),333,475,14)
  hud('◉ '+score+'   CPU '+rival.score,'⏱ '+Math.ceil(time))
  if(!started)text(L('拖动黑洞，从小楼开始','Drag to swallow small buildings first'),200,402,17)
 }}
}
