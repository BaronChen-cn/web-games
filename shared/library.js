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
 else if(filter==='新游')list=list.filter(g=>['cosmos','bus','nightmarket'].includes(slug(g))||GAMES.indexOf(g)<GAMES.length-61)
 else if(filter!=='全部')list=list.filter(g=>g.tags.includes(filter))
 else if(!q){
  const offset=Math.floor(Date.now()/86400000)%(GAMES.length-61)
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
 card.querySelectorAll('.cover').forEach(a=>a.addEventListener('click',()=>{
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

// Rank unplayed titles by overlap with this browser's play history.
function featureGames(){
 const plays=load('plays',{}),en=document.documentElement.lang==='en'
 const affinity=new Map()
 for(const g of GAMES)for(const tag of g.tags)affinity.set(tag,(affinity.get(tag)||0)+Math.log1p(plays[slug(g)]||0))
 const picks=GAMES.filter(g=>!plays[slug(g)]).map(g=>({g,value:g.tags.reduce((n,t)=>n+affinity.get(t),0)})).sort((a,b)=>b.value-a.value)
 const nightMarket=GAMES.find(g=>slug(g)==='nightmarket')
 const fallback=['meadow','pool','farm'].map(k=>GAMES.find(g=>slug(g)===k))
 const affinityPicks=picks.length>=3&&picks[0].value>0?picks.slice(0,3).map(p=>p.g):fallback
 const list=[nightMarket,...affinityPicks.filter(g=>g&&slug(g)!=='nightmarket')].slice(0,3)
 const spot=find('spot')
 spot.replaceChildren()
 for(const g of list){
  const a=document.createElement('a')
  a.href=g.path
  a.innerHTML=`<img alt="" src="${en?'../':''}covers/${slug(g)}.webp"><strong>${g.name}　▶</strong>`
  a.onclick=()=>{const k=slug(g);save('recent',[k,...load('recent',[]).filter(x=>x!==k)].slice(0,12));save('plays',{...plays,[k]:(plays[k]||0)+1});gtag('event','game_open',{game_id:k,source:'featured'})}
  spot.append(a)
 }
 const records=find('records'),select=records.querySelector('select'),today=Math.floor(Date.now()/86400000)
 records.querySelector('summary').textContent=en?'Personal records · This device':'本机成绩 · 日榜 / 周榜 / 历史'
 select.replaceChildren()
 for(const g of GAMES)if(load('scores_'+slug(g),null))select.add(new Option(g.name,slug(g)))
 select.hidden=!select.length
 select.onchange=()=>{
  const v=load('scores_'+select.value,null)
  const out=records.querySelector('p')
  if(!v){out.textContent=en?'Finish a supported game to record a score.':'完成支持记录的游戏后即可查看。';return}
  out.textContent=[v.today===today?v.daily:'—',v.week===Math.floor((today+3)/7)?v.weekly:'—',v.best].map((n,i)=>(en?['Today','Week','Best']:['今日','本周','历史'])[i]+' '+n).join('   ·   ')
 }
 select.onchange()
}
window.addEventListener('pageshow',featureGames)
