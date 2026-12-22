function createGame(){
 const {rng,level,win}=campaign(24)
 const bars=[],slots=[],history=[]
 let highlighted=false
 for(let i=0;i<9;i++){
 const x=75+i%3*125,y=125+Math.floor(i/3)*105
 bars.push({x,y,a:(rng()-.5)*2.4,v:i%3,pins:[-1,1]})
 }
 function point(b,d){return {x:b.x+d*49*Math.cos(b.a),y:b.y+d*49*Math.sin(b.a)}}
 const covered=(p,i)=>bars.slice(i+1).some(b=>b.pins.length&&Math.abs((p.x-b.x)*Math.sin(b.a)-(p.y-b.y)*Math.cos(b.a))<21&&dist(p,b)<74)
 action(L('撤回','Undo'),()=>{if(history.length){const [i,d,s]=history.pop();bars[i].pins.push(d);slots.splice(0,9,...s);paint()}})
 action(L('提示','Hint'),()=>{highlighted=true;paint()})
 return {down(x,y){
 for(let i=8;i>=0;i--){
 const b=bars[i],d=b.pins.find(k=>dist(point(b,k),{x,y})<20&&!covered(point(b,k),i))
 if(!d)continue
 history.push([i,d,slots.slice()]);highlighted=false;b.pins.splice(b.pins.indexOf(d),1)
 slots.push(b.v);slots.sort()
 if(slots.filter(v=>v===b.v).length===2)slots.splice(slots.indexOf(b.v),2)
 if(history.length===18)win(level*100)
 else if(slots.length===3)finish(L('工具槽满了','Tray full'),history.length)
 return
 }
 },draw(){
 hud('🔧 '+level,history.length+' / 18')
 bars.forEach((b,i)=>{
 if(!b.pins.length)return
 c.save();c.translate(b.x,b.y);c.rotate(b.a);tile(-67,-19,134,38,'#94a7bd');c.restore()
 for(const d of b.pins){const p=point(b,d);dot(p.x,p.y,16,highlighted&&i===bars.findLastIndex(o=>o.pins.length)?'#fff':'#28364a');dot(p.x,p.y,12,colors[b.v]);text('+',p.x,p.y,18,'#203441')}
 })
 range(3).forEach(i=>tile(98+72*i,415,60,56,colors[slots[i]]||'#4f6380','+',25))
 }}
}
