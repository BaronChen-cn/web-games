let sushiRush=false
function createGame(){
 const icons=['🍚','🐟','🥑','🥒','🍤','🥚']
 const life=sushiRush?13:24
 let t=sushiRush?45:85,score=0,combo=0,plate=[],queue=[],longest=0,served=0,flash=0,feedback=''
 function order(){
  const n=Math.min(4,(sushiRush?2:1)+Math.floor(score/120))
  return {recipe:[0,...range(n).map(()=>1+Math.floor(Math.random()*5))],life}
 }
 queue=range(3).map(order)
 action(sushiRush?L('经典模式','Classic'):L('高峰模式','Rush'),()=>{sushiRush=!sushiRush;reset()})
 action(L('撤销食材','Undo ingredient'),()=>{plate.pop();paint()})
 function matches(q){return plate.every((v,i)=>q.recipe[i]===v)}
 function notice(s){feedback=s;flash=.8}
 return {mode:sushiRush?'rush':'classic',tick(dt){
  t-=dt;flash-=dt
  if(t<=0){
   finish(L('寿司大师','Sushi chef'),score,L('上菜 ','Served ')+served+' · '+L('最佳连击 ','Best streak ')+longest)
   return
  }
  for(const q of queue)q.life-=dt
  const live=queue.filter(q=>q.life>0)
  if(live.length!==3){
   combo=0;notice(L('订单超时','Expired'))
   queue=live
   while(queue.length<3)queue.push(order())
  }
 },down(x,y){
  if(y<62)return
  if(y<229){plate=[];return}
  if(y<334){
   if(!plate.length)return
   const j=queue.findIndex(q=>matches(q)&&q.recipe.length===plate.length)
   if(j>=0){
    const gain=15+5*Math.min(5,++combo)+(sushiRush?10:0)
    served++;longest=Math.max(longest,combo)
    score+=gain;queue.splice(j,1);queue.push(order());tone(880);notice('+'+gain)
   }else{combo=0;notice(L('配方错误','Wrong order'))}
   plate=[];return
  }
  const i=Math.floor((y-335)/80)*3+Math.floor(x/134)
  if(icons[i]&&plate.length<5)plate.push(i)
 },draw(){
  box(0,0,400,500,0,sushiRush?'#60293b':'#203946')
  hud('🍣 '+score+'   ×'+combo,(sushiRush?'⚡ ':'')+Math.max(0,Math.ceil(t))+'s')
  queue.forEach((o,i)=>{
   const y=62+55*i,match=plate.length&&matches(o)
   tile(14,y,372,47,match?'#a0f0c4':'#fdd7b0')
   text('#'+(i+1),42,y+22,15,'#9a5636')
   o.recipe.forEach((k,j)=>{
    const x=200+42*(j-(o.recipe.length-1)/2)
    if(match&&j<plate.length)dot(x,y+21,18,'#55c699')
    text(icons[k],x,y+21,24)
   })
   text(Math.ceil(o.life)+'s',357,y+22,14,'#733c24')
   box(16,y+42,368*Math.max(0,o.life/life),5,2,o.life<5?'#dd3948':'#269579')
  })
  tile(16,240,368,80,'#fff6eb')
  text(plate.map(i=>icons[i]).join(' ')||L('点餐盘上菜','Tap plate to serve'),200,271,23,'#253953')
  const ready=queue.some(q=>matches(q)&&q.recipe.length===plate.length)
  text(plate.length?(ready?L('✓ 上菜','✓ Serve'):queue.some(matches)?'…':L('撤销或清空','Undo or clear')):flash>0?feedback:'',200,303,15,ready?'#13775a':'#a54e31')
  icons.forEach((v,i)=>tile(8+i%3*132,337+Math.floor(i/3)*80,120,69,colors[i],v,36))
 }}
}
