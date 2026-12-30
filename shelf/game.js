function createGame(){
 const {level,rng,win}=campaign(25),s=['🍵','🥤','🍯','🧃','🍷','🧴','🍶','🥫','🍾','🫖']
 const goods=shuffle(range(10).flatMap(i=>[i,i,i]),rng)
 let shelves=range(12).map(i=>goods.slice(3*i,3*i+3)),pick=null
 const stack=[]
 action(L('撤回','Undo'),()=>{if(stack.length)shelves=stack.pop();pick=null;paint()})
 return {down(x,y){
 const a=Math.floor((x-12)/126),b=Math.floor((y-65)/103),i=b*3+a
 if(a<0||a>2||b<0||b>3)return
 const row=shelves[i],k=Math.floor((x-12-a*126)/41)
 if(pick&&pick.i!==i&&row.length<3){
 stack.push(shelves.map(v=>v.slice()));row.push(shelves[pick.i].splice(pick.k,1)[0]);pick=null
 if(row.length===3&&new Set(row).size===1){row.length=0;tone(800)}
 if(shelves.every(r=>!r.length))win(Math.max(1,1000-stack.length*5))
 }else pick=k<row.length?{i,k}:null
 },draw(){
 hud('🛍️ '+level,'↔ '+stack.length)
 shelves.forEach((r,i)=>{
 const x=12+i%3*126,y=65+Math.floor(i/3)*103
 box(x,y,122,98,7,'#553537');box(x,y+80,122,14,4,'#eba665')
 r.forEach((v,k)=>text(s[v],x+21+41*k,y+(pick?.i===i&&pick.k===k?30:57),32))
 })
 }}
}
