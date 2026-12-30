function createGame(){
 const {level,rng,win}=campaign(),n=5+Math.floor(level/8),w=322/n
 const arrows='↑→↓←',d=[[0,-1],[1,0],[0,1],[-1,0]]
 const board=range(n*n).fill(null),history=[]
 const index=(x,y)=>y*n+x
 function path(i,v){
  const [dx,dy]=d[v],a=[]
  for(let x=i%n+dx,y=Math.floor(i/n)+dy;x>=0&&x<n&&y>=0&&y<n;x+=dx,y+=dy)a.push(index(x,y))
  return a
 }
 for(let k=0;k<n*n-3;k++){
  const opts=[]
  board.forEach((b,i)=>{if(!b)d.forEach((_,v)=>{if(path(i,v).every(j=>!board[j]))opts.push([i,v])})})
  if(!opts.length)break
  const [i,v]=opts[Math.floor(rng()*opts.length)]
  board[i]={v}
 }
 let pick=-1,tip=-1,steps=0
 const free=i=>path(i,board[i].v).every(j=>!board[j])
 action(L('撤回','Undo'),()=>{if(history.length){board.splice(0,board.length,...history.pop());tip=pick=-1;paint()}})
 action(L('提示','Hint'),()=>{tip=board.findIndex((b,i)=>b&&free(i));steps+=3;paint()})
 function act(x,y){
  const a=Math.floor((x-39)/w),b=Math.floor((y-89)/w),j=index(a,b)
  if(a>=0&&a<n&&b>=0&&b<n&&board[j]&&pick!==j){pick=j;return}
  if(pick<0)return
  const v=board[pick].v,route=path(pick,v)
  const [dx,dy]=d[v]
  const out=dx?b===Math.floor(pick/n)&&(dx>0?a>=n:a<0):a===pick%n&&(dy>0?b>=n:b<0)
  if(!(out||j===pick||a>=0&&b>=0&&a<n&&b<n&&route.includes(j)))return
  const target=out||j===pick?-1:j
  if(route.slice(0,target<0?route.length:route.indexOf(target)+1).some(k=>board[k])){pick=-1;return}
  history.push(board.slice());steps++
  if(target>=0)board[target]=board[pick]
  board[pick]=null;pick=tip=-1
  if(!board.some(Boolean))win(Math.max(10,1000-steps*5))
 }
 let from
 return {down(x,y){from={x,y};act(x,y)},up(x,y){if(from&&dist(from,{x,y})>20)act(x,y);from=null},draw(){
  hud(L('关卡 ','Stage ')+level,L('步数 ','Moves ')+steps)
  for(let v=0;v<4;v++){const [dx,dy]=d[v];box(200+dx*178-(dx?12:161),250+dy*178-(dy?12:161),dx?24:322,dy?24:322,9,colors[v])}
  board.forEach((p,i)=>{
   const x=39+i%n*w,y=89+Math.floor(i/n)*w
   if(p)tile(x+3,y+3,w-6,w-9,i===pick||i===tip?'#fff':colors[p.v],arrows[p.v],w*.55)
   else dot(x+w/2,y+w/2,3,'#5b7291')
  })
  text(L('双击直达出口，也可分步移动','Tap twice to exit or slide in steps'),200,469,17)
 }}
}
