function createGame(){
 let a=0,b=0,turn=0,shot=null,drag=null,round=1
 const attack=()=>turn%2===0
 const pos=i=>({x:81+119*(i%3),y:i<3?162:253})
 function kick(x,y){
  const goal=clamp(Math.floor((x-20)/120),0,2)+(y>210?3:0)
  const machine=Math.floor(Math.random()*6)
  const ball=attack()?goal:machine,keeper=attack()?machine:goal
  const saved=ball===keeper||ball%3===keeper%3&&Math.random()<.55
  shot={ball,keeper,saved,t:0}
 }
 return {down(x,y){if(!shot)drag={x,y}},cancel(){drag=null},
 up(x,y){
  if(!drag||shot)return
  const swipe=drag.y>340&&y<drag.y-35;drag=null
  if(y<310||swipe)kick(x,y)
 },
 tick(dt){
  if(!shot)return
  shot.t+=dt
  if(shot.t<1.15)return
  if(!shot.saved){if(attack())a++;else b++}
  turn++;shot=null
  if(turn>=10&&turn%2===0&&a!==b){
   if(a>b&&round<3){
    hint('晋级成功！开始下一场比赛');round++;a=b=turn=0
   }else finish(a>b?'捧起奖杯！':'惜败 · 第 '+round+' 场',100*(round-1)+a*10,a+' 比 '+b)
  }
 },
 draw(){
  for(let i=0;i<9;i++)box(0,65+52*i,400,52,0,i%2?'#228363':'#268c69')
  box(18,112,364,191,6,'#183e4c')
  for(let x=20;x<=380;x+=15)line(x,115,x,303,1,'#66869c66')
  for(let y=115;y<300;y+=15)line(20,y,380,y,1,'#66869c66')
  for(const x of [18,382])line(x,111,x,305,7,'white')
  line(18,111,382,111,7,'white')
  range(6).forEach(i=>{const p=pos(i);dot(p.x,p.y,25,'#ffffff26');text('＋',p.x,p.y,17)})
  const t=shot?Math.min(1,shot.t*2.1):0
  const g=shot?pos(shot.saved?shot.ball:shot.keeper):pos(4),f=shot?pos(shot.ball):pos(4)
  text('🧤',200+(g.x-200)*t,251+(g.y-251)*t,52)
  line(0,330,400,330,2,'#ffffffbb')
  text('⚽',200+(f.x-200)*t,412+(f.y-412)*t-48*Math.sin(t*Math.PI),46-t*16)
  text(t===1?(shot.saved?'扑出！':'进球！'):attack()?'你射门 · 选择落点':'你守门 · 预判方向',200,365,21)
  hud(['八强','半决赛','决赛'][round-1]+' · '+(turn<10?Math.floor(turn/2)+1:'加赛'), '你 '+a+' : '+b+' 对手')
 }}
}
