function createGame(){
 const {level,rng,win}=campaign(),n=Math.min(9,4+Math.floor(level/3)),w=360/n
 const dirs=[[0,-1],[1,0],[0,1],[-1,0]],board=range(n*n).fill(-1)
 function free(i,d){
  const [dx,dy]=dirs[d]
  for(let x=i%n+dx,y=Math.floor(i/n)+dy;x>=0&&x<n&&y>=0&&y<n;x+=dx,y+=dy)
   if(board[y*n+x]>=0)return false
  return true
 }
 // Peel from exposed edges so each level has at least one complete solution.
 board.fill(0)
 const moves=[]
 while(moves.length<n*n){
  const opts=[]
  board.forEach((v,i)=>{if(v>=0)dirs.forEach((_,d)=>{if(free(i,d))opts.push([i,d])})})
  const m=opts[Math.floor(rng()*opts.length)]
  moves.push(m);board[m[0]]=-1
 }
 for(const [i,d] of moves)board[i]=d
 let tips=0,show=-1,miss=0
 const remaining=()=>board.filter(d=>d>=0).length
 action('提示',()=>{tips++;show=board.findIndex((d,i)=>d>=0&&free(i,d));paint()})
 return {down(x,y){
  const a=Math.floor((x-20)/w),b=Math.floor((y-82)/w)
  if(a<0||b<0||a>=n||b>=n)return
  const i=b*n+a,d=board[i]
  if(d<0)return
  if(!free(i,d)){miss++;hint('前方被挡住了');return}
  show=-1;board[i]=-1;tone(520+remaining()*8);hint('顺着箭头方向清空通道')
  if(!remaining())win(Math.max(0,n*n*10-tips*12-miss*3))
 },draw(){
  hud('第 '+level+' 关','剩 '+remaining()+' 枚')
  board.forEach((d,i)=>{
   const x=20+i%n*w,y=82+Math.floor(i/n)*w
   if(d<0)dot(x+w/2,y+w/2,3,'#42506c')
   else tile(x+3,y+3,w-6,w-8,i===show?'white':colors[d],'↑→↓←'[d],w*.57)
  })
  text('提示 '+tips+'     受阻 '+miss,200,470,17,accent)
 }}
}
