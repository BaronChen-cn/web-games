let theme=0,daily=false
function createGame(){
 const season=day.slice(0,7)
 action('🎨',()=>{theme=(theme+1)%3;paint()})
 const rng=daily?random(daySeed):Math.random
 const board=range(64).fill(null),shapes=['0','01','08','012','089','0189','018','019','089A','08G','189A','0123','08GO','0129','019A']
 const piece=()=>{const n=Math.floor(rng()*shapes.length)
 return [...shapes[n]].map(v=>[parseInt(v,36)%8,Math.floor(parseInt(v,36)/8),colors[n%6]])}
 let hand=range(3).map(piece),choice=0,score=0,combo=0,ghost=null,drag=false
 let petals=[],rotations=3,undo=null
 action(L('旋转','Turn'),()=>{
  if(!rotations)return
  const shape=hand[choice],h=Math.max(...shape.map(v=>v[1]))
  hand[choice]=shape.map(([x,y,c])=>[h-y,x,c])
  rotations--;paint()
 })
 action(L('撤销','Undo'),()=>{
  if(!undo)return
  board.splice(0,64,...undo.board);({hand,choice,score,combo,rotations}=undo)
  undo=null;petals=[];paint()
 })
 const coords=(x,y)=>[Math.floor((x-32)/42),Math.floor((y-60)/42)]
 function valid(p,x,y){return p&&p.every(([a,b])=>x+a>=0&&x+a<8&&y+b>=0&&y+b<8&&!board[(y+b)*8+x+a])}
 function place(x,y){
  const p=hand[choice]
  if(!valid(p,x,y)){hint('这里放不下，试试别的位置');return}
  undo={board:board.slice(),hand:hand.slice(),choice,score,combo,rotations}
  for(const [a,b,col] of p)board[(y+b)*8+x+a]=col
  const clear=new Set()
  let n=0
  for(const i of range(8))for(const row of [range(8).map(j=>8*i+j),range(8).map(j=>8*j+i)]){
   if(row.every(j=>board[j])){n++;row.forEach(j=>clear.add(j))}
  }
  clear.forEach(j=>{
   petals.push({x:53+j%8*42,y:81+(j>>3)*42,col:board[j],life:1})
   board[j]=null
  })
  if(n>1)rotations=Math.min(5,rotations+1)
  combo=n?combo+1:0;score+=p.length+clear.size*combo+n*n*10
  hint(n?'🌸 消除 '+n+' 线 · '+combo+' 连击':'填满横行或竖列即可消除')
  if(n){
   const key='garden-lines-'+season
   const total=read(key,0)+n;write(key,total)
   hint(season+' · '+L('本月消除','Lines')+' '+total+' / '+(Math.floor(total/50)+1)*50+'   🏅 '+Math.floor(total/50))
  }
  if(n)tone(720+combo*40)
  hand[choice]=null
  if(!hand.some(Boolean))hand=range(3).map(piece)
  choice=hand.findIndex(Boolean)
  if(!hand.some(p=>range(64).some(i=>valid(p,i%8,i>>3))))finish('花园已满',score)
 }
 action(daily?'返回经典':'每日同题',()=>{daily=!daily;reset()})
 return {tick(dt){petals=petals.filter(p=>(p.life-=dt*1.7)>0)},mode:daily?day:'classic',
 down(x,y){
  if(y>400){const k=Math.floor(x/134);if(hand[k]){choice=k;drag=true}}
  else if(y>=60)place(...coords(x,y))
 },
 move(x,y){ghost=drag?coords(x,y-48):null},
 up(x,y){if(drag&&ghost&&y<400)place(...coords(x,y-48));drag=false;ghost=null},
 cancel(){drag=false;ghost=null},
 draw(){
  hud('🌼 '+score+'  ↻ '+rotations,daily?day:'经典 · '+combo+' 连击')
  board.forEach((v,i)=>{const x=34+i%8*42,y=62+(i>>3)*42
   if(v)tile(x,y,38,37,v,['✿','★','❄'][theme],18);else box(x,y,38,38,8,'#223f50')
  })
  for(const p of petals){
   c.save();c.globalAlpha=p.life;text('✿',p.x,p.y-70*(1-p.life),31,p.col);c.restore()
  }
  if(ghost){
   const [x,y]=ghost
   for(const [a,b] of hand[choice])box(34+42*(x+a),62+42*(y+b),38,38,8,valid(hand[choice],x,y)?'#75ffdca0':'#ff686877')
  }
  hand.forEach((p,i)=>{
   if(!p)return
   box(6+132*i,407,122,86,14,i===choice?'#317966':'#213651')
   const w=Math.max(...p.map(a=>a[0])),h=Math.max(...p.map(a=>a[1]))
   for(const [x,y,col] of p)tile(58+i*132+19*(x-w/2),440+19*(y-h/2),17,16,col)
  })
 }}
}
