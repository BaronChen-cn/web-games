function createGame(){
 const {level,rng,win}=campaign(100)
 const platforms=range(6).map(i=>({x:12+i*65,y:376-43*i,w:i===5?60:55,trap:i>0&&i<5&&rng()<.46,t:0}))
 platforms[2].trap=true
 let phase=0
 platforms.forEach((q,i)=>{q.base=q.x;q.amplitude=i>0&&i<5?Math.min(level*.1,9)*rng():0})
 let x=32,y=376,vy=0,dir=0,on=platforms[0],deaths=0
 function jump(){if(on){on=null;vy=-374;tone(540)}}
 return {keyset:['ArrowLeft','ArrowRight','Space','ArrowUp'],key(k){if(k==='Space'||k==='ArrowUp')jump()},
 down(u,v){if(v<411||u>237)jump();else dir=u<118?-1:1},
 up(){dir=0},cancel(){dir=0},
 tick(dt){
  phase+=dt
  for(const q of platforms){
   const old=q.x;q.x=q.base+Math.sin(phase*2+q.y)*q.amplitude
   if(on===q)x+=q.x-old
  }
  for(const q of platforms)if(q.t>0){q.t-=dt;if(q.t<=0){q.gone=true;if(on===q)on=null}}
  x=clamp(x+(dir||keys.has('ArrowRight')-keys.has('ArrowLeft'))*dt*151,10,390)
  if(on&&(x<on.x||x>on.x+on.w))on=null
  if(!on){
   const old=y;vy+=dt*890;y+=dt*vy
   const q=platforms.find(p=>!p.gone&&x>=p.x&&x<=p.x+p.w&&old<=p.y&&y>=p.y&&vy>0)
   if(q){
    y=q.y;vy=0;on=q
    if(q.trap&&!q.t)q.t=1.22-level*.008
    if(q===platforms.at(-1))win(Math.max(1,300-20*deaths))
   }
  }
  if(y>410){deaths++;x=32;y=376;vy=0;on=platforms[0];platforms.forEach(q=>{q.gone=false;q.t=0})}
 },draw(){
  dot(96,132,51,'#ffd386');for(let i=0;i<16;i++)box(i*26,400-i*37%173,24,181,4,'#283b58')
  for(const q of platforms)if(!q.gone)tile(q.x,q.y,q.w,19,q.trap?'#ff8a75':'#96e9bb',q.trap?'⚠':'',14)
  text('🚩',365,139,32);text('🐇',x,y-15,28)
  hud(L('关卡 ','Stage ')+level,'↺ '+deaths)
  for(let i=0;i<3;i++)tile(6+i*118,417,i===2?152:111,69,colors[i],['◀','▶',L('跳跃','Jump')][i])
 }}
}
