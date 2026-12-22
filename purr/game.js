let kitten=0,dailyCat=false
function createGame(){
 const {level,rng,win}=dailyCat?{level:daySeed%300+1,rng:random(daySeed),win:s=>finish(day,s)}:campaign(300), n=5+Math.floor((level-1)/50)
 action('🐾',()=>{kitten=(kitten+1)%3;paint()})
 action(dailyCat?L('旅程','Journey'):L('每日','Daily'),()=>{dailyCat=!dailyCat;reset()})
 const w=360/n
 const col=range(n), solution=[], zones=range(n*n).fill(-1),cats=new Set(),marks=new Set()
 function place(){
  if(solution.length===n)return true
  for(const x of shuffle(col.slice(),rng)){
   if(solution.includes(x)||Math.abs(solution.at(-1)-x)<=1)continue
   solution.push(x);if(place())return true;solution.pop()
  }
 }
 place()
 const row=i=>Math.floor(i/n)
 solution.forEach((x,y)=>zones[y*n+x]=y)
 const adjacent=i=>[i-n,i+n,i-1,i+1].filter(j=>j>=0&&j<n*n&&Math.abs(j%n-i%n)<=1)
 function count(){
  let total=0
  function visit(y,used,last,types){
   if(total>1)return
   if(y===n){total++;return}
   for(const x of col){
    const z=zones[y*n+x]
    if(z<0||used&1<<x||types&1<<z||Math.abs(last-x)<=1)continue
    visit(y+1,used|1<<x,x,types|1<<z)
   }
  }
  visit(0,0,-2,0);return total
 }
 // Grow connected regions and keep only boards with a unique solution.
 for(let attempt=0;attempt<80;attempt++){
  zones.fill(-1);solution.forEach((x,y)=>zones[y*n+x]=y)
  for(let k=n;k<n*n;k++){
   const edges=[]
   zones.forEach((z,i)=>{if(z<0)for(const j of adjacent(i))if(zones[j]>=0)edges.push([i,zones[j]])})
   const [i,v]=edges[Math.floor(rng()*edges.length)];zones[i]=v
  }
  if(count()===1)break
  if(attempt===79)zones.forEach((_,i)=>zones[i]=i%n===solution[row(i)]?row(i):0)
 }
 const blocked=i=>[...cats].some(j=>i%n===j%n||row(i)===row(j)||zones[i]===zones[j]||Math.abs(row(i)-row(j))<=1&&Math.abs(i%n-j%n)<=1)
 let pencil=false,hints=0
 const mark=action('✕ / 🐱',()=>{pencil=!pencil;mark.classList.toggle('active',pencil);paint()})
 action(L('提示','Hint'),()=>{
  const wrong=[...cats].find(i=>i%n!==solution[row(i)])
  hints++
  if(wrong!==undefined)cats.delete(wrong)
  else add(solution.map((x,y)=>y*n+x).find(i=>!cats.has(i)))
  paint()
 })
 function add(i){cats.add(i);marks.delete(i);if(cats.size===n)win(Math.max(0,n*100-hints*60))}
 return {down(x,y){
  const a=Math.floor((x-20)/w),b=Math.floor((y-79)/w),i=b*n+a
  if(a<0||b<0||a>=n||b>=n)return
  if(cats.delete(i))return
  if(pencil){if(!marks.delete(i))marks.add(i)}
  else if(!blocked(i))add(i)
 },draw(){
  hud(L('第 ','Level ')+level,'🐱 '+cats.size+' / '+n)
  zones.forEach((z,i)=>{
   const x=20+i%n*w,y=79+row(i)*w
   box(x+1,y+1,w-2,w-2,6,[...colors,'#ffc5ee','#61d9ff','#ccf182','#efa390'][z])
   text(cats.has(i)?['🐱','😸','😻'][kitten]:marks.has(i)?'×':blocked(i)?'·':'',x+w/2,y+w/2,w*.63,'#223657')
   text(z+1,x+8,y+8,10,'#274152')
  })
  text(pencil?L('标记模式','Mark cells'):L('每个区域一只猫','One cat in each region'),200,466,17,accent)
 }}
}
