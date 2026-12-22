function createGame(){
 const {level,rng,win}=campaign(30)
 // Reverse an escape sequence so every lot has a solution.
 const cars=[],w=52,history=[]
 const cells=p=>[p.i,p.i+(p.h?1:6)]
 const path=p=>range(6).map(i=>p.i+p.d*i*(p.h?1:6)).filter(i=>i>=0&&i<36&&(!p.h||Math.floor(i/6)===Math.floor(p.i/6)))
 const blockers=p=>cars.filter(q=>p!==q&&cells(q).some(v=>path(p).includes(v)||cells(p).includes(v)))
 const free=p=>!blockers(p).length
 // A priority car opens the most other lanes with a single departure.
 function priority(){
  const demand=new Map()
  for(const p of cars){
   const blocked=blockers(p)
   if(blocked.length===1)demand.set(blocked[0],(demand.get(blocked[0])||0)+1)
  }
  return cars.filter(free).sort((a,b)=>(demand.get(b)||0)-(demand.get(a)||0))[0]
 }
 for(let k=0;k<400;k++){
 const i=Math.floor(rng()*36),h=rng()<.5,p={i,h,d:rng()<.5?1:-1}
 if((h?i%6<5:i<30)&&free(p))cars.push(p)
 }
 const total=cars.length;let penalty=0,tip=null,blocked=null,bonus=0,route=false,star=priority()
 action(L('提示','Hint'),()=>{tip=star;blocked=null;route=true;penalty++;paint()})
 action(L('撤回','Undo'),()=>{if(history.length){
  const [p,index,prev]=history.pop()
  cars.splice(index,0,p);bonus=prev;star=priority();tip=blocked=null
 }paint()})
 action(L('路线','Lanes'),()=>{route=!route;paint()})
 return {down(x,y){
 const i=Math.floor((x-44)/w)+6*Math.floor((y-92)/w),p=cars.find(q=>cells(q).includes(i))
 if(!p||x<44||x>=356||y<92||y>=404)return
 if(!free(p)){blocked=p;tip=null;penalty++;tone(170);return}
 history.push([p,cars.indexOf(p),bonus])
 if(p===star)bonus+=15
 cars.splice(cars.indexOf(p),1);tip=blocked=null;star=priority()
 if(!cars.length)win(Math.max(1,total*30+bonus-penalty*10))
 },draw(){
 hud('P   '+level+'    ★ +'+bonus,cars.length+' / '+total)
 box(30,78,340,340,18,'#465368')
 for(const i of range(36))box(44+i%6*w,92+Math.floor(i/6)*w,50,50,6,'#2a394e')
 const red=blocked?blockers(blocked):[]
 if(blocked||route&&star)for(const i of path(blocked||star)){
  box(44+i%6*w,92+Math.floor(i/6)*w,50,50,6,blocked?'#a43956':'#207c72')
 }
 cars.forEach(p=>{
 c.save();c.translate(70+p.i%6*w+(p.h?26:0),118+Math.floor(p.i/6)*w+(p.h?0:26));c.rotate((p.h?0:Math.PI/2)+(p.d<0?Math.PI:0))
 tile(-48,-20,96,40,red.includes(p)?'#ff405c':p===tip?'white':colors[p.i%6]);box(-34,-16,19,32,5,'#253953');box(11,-16,16,32,4,'#253953');text('▶',37,0,15,'#222')
 if(p===star){dot(-2,0,11,'#10223a');text('★',-2,0,17,'#ffe06c')}
 if(red.includes(p))text('!',-2,0,22)
 c.restore()
 })
 text(blocked?L('红色感叹号标出挡路车辆','Clear the cars marked !'):L('优先移走星标车 +15','Clear the star car for +15'),200,455,17)
 }}
}
