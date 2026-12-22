function createGame(){
 const goods=['🍞','🍎','🥛','🐟','🥩','🍰']
 const s=read('shop-save',null)||{gold:40,aisles:2,staff:0,stock:[3,3,0,0,0,0],sold:0}
 const line=[]
 let t=0,auto=0,lost=0,clock=60,sales=0,contracts=0,progress=0,goal=0,flash=0
 function save(){write('shop-save',s)}
 function serve(j){
  const i=line[j]
  if(i===undefined||!s.stock[i])return
  s.stock[i]--;line.splice(j,1);s.gold+=6+i;s.sold++;sales++
  if(i===goal&&++progress===3){
   contracts++;progress=0;goal=(goal+1)%s.aisles
   s.gold+=20;flash=1.25
  }
  save();tone()
 }
 action(L('新区','Aisle')+' $60',()=>{
  if(s.gold>=60&&s.aisles<6){s.gold-=60;s.aisles++;save()}
 })
 action(L('店员','Staff')+' $80',()=>{
  if(s.gold>=80&&s.staff<4){s.gold-=80;s.staff++;save()}
 })
 function end(){
  finish(lost===4?L('打烊','Closed'):L('交班','Shift over'),sales*10+contracts*50,
   L('本班销量 ','Shift sales ')+sales+' · '+L('合同 ','Contracts ')+contracts)
 }
 return {mode:'shift',tick(dt){
  clock-=dt;flash-=dt
  if(clock<=0){end();return}
  t-=dt;auto+=dt
  if(t<=0){
   t=2.7-s.aisles*.2
   line.push(Math.floor(Math.random()*s.aisles))
  }
  if(s.staff&&auto>=5/s.staff){
   auto=0;serve(line.findIndex(i=>s.stock[i]>0))
  }
  if(line.length>6){line.shift();if(++lost===4)end()}
 },down(x,y){
  if(y>=65&&y<133){serve(Math.floor(x/66));return}
  if(x<10||x>=390||y<174||y>=480)return
  const i=Math.floor((y-174)/102)*2+Math.floor(x/200)
  if(i>=s.aisles)return
  if(s.gold>=8&&s.stock[i]<10){s.gold-=8;s.stock[i]+=4;save()}
  else if(!s.stock.some(Boolean)&&s.gold<8){s.stock[i]=1;save()}
 },draw(){
  box(0,0,400,500,0,'#15373e')
  hud('$'+s.gold+'   🧑‍💼 '+s.staff+'  🧾 '+sales,'♥ '+(4-lost)+'   ⏱ '+Math.ceil(Math.max(0,clock)))
  for(let k=0;k<6;k++){
   const i=line[k],x=6+66*k
   box(x,65,58,64,11,i===undefined?'#214952':s.stock[i]?'#ffedcf':'#ef9790')
   if(i!==undefined)text(goods[i],x+29,96,29)
  }
  if(!started)text(L('点击开店','Tap to open'),200,96,22)
  box(10,137,380,30,9,'#092834')
  text((flash>0?'✓ +$20   ':'')+L('合同 ','Contract ')+goods[goal]+' '+progress+'/3  →  $20',200,152,15,'#ffdb89')
  range(6).forEach(i=>{
   const x=12+i%2*194,y=174+Math.floor(i/2)*102
   if(i>=s.aisles){
    box(x,y,182,92,13,'#20434c')
    text('🔒 $60',x+91,y+46,18,'#b5cbd2')
    return
   }
   tile(x,y,182,88,colors[i])
   text(goods[i],x+36,y+39,37)
   text('×'+s.stock[i],x+121,y+26,23,'#11233c')
   text('+4 / $8',x+121,y+54,16,'#11233c')
   box(x+12,y+73,158,7,3,'#ffffff77')
   if(s.stock[i])box(x+12,y+73,158*Math.min(1,s.stock[i]/13),7,3,'#215967')
  })
 }}
}
