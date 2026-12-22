function createGame(){
 const s=read('rent-v1',null)||{money:180,day:1,rooms:[1,1],rent:[],shop:false}
 const save=()=>write('rent-v1',s)
 const tenants=['👩‍🍳','👨‍🎨','🧑‍🔧','🧑‍⚕️']
 const earn=i=>s.rent[i]?s.rooms[i]*(6+s.rent[i]*3):0
 action(L('扩建','Build')+' $120',()=>{if(s.rooms.length<8&&s.money>=120){s.money-=120;s.rooms.push(1);save();paint()}})
 action('☕ $180',()=>{if(!s.shop&&s.money>=180){s.money-=180;s.shop=true;save();paint()}})
 return {down(x,y){
 if(y>420){
 s.money+=s.rooms.reduce((sum,v,i)=>sum+earn(i),0)+(s.shop?35:0)
 if(++s.day%4===0){const i=Math.floor(Math.random()*s.rooms.length);s.rent[i]=0;hint(L('有房客搬走，请重新招租','A tenant moved out. Fill the vacancy.'))}
 if(s.day>30){finish(L('月末结算','Month end'),s.money);s.day=1}
 }else{
 const i=2*Math.floor((y-70)/86)+Math.floor(x/200)
 if(i<0||i>=s.rooms.length)return
 const cost=s.rooms[i]*36
 if(!s.rent[i])s.rent[i]=1+Math.floor(Math.random()*4)
 else if(s.rooms[i]<5&&s.money>=cost){s.rooms[i]++;s.money-=cost}
 }
 save()
 },draw(){
 hud('📆 '+s.day+'/30   '+(s.shop?'☕':''),'$'+s.money)
 s.rooms.forEach((v,i)=>{
 const x=12+i%2*192,y=70+Math.floor(i/2)*86
 tile(x,y,183,75,s.rent[i]?'#f4dba9':'#85dbc7')
 text(s.rent[i]?tenants[s.rent[i]-1]+' +$'+earn(i):L('招租','Vacant ＋'),x+90,y+23,21,'#243049')
 text('Lv.'+v+(v<5?'   ↑ $'+36*v:''),x+90,y+55,15,'#64483d')
 })
 tile(15,426,370,57,accent,L('收租 · 下一天','Collect rent · Next day'))
 }}
}
