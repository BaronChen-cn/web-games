const find=id=>document.getElementById(id)
function load(k,f){try{return JSON.parse(localStorage.getItem('wg_'+k))??f}catch{return f}}
function save(k,v){try{localStorage.setItem('wg_'+k,JSON.stringify(v))}catch{}}
const favorites=new Set(load('favorites',[])),slug=g=>g.path.split('/')[0]
let filter='全部'
find('query').value=new URLSearchParams(location.search).get('q')||''
const seen=new Set()
const observer=new IntersectionObserver(entries=>{
 for(const e of entries)if(e.isIntersecting&&!seen.has(e.target.dataset.slug)){
  seen.add(e.target.dataset.slug)
  gtag('event','game_impression',{game_id:e.target.dataset.slug,position:+e.target.dataset.position,source:filter})
 }
},{threshold:.5})
function refresh(){
 const recent=load('recent',[]),plays=load('plays',{}),badges=load('badges',{})
 const q=find('query').value.trim().toLowerCase()
 let list=GAMES.filter(g=>[g.name,g.nameEn,...g.tags.map(tag=>window.arcadeTranslate?.(tag)||tag)].join(' ').toLowerCase().includes(q))
 if(filter==='最近玩过')list=list.filter(g=>recent.includes(slug(g))).sort((a,b)=>recent.indexOf(slug(a))-recent.indexOf(slug(b)))
 else if(filter==='我的收藏')list=list.filter(g=>favorites.has(slug(g)))
 else if(filter==='本机常玩')list=list.filter(g=>plays[slug(g)]).sort((a,b)=>plays[slug(b)]-plays[slug(a)])
 else if(filter==='体验勋章')list=list.filter(g=>badges[slug(g)])
 else if(filter==='新游')list=list.filter(g=>GAMES.indexOf(g)<GAMES.length-50)
 else if(filter!=='全部')list=list.filter(g=>g.tags.includes(filter))
 else if(!q){
  const offset=Math.floor(Date.now()/86400000)%(GAMES.length-50)
  list.unshift(...list.splice(offset,1))
 }
 find('filters').querySelectorAll('button').forEach(b=>b.classList.toggle('chosen',filter===b.dataset.category))
 find('heading').textContent=filter+' · '+list.length+(list.length?'':'　暂无游戏，试试其他分类')+(filter==='体验勋章'?' · 新游完成一局即可获得':'')
 observer.disconnect();renderGames(list)
}
for(const label of ['全部','新游','最近玩过','我的收藏','本机常玩','体验勋章','每日','益智','动作','棋牌','双人','经营','体育','策略','休闲']){
 const b=document.createElement('button');b.dataset.category=label;b.textContent=label;b.onclick=()=>{filter=label;refresh()};find('filters').append(b)
}
find('query').oninput=refresh
function registerCard(card,game,index){
 const k=slug(game)
 card.dataset.slug=k;card.dataset.position=index+1;observer.observe(card)
 card.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{
  save('recent',[k,...load('recent',[]).filter(x=>x!==k)].slice(0,12))
  const v=load('plays',{});v[k]=(v[k]||0)+1;save('plays',v)
  gtag('event','game_open',{game_id:k,position:index+1,source:filter})
 }))
 const b=card.querySelector('button')
 b.textContent=favorites.has(k)?'★':'☆';b.setAttribute('aria-label','收藏'+game.name)
 b.onclick=()=>{if(favorites.has(k))favorites.delete(k);else favorites.add(k);save('favorites',[...favorites]);refresh()}
}
window.addEventListener('pageshow',refresh)

window.addEventListener('beforeinstallprompt',e=>{
 e.preventDefault()
 const button=document.createElement('button')
 button.textContent='安装到桌面'
 button.onclick=async()=>{await e.prompt();button.remove()}
 find('filters').append(button)
})
