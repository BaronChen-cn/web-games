function createGame(){
 const {rng,level,win}=campaign(24)
 const bars=[],slots=[],history=[]
 let highlighted=null,rescue=1,cost=0,pairs=0
 for(let i=0;i<9;i++){
 const x=75+i%3*125,y=125+Math.floor(i/3)*105
 bars.push({x,y,a:(rng()-.5)*2.4,v:(i+Math.floor(i/3)*Math.floor(level/4))%3,pins:[-1,1]})
 }
 function point(b,d){return {x:b.x+d*49*Math.cos(b.a),y:b.y+d*49*Math.sin(b.a)}}
 const covered=(p,i)=>bars.slice(i+1).some(b=>b.pins.length&&Math.abs((p.x-b.x)*Math.sin(b.a)-(p.y-b.y)*Math.cos(b.a))<21&&dist(p,b)<74)
 action(L('撤回','Undo'),()=>{if(history.length){const [i,d,s,n]=history.pop();pairs=n;highlighted=null;bars[i].pins.push(d);slots.splice(0,9,...s);paint()}})
 action(L('提示','Hint'),()=>{const options=[]
 for(let i=8;i>=0;i--)for(const d of bars[i].pins){
  if(!covered(point(bars[i],d),i))options.push({i,d})
 }
 highlighted=options.find(({i})=>slots.includes(bars[i].v))||options[0]
 cost+=5;paint()})
 return {down(x,y){
 for(let i=8;i>=0;i--){
 const b=bars[i],d=b.pins.find(k=>dist(point(b,k),{x,y})<20&&!covered(point(b,k),i))
 if(!d)continue
 const match=slots.includes(b.v)
 if(!match&&slots.length===2&&rescue){
  rescue=0;cost+=15;highlighted=null;tone(200);return
 }
 history.push([i,d,slots.slice(),pairs]);highlighted=null;
 if(match)pairs++
 b.pins.splice(b.pins.indexOf(d),1)
 slots.push(b.v);slots.sort()
 if(slots.filter(v=>v===b.v).length===2)slots.splice(slots.indexOf(b.v),2)
 if(history.length===18)win(Math.max(1,level*100+90-cost))
 else if(slots.length===3)finish(L('工具槽满了','Tray full'),history.length)
 return
 }
 },draw(){
 hud('🔧 '+level+'    ◆ '+pairs+'/9',L('保护 ','Guard ')+rescue+'   −'+cost)
 box(22,58,356*pairs/9,5,2,accent)
 bars.forEach((b,i)=>{
 if(!b.pins.length)return
 c.save();c.translate(b.x,b.y);c.rotate(b.a);tile(-67,-19,134,38,['#a4b8ce','#bfa78f','#829fa9'][i%3]);line(-22,-5,22,-5,2,'#ffffff99');line(-22,5,22,5,2,'#ffffff99');c.restore()
 for(const d of b.pins){const p=point(b,d);dot(p.x,p.y,16,highlighted?.i===i&&highlighted.d===d?'#fff':'#28364a');dot(p.x,p.y,12,colors[b.v]);text(['●','▲','◆'][b.v],p.x,p.y,14,'#203441')}
 })
 range(3).forEach(i=>tile(98+72*i,415,60,56,colors[slots[i]]||'#4f6380',['●','▲','◆'][slots[i]]||'·',22))
 }}
}
