function createGame(){
 let lane=1,x=200,speed=0,d=0,time=100,stop=1,score=0,brake=false,wait=0,cool=0
 let passengers=0
 const cars=range(14).map(i=>({d:320+420*i,l:i%2}))
 function steer(u){brake=u>138&&u<262;if(!brake)lane=u<138?0:2}
 return {keyset:['ArrowLeft','ArrowRight','Space'],key(k){if(k!=='Space')lane=clamp(lane+(k==='ArrowLeft'?-1:1),0,2)},
 down:steer,move(u,y){if(y>=406&&started&&brake)steer(u)},up(){brake=false},cancel(){brake=false},
 tick(dt){
  time-=dt;cool-=dt
  speed=clamp(speed+dt*(brake||keys.has('Space')?-335:74),0,170)
  d+=speed*dt;x+=clamp(100+lane*100-x,-240*dt,240*dt)
  const gap=stop*1000-d
  if(Math.abs(gap)<85&&x>265&&speed<7){
   wait+=dt
   if(wait>.5){score+=200;passengers+=2+stop%5;stop++;time+=5;wait=0;tone(800)}
  }else wait=0
  if(gap< -85){stop++;tone(150)}
  for(const o of cars)if(!o.hit&&Math.abs(o.d-d)<68&&Math.abs(100+o.l*100-x)<42){
   o.hit=true;time-=4;speed=0;cool=.7
  }
  if(time<=0||stop>6)finish(L('路线结束','Route complete'),score,L('停靠 ','Stops ')+score/200+'/6')
 },draw(){
  box(0,0,400,500,0,'#256657');box(50,0,300,500,0,'#495268')
  for(let i=0;i<12;i++){
   const y=(i*48+d)%576-48
   for(const a of [150,250])line(a,y,a,y+25,3,'#eee')
   prism(1,y,32,32,36+i%3*11,colors[i%6])
  }
  const gap=stop*1000-d
  box(253,238-gap,94,165,8,'#ffbf4088');text('🚏',362,320-gap,38)
  for(const o of cars)if(!o.hit)prism(77+100*o.l,352+d-o.d,46,64,14,'#f09b83')
  prism(x-29,365,58,90,22,cool>0?'#f55':'#ffda69')
  box(x-17,268,48,14,4,'#172647');text('BUS',x+7,309,15,'#192639')
  for(let i=0;i<2+stop%5;i++)text('🧍',377,296-gap+i*16,16)
  text('🧑 '+passengers,365,75,15)
  for(let i=0;i<3;i++)tile(11+i*130,410,118,76,i===1?'#ff9981':accent,[L('左','Left'),L('刹车','Brake'),L('右','Right')][i],19)
  hud('🚏 '+stop+'/6 · '+Math.round(gap/5)+'m','⏱ '+Math.ceil(time)+'   '+Math.round(speed*.4)+' km/h')
  if(gap<310)text(L('靠右 · 按住刹车停车','Right lane · hold brake'),200,83,20,'#ffe681')
 }}
}
