function createGame(){
 const {level,rng,win}=campaign(),n=Math.min(5,3+Math.floor(level/5)),size=3+Math.min(3,Math.floor(level/4))
 let lanes=range(n).map(()=>range(size).map(()=>Math.floor(rng()*n))),waiting=[],queue=[],history=[]
 // Dispatching the generated sequence always works, even with one buffer slot.
 const seq=shuffle(lanes.flatMap((a,i)=>a.map(()=>i)),rng),copy=lanes.map(a=>a.slice())
 queue=seq.map(i=>copy[i].shift())
 const w=360/n,h=250/size
 action('撤回',()=>{if(history.length){[lanes,waiting,queue]=history.pop();paint()}})
 function bus(x,y,col){
  tile(x-28,y,56,32,colors[col]);box(x-23,y+5,14,19,4,'#143754');box(x+9,y+5,14,19,4,'#143754')
  text(col+1,x,y+16,14,'#12304a')
 }
 return {down(x,y){
  const i=Math.floor((x-20)/w)
  if(!lanes[i]?.length||y<183||y>452)return
  history.push([lanes.map(a=>a.slice()),waiting.slice(),queue.slice()])
  waiting.push(lanes[i].shift())
  while(queue.length&&waiting.includes(queue[0])){
   waiting.splice(waiting.indexOf(queue.shift()),1);tone(850)
  }
  if(!queue.length)win(100*level)
  else if(waiting.length===3)finish('车位已满',100*(size*n-queue.length),'先接队首的乘客')
 },draw(){
  hud('第 '+level+' 站','待接 '+queue.length+' 组')
  text('队首 ›',47,83,16)
  queue.slice(0,8).forEach((v,i)=>{dot(99+i*38,84,16,colors[v]);text(v+1,99+i*38,84,16,'#132347')})
  for(let i=0;i<3;i++){
   const x=111+89*i;box(x-37,117,74,53,10,'#35506b')
   if(i<waiting.length)bus(x,126,waiting[i]);else text('P',x,144,21,'#90adcb')
  }
  lanes.forEach((a,i)=>{
   const x=20+w*(i+.5)
   box(x-w/2+3,188,w-6,262,10,'#1e3450')
   a.forEach((v,j)=>bus(x,195+j*h,v))
   if(a.length)text('↑',x,469,22,accent)
  })
 }}
}
