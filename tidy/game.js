function createGame(){
 const {level,rng,win}=campaign(10)
 const groups=['🍋 🍌 🥥 🍉 🍏 🍓 🥝 🥑 🍑 🍐','⚾ 🏀 🎾 🏈 ⚽ 🥏 🏐 🪀 🎱 🏓','🦊 🐻 🦁 🦄 🐶 🐸 🐼 🐱 🐯 🦉','👑 🎀 👓 👜 🧣 👒 👟 🧤 🎩 🧢','🚲 🚁 ⛵ 🚢 🛻 🚕 🛵 🚜 🚂 🚑','🦋 🐞 🐛 🐝 🪲 🐜 🦗 🐌 🪱 🦟','🍧 🧁 🍨 🍰 🍪 🍫 🍩 🍭 🥧 🍮','🔨 🪛 🔧 🪜 🪚 🧲 🗜️ ⚙️ 🧰 🔩','🌺 🌹 🌷 🌼 🍁 🌻 🌵 🪴 🌴 🌲','📖 📐 🖍️ ✏️ 📕 🖌️ 🗒️ 📎 📚 🖊️']
 const items=shuffle(groups[level-1].split(' '),rng)
 const pieces=shuffle(range(10).flatMap(i=>[i,i,i]),rng).map((i,k)=>({i,x:38+k%6*62+rng()*15,y:135+Math.floor(k/6)*54+rng()*20}))
 let misses=0,tips=0,lit=false
 const order=shuffle(range(10),rng)
 function active(){return order.filter(i=>pieces.some(p=>p.i===i)).slice(0,3)}
 action(L('找一找','Reveal'),()=>{lit=true;tips++;paint()})
 return {down(x,y){
  const p=pieces.find(q=>dist(q,{x,y})<27)
  if(!p)return
  if(!active().includes(p.i)){misses++;tone(180);return}
  pieces.splice(pieces.indexOf(p),1);lit=false;tone(740)
  if(!pieces.length)win(Math.max(0,600-misses*10-tips*30))
 },draw(){
  box(0,0,400,500,0,level%2?'#674856':'#336277')
  for(let i=0;i<9;i++)line(i*50,0,i*50,500,3,'#ffffff12')
  for(let i=0;i<5;i++){box(7,157+i*54,386,14,5,'#472e38');box(7,157+i*54,386,6,3,'#f7ba80')}
  hud(L('房间 ','Room ')+level,30-pieces.length+' / 30')
  text(L('按下方清单收纳','Collect items shown in the baskets'),200,83,18)
  for(const p of pieces){
   if(lit&&active().includes(p.i))dot(p.x,p.y,25,'#ffeba9')
   text(items[p.i],p.x,p.y,37)
  }
  active().forEach((v,i)=>{tile(10+130*i,410,120,74,'#ffce94',items[v]+' ×'+pieces.filter(p=>p.i===v).length,25)})
 }}
}
