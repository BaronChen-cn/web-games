function createGame(){
 const goods=['🍞','🍎','🥛','🐟','🥩','🍰'],s=read('shop-save',null)||{gold:40,aisles:2,staff:0,stock:[3,3,0,0,0,0],sold:0}
 let line=[],t=0,auto=0,lost=0
 function save(){write('shop-save',s)}
 function serve(i){const j=line.indexOf(i);if(j>=0&&s.stock[i]){s.stock[i]--;line.splice(j,1);s.gold+=6+i;s.sold++;save();tone()}}
 action(L('新区','Aisle')+' $60',()=>{if(s.gold>=60&&s.aisles<6){s.gold-=60;s.aisles++;save()}})
 action(L('店员','Staff')+' $80',()=>{if(s.gold>=80&&s.staff<4){s.gold-=80;s.staff++;save()}})
 return {tick(dt){
 t-=dt;auto+=dt
 if(t<=0){t=2.7-s.aisles*.2;line.push(Math.floor(Math.random()*s.aisles))}
 if(s.staff&&auto>5/s.staff){auto=0;serve(line[0])}
 if(line.length>6){line.shift();if(++lost>=4)finish(L('打烊','Closed'),s.sold*10)}
 },down(x,y){
 if(y<145){serve(line[Math.floor(x/66)]);return}
 const i=Math.floor((y-150)/109)*2+Math.floor(x/200)
 if(i<0||i>=s.aisles)return
 if(s.gold>=8&&s.stock[i]<10){s.gold-=8;s.stock[i]+=4;save()}
 else if(!s.stock.some(Boolean)&&s.gold<8){s.stock[i]=1;save()}
 },draw(){
 hud('$'+s.gold+'    🧑‍💼 '+s.staff,'🧾 '+s.sold+'   ♥ '+(4-lost))
 line.forEach((i,k)=>tile(6+66*k,70,58,61,'#fff0c8',goods[i]))
 range(s.aisles).forEach(i=>tile(12+i%2*194,155+Math.floor(i/2)*109,182,92,colors[i],goods[i]+' ×'+s.stock[i]+'   +4/$8',18))
 if(!started)text(L('点击开店','Tap to open'),200,425,23)
 }}
}
