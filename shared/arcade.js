'use strict';
const L=(zh,en)=>document.documentElement.lang==='en'?en:zh
const $=id=>document.getElementById(id);
const canvas=$('stage'),c=canvas.getContext('2d'),id=document.body.dataset.id;
const accent=getComputedStyle(document.body).getPropertyValue('--accent');
const day=new Date(Date.now()+28800000).toISOString().slice(0,10);
const daySeed=Number(day.replaceAll('-',''));
const colors=['#62e6bd','#ffbe62','#ff7795','#86baff','#be9bff','#ffeb7d'];
const range=n=>Array.from({length:n},(_,i)=>i);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function random(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
function shuffle(a,r=Math.random){
 for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function read(key,fallback){try{return JSON.parse(localStorage.getItem('wg_'+key))??fallback}catch{return fallback}}
function write(key,value){try{localStorage.setItem('wg_'+key,JSON.stringify(value));return true}catch{return false}}
function box(x,y,w,h,r,color){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill()}
function dot(x,y,r,color){c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=color;c.fill()}
function line(x,y,u,v,w,color){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=color;c.lineCap='round';c.stroke()}
function text(s,x,y,size=18,color='#fff',align='center',limit=390){
 c.font='bold '+size+'px system-ui';c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y,limit)
}
function hud(left,right){
 box(10,9,380,42,14,'#07142ee6')
 text(left,24,30,17,accent,'left',180);text(right,375,30,16,'white','right',160)
}
function tile(x,y,w,h,col,s='',size=22){
 box(x,y+4,w,h,9,'#050b1d88');box(x,y,w,h,9,col);box(x+4,y+2,w-8,4,2,'#ffffff40')
 text(s,x+w/2,y+h/2,size,'#10223a','center',w-5)
}
function hint(s){$('hint').textContent=s}
let audio,muted=read('mute',true);
function tone(freq=620){
 if(muted||!window.AudioContext)return;
 audio??=new AudioContext();
 const o=audio.createOscillator(),g=audio.createGain();
 o.frequency.value=freq;o.connect(g);g.connect(audio.destination);
 g.gain.value=.055;g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.16);o.start();o.stop(audio.currentTime+.17)
}
function soundLabel(){$('sound').textContent=muted?'静音':'有声'}
$('sound').onclick=()=>{muted=!muted;write('mute',muted);soundLabel();tone()}
soundLabel()
let game,paused=false,ended=false,started=false,last=0,frame=0;
const keys=new Set();
function eventLog(name,extra={}){
 const site_lang=document.documentElement.lang==='en'?'en':'zh'
 const portal_lang=location.search?.match(/[?&]from=(es|de|fr)\b/)?.[1]||site_lang
 window.gtag?.('event',name,{game_id:id,site_lang,portal_lang,...extra})
}
function begin(){
 if(started)return;
 started=true;eventLog('game_start')
 if(typeof dailyClub!=='undefined')dailyClub?.start()
 write('recent',[id,...read('recent',[]).filter(k=>k!==id)].slice(0,12))
}
function action(label,fn){
 const b=document.createElement('button');b.textContent=label;
 b.onclick=()=>{if(!paused&&!ended){begin();fn()}};$('actions').append(b);return b
}
function dialog(title,desc,label,fn){
 $('club-next')?.remove()
 $('share')?.remove()
 $('title').textContent=title;$('desc').textContent=desc;$('again').textContent=label;$('again').onclick=fn;
 $('overlay').hidden=false;$('actions').inert=true
}
function closeDialog(){$('overlay').hidden=true;$('actions').inert=false;last=0}
function finish(title,score,detail='',next=null){
 if(ended)return;
 ended=true;keys.clear();tone(850)
 const key=id+'-best-'+(game.mode||'classic');
 const best=Math.max(score,read(key,0));write(key,best)
 const scores=read('scores_'+id,{})
 const today=Math.floor(Date.now()/86400000),week=Math.floor((today+3)/7)
 write('scores_'+id,{today,week,daily:Math.max(score,scores.today===today?scores.daily:0),weekly:Math.max(score,scores.week===week?scores.weekly:0),best:Math.max(score,scores.best||0)})
 eventLog('game_end',{score})
 if(challenge&&/^\d{1,8}$/.test(challenge))detail+=(score>Number(challenge)?L(' · 挑战成功',' · Challenge cleared'):L(' · 挑战目标 ',' · Challenge target ')+challenge)
 const badges=read('badges',{});badges[id]=true;write('badges',badges)
 const replay=next||reset
 dialog(title,detail+L('　得分 ','　Score ')+score+L(' · 最高 ',' · Best ')+best,next?L('下一关 ›','Next level ›'):L('再玩一次','Play again'),()=>{if(window.WebGamesAds)window.WebGamesAds.replay(replay,next?'next_level':'replay');else replay()})
 const share=document.createElement('button')
 share.id='share';share.textContent=L('复制成绩挑战链接','Copy challenge link')
 share.onclick=async()=>{
  const url=new URL(document.querySelector('link[rel=canonical]').href)
  url.searchParams.set('challenge',score)
  try{await navigator.clipboard.writeText(url.href);share.textContent=L('链接已复制','Link copied')}
  catch{window.prompt(L('复制挑战链接','Copy challenge link'),url.href)}
 }
 $('overlay').append(share)
 window.WebGamesAds?.onLevelComplete({score,gameId:id})
 if(typeof dailyClub!=='undefined')dailyClub?.recommend()
}
function pause(){
 if(ended||paused)return;
 paused=true;keys.clear();game.cancel?.()
 dialog(L('已暂停','Paused'),L('进度保留在本页','Progress stays on this page'),L('继续','Resume'),()=>{paused=false;closeDialog()})
}
function reset(){
 $('quest')?.dispose?.()
 if(started)eventLog('game_restart')
 paused=ended=started=false;keys.clear();closeDialog();$('actions').replaceChildren()
 hint(document.querySelector('meta[name=description]').content)
 game=createGame();paint()
}
function paint(){
 c.save();c.scale(2,2);box(0,0,400,500,0,'#10213a')
 for(let i=0;i<60;i++)dot(i*137%400,i*73%500,1,'#ffffff16')
 game.draw();c.restore()
}
function loop(t){
 const dt=last?Math.min(.05,(t-last)/1000):0;last=t;
 if(!paused&&!ended&&game.tick&&started){game.tick(dt);paint()}
 requestAnimationFrame(loop)
}
for(const type of ['pointerdown','pointermove','pointerup','pointercancel']){
 canvas.addEventListener(type,e=>{
  if(paused||ended)return
  const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*400/r.width,y=(e.clientY-r.top)*500/r.height
  if(type==='pointerdown'){canvas.setPointerCapture(e.pointerId);begin();tone(420);game.down?.(x,y,e.pointerId)}
  if(type==='pointermove')game.move?.(x,y,e.pointerId)
  if(type==='pointerup')game.up?.(x,y,e.pointerId)
  if(type==='pointercancel')game.cancel?.()
  paint()
 })
}
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(paused)$('again').click();else pause();return}
 if(ended||paused||!game.keyset?.includes(e.code))return;
 e.preventDefault();keys.add(e.code);begin();if(!e.repeat)game.key?.(e.code);paint()
})
window.addEventListener('keyup',e=>keys.delete(e.code))
document.addEventListener('visibilitychange',()=>{if(document.hidden&&started)pause()})
window.addEventListener('blur',()=>{keys.clear();game.cancel?.()})
$('pause').onclick=pause;
$('restart').onclick=()=>{if(game.restart)game.restart();else reset()}
eventLog('game_enter')
reset();requestAnimationFrame(loop)
const challenge=new URLSearchParams(location.search).get('challenge')
if(challenge&&/^\d{1,8}$/.test(challenge))hint('好友挑战 · 超过 '+challenge+' 分！ '+$('hint').textContent)

function campaign(max=20,detail=()=> ''){
 const key=id+'-level',level=clamp(Number(read(key,1))||1,1,max)
 function change(n){write(key,n);reset()}
 if(level>1)action('上一关',()=>change(level-1))
 return {level,rng:random(level*5517),win(score){
  if(level<max)write(key,level+1)
  finish(level===max?'全部通关':'第 '+level+' 关通过',score,detail(score),level<max?()=>change(level+1):null)
 }}
}
