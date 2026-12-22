function createGame(){
 const crops=['🌾','🌽','🍅','🍓'],times=[8,18,32,50]
 const s=read('farm-v1',null)||{land:[null,null,null],gold:0,stock:[0,0,0,0],orders:0,animals:0,last:Date.now()}
 let pick=0
 s.herd=s.herd||[0,0];s.goods=s.goods||0
 action(L('加工','Craft'),()=>{
  const k=s.goods%3
  if(!s.stock[k]||!s.stock[k+1])return hint(crops[k]+' + '+crops[k+1])
  s.stock[k]--;s.stock[k+1]--;s.goods++;s.gold+=18+k*6;save();hint(['🍞','🥗','🍰'][k]+' +$'+(18+k*6))
 })
 action('🐄 $60',()=>{income();if(s.gold>=60){s.gold-=60;s.herd[0]++;save()}})
 action('🐑 $90',()=>{income();if(s.gold>=90){s.gold-=90;s.herd[1]++;save()}})
 const save=()=>write('farm-v1',s)
 function income(){
 const n=Math.floor((Date.now()-s.last)/60000)
 if(n>0){s.gold+=Math.min(n,480)*(s.animals+3*s.herd[0]+5*s.herd[1]);s.last=Date.now();save()}
 }
 income()
 action(L('土地','Land')+' $40',()=>{if(s.land.length<12&&s.gold>=40){s.land.push(null);s.gold-=40;save()}})
 action('🐓 $25',()=>{income();if(s.gold>=25){s.animals++;s.gold-=25;save();hint(L('每只鸡每分钟生产 1 金币','Each hen earns $1/min'))}})
 return {tick:income,down(x,y){
 if(y>385){pick=clamp(Math.floor(x/100),0,3);return}
 if(y<119){
 const k=s.orders%4
 if(s.stock[k]>=2){s.stock[k]-=2;s.gold+=12+k*7;s.orders++;tone(820)}
 if(s.orders===12){finish(L('丰收季','Harvest festival'),s.gold+100*s.land.length);s.orders=0}
 }else{
 const i=3*Math.floor((y-120)/65)+Math.floor((x-15)/124),p=s.land[i]
 if(i<0||i>=s.land.length)return
 if(!p)s.land[i]={k:pick,t:Date.now()+times[pick]*1000}
 else if(p.t<=Date.now()){s.stock[p.k]++;s.gold+=3+p.k;s.land[i]=null}
 else if(!p.water){p.t-=times[p.k]*300;p.water=true}
 }
 save()
 },draw(){
 hud('☀ $'+s.gold,'🐓'+s.animals+' 🐄'+s.herd[0]+' 🐑'+s.herd[1]+' 📦'+s.orders+'/12')
 tile(18,60,364,47,'#ffd77d',L('交货','Deliver')+'   '+crops[s.orders%4]+' ×2   +$'+(12+s.orders%4*7))
 s.land.forEach((p,i)=>{
 const x=16+i%3*124,y=123+Math.floor(i/3)*65,t=p?Math.ceil((p.t-Date.now())/1000):0
 tile(x,y,117,57,p?(t>0?'#bd9a6e':'#afef93'):'#dfb278',p?crops[p.k]+(t>0?' '+t+'s':' ✓'):'＋',19)
 })
 crops.forEach((v,i)=>tile(5+i*100,395,90,86,pick===i?accent:'#d1e4da',v+' '+s.stock[i]))
 }}
}
