function createGame(){
 const names='3 4 5 6 7 8 9 10 J Q K A 2 小 大'.split(' ')
 if(L(true,false)===false)names.splice(13,2,'Jr','JR')
 const deck=shuffle([...range(52).map(i=>i>>2),13,14])
 const hands=[deck.slice(0,20),deck.slice(20,37),deck.slice(37)].map(a=>a.sort((a,b)=>a-b))
 let turn=0,last=null,passes=0,delay=0,sel=new Set(),msg=''
 function pattern(cards){
 const n=cards.length,counts=range(15).map(v=>cards.filter(i=>i===v).length)
 const ranks=range(15).filter(i=>counts[i]),v=counts.indexOf(Math.max(...counts)),m=counts[v]
 if(!n)return
 let type=''
 if(n===2&&ranks[0]===13&&ranks[1]===14)type='rocket'
 else if(ranks.length===1)type=n===4?'bomb':'group'
 else if(m===3&&(n===4||n===5&&ranks.length===2))type='triple'
 else if(m===4&&(n===6||n===8&&ranks.length===3&&ranks.every(i=>counts[i]%2===0)))type='four'
 else if(m<=2&&ranks.length*m===n&&n>=(m===1?5:6)&&ranks.at(-1)<12&&ranks.at(-1)-ranks[0]===ranks.length-1)type='run'+m
 else if(m===3){
 const trip=ranks.filter(i=>counts[i]===3&&i<12)
 if(trip.length>1&&trip.at(-1)-trip[0]===trip.length-1&&[3,4,5].some(k=>k*trip.length===n&&(k!==5||ranks.every(i=>counts[i]>=2))))type='plane'+trip.length
 }
 if(type)return {type,v,n,cards,by:turn}
 }
 function beats(q){
 if(!q)return false
 if(!last||q.type==='rocket')return true
 if(last.type==='rocket')return false
 return q.type==='bomb'&&last.type!=='bomb'||q.type===last.type&&q.n===last.n&&q.v>last.v
 }
 function findMove(){
 const h=hands[turn]
 if(beats(pattern(h)))return h.slice()
 for(let n=last?.n||1;n<=h.length;n++){
 if(last&&![last.n,2,4].includes(n))break
 for(let i=0;i<=h.length-n;i++){const q=h.slice(i,i+n);if(beats(pattern(q)))return q}
 }
 for(const n of [4,2])for(let i=0;i<=h.length-n;i++){const q=h.slice(i,i+n);if(beats(pattern(q)))return q}
 }
 function play(cards){
 if(!cards){
 if(!last)return
 msg='P'+(turn+1)+' · '+L('不出','Pass')
 if(++passes===2)last=null
 }else{
 const q=pattern(cards)
 if(!beats(q)){msg=L('牌型不符或不够大','Invalid or too low');paint();return}
 last=q;passes=0;msg=''
 for(const v of cards)hands[turn].splice(hands[turn].indexOf(v),1)
 if(!hands[turn].length){finish(turn?L('农民胜','Farmers win'):L('地主胜','Landlord wins'),turn?0:500);return}
 }
 sel.clear();turn=(turn+1)%3;delay=.8;paint()
 }
 action(L('提示','Hint'),()=>{if(!turn){sel.clear();const q=findMove();if(q)for(const v of q)sel.add(hands[0].findIndex((u,i)=>u===v&&!sel.has(i)));else msg=L('建议不出','Pass');paint()}})
 action(L('不出','Pass'),()=>{if(!turn)play(null)})
 action(L('出牌','Play'),()=>{if(!turn)play([...sel].map(i=>hands[0][i]))})
 return {tick(dt){if(turn&&(delay-=dt)<=0)play(turn===2&&last?.by===1&&hands[0].length>3?null:findMove())},down(x,y){
 const i=Math.floor((x-10)/38)+(y>388?10:0)
 if(turn||y<300||i<0||i>=hands[0].length)return
 if(!sel.delete(i))sel.add(i)
 },draw(){
 hud('P2 🧑‍🌾 ×'+hands[1].length,'P3 🧑‍🌾 ×'+hands[2].length)
 text('P'+(turn+1)+' · '+(turn?L('思考中','Thinking'):L('你是地主','Your turn · Landlord')),200,95,21,accent)
 if(last){text('P'+(last.by+1),200,155);text(last.cards.map(v=>names[v]).join(' '),200,200,27)}
 text(msg,200,259,17,colors[1])
 hands[0].forEach((v,i)=>tile(10+i%10*38,310+Math.floor(i/10)*87-(sel.has(i)?13:0),35,72,sel.has(i)?accent:'#fff1d6',names[v],18))
 }}
}
