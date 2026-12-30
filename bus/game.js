function createGame(){
 const T=typeof L==='function'?L:(zh)=>zh
 const dailyMode=typeof location!=='undefined'&&String(location.search||'').includes('daily')
 let hintUsed=false,dispatchCount=0
 const rating=()=>{const stars=hintUsed?2:3;if(typeof eventLog==='function')eventLog('bus_rating',{stars,daily:dailyMode,moves:dispatchCount});const moveText=T('　发车 '+dispatchCount+' 次','　'+dispatchCount+' dispatches');return (hintUsed?T('关卡评价　★★☆　使用过提示','Rating  ★★☆  Hint used'):T('关卡评价　★★★','Rating  ★★★'))+moveText}
 const progression=campaign(60,()=>rating())
 const level=dailyMode?1:progression.level
 const rng=dailyMode?random(daySeed*7919+17):progression.rng
 const win=dailyMode?score=>finish(T('每日挑战完成','Daily challenge complete'),score,T('固定题目已完成','Fixed daily board cleared')+'　'+rating()):progression.win
 if(dailyMode&&typeof eventLog==='function')eventLog('bus_daily_start',{level:1})
 const authored=typeof BUS_LEVELS!=='undefined'&&BUS_LEVELS[level-1]
 const n=authored?authored.stacks.length:Math.min(5,3+Math.floor((level-1)/5))
 const size=authored?authored.stacks[0].length:3+Math.min(3,Math.floor((level-1)/4))
 const total=n*size
 const source=range(n).flatMap(i=>range(size).map(()=>i))
 // Every release level is a fixed reviewed board. The fallback keeps old
 // previews playable if the data file is omitted by a partial static deploy.
 const dispatch=authored?authored.order.slice():shuffle(source.slice(),rng)
 const stacks=authored?authored.stacks.map(stack=>stack.slice()):range(n).map(()=>range(size).map(()=>Math.floor(rng()*n)))
 const solutionStacks=stacks.map(a=>a.slice()),queue=[]
 dispatch.forEach(lane=>queue.push(solutionStacks[lane].shift()))
 const waiting=[],history=[]
 const w=360/n,h=Math.min(54,220/size)
 let hover=-1,flash=0,hintLane=-1,hintTTL=0,departing=null
 const palette=['#4de1c1','#ffbd68','#ff789a','#80b8ff','#c29bff']
 const patterns=['◆','●','✦','✚','⬢']
 function busSound(kind){
  const tones={dispatch:460,board:760,hint:540,fail:190,clear:1080}
  tone(tones[kind]||620)
  if(kind==='clear'&&typeof setTimeout==='function')setTimeout(()=>tone(1320),95)
 }
 const chapter=Math.floor((level-1)/10)+1
 const chapters=[['晨光总站','Morning Hub'],['海风码头','Seaside Terminal'],['霓虹环线','Neon Loop'],['云端枢纽','Cloud Junction'],['星夜总站','Starlight Hub'],['终点广场','Grand Terminal']]
 const chapterTitle=T(chapters[chapter-1][0],chapters[chapter-1][1])
 action(T('撤回','Undo'),()=>{
  const previous=history.pop()
  if(!previous)return
  for(let i=0;i<n;i++)stacks[i]=previous.stacks[i].slice()
  waiting.splice(0,waiting.length,...previous.waiting)
  queue.splice(0,queue.length,...previous.queue)
  flash=.35;paint()
 })
 function snapshot(){return{stacks:stacks.map(a=>a.slice()),waiting:waiting.slice(),queue:queue.slice()}}
 function suggestedLane(){
  if(!queue.length)return -1
  const front=queue[0]
  const direct=stacks.findIndex(stack=>stack.length&&stack[0]===front)
  if(direct>=0)return direct
  if(waiting.length<2)return stacks.findIndex(stack=>stack.length)
  return -1
 }
 function checkDeadlock(){
  if(queue.length&&waiting.length===2&&suggestedLane()<0){
   if(typeof eventLog==='function')eventLog('bus_deadlock',{level,remaining:queue.length});busSound('fail')
   finish(T('无路可走','No way forward'),100*(total-queue.length),T('候车位已接近满载，请撤回上一步','Undo the previous move to free a bay'))
   return true
  }
  return false
 }
 function stationFor(x){return Math.floor((x-20)/w)}
 function boardBus(i){
  if(i<0||i>=n||!stacks[i]?.length)return
  history.push(snapshot())
  dispatchCount++
  busSound('dispatch')
  const departingColor=stacks[i][0]
  departing={lane:i,color:departingColor,ttl:.52}
  waiting.push(stacks[i].shift())
  let boarded=0
  while(queue.length&&waiting.includes(queue[0])){
   const color=queue.shift(),slot=waiting.indexOf(color)
   waiting.splice(slot,1);boarded++;busSound('board')
  }
  if(typeof eventLog==='function')eventLog('bus_dispatch',{level,station:i,remaining:queue.length,waiting:waiting.length,moves:dispatchCount})
  flash=1
  if(!queue.length){busSound('clear');win(100*level+Math.max(0,3-waiting.length)*25);return}
  if(waiting.length===3)finish(T('车位已满','No free bay'),100*(total-queue.length),T('先接队首乘客，避免车位被占满','Take the front passenger first to keep a bay free'))
  else checkDeadlock()
 }
 action(T('提示','Hint'),()=>{
  const lane=suggestedLane()
  if(lane<0){hint(T('先撤回上一步，候车位已经接近满载','Undo the previous move, the bays are nearly full'));return}
  hintLane=lane;hintTTL=2.4;hintUsed=true;busSound('hint');if(typeof eventLog==='function')eventLog('bus_hint',{level,station:lane+1});hint(T('建议发车：站台 '+(lane+1),'Suggested move: Bay '+(lane+1)));tone(540)
  paint()
 })
 if(dailyMode){
  action(T('返回章节','Back to chapters'),()=>{location.href=location.pathname})
 }else{
  action(T('每日挑战','Daily challenge'),()=>{location.href=location.pathname+'?daily=1'})
 }
 function labelColor(i){return palette[i%palette.length]}
 function drawBus(x,y,color,scale=1,selected=false){
  const col=labelColor(color),w=62*scale,h=39*scale
  c.save();c.translate(x,y)
  if(selected){c.shadowColor=col;c.shadowBlur=18}
  box(-w/2+2,5,w,h,12,'#050b1d99');box(-w/2,0,w,h,12,col)
  box(-w/2+6,6,w-12,15*scale,6,'#f4fbff42')
  box(-w/2+10,9,13*scale,9*scale,3,'#17324e');box(-w/2+28,9,13*scale,9*scale,3,'#17324e')
  box(-w/2+7,h-9,9*scale,5*scale,2,'#ffe48b');box(w/2-16,h-9,9*scale,5*scale,2,'#ff6a7c')
  dot(-w*.28,h+3,5*scale,'#101a2d');dot(w*.28,h+3,5*scale,'#101a2d')
  text(patterns[color%patterns.length],0,31*scale,13*scale,'#112541')
  c.restore()
 }
 function drawPassenger(x,y,color,r=14){
  const col=labelColor(color);c.save();c.shadowColor=col;c.shadowBlur=14;dot(x,y,r,col);c.restore()
  dot(x,y,r*.62,'#ffffff2e');text(patterns[color%patterns.length],x,y+1,r*.82,'#12223e')
 }
 function drawBackground(){
  const g=c.createLinearGradient(0,0,0,500);g.addColorStop(0,'#152957');g.addColorStop(.55,'#102143');g.addColorStop(1,'#081329');c.fillStyle=g;c.fillRect(0,0,400,500)
  for(let i=0;i<9;i++){dot(25+i*53,(i*71+31)%470,1.5,'#ffffff44');dot(50+i*37,(i*113+80)%470,1,'#8fdcff55')}
  box(16,55,368,102,18,'#0a1832cc');line(34,145,366,145,2,'#78a9d644')
  text(T('候车大厅','Boarding hall'),34,76,12,'#9ab8dc','left');text(T('按队首颜色安排车辆','Match the front passenger'),366,76,12,'#9ab8dc','right')
 }
 return {mode:dailyMode?'daily':'classic',seq:dispatch,w,keyset:['Digit1','Digit2','Digit3','Digit4','Digit5'],
  key(code){const i=Number(code.slice(-1))-1;boardBus(i)},
  down(x,y){const i=stationFor(x);if(y<180||y>472||!stacks[i]?.length)return;boardBus(i)},
  move(x,y){hover=(y>=180&&y<=472)?stationFor(x):-1},
  tick(dt){flash=Math.max(0,flash-dt*2.4);hintTTL=Math.max(0,hintTTL-dt);if(hintTTL===0)hintLane=-1;if(departing){departing.ttl-=dt;if(departing.ttl<=0)departing=null}},
  draw(){
   drawBackground();hud(T('第 '+level+' 站 · '+chapterTitle,'Stop '+level+' · '+chapterTitle),T('剩余 '+queue.length+' 组',queue.length+' groups left'))
   text(T('下一位乘客','Next passenger'),31,173,12,'#a9c4e8','left');box(112,159,260,30,15,'#07142dcc')
   queue.slice(0,7).forEach((v,i)=>{drawPassenger(132+i*34,174,v,i===0?11:8);if(i===0){c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.arc(132+i*34,174,16,0,Math.PI*2);c.stroke()}})
   if(queue.length>7)text('+'+(queue.length-7),360,174,11,'#b9d3ef','right')
   text(T('候车位','Bays'),31,215,12,'#a9c4e8','left')
   for(let i=0;i<3;i++){const x=112+89*i;box(x-37,197,74,42,14,waiting[i]===undefined?'#183456':'#213e61');if(waiting[i]===undefined){text(T('空','Empty'),x,218,12,'#7391b5')}else{drawPassenger(x,218,waiting[i],13);text(T('已上车','On board'),x,235,9,'#b7d8f0')}}
   stacks.forEach((stack,i)=>{const x=20+w*(i+.5),active=(hover===i||hintLane===i)&&stack.length;box(x-w/2+3,249,w-6,206,14,active?'#294c70':'#173251');box(x-w/2+8,257,w-16,5,3,active?labelColor(i)+'aa':'#ffffff12');stack.forEach((color,j)=>drawBus(x,278+j*h,color,.74,active&&j===0));if(stack.length){text(T('点击发车','Dispatch'),x,467,11,active?'#ffe3a2':'#8faecc');text(T('站台 '+(i+1),'Bay '+(i+1)),x,486,10,'#6889ad')}})
   if(departing){
    const laneX=20+w*(departing.lane+.5),travel=(1-departing.ttl/.52)*72
    c.save();c.globalAlpha=Math.max(0,departing.ttl/.52);drawBus(laneX+travel,278,departing.color,.74,true);c.restore()
   }
   const done=total-queue.length,progress=done/total;box(18,492,364,5,3,'#ffffff1c');box(18,492,364*progress,5,3,accent)
   if(flash>0){c.globalAlpha=Math.min(.16,flash*.16);box(0,0,400,500,0,'#d7f4ff');c.globalAlpha=1}
  }
 }
}
