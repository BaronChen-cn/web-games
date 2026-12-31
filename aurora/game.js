function createGame(){
  const SAVE='aurora-rally-save'
  const themes=[L('雪线起点','Snowline Start'),L('极光峡谷','Aurora Canyon'),L('沙海风暴','Desert Storm'),L('火山环线','Volcanic Loop'),L('流星高原','Meteor Plateau'),L('世界终点线','World Finish')]
  const cars=[
    {name:L('雪原猎手','Snow Hunter'),icon:'🚙',color:'#78dfff',style:L('稳定型','Stable')},
    {name:L('沙漠彗星','Desert Comet'),icon:'🏎️',color:'#ffc66b',style:L('加速型','Boost')},
    {name:L('极地信使','Polar Courier'),icon:'🚗',color:'#ff8db3',style:L('漂移型','Drift')},
    {name:L('流星越野车','Meteor Rover'),icon:'🚕',color:'#b59aff',style:L('跳跃型','Jump')}
  ]
  const fresh=()=>({level:1,stars:0,shards:0,unlocked:1,car:0,best:{},cars:[0]})
  let s=read(SAVE,null);if(!s||!Number.isInteger(s.level)||s.level<1||s.level>60||!Array.isArray(s.cars)){s=fresh()}
  let track,car={x:0,y:0,angle:0,speed:0},time=0,travelled=0,started=false,endedLevel=false,pulse=0,particles=[],floaters=[]
  const save=()=>write(SAVE,s)
  const makeTrack=n=>{const chapter=Math.floor((n-1)/10),idx=(n-1)%10,turns=2+(idx%4),width=48-(chapter%2)*4;const points=[];for(let i=0;i<turns+2;i++){const a=i/(turns+1)*Math.PI*2-Math.PI/2,r=120+(i%2)*30;points.push([200+Math.cos(a)*r,275+Math.sin(a)*r*.62])}return {n,chapter,idx,width,points,finish:points[0],par:22+idx*2+chapter*3,name:themes[chapter],weather:['aurora','snow','sand','ash','meteor','night'][chapter]}}
  const segmentGap=(x,y,a,b)=>{const vx=b[0]-a[0],vy=b[1]-a[1],wx=x-a[0],wy=y-a[1],len=vx*vx+vy*vy,t=len?Math.max(0,Math.min(1,(wx*vx+wy*vy)/len)):0,dx=x-(a[0]+vx*t),dy=y-(a[1]+vy*t);return Math.hypot(dx,dy)}
  const roadGap=(x,y)=>{let gap=Infinity;for(let i=0;i<track.points.length;i++)gap=Math.min(gap,segmentGap(x,y,track.points[i],track.points[(i+1)%track.points.length]));return gap}
  function load(n){track=makeTrack(n);car={x:track.finish[0],y:track.finish[1],angle:Math.atan2(track.points[1][1]-track.finish[1],track.points[1][0]-track.finish[0]),speed:0};time=0;travelled=0;started=false;endedLevel=false;particles=[];floaters=[];hint(L(`第 ${n} 赛道 · ${track.name}`,`Track ${n} · ${track.name}`))}
  function burst(x,y,color){for(let i=0;i<16;i++)particles.push({x,y,vx:(Math.random()-.5)*100,vy:(Math.random()-.5)*100,t:.7,color})}
  function unlock(){if(s.level<60)s.level=Math.max(s.level,track.n+1);if(track.n%10===0&&track.n<60){const next=Math.min(3,Math.floor(track.n/10));if(!s.cars.includes(next))s.cars.push(next)}save()}
  function finishRace(){if(endedLevel)return;endedLevel=true;const score=Math.max(1,track.par-Math.floor(time));const stars=time<=track.par?3:time<=track.par+8?2:1;const old=s.best[track.n]||0;s.best[track.n]=Math.max(old,stars);s.stars=Object.values(s.best).reduce((a,b)=>a+b,0);s.shards+=stars;unlock();burst(car.x,car.y,cars[s.car].color);tone(1000);if(track.n===60){finish(L('极光拉力赛冠军','Aurora Rally champion'),s.stars,L(`60 条赛道 · ${s.stars} 颗星`,`60 tracks · ${s.stars} stars`));return}dialog(L(`冲线成功！${stars} 颗星`,`Finish line! ${stars} stars`),L(`用时 ${time.toFixed(1)} 秒 · 获得 ${stars} 枚极光碎片`,`Time ${time.toFixed(1)}s · ${stars} aurora shards`),L('下一条赛道 ›','Next track ›'),()=>{closeDialog();load(track.n+1);paint()})}
  function selectCar(){const next=(s.cars.indexOf(s.car)+1)%s.cars.length;s.car=next;hint(L(`车辆：${cars[s.car].name} · ${cars[s.car].style}`,`Car: ${cars[s.car].name} · ${cars[s.car].style}`));save();paint()}
  action(L('切换车辆','Switch car'),selectCar)
  action(L('冲刺加速','Boost'),()=>{car.speed=Math.min(130,car.speed+42);burst(car.x,car.y,cars[s.car].color);tone(780)})
  function resetGame(){write(SAVE,null);reset()}
  function restart(){if(ended)return resetGame();pause();dialog(L('重新比赛？','Restart rally?'),L('会清除本地赛道进度。','This clears local rally progress.'),L('继续比赛','Keep racing'),()=>{paused=false;closeDialog()});game.restart=()=>{if(paused)resetGame();else restart()}}
  function steer(dx){if(endedLevel)return;started=true;car.angle+=dx*.16;car.speed=Math.min(105,car.speed+3);tone(420)}
  load(Math.min(60,s.level))
  return {restart,down(x,y){if(x<190)steer(-1);else if(x>210)steer(1);else steer(0)},tick(dt){pulse+=dt;if(started&&!endedLevel){time+=dt;const h=cars[s.car];const grip=h.style===L('漂移型','Drift')?1.18:1;const before=[car.x,car.y];car.speed=Math.max(22,car.speed-(18/grip)*dt);car.x+=Math.cos(car.angle)*car.speed*dt;car.y+=Math.sin(car.angle)*car.speed*dt;travelled+=Math.hypot(car.x-before[0],car.y-before[1]);const gap=roadGap(car.x,car.y);if(gap>track.width*.62){car.speed*=.72;hint(L('偏离赛道，松开方向重新入弯','Off track. Ease back into the bend'))}const finishGap=Math.hypot(car.x-track.finish[0],car.y-track.finish[1]);if(finishGap<30&&gap<track.width*.62&&travelled>260&&time>3)finishRace();if(Math.random()<dt*8)particles.push({x:car.x,y:car.y,vx:-Math.cos(car.angle)*30,vy:-Math.sin(car.angle)*30,t:.5,color:h.color})}particles=particles.filter(p=>(p.t-=dt)>0);particles.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt});floaters=floaters.filter(p=>(p.t-=dt)>0)},draw(){
      const bg=['#102c51','#152b58','#503021','#371d34','#252149','#121832'][track.chapter];c.fillStyle=bg;c.fillRect(0,0,400,500);for(let i=0;i<30;i++)dot((i*67+17)%400,(i*41+13)%180,1.2,'#d8f4ff');dot(332,68,25,'#e8f7ff');
      hud(L(`第 ${track.n} 赛道 · ${track.name}`,`Track ${track.n} · ${track.name}`),`⭐ ${s.stars}　💠 ${s.shards}`);text(L('极光拉力赛','AURORA RALLY'),200,82,18,'#e4fbff');text(L('左右操控入弯，冲过中心终点线','Steer into bends and cross the finish gate'),200,103,11,'#c5e6ff')
      c.save();c.lineCap='round';c.lineJoin='round';c.strokeStyle='#061326';c.lineWidth=track.width+20;c.beginPath();track.points.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.stroke();c.strokeStyle=track.chapter===1?'#8eeaff':'#d7e3ee';c.lineWidth=track.width;c.beginPath();track.points.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.stroke();c.strokeStyle='#ffffff88';c.lineWidth=2;c.setLineDash([9,8]);c.beginPath();track.points.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.stroke();c.restore();
      box(track.finish[0]-18,track.finish[1]-17,36,34,8,'#ffe28b');text('🏁',track.finish[0],track.finish[1]+1,22,'#17233d');dot(car.x,car.y,16,cars[s.car].color);text(cars[s.car].icon,car.x,car.y+1,21,'#132038');if(started)line(car.x-Math.cos(car.angle)*22,car.y-Math.sin(car.angle)*22,car.x-Math.cos(car.angle)*38,car.y-Math.sin(car.angle)*38,4,cars[s.car].color)
      box(16,443,368,40,14,'#06162cdd');text(L(`用时 ${time.toFixed(1)} / 目标 ${track.par} 秒　${cars[s.car].name}`,`Time ${time.toFixed(1)} / Target ${track.par}s　${cars[s.car].name}`),200,463,12,'#e3f8ff');particles.forEach(p=>{c.globalAlpha=p.t/.5;dot(p.x,p.y,3,p.color)});c.globalAlpha=1
    }}
}
