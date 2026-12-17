function createGame(){
 const sprites=['','🌱','🌿','🌴','🛖','🏠','🏡','🏰','🏙️','🌋']
 let cells=range(25).fill(0),choice=-1,score=0,moves=0,undo=null
 function spawn(){
  const free=range(25).filter(i=>!cells[i])
  if(free.length)cells[free[Math.floor(Math.random()*free.length)]]=Math.random()<.3?2:1
 }
 range(8).forEach(spawn)
 action(L('撤回','Undo'),()=>{if(undo){({cells,score,moves}=undo);choice=-1;undo=null;paint()}})
 return {down(x,y){
  const a=Math.floor((x-20)/72),b=Math.floor((y-80)/72),i=b*5+a
  if(a<0||a>=5||b<0||b>=5)return
  if(choice<0||cells[i]&&cells[choice]!==cells[i]){if(cells[i])choice=i;return}
  if(choice===i){choice=-1;return}
  undo={cells:cells.slice(),score,moves};moves++
  const merged=cells[i]===cells[choice]
  cells[i]=cells[choice]+Number(merged);cells[choice]=0;choice=-1
  if(merged){score+=2**cells[i];tone(340+cells[i]*75)}
  spawn();if(moves%3===0)spawn()
  if(cells.includes(9))finish(L('火山岛诞生','Volcano island'),score)
  else if(!cells.includes(0)&&new Set(cells).size===25)finish(L('岛屿已满','Island full'),score)
 },draw(){
  box(0,0,400,500,0,'#15729a')
  hud('★ '+score,'🏝️ '+Math.max(...cells)+'/9')
  cells.forEach((v,i)=>{
   const x=22+i%5*72,y=82+Math.floor(i/5)*72
   tile(x,y,68,64,i===choice?'#ffdf78':v?'#b4e6a6':'#3598b8',sprites[v],35)
   if(v)text(v,x+10,y+11,12,'#1d5556')
  })
  text('🌱 › 🌿 › 🌴 › 🛖 › 🏠 › 🏡 › 🏰 › 🏙️ › 🌋',200,466,15)
 }}
}
