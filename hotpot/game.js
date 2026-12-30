function createGame(){
 const food=['🥦','🥩','🌽','🍄','🦐','🥟'],dish=()=>Math.floor(Math.random()*6)
 let want=range(3).map(dish),score=0,time=60,t=0,streak=0
 const pieces=range(18).map(i=>({v:i%6}))
 function pos(i){const a=i%9*.698+t*(i<9?.44:-.61),r=i<9?129:73;return {x:200+r*Math.cos(a),y:306+r*Math.sin(a)}}
 return {tick(dt){t+=dt;time-=dt;if(time<=0)finish(L('收摊啦','Closing time'),score)},down(x,y){
 const i=pieces.findIndex((_,i)=>dist(pos(i),{x,y})<26)
 if(i<0)return
 const v=pieces[i].v
 if(v!==want[0]){time-=2;streak=0;return}
 want.shift();want.push(dish());score+=10+Math.min(10,++streak);tone(600+streak*4)
 const k=dish()+6*Math.floor(Math.random()*3);[pieces[k],pieces[i]]=[pieces[i],pieces[k]]
 },draw(){
 hud('🔥 '+score,'×'+streak+'    '+Math.ceil(time)+'s')
 want.forEach((v,i)=>tile(82+i*83,61,70,57,i?'#bea29a':'#ffdf84',food[v],32))
 dot(200,306,177,'#db9561');dot(200,306,163,'#982e26')
 for(let i=0;i<40;i++)dot(200+Math.sin(i*7)*i*4,306+Math.cos(i*7)*i*4,4+Math.sin(t*4+i)*2,'#f58a51')
 pieces.forEach((p,i)=>{const q=pos(i);text(food[p.v],q.x,q.y,34)})
 }}
}
