function createGame(){
 const {level,rng,win}=campaign(30)
 // Reverse an escape sequence so every lot has a solution.
 const cars=[],w=52,history=[]
 const cells=p=>[p.i,p.i+(p.h?1:6)]
 const path=p=>range(6).map(i=>p.i+p.d*i*(p.h?1:6)).filter(i=>i>=0&&i<36&&(!p.h||Math.floor(i/6)===Math.floor(p.i/6)))
 const free=p=>!cars.some(q=>p!==q&&cells(q).some(v=>path(p).includes(v)||cells(p).includes(v)))
 for(let k=0;k<400;k++){
 const i=Math.floor(rng()*36),h=rng()<.5,p={i,h,d:rng()<.5?1:-1}
 if((h?i%6<5:i<30)&&free(p))cars.push(p)
 }
 const total=cars.length;let penalty=0,tip=null
 action(L('提示','Hint'),()=>{tip=cars.find(free);penalty++;paint()})
 action(L('撤回','Undo'),()=>{if(history.length)cars.push(history.pop());paint()})
 return {down(x,y){
 const i=Math.floor((x-44)/w)+6*Math.floor((y-92)/w),p=cars.find(q=>cells(q).includes(i))
 if(!p||x<44||x>356)return
 if(!free(p)){penalty++;tone(170);return}
 history.push(p);cars.splice(cars.indexOf(p),1);tip=null
 if(!cars.length)win(Math.max(1,total*30-penalty*10))
 },draw(){
 hud('P   '+level,cars.length+' / '+total)
 box(30,78,340,340,18,'#465368')
 for(const i of range(36))box(44+i%6*w,92+Math.floor(i/6)*w,50,50,6,'#2a394e')
 cars.forEach(p=>{
 c.save();c.translate(70+p.i%6*w+(p.h?26:0),118+Math.floor(p.i/6)*w+(p.h?0:26));c.rotate((p.h?0:Math.PI/2)+(p.d<0?Math.PI:0))
 tile(-48,-20,96,40,p===tip?'white':colors[p.i%6]);box(-34,-16,19,32,5,'#253953');box(11,-16,16,32,4,'#253953');text('▶',37,0,15,'#222');c.restore()
 })
 text(L('按车头箭头驶出','Follow each hood arrow'),200,455,17)
 }}
}
