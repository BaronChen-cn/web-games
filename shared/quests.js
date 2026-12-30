// Missions use the same UTC boundary as the site's return cohorts.
function mission(goal,zh,en){
 const key='quest-v1-'+id
 const panel=document.createElement('div')
 panel.id='quest'
 panel.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:7px;font-size:13px;padding:7px 4px;color:var(--accent)'
 $('quest')?.remove()
 $('hint').after(panel)
 const now=()=>Math.floor(Date.now()/86400000)
 let state=read(key,{})
 function refresh(){
  const today=now()
  if(today!==state.today)state={today,last:state.last,count:0,streak:state.last===today-1?state.streak:0}
  panel.textContent=L('今日 · ','Today · ')+L(zh,en)+' '+state.count+'/'+goal
  const badge=document.createElement('span')
  badge.textContent=(state.count>=goal?'✓ ':'')+'🔥 '+(state.streak||0)+L(' 天',' days')
  panel.append(badge)
 }
 refresh()
 const timer=setInterval(refresh,30000)
 panel.dispose=()=>clearInterval(timer)
 return ()=>{
  refresh()
  if(state.count>=goal)return
  state.count++
  if(state.count===1)eventLog('quest_first_action',{edition:'studio1'})
  if(state.count===goal){
   state.last=state.today;state.streak=(state.streak||0)+1
   eventLog('quest_complete',{edition:'studio1',streak:state.streak})
   tone(980)
  }
  write(key,state);refresh()
  if(typeof dailyClub!=='undefined')dailyClub?.refresh()
 }
}
function countryside(sunset=false){
 const grad=c.createLinearGradient(0,0,0,500)
 grad.addColorStop(0,sunset?'#e7a27d':'#79cdf2')
 grad.addColorStop(.35,sunset?'#fff1a4':'#d8f5ff')
 grad.addColorStop(1,'#467e47')
 box(0,0,400,500,0,grad)
 dot(310,90,29,'#fff7b0')
 for(const x of [34,228,386]){
  for(let i=0;i<3;i++)dot(x+14*i,82+6*Math.cos(i*3),15,'#ffffffce')
 }
 for(let i=0;i<5;i++)dot(100*i,238+32*Math.sin(i*4),138,i%2?'#569c66':'#83b950')
 box(0,168,400,332,0,'#84b74e')
 for(let i=0;i<126;i++){
  const x=i*79%400,y=168+i*47%330
  line(x,y,x+2,y-5,2,'#6b9f46')
  if(i%7===0)dot(x+4,y,2.5,'#fff3c2')
 }
}
