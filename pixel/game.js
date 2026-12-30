function createGame(){
 const n=14,palette=['#337fa4','#84c276','#e3c786','#846049','#517658','#bdd8e6','#dd8756']
 let world=read('pixel-land',[]),tool=1,history=[],lastCell=-1
 if(!Array.isArray(world)||world.length!==196||!world.every(v=>Number.isInteger(v)&&v>=0&&v<7))
  world=range(196).map(i=>Math.hypot(i%14-6.5,Math.floor(i/14)-6.5)<5?1:0)
 let iso=false
 action('2D / 3D',()=>{iso=!iso;paint()})
 function save(){if(!write('pixel-land',world))hint(L('无法存储','Cannot save on this device'))}
 function edit(x,y){
  const a=Math.floor((x-11-(iso?14:0))/(iso?25:27)),b=Math.floor((y-55)/27),i=b*14+a
  if(a<0||a>=14||b<0||b>=14||i===lastCell)return
  world[i]=tool;lastCell=i
 }
 action(L('撤回','Undo'),()=>{if(history.length){world=history.pop();save();paint()}})
 action(L('保存图片','Save PNG'),()=>{const a=document.createElement('a');a.download='my-island.png';a.href=canvas.toDataURL();a.click()})
 return {down(x,y){
  if(y>436){tool=clamp(Math.floor((x-4)/56),0,6);return}
  history.push(world.slice());if(history.length>40)history.shift()
  edit(x,y)
 },move(x,y){if(lastCell>=0)edit(x,y)},up(){lastCell=-1;save()},cancel(){lastCell=-1;save()},
 draw(){
  hud(L('我的世界图','My landscape'),'🌲 '+world.filter(v=>v===4).length+'    🏠 '+world.filter(v=>v===6).length)
  world.forEach((v,i)=>{
   const x=11+i%14*27,y=55+Math.floor(i/14)*27
   if(iso){
    const h=[1,6,4,15,24,38,32][v]
    const u=25+i%14*25
    prism(u,y+27,25,27,h,palette[v])
    if(v===6)prism(u+3,y+23,19,19,6,'#ff9763','#b95336','#923724',h)
    if(v===4)prism(u+5,y+20,15,15,10,'#91e86a','#399451','#215134',h)
    return
   }
   box(x,y,27,27,0,palette[v]);box(x+3,y+3,7,3,0,'#ffffff25')
   if(v===4){box(x+11,y+13,5,12,0,'#744731');box(x+5,y+2,17,16,0,'#93df78')}
   if(v===6){box(x+4,y+8,19,16,0,'#fff1c6');box(x+1,y+4,25,8,0,'#af4850');box(x+11,y+16,5,8,0,'#694234')}
  })
  palette.forEach((v,i)=>{if(tool===i)box(5+i*56,438,53,58,9,'#fff');tile(9+i*56,442,45,46,v,['🌊','🌱','🏖','🪵','🌲','❄️','🏠'][i])})
 }}
}
