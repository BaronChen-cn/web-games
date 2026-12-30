// A code is a voluntary snapshot of four daily missions, never a verified score.
const dailyClub=(()=>{
 const games=[
  ['farm',8,'欢乐农场','Sunny Farm','收获','Harvest'],
  ['meadow',18,'草原消消乐','Meadow Match','三连','Triples'],
  ['pool',5,'经典台球','Pocket Pool','进球','Pockets'],
  ['gravity',35,'黑洞吞噬城','Gravity Town','吞噬','Buildings']
 ]
 const points=counts=>counts.reduce((sum,n,i)=>sum+Math.floor(100*n/games[i][1]),0)
 function decode(code,day){
  const m=/^MG1-(\d{5})-([A-Z0-9]{6})-(\d{1,2})-(\d{1,2})-(\d{1,2})-(\d{1,2})$/.exec(code.trim().toUpperCase())
  if(!m||+m[1]!==day)return null
  const counts=m.slice(3).map(Number)
  return counts.every((n,i)=>n<=games[i][1])?{tag:m[2],score:points(counts)}:null
 }
 function rank(entries){
  const best=new Map()
  for(const {tag,score} of entries)best.set(tag,Math.max(score,best.get(tag)||0))
  const sorted=Array.from(best,([tag,score])=>({tag,score})).sort((a,b)=>b.score-a.score)
  let place=1
  return sorted.map((entry,i)=>{
   if(i&&sorted[i-1].score!==entry.score)place=i+1
   return {...entry,place}
  })
 }
 if(typeof document==='undefined')return {decode,rank,points}
 const en=document.documentElement.lang==='en',t=(zh,eng)=>en?eng:zh
 const current=document.body.dataset.id,home=!current
 const day=()=>Math.floor(Date.now()/86400000)
 const origin=location.search.match(/[?&]from=(es|de|fr)\b/)?.[1]
 const emit=(name,params={})=>window.gtag?.('event',name,{game_id:current||'home',site_lang:t('zh','en'),portal_lang:origin||t('zh','en'),...params})
 function load(key){
  try{return JSON.parse(localStorage.getItem('wg_'+key))||{}}catch{return {}}
 }
 function save(key,value){
  try{localStorage.setItem('wg_'+key,JSON.stringify(value));return true}catch{return false}
 }
 function snapshot(){
  const today=day()
  const quests=games.map(([id])=>load('quest-v1-'+id))
  const counts=quests.map((q,i)=>q.today===today&&Number.isInteger(q.count)?Math.max(0,Math.min(q.count,games[i][1])):0)
  const total=points(counts)
  const done=counts.filter((n,i)=>n===games[i][1]).length
  const medals=[
   ['🌱',t('首次推进任务','First action'),total>0],
   ['🎯',t('完成一个任务','One mission'),quests.some(q=>q.last>0)],
   ['🧭',t('同日玩三款','Play three today'),counts.filter(Boolean).length>=3],
   ['🔥',t('连续完成三天','3-day streak'),quests.some(q=>q.streak>=3)],
   ['👑',t('同日完成四项','All four in a day'),done===4]
  ]
  const unlocked=medals.map(([icon,label,ok],i)=>{
   const key='club-medal-'+i
   const previous=load(key).day
   if(ok&&!previous&&save(key,{day:today}))emit('medal_unlock',{medal_id:i})
   return {icon,label,earned:!!previous||ok}
  })
  return {today,counts,total,done,unlocked}
 }
 function node(parent,tag,label,cls){
  const el=document.createElement(tag)
  if(label!=null)el.textContent=label
  if(cls)el.className=cls
  parent.append(el)
  return el
 }
 function link(parent,i,source){
  const [id,,zh,eng]=games[i]
  const a=node(parent,'a',null,'club-link')
  a.href=(home?'':'../')+id+'/index.html'+(origin?'?from='+origin:'')
  const img=node(a,'img')
  img.src=(en?'../':'')+(home?'':'../')+'covers/'+id+'.webp'
  img.alt=''
  node(a,'strong',t(zh,eng))
  a.onclick=()=>{
   emit('recommend_click',{destination:id,recommendation_source:source})
   try{sessionStorage.setItem('club-ref',JSON.stringify({from:current||'home',to:id,source,at:Date.now()}))}catch{}
  }
  return a
 }
 const mount=home?document.querySelector('#records'):document.querySelector('#quest')
 if(!mount)return
 const launcher=document.createElement('button')
 launcher.id='club-open'
 mount.before(launcher)
 const modal=node(document.body,'dialog',null,'club')
 modal.setAttribute('aria-label',t('每日挑战','Daily challenge'))
 let resume=false
 function refresh(){
  const s=snapshot()
  launcher.textContent='🏆 '+t('每日挑战','Daily challenge')+'  '+s.done+'/4   ·   '+t('成就与好友榜','Badges & friends')+'  ›'
  return s
 }
 function show(){
  const {today,counts,total,unlocked}=refresh()
  const key='club-board'
  let board=load(key)
  if(board.day!==today||!Array.isArray(board.codes)||!/^[A-Z0-9]{6}$/.test(board.tag)){
   board={day:today,tag:Math.floor(Math.random()*36**6).toString(36).padStart(6,'0').toUpperCase(),codes:[]}
  }
  const saved=save(key,board)
  modal.replaceChildren()
  const top=node(modal,'div',null,'club-row')
  node(top,'b',t('每日挑战','Daily challenge')+' · '+total+'/400')
  const close=node(top,'button','×')
  close.setAttribute('aria-label',t('关闭','Close'))
  close.onclick=()=>modal.close()
  node(modal,'p',t('每项满分 100，按完成比例取整。每日 00:00 UTC 重置。','Up to 100 per mission, rounded down. Resets at 00:00 UTC.'))
  for(const [i,[id,goal,zh,eng,z,e]] of games.entries()){
   const row=node(modal,'div',null,'club-row')
   if(id===current)node(row,'strong','▶ '+t(zh,eng))
   else link(row,i,'club')
   node(row,'span',t(z,e)+' '+counts[i]+'/'+goal+(counts[i]===goal?' ✓':''))
  }
  node(modal,'h3',t('永久成就','Badges')+' · '+unlocked.filter(m=>m.earned).length+'/5')
  const list=node(modal,'div',null,'club-medals')
  for(const m of unlocked)node(list,'span',(m.earned?m.icon:'🔒')+' '+m.label,m.earned?'earned':'')
  node(modal,'h3',t('今日好友榜','Daily friends leaderboard'))
  node(modal,'p',t('仅本机。交换今日挑战码加入好友成绩，未联网核验。同一编号只保留最高分。','On this device only. Exchange codes for today’s unverified scores. Best score per tag counts.'))
  const ranks=node(modal,'div')
  function draw(){
   ranks.replaceChildren()
   const friends=board.codes.filter(v=>typeof v==='string').map(v=>decode(v,today)).filter(Boolean)
   for(const {place,tag,score} of rank([{tag:board.tag,score:total},...friends])){
    const row=node(ranks,'div',null,'club-row')
    node(row,'span','#'+place+'　'+(tag===board.tag?t('我','You')+' · ':'')+tag)
    node(row,'b',score)
   }
  }
  draw()
  const code=['MG1',today,board.tag,...counts].join('-')
  const form=node(modal,'form')
  const copy=node(form,'button',t('复制我的码','Copy mine'))
  copy.type='button'
  const input=node(form,'input')
  input.placeholder=t('好友挑战码','Friend code')
  input.setAttribute('aria-label',input.placeholder)
  input.maxLength=48
  node(form,'button',t('加入','Add'))
  const status=node(modal,'p',saved?'':t('浏览器无法存档','Storage unavailable'))
  status.setAttribute('role','status')
  copy.onclick=async()=>{
   if(day()!==today)return show()
   try{await navigator.clipboard.writeText(code);status.textContent=t('挑战码已复制','Code copied')}
   catch{window.prompt(t('复制挑战码','Copy code'),code)}
  }
  form.onsubmit=e=>{
   e.preventDefault()
   if(day()!==today)return show()
   const value=input.value.trim().toUpperCase(),entry=decode(value,today)
   if(!entry||entry.tag===board.tag){status.textContent=t('请输入今天有效的好友挑战码','Enter a valid friend code for today');return}
   const previous=board.codes.find(v=>decode(v,today)?.tag===entry.tag)
   if(previous&&decode(previous,today).score>=entry.score){status.textContent=t('已保留该好友最高分','Best score already saved');return}
   if(!previous&&board.codes.length>=30){status.textContent=t('今日已满 30 位好友','Daily limit of 30 friends');return}
   board.codes=board.codes.filter(v=>v!==previous).concat(value)
   status.textContent=save(key,board)?t('好友榜已更新','Board updated'):t('无法保存','Storage unavailable')
   input.value='';draw()
  }
 }
 launcher.onclick=()=>{
  resume=!home&&!paused&&!ended&&started
  if(resume)pause()
  show();modal.showModal();emit('club_open')
 }
 modal.onclose=()=>{if(resume&&paused)$('again').click();resume=false}
 modal.addEventListener('keydown',e=>e.stopPropagation())
 // Attribute only the next page in this tab, and only if play starts.
 let referral
 try{
  const pending=JSON.parse(sessionStorage.getItem('club-ref'))
  sessionStorage.removeItem('club-ref')
  if(current&&pending?.to===current&&Date.now()-pending.at<600000)referral=pending
 }catch{}
 function start(){
  if(!referral)return
  emit('recommend_start',{game_id:referral.from,destination:current,recommendation_source:referral.source})
  referral=null
 }
 function recommend(){
  const {counts}=refresh()
  const pairs={farm:'meadow',meadow:'farm',gravity:'pool',pool:'gravity'}
  const choices=games.map(([id,goal],i)=>({id,i,left:1-counts[i]/goal,paired:id===pairs[current]}))
   .filter(g=>g.id!==current).sort((a,b)=>(b.left>0)-(a.left>0)||a.left-b.left||b.paired-a.paired)
  const target=choices[0].i
  const a=link(document.querySelector('#overlay'),target,'finish')
  a.id='club-next'
  node(a,'span',t('接着玩 ›','Play next ›'))
  emit('recommend_view',{destination:games[target][0],recommendation_source:'finish'})
 }
 window.addEventListener('pageshow',refresh)
 window.addEventListener('storage',()=>{refresh();if(modal.open)show()})
 let today=day()
 setInterval(()=>{if(day()!==today){today=day();refresh();if(modal.open)show()}},15000)
 refresh()
 return {refresh,recommend,start}
})()
