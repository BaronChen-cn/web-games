function createGame(){
 const harvest=mission(8,'收获作物','Harvest crops')
 const crops=['🌾','🌽','🍅','🍓'],times=[8,18,32,50]
 const key='farm-v1',saved=read(key,null)
 const fresh=()=>({land:[null,null,null],gold:0,stock:[0,0,0,0],orders:0,animals:0,last:Date.now(),herd:[0,0],goods:0})
 const s={...fresh(),...saved}
 const valid=v=>Number.isSafeInteger(v)&&v>=0
 if(!Array.isArray(s.land)||s.land.length<3||s.land.length>12||
 !s.land.every(p=>p===null||valid(p.k)&&p.k<4&&valid(p.t))||
 !Array.isArray(s.stock)||s.stock.length!==4||!Array.isArray(s.herd)||s.herd.length!==2||
 ![s.last,s.gold,s.animals,s.orders,s.goods,...s.stock,...s.herd].every(valid)||s.orders>11){
  write(key+'-backup',saved);Object.assign(s,fresh());hint(L('存档异常，已保留备份','Invalid save backed up'))
 }
 let pick=0,shop=false,earned=0
 const save=()=>{if(!write(key,s))hint(L('无法保存进度','Saving unavailable'))}
 const rate=()=>s.animals+3*s.herd[0]+5*s.herd[1]
 function income(){
  const n=Math.floor((Date.now()-s.last)/60000)
  if(n>0){
   const amount=Math.min(n,480)*rate()
   s.gold+=amount;s.last+=n*60000;save()
   return amount
  }
  return 0
 }
 earned=income()
 if(earned)hint(L('离线收益 ','Away earnings ')+'+$'+earned)
 const shopButton=action(L('集市','Market'),()=>{shop=!shop;shopButton.classList.toggle('active',shop);paint()})
 const recipe=()=>s.goods%3
 function craft(){
  const k=recipe()
  if(!s.stock[k]||!s.stock[k+1])return hint(L('需要 ','Need ')+crops[k]+' + '+crops[k+1])
  s.stock[k]--;s.stock[k+1]--;s.goods++;s.gold+=18+k*6
  hint(['🍞','🥗','🍰'][k]+' +$'+(18+k*6));save();tone()
 }
 action(L('加工','Craft'),craft)
 function tend(i){
  const p=s.land[i]
  if(!p)s.land[i]={k:pick,t:Date.now()+times[pick]*1000}
  else if(p.t<=Date.now()){s.stock[p.k]++;s.gold+=3+p.k;s.land[i]=null;harvest();tone(850)}
  else if(!p.water){p.t-=times[p.k]*300;p.water=true;tone(480)}
 }
 action(L('一键收获','Harvest'),()=>{
  s.land.forEach((p,i)=>{if(p&&p.t<=Date.now())tend(i)})
  save()
 })
 const products=['🐓','🐄','🐑','🌱'],prices=[25,60,90,40]
 function buy(i){
  income()
  if(i===3&&s.land.length===12)return hint(L('土地已满','All plots unlocked'))
  if(s.gold<prices[i])return hint(L('还差 ','Need ')+'$'+(prices[i]-s.gold))
  s.gold-=prices[i]
  if(i===3)s.land.push(null)
  else if(i===0)s.animals++
  else s.herd[i-1]++
  save();tone(720)
 }
 return {tick:income,down(x,y){
  if(shop){
   if(y>414){shop=false;shopButton.classList.remove('active');return}
   if(y>=156&&y<396)buy((y>=276?2:0)+(x>=200?1:0))
   return
  }
  if(y>=413){pick=clamp(Math.floor(x/100),0,3);return}
  if(y>=58&&y<114){
   const k=s.orders%4
   if(s.stock[k]<2)return hint(L('还需收获 ','Harvest ')+crops[k]+' ×'+(2-s.stock[k]))
   s.stock[k]-=2;s.gold+=12+k*7;s.orders++;tone(820)
   if(s.orders===12){finish(L('丰收季','Harvest festival'),s.gold+100*s.land.length);s.orders=0}
  }else{
   const a=Math.floor((x-14)/125),b=Math.floor((y-160)/62),i=b*3+a
   if(a<0||a>2||b<0||b>3||i>=12)return
   if(i>=s.land.length){buy(3);return}
   tend(i)
  }
  save()
 },draw(){
  countryside()
  hud('$'+s.gold+'   +$'+rate()+'/min','📦 '+s.orders+'/12')
  tile(14,59,372,47,'#ffedb2',L('交货','Deliver')+'   '+crops[s.orders%4]+' ×2   +$'+(12+s.orders%4*7),19)
  for(let i=0;i<8;i++)box(10+i*52,121,8,40,3,'#fff0cf')
  box(0,135,400,9,3,'#ffebca')
  text('🐓 '+s.animals+'    🐄 '+s.herd[0]+'    🐑 '+s.herd[1],200,134,18,'#183535')
  range(12).forEach(i=>{
   const x=14+i%3*125,y=160+Math.floor(i/3)*62,p=s.land[i]
   if(i>=s.land.length){
    box(x,y,117,53,12,'#39642b60')
    if(i===s.land.length)text('＋ $40',x+58,y+27,16)
    return
   }
   const left=p?Math.max(0,(p.t-Date.now())/1000):0
   box(x,y+5,117,53,11,'#693924')
   box(x,y,117,53,11,p?.water?'#865338':'#b66d42')
   for(let j=0;j<3;j++)line(x+10,y+10+15*j,x+107,y+10+15*j,5,'#5b361d59')
   if(!p){text('＋',x+58,y+27,23,'#ffe3ba');return}
   if(!left){for(let j=0;j<3;j++)text(crops[p.k],x+23+j*32,y+21,31);text('✓',x+104,y+41,14,'#d3ff7b')}
   else{
    text('🌱',x+23,y+24,24);text((p.water?'':'💧')+Math.ceil(left)+'s',x+76,y+23,17)
    box(x+9,y+43,99*(1-left/times[p.k]),5,2,'#b8ff77')
   }
  })
  crops.forEach((v,i)=>{tile(6+i*100,417,88,69,pick===i?'#ffdb6c':'#fff3d4');text(v+' '+s.stock[i],50+i*100,440,21,'#3a3624');text(times[i]+'s',50+i*100,468,14,'#704725')})
  if(shop){
   box(5,54,390,442,19,'#182e32f7')
   const k=recipe()
   text(L('加工配方','Craft recipe'),200,83,17,accent)
   text(crops[k]+' + '+crops[k+1]+' → '+['🍞','🥗','🍰'][k]+'  $'+(18+6*k),200,121,22)
   products.forEach((v,i)=>{
    const x=17+i%2*188,y=156+Math.floor(i/2)*120
    tile(x,y,177,105,'#ffe8ba');text(v+'  $'+prices[i],x+88,y+34,26,'#3c3322')
    text(i===3?L('新土地','New plot'):'+$'+[1,3,5][i]+'/min',x+88,y+74,17,'#435133')
   })
   tile(25,417,350,56,accent,L('返回农场','Back to farm'))
  }
 }}
}
