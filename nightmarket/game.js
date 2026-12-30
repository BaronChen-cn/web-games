function createGame(){
 let s=read('market-save',null)
 let fresh=()=>({day:1,n:0,gold:0,level:0,staff:0,stock:[0,0,0],sales:0})
 if(!s||!Array.isArray(s.stock)||s.stock.length!==3||
   ![...s.stock,s.n,s.day,s.gold,s.sales,s.level,s.staff].every(v=>Number.isSafeInteger(v)&&v>=0)||
   s.day<1||s.day>5||s.n>s.day+4||s.day===5&&s.n===9){
  if(s)hint('存档数据异常，已恢复到第一天')
  s=fresh()
 }
 s.stalls=clamp(Number(s.stalls)||0,0,3)
 const extra=Math.min(480,Math.max(0,Math.floor((Date.now()-(s.last||Date.now()))/60000)))*s.staff
 if(extra>0){s.gold+=extra;hint(L('离线收益 ','Offline income ')+extra);save()}
 const foods=[['🍧','🍢','🧋'],['🍜','🍣','🍤'],['🥐','🧁','☕']][Math.min(2,s.stalls)],orders=()=>range(3).map(i=>Math.floor(random((s.n+i+7*s.day)*5171)()*3))
 function save(){s.last=Date.now();if(!write('market-save',s))hint('存储不可用，本局仅保留在当前页面')}
 function upgrade(k){
  const cost=(s[k]+1)*30
  if(s.gold<cost)return hint('升级需要 '+cost+' 枚金币')
  s.gold-=cost;s[k]++;save();paint();tone()
 }
 action('升级餐台',()=>{begin();upgrade('level')})
 action('雇店员',()=>{begin();upgrade('staff')})
 action(L('扩建','Expand'),()=>{
  const price=(s.stalls+1)*25
  if(s.stalls===3)return hint(L('已全部扩建','All stands unlocked'))
  if(s.gold<price)return hint(L('扩建费用 ','Cost ')+price)
  s.gold-=price;s.stalls++;save();paint()
  hint(L('每单自动补充一个摊位的库存','A stand restocks after each sale'))
 })
 function resetShop(){write('market-save',null);reset()}
 function restart(){
  if(ended)return resetShop()
  pause();dialog('重新开店？','将清除这家店的经营存档。点击重开确认，或继续经营。','继续经营',()=>{paused=false;closeDialog()})
  game.restart=()=>{if(paused)resetShop();else restart()}
 }
 return {restart,
 down(x,y){
  if(s.n>=s.day+4){
   if(y<235||y>310)return
   s.day++;s.n=0;save();eventLog('market_day',{level:s.day});return
  }
  const k=Math.min(2,Math.floor(x/134))
  if(y>320&&y<447)s.stock[k]=Math.min(20,s.stock[k]+1+s.level)
  else if(y>138&&y<270){
   const f=orders()[0]
   if(!s.stock[f])return hint('请先备好 '+foods[f])
   s.stock[f]--;s.n++;s.sales++;s.gold+=10+s.staff*3+(s.n%4===0?8:0);
   for(let i=0;i<s.stalls;i++)s.stock[i]=Math.min(20,s.stock[i]+1)
   if(s.n===s.day+4&&s.stock.every(v=>v>=1)){s.gold+=25;hint(L('备货奖励 +25','Stock bonus +25'))}tone(800)
   if(s.staff)s.stock[orders()[0]]=Math.min(20,s.stock[orders()[0]]+1)
   if(s.day===5&&s.n===9){write('market-save',null);finish('夜市人气王',s.gold+s.sales*10,'五天售出 '+s.sales+' 份');return}
  }
  save();if(s.n<s.day+4)hint('点下方备料，再点顾客交付最左订单')
 },
 draw(){
  hud('第 '+s.day+' 天 · '+s.n+'/'+(s.day+4),'🪙 '+s.gold)
  for(let i=0;i<10;i++){box(40*i,64,40,48,9,i%2?'#ffd292':'#e16562');dot(20+i*40,120,4,'#ffda89')}
  if(s.n>=s.day+4){text(L('三类都有余货奖励 25','Keep all foods stocked for +25'),200,130,16);text('今日打烊 · 可升级摊位',200,185,22);tile(80,235,240,65,accent,'明天继续 ›')}
  else orders().forEach((f,i)=>{
   const x=66+i*134
   box(x-48,142,96,58,18,i?'#abc3da':'#fff6ca');text(foods[f],x,170,34)
   text(['🐯','🐼','🦊','🐨'][(s.n+i)%4],x,246,58)
   if(!i)text('▲ 先交这份',x,294,14,accent)
  })
  for(let i=0;i<3;i++){tile(9+134*i,322,114,116,'#ffd7aa');text(foods[i],66+i*134,360,40);if(i<s.stalls)text('⚡',105+i*134,340,20);text('备料 × '+s.stock[i],66+i*134,410,17,'#76381e')}
  text('产量 '+(1+s.level)+' · 升级 $'+30*(s.level+1)+'     店员 '+s.staff+' · 招募 $'+30*(s.staff+1),200,470,16)
 }}
}
