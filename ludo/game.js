let localLudo=false
function createGame(){
 const p=[[-1,-1,-1,-1],[-1,-1,-1,-1]]
 let turn=0,die=0,wait=0
 const spot=(s,i)=>(p[s][i]+s*16)%32
 const legal=()=>range(4).filter(i=>p[turn][i]<0?die===6:p[turn][i]+die<=32)
 function advance(i){
 const q=p[turn];q[i]=q[i]<0?0:q[i]+die
 if(q[i]===32&&q.every(x=>x===32)){finish('P'+(turn+1)+L('获胜',' wins'),turn?0:400);return}
 if(q[i]%8)for(const j of range(4))if(p[1-turn][j]>=0&&p[1-turn][j]<32&&spot(turn,i)===spot(1-turn,j))p[1-turn][j]=-1
 if(die!==6)turn=1-turn
 die=0;wait=.55
 }
 function roll(){die=1+Math.floor(Math.random()*6);wait=.7}
 action(localLudo?L('人机','CPU'):L('双人','Local'),()=>{localLudo=!localLudo;reset()})
 return {down(x,y){
 if(!localLudo&&turn)return
 if(!die)roll()
 else if(y>403){const i=Math.floor(x/100);if(legal().includes(i))advance(i)}
 },tick(dt){
 if((wait-=dt)>0)return
 if(die&&!legal().length){die=0;turn=1-turn;wait=.5}
 else if(!localLudo&&turn){if(die)advance(legal()[0]);else roll()}
 },draw(){
 hud('P1  '+p[0].filter(v=>v===32).length+'/4','P2  '+p[1].filter(v=>v===32).length+'/4')
 for(let i=0;i<32;i++){
 const a=Math.PI*i/16,x=200+151*Math.sin(a),y=227-151*Math.cos(a)
 dot(x,y,14,i%8?'#415978':'#f9da83')
 p.forEach((row,s)=>{const n=row.filter((v,k)=>v>=0&&v<32&&spot(s,k)===i).length;if(n){dot(x+s*8-4,y,11,colors[s]);text(n,x+s*8-4,y,13,'#173150')}})
 }
 text('P'+(turn+1),200,164,25,colors[turn]);text(die?'⚀⚁⚂⚃⚄⚅'[die-1]:'🎲',200,230,71)
 text(die?L('选择棋子','Choose a token'):L('点击掷骰','Tap to roll'),200,296,19)
 p[turn].forEach((v,i)=>tile(6+i*100,411,89,69,die&&legal().includes(i)?colors[turn]:'#8295ae',v===32?'🏁':v<0?'✈':String(v)))
 }}
}
