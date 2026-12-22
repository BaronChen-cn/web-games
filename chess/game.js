let difficulty=1,study=false
function createGame(){
 const puzzles=['7k/5Q2/6K1/8/8/8/8/8 w - - 0 1','k7/8/1K6/8/8/8/7R/8 w - - 0 1','6k1/5ppp/8/8/8/8/8/4R1K1 w - - 0 1']
 const b=new ChessRules.Chess(study?puzzles[daySeed%3]:undefined)
 let review=false,replay=0
 action(L('复盘','Review'),()=>{
  if(delay>0)return
  if(!review){review=true;replay=0}
  else if(++replay>b.history().length)review=false
  paint()
 })
 let pick='',moves=[],promotion=null,previous='',delay=0
 const types='kqrbnp',scores={k:0,q:9,r:5,b:3,n:3,p:1}
 const modes=L(['双人','入门','进阶'],['Local','Easy','Hard'])
 action(modes[difficulty],()=>{difficulty=(difficulty+1)%3;study=false;reset()})
 action(study?L('全局','Match'):L('每日杀棋','Daily mate'),()=>{study=!study;reset()})
 action(L('悔棋','Undo'),()=>{if(difficulty&&!study&&b.turn()==='w')b.undo();b.undo();pick=previous='';moves=[];promotion=null;delay=0;paint()})
 function play(m){
  b.move(m);pick='';moves=[];promotion=null;previous=m.to;tone()
  if(b.isGameOver()||study){
   const mate=b.isCheckmate(),white=b.turn()==='b'
   finish(mate?(white?L('白方胜','White wins'):L('黑方胜','Black wins')):study?L('再试一次','Find mate in one'):L('和棋','Draw'),mate&&(white||!difficulty)?500:0)
  }else if(difficulty&&b.turn()==='b')delay=.3
 }
 function computer(){
  const list=b.moves({verbose:true})
  if(difficulty===1)return list[Math.floor(Math.random()*list.length)]
  let best=-Infinity,chosen
  for(const m of list){
   let score=(scores[m.captured]||0)+(m.promotion?8:0)+Math.random()*.45
   if(m.san.includes('#'))return m
   b.move(m)
   if(b.inCheck())score+=.35
   for(const reply of b.moves({verbose:true})){
    if(reply.san.includes('#')){score=-100;break}
   }
   score-=Math.max(0,...b.moves({verbose:true}).map(r=>scores[r.captured]||0))
   b.undo()
   if(score>best){best=score;chosen=m}
  }
  return chosen
 }
 const sq=(x,y)=>'abcdefgh'[x]+(8-y)
 return {tick(dt){if(delay>0&&(delay-=dt)<=0)play(computer())},
 down(x,y){
  if(delay>0||review)return
  if(promotion){const i=Math.floor((x-20)/90);if(i>=0&&i<4&&y>=210&&y<290)play(promotion[i]);return}
  const a=Math.floor((x-20)/45),r=Math.floor((y-75)/45)
  if(a<0||a>7||r<0||r>7)return
  const s=sq(a,r),to=moves.filter(m=>m.to===s)
  if(to.length===4)promotion=to
  else if(to.length)play(to[0])
  else{pick=s;moves=b.moves({square:s,verbose:true})}
 },draw(){
  hud(study?L('一步将死','Mate in one'):modes[difficulty],b.turn()==='w'?L('白方','White'):L('黑方','Black'))
  let view=b
  if(review){
   view=new ChessRules.Chess(study?puzzles[daySeed%3]:undefined)
   b.history().slice(0,replay).forEach(m=>view.move(m))
  }
  view.board().forEach((row,r)=>row.forEach((p,a)=>{
   const s=sq(a,r),x=20+45*a,y=75+45*r
   box(x,y,45,45,0,pick===s?'#fed574':previous===s?'#b0c576':(a+r)%2?'#69968d':'#f1e6c6')
   if(!a)text(8-r,10,y+22,12)
   if(!r)text('abcdefgh'[a],x+22,63,12)
   if(p){const ch='♚♛♜♝♞♟'[types.indexOf(p.type)];text(ch,x+22,y+23,37,'#12213a');if(p.color==='w')text(ch,x+22,y+21,33,'#fff')}
   if(moves.some(m=>m.to===s))dot(x+22,y+22,p?14:6,'#0a637699')
  }))
  text(review?'▶ '+replay+' / '+b.history().length:(b.inCheck()?'⚠ ':'')+b.history().slice(-6).join('  '),200,466,17)
  if(promotion)promotion.forEach((m,i)=>tile(22+i*90,210,85,80,accent,m.promotion.toUpperCase()))
 }}
}
