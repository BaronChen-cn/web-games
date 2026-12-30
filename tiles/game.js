function createGame(){
 const {level,rng,win}=campaign()
 let cards=[],selected=null,marked=[],tips=0,history=[]
 const glyphs=[...'東南西北中發白春夏秋冬梅蘭竹菊一二三四五六七八九']
 const open=(p,all)=>!all.some(q=>q.z>p.z&&q.x===p.x&&q.y===p.y)&&[-1,1].some(d=>!all.some(q=>q.y===p.y&&q.z===p.z&&q.x===p.x+d))
 const pos=p=>[23+p.x*51+p.z*6,85+p.y*63-p.z*8]
 for(let z=0;z<(level>6?3:2);z++)for(let y=z;y<6-z;y++)for(let x=z;x<7-z;x++)cards.push({x,y,z})
 const slots=cards.map(({x,y,z})=>({x,y,z}))
 function deal(){
  // Each layer has an even tile count. Peel its outer pairs before lower layers.
  const symbols=shuffle(glyphs.slice(),rng)
  const left=cards.slice()
  let n=0
  while(left.length){
   const top=Math.max(...left.map(p=>p.z))
   const available=shuffle(left.filter(p=>p.z===top&&open(p,left)),rng)
   for(const p of available.slice(0,2)){
    p.v=symbols[n%symbols.length]
    left.splice(left.indexOf(p),1)
   }
   n++
  }
 }
 deal()
 function pair(){
  const a=cards.filter(p=>open(p,cards))
  for(const u of a)for(const v of a)if(u!==v&&u.v===v.v)return [u,v]
  return []
 }
 action('提示',()=>{tips++;marked=pair();paint()})
 action('撤回',()=>{if(history.length){cards=history.pop();selected=null;marked=[];paint()}})
 return {down(x,y){
  const p=cards.slice().reverse().find(q=>{const [a,b]=pos(q);return x>=a&&x<a+48&&y>=b&&y<b+59})
  if(!p||!open(p,cards)){hint('先移开上层或两侧的牌');return}
  marked=[]
  if(p===selected)selected=null
  else if(p.v===selected?.v){
   history.push(cards.map(p=>({...p})))
   cards=cards.filter(q=>q!==p&&q!==selected);selected=null;tone()
   if(!cards.length)win(Math.max(10,500-tips*20))
   else if(!pair().length){cards.forEach((q,i)=>Object.assign(q,slots[i]));deal();hint('没有可配对的牌，已重新排布')}
  }else selected=p
 },draw(){
  hud('第 '+level+' 关','剩余 '+cards.length+' 张')
  for(const p of cards){
   const [x,y]=pos(p)
   tile(x,y,47,56,p===selected?'#ffbe67':marked.includes(p)?'#5cf3ae':open(p,cards)?'#fff2cc':'#829ca0')
   text(p.v,x+24,y+29,27,glyphs.indexOf(p.v)%2?'#b12a36':'#145345')
  }
  text('亮牌可选 · 相同成对消除',200,480,15,accent)
 }}
}
