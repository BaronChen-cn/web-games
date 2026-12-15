let duel=false,puzzle=false
function createGame(){
 const vals={K:9999,A:2,B:2,H:4,R:9,C:4,P:1}
 const names={K:'帅将',A:'仕士',B:'相象',H:'马馬',R:'车車',C:'炮砲',P:'兵卒'}
 const X=i=>i%9,Y=i=>Math.floor(i/9),index=(x,y)=>9*y+x
 const side=v=>!v?0:v===v.toUpperCase()?1:-1
 const val=v=>v?vals[v.toUpperCase()]:0
 let board=range(90).fill(''),turn=1,pick=-1,history=[],moves=[],lastMove=-1
 if(puzzle){
  board[4]='k';board[85]='K';board[49]='P';board[9]='R';board[18]='R';board[3]='a';board[5]='a'
 }else{
  for(const [i,v] of [...'r h b a k a b h r'.split(' ')].entries()){board[i]=v;board[89-i]=v.toUpperCase()}
  for(const i of [19,25]){board[i]='c';board[89-i]='C'}
  for(const i of [27,29,31,33,35]){board[i]='p';board[89-i]='P'}
 }
 function can(b,i,j){
  const s=side(b[i]);if(!s||s===side(b[j]))return false
  const dx=X(j)-X(i),dy=Y(j)-Y(i),a=Math.abs(dx),h=Math.abs(dy),own=y=>s===1?y>=5:y<=4
  const palace=X(j)>=3&&X(j)<=5&&(s===1?Y(j)>=7:Y(j)<=2)
  const kind=b[i].toUpperCase()
  switch(kind){
   case 'A':return palace&&a===1&&h===1
   case 'B':return own(Y(j))&&a===2&&h===2&&!b[(i+j)/2]
   case 'H':return a*h===2&&!b[i+(a===2?dx/2:dy*9/2)]
   case 'P':return !a&&dy===-s||!own(Y(i))&&!h&&a===1
   case 'K':if(palace&&a+h===1)return true
    if(a||b[j]?.toUpperCase()!=='K')return false
  }
  if(dx&&dy)return false
  const step=Math.sign(j-i)*(a?1:9)
  let blockers=0
  for(let k=i+step;k!==j;k+=step)if(b[k])blockers++
  return blockers===(kind==='C'&&b[j]?1:0)
 }
 function check(b,s){
  const king=b.indexOf(s===1?'K':'k')
  return king<0||b.some((v,i)=>side(v)===-s&&can(b,i,king))
 }
 function after(b,i,j){const copy=b.slice();copy[j]=copy[i];copy[i]='';return copy}
 function legal(b,s){
  const out=[]
  b.forEach((v,i)=>{
   if(side(v)===s)for(let j=0;j<90;j++)if(can(b,i,j)&&!check(after(b,i,j),s))out.push([i,j])
  })
  return out
 }
 function play(i,j){
  history.push({board,turn,lastMove})
  board=after(board,i,j);turn=-turn;lastMove=j;pick=-1;tone()
  moves=legal(board,turn)
  if(!moves.length){finish(turn===1?'黑方胜':'红方胜',turn===1?0:Math.max(10,500-history.length));return}
  if(history.filter(h=>h.board.join('.')===board.join('.')&&h.turn===turn).length>=2){finish('重复局面 · 和棋',50);return}
  if(!duel&&turn===-1){
   let best=-Infinity,reply
   for(const [a,b] of moves){
    const next=after(board,a,b)
    let value=val(board[b])+Math.random()*.32+(check(next,1)?.6:0)
    const counters=legal(next,1)
    if(!counters.length)value+=10000
    else value-=Math.max(...counters.map(([,v])=>val(next[v])))*.88
    if(value>best){best=value;reply=[a,b]}
   }
   play(...reply)
  }
 }
 moves=legal(board,turn)
 action(duel?'人机':'双人',()=>{duel=!duel;puzzle=false;reset()})
 action(puzzle?'全局':'残局',()=>{puzzle=!puzzle;duel=false;reset()})
 action('悔棋',()=>{
  const h=history.splice(duel?-1:-2)[0]
  if(h){({board,turn,lastMove}=h);pick=-1;moves=legal(board,turn);paint()}
 })
 const px=x=>28+43*x,py=y=>83+43*y
 return {down(x,y){
  const a=Math.round((x-28)/43),b=Math.round((y-83)/43)
  if(a<0||a>8||b<0||b>9)return
  const j=index(a,b)
  if(side(board[j])===turn)pick=j
  else if(moves.some(([u,v])=>u===pick&&v===j))play(pick,j)
 },draw(){
  hud(puzzle?'双车残局':duel?'同屏对弈':'人机对弈',(turn===1?'红方':'黑方')+(check(board,turn)?' · 被将军':'走棋'))
  box(3,57,394,440,13,'#eac48b')
  const ink='#805532'
  for(let i=0;i<10;i++)line(28,py(i),372,py(i),1,ink)
  for(let i=0;i<9;i++){
   line(px(i),83,px(i),py(i===0||i===8?9:4),1,ink)
   line(px(i),py(5),px(i),470,1,ink)
  }
  for(const y of [0,7])for(const i of [3,5])line(px(i),py(y),px(8-i),py(y+2),1,ink)
  text('楚 河                 汉 界',200,276,20,ink)
  board.forEach((v,i)=>{
   if(!v)return
   const x=px(X(i)),y=py(Y(i)),red=side(v)===1
   dot(x,y+1,20,i===pick?'#fff':i===lastMove?'#3eb997':ink)
   dot(x,y,17,i===pick?'#a2ffd7':'#ffe1aa')
   text(names[v.toUpperCase()][red?0:1],x,y,23,red?'#c02925':'#132639')
  })
  for(const [i,j] of moves)if(i===pick)dot(px(X(j)),py(Y(j)),board[j]?12:6,'#008564ad')
 }}
}
