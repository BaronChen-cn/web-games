function createGame(){
  const SAVE='tide-tactics-save'
  const themes=[
    L('浅滩初航','Shallow Shores'),L('珊瑚迷宫','Coral Maze'),L('风暴海峡','Storm Strait'),
    L('沉船遗迹','Sunken Wreck'),L('深海王庭','Abyssal Court'),L('月潮终局','Moon Tide Finale')
  ]
  const heroes=[
    {name:L('潜水员','Diver'),icon:'🤿',color:'#67d9ff',skill:L('深潜','Deep Dive')},
    {name:L('工程师','Engineer'),icon:'🧑‍🔧',color:'#ffc56b',skill:L('修复','Repair')}
  ]
  const fresh=()=>({level:1,stars:0,crystals:0,shield:0,unlocked:1,best:{}})
  let s=read(SAVE,null)
  if(!s||!Number.isInteger(s.level)||s.level<1||s.level>60||!Number.isInteger(s.stars)||s.stars<0){s=fresh()}
  let level,selected=0,turn=0,particles=[],floaters=[],pulse=0,won=false
  const colors=['#67d9ff','#ffc56b','#fa7eaa','#a989ff','#8df2bd']
  const dirs=[[1,0],[-1,0],[0,1],[0,-1]]
  const key=(x,y)=>`${x},${y}`
  const makeLevel=n=>{
    const chapter=Math.floor((n-1)/10),idx=(n-1)%10
    const goals=[[[6,6],[6,5]],[[6,5],[5,6]],[[5,6],[6,4]],[[6,6],[5,5]],[[5,5],[4,6]],[[6,6],[5,6]]][chapter]
    const p1=[[0,0],[0,1]][idx%2],p2=[[1,0],[0,2]][idx%2]
    const walls=[]
    for(let i=0;i<Math.min(10,chapter+idx%4);i++){const x=(i*3+idx+chapter)%6+1,y=(i*2+chapter+idx)%5+1;if(!((x===p1[0]&&y===p1[1])||(x===p2[0]&&y===p2[1])||goals.some(g=>g[0]===x&&g[1]===y)))walls.push([x,y])}
    const crystal=[]
    for(let i=0;i<Math.min(3,1+Math.floor(idx/3));i++)crystal.push([(i*2+idx+1)%6+1,(i*3+chapter+2)%6])
    const hazards=[]
    for(let i=0;i<Math.min(5,chapter+idx%3);i++)hazards.push([(i*2+chapter+idx)%7,(i*3+idx)%7])
    return {n,chapter,goal:goals,players:[p1,p2],walls,crystal,hazards,par:8+idx+chapter*2,name:themes[chapter]}
  }
  function loadLevel(n){level=makeLevel(n);selected=0;turn=0;won=false;s.shield=1;particles=[];floaters=[];hint(L(`第 ${n} 关 · ${level.name}`,`Level ${n} · ${level.name}`))}
  function save(){write(SAVE,s)}
  function burst(x,y,color){for(let i=0;i<18;i++)particles.push({x,y,vx:(Math.random()-.5)*110,vy:-35-Math.random()*100,t:.8,color})}
  function inside(x,y){return x>=0&&x<7&&y>=0&&y<7}
  function blocked(x,y){return level.walls.some(p=>p[0]===x&&p[1]===y)}
  function occupied(x,y,ignore=-1){return level.players.some((p,i)=>i!==ignore&&p[0]===x&&p[1]===y)}
  function finishLevel(){
    if(won)return;won=true
    const score=Math.max(1,level.par-turn+5),stars=turn<=level.par?3:turn<=level.par+3?2:1
    const old=s.best[level.n]||0;s.best[level.n]=Math.max(old,stars);s.stars=Object.values(s.best).reduce((a,b)=>a+b,0);s.crystals+=level.crystal.length
    if(level.n<60)s.level=Math.max(s.level,level.n+1);save();eventLog('tide_level',{level:level.n,stars});burst(200,235,'#ffe38b');tone(1040)
    if(level.n===60){finish(L('潮汐远征完成','Tide expedition complete'),s.stars,L(`60 关 · ${s.stars} 颗星`,`60 levels · ${s.stars} stars`));return}
    dialog(L(`第 ${level.n} 关完成！`,`Level ${level.n} cleared!`),L(`${stars} 颗星 · ${level.crystal.length} 枚潮汐晶体`,` ${stars} stars · ${level.crystal.length} tide crystals`),L('下一关 ›','Next level ›'),()=>{closeDialog();loadLevel(level.n+1);paint()})
  }
  function move(dx,dy){
    if(won)return
    const p=level.players[selected],nx=p[0]+dx,ny=p[1]+dy
    if(!inside(nx,ny)||blocked(nx,ny)||occupied(nx,ny,selected)){tone(180);hint(L('潮汐地形挡住了去路','The tide blocks that route'));return}
    p[0]=nx;p[1]=ny;turn++;burst(nx*52+42,ny*45+145,heroes[selected].color);tone(560)
    const found=level.crystal.findIndex(c=>c[0]===nx&&c[1]===ny);if(found>=0){level.crystal.splice(found,1);floaters.push({x:nx*52+42,y:ny*45+130,text:L('+晶体','+ crystal'),t:1});tone(820)}
    const tide=(turn%2===0);if(tide&&!s.shield&&level.hazards.some(h=>h[0]===nx&&h[1]===ny)){hint(L('潮水冲过来了，使用护盾可保住这一步','The tide is rising. Use a shield to protect this move'));tone(240)}
    if(level.players.every((p,i)=>p[0]===level.goal[i][0]&&p[1]===level.goal[i][1])&&level.crystal.length===0)finishLevel();save();paint()
  }
  function useShield(){if(s.shield<1)return hint(L('本关护盾已经用过','Shield already used this level'));s.shield=0;hint(L('潮汐护盾已展开','Tide shield deployed'));burst(200,250,'#a989ff');tone(760);paint()}
  action(L('潮汐护盾','Tide shield'),useShield)
  action(L('切换角色','Switch hero'),()=>{selected=1-selected;hint(L(`当前：${heroes[selected].name}`,`Selected: ${heroes[selected].name}`));paint()})
  function resetGame(){write(SAVE,null);reset()}
  function restart(){if(ended)return resetGame();pause();dialog(L('重新开始？','Restart expedition?'),L('会清除本地关卡进度。','This clears local progress.'),L('继续游戏','Keep playing'),()=>{paused=false;closeDialog()});game.restart=()=>{if(paused)resetGame();else restart()}}
  loadLevel(Math.min(60,s.level))
  return {restart,down(x,y){if(won)return;const gx=Math.floor((x-22)/52),gy=Math.floor((y-118)/45);if(gx>=0&&gx<7&&gy>=0&&gy<7){if(level.players.some((p,i)=>p[0]===gx&&p[1]===gy)){selected=level.players.findIndex(p=>p[0]===gx&&p[1]===gy);paint();return}const p=level.players[selected],dx=gx-p[0],dy=gy-p[1];if(Math.abs(dx)+Math.abs(dy)===1)move(dx,dy);else hint(L('每次移动一格，先规划潮汐路线','Move one tile at a time and plan around the tide'))}},tick(dt){pulse+=dt;particles=particles.filter(p=>(p.t-=dt)>0);particles.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=120*dt});floaters=floaters.filter(p=>(p.t-=dt)>0);floaters.forEach(p=>p.y-=20*dt)},draw(){
    const chapter=level.chapter,night=chapter>=2
    const sky=c.createLinearGradient(0,0,0,500);sky.addColorStop(0,['#102d55','#182b5a','#301f58','#241b48','#151832','#0e1530'][chapter]);sky.addColorStop(1,'#071426');c.fillStyle=sky;c.fillRect(0,0,400,500)
    for(let i=0;i<32;i++){const x=(i*71+19)%400,y=(i*37+18)%110;dot(x,y,1.1,'#d8f4ff')}
    dot(336,72,26,'#d8f4ff');dot(344,66,23,skyStops(chapter));
    hud(L(`第 ${level.n} 关 · ${level.name}`,`Level ${level.n} · ${level.name}`),`⭐ ${s.stars}　💎 ${s.crystals}`)
    text(L('潮汐棋局','TIDE TACTICS'),200,84,18,'#d6f9ff');text(L('让两位探险家收集晶体并抵达月潮门','Collect every crystal and reach the moon gate'),200,103,11,'#b9dbef')
    const ox=22,oy=118,cell=52
    for(let y=0;y<7;y++)for(let x=0;x<7;x++){const tide=(turn%2===0)&&level.hazards.some(h=>h[0]===x&&h[1]===y);let col=tide?'#1b3655':'#102845';if((x+y+chapter)%3===0)col=tide?'#224866':'#143452';box(ox+x*cell,oy+y*45,48,41,9,col);line(ox+x*cell+7,oy+y*45+35,ox+x*cell+40,oy+y*45+35,2,tide?'#63c9dc55':'#8bd5e833')}
    level.walls.forEach(([x,y])=>{box(ox+x*cell+5,oy+y*45+5,38,31,10,'#5d3c72');dot(ox+x*cell+24,oy+y*45+20,9,'#b26bea');line(ox+x*cell+14,oy+y*45+12,ox+x*cell+34,oy+y*45+26,2,'#e4b5ff88')})
    level.hazards.forEach(([x,y])=>{const active=turn%2===0;dot(ox+x*cell+39,oy+y*45+10,4,active?'#62e0e8':'#31516c');})
    level.crystal.forEach(([x,y])=>{const cy=oy+y*45+20+Math.sin(pulse*3+x)*3;dot(ox+x*cell+24,cy,9,'#a6f2ff');dot(ox+x*cell+24,cy,4,'#fff6b1')})
    level.goal.forEach(g=>{box(ox+g[0]*cell+7,oy+g[1]*45+7,34,27,7,'#ffe38b55');text('◉',ox+g[0]*cell+24,oy+g[1]*45+21,22,'#ffe38b')})
    level.players.forEach((p,i)=>{const h=heroes[i],sel=i===selected;dot(ox+p[0]*cell+24,oy+p[1]*45+21,17,sel?'#ffffff':h.color);text(h.icon,ox+p[0]*cell+24,oy+p[1]*45+22,22,'#10233f');if(sel)box(ox+p[0]*cell+4,oy+p[1]*45+3,40,35,9,'#ffffff55')})
    box(16,445,368,38,14,'#07182ddd');text(L(`步数 ${turn}/${level.par}　角色：${heroes[selected].name}`,`Moves ${turn}/${level.par}　Hero: ${heroes[selected].name}`),200,464,12,'#e1f7ff')
    particles.forEach(p=>{c.globalAlpha=Math.max(0,p.t/.8);dot(p.x,p.y,3,p.color)});c.globalAlpha=1;floaters.forEach(p=>{c.globalAlpha=p.t;text(p.text,p.x,p.y,13,'#ffe47c');c.globalAlpha=1})
  }}
  function skyStops(n){return ['#22496b','#28456a','#44295c','#382452','#291e48','#1c2044'][n]}
}
