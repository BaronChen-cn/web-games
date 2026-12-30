function createGame(){
 const {level,rng,win}=campaign(),n=Math.min(6,3+Math.floor(level/3))
 const seen=new Set(),full=()=>[...range(n).map(i=>[i,i,i,i]),[],[]]
 const solved=a=>a.every(b=>!b.length||(b.length===4&&b.every(x=>x===b[0])))
 function pour(a,i,j){
  const s=a[i],t=a[j]
  if(i===j||!s.length||t.length===4||t.length&&t.at(-1)!==s.at(-1))return false
  const v=s.at(-1)
  while(s.at(-1)===v&&t.length<4)t.push(s.pop())
  return true
 }
 // Retain only shuffle steps that a legal pour can undo exactly.
 let tubes=full(),solution=[],history=[],pick=-1
 for(let k=0;k<8+level;k++){
  seen.add(JSON.stringify(tubes));const options=[]
  tubes.forEach((s,i)=>tubes.forEach((t,j)=>{
   if(i===j||!s.length||t.length===4)return
   const a=tubes.map(v=>v.slice());a[j].push(a[i].pop())
   const test=a.map(v=>v.slice())
   if(!seen.has(JSON.stringify(a))&&pour(test,j,i)&&JSON.stringify(test)===JSON.stringify(tubes))
    options.push([a,j,i])
  }))
  if(!options.length)break
  const [a,j,i]=shuffle(options,rng).sort((a,b)=>Number(!tubes[a[1]].length)-Number(!tubes[b[1]].length))[0]
  tubes=a;solution.unshift([j,i])
 }
 const start=tubes.map(a=>a.slice())
 action('撤回',()=>{if(history.length)tubes=history.pop();pick=-1;paint()})
 action('演示一步',()=>{
  const path=start.map(a=>a.slice())
  for(const [i,j] of solution){
   if(JSON.stringify(path)===JSON.stringify(tubes)){begin();move(i,j);pick=-1;paint();return}
   pour(path,i,j)
  }
  hint('已偏离示例路线，可重开后查看')
 })
 function move(i,j){
  const prev=tubes.map(b=>b.slice())
  if(!pour(tubes,i,j))return false
  history.push(prev);tone(800)
  if(solved(tubes))win(Math.max(10,500-history.length*5))
  return true
 }
 return {down(x,y){
  const i=Math.floor(x/100)+(y>=265?4:0)
  if(!tubes[i])return
  if(pick===i)pick=-1
  else if(pick<0||!move(pick,i))pick=tubes[i].length?i:-1
  else pick=-1
 },draw(){
  hud('第 '+level+' 关',history.length+' 步')
  tubes.forEach((a,i)=>{
   const x=50+i%4*100,y=(i<4?84:290)-(i===pick?18:0)
   box(x-33,y,66,163,20,i===pick?'#fff':'#587996')
   box(x-28,y,56,157,15,'#13233a')
   a.forEach((v,j)=>{box(x-26,y+118-37*j,52,36,8,colors[v]);text('◆●▲✿✦■'[v],x,y+136-37*j,16,'#18344d')})
   line(x-35,y,x+35,y,6,'#bbeaff')
  })
 }}
}
