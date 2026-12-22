function createGame(){
 const icons=['🍚','🐟','🥑','🥒','🍤','🥚']
 let t=85,score=0,combo=0,plate=[],queue=[]
 function order(){return {recipe:[0,...range(1+Math.min(3,Math.floor(score/120))).map(()=>1+Math.floor(Math.random()*5))],life:24}}
 queue=range(3).map(order)
 return {tick(dt){
 t-=dt;for(const q of queue)q.life-=dt
 if(queue[0].life<0){queue.shift();queue.push(order());combo=0}
 if(t<=0)finish(L('寿司大师','Sushi chef'),score)
 },down(x,y){
 if(y<229){plate=[];return}
 if(y<334){
 const j=queue.findIndex(o=>o.recipe.join()==plate.join())
 if(j>=0){queue.splice(j,1);queue.push(order());score+=15+5*Math.min(5,++combo);tone(880)}
 else combo=0
 plate=[];return
 }
 const i=Math.floor((y-335)/80)*3+Math.floor(x/134)
 if(icons[i]&&plate.length<5)plate.push(i)
 },draw(){
 hud('🍣 '+score+'   ×'+combo,Math.ceil(t)+'s')
 queue.forEach((o,i)=>{tile(14,62+55*i,372,47,'#fdd7b0',o.recipe.map(k=>icons[k]).join(' '));box(16,104+i*55,368*Math.max(0,o.life/24),5,2,'#d96258')})
 tile(16,240,368,80,'#fff6eb',plate.map(i=>icons[i]).join(' ')||L('点餐盘上菜','Tap plate to serve'))
 icons.forEach((v,i)=>tile(8+i%3*132,337+Math.floor(i/3)*80,120,69,colors[i],v,36))
 }}
}
