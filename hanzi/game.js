let practice=false
function createGame(){
 const bank=[
 ['明','让黑暗退去','左边是日','右边是月'],['休','劳作之后的片刻','左边是人','右边是木'],['林','一片绿荫','左右相同','由两棵树组成'],['森','枝繁叶茂','品字结构','三个木'],['品','细细辨味','与嘴巴有关','三个口'],['晶','闪耀剔透','字里没有月','三个日'],['众','聚在一起','不止两位','三个人'],['从','跟随在后','左右结构','两个人'],['尖','顶端锋利','上下结构','上小下大'],['歪','偏离了方向','上下结构','不正'],['泉','地下涌出的清流','上面是白','下面是水'],['苗','田中嫩芽','草字头','下方一块田'],['岩','坚硬的山体','上下结构','山下有石'],['尘','轻轻一拂便飞起','上面是小','下面是土'],['好','称赞时常用','左边是女','右边是子'],['信','远方寄来的消息','单人旁','右边是言'],['时','钟表里的刻度','日字旁','右边是寸'],['雷','雨天的巨响','雨字头','下方是田'],['笔','留下墨迹','竹字头','下方是毛'],['泪','悲伤时滑落','三点水','右边是目'],['看','眺望远处','下方是目','手搭凉棚'],['问','等待回答','门字框','里面一张口'],['闷','心里不舒畅','外面是门','里面一颗心'],['香','花开时飘来','上面是禾','下面是日'],['忍','克制情绪','上面是刃','下面是心'],['杏','春天开花夏结果','上面是木','下面是口'],['旦','新的一天开始','上面是日','地平线上见太阳'],['炎','酷热难耐','上下相同','两个火'],['安','平静祥和','宝盖头','下方是女'],['岸','水陆相接处','上方是山','下方是厂和干']
 ]
 const index=Math.floor(Date.parse(day)/86400000)%bank.length
 const [answer,...tips]=bank[practice?Math.floor(Math.random()*bank.length):index]
 const rng=practice?Math.random:random(daySeed)
 const options=shuffle([answer,...shuffle(bank.map(b=>b[0]).filter(x=>x!==answer),rng).slice(0,11)],rng)
 const misses=[]
 action(practice?'回到每日':'随机练习',()=>{practice=!practice;reset()})
 return {mode:practice?'practice':day,down(x,y){
  const col=Math.floor((x-20)/90),row=Math.floor((y-227)/84)
  if(col<0||col>=4||row<0||row>=3)return
  const v=options[col+4*row]
  if(v===answer)finish('猜对了 · '+answer,100-30*misses.length)
  else if(!misses.includes(v)){
   misses.push(v)
   if(misses.length===3)finish('谜底是「'+answer+'」',0,tips[2])
  }
 },draw(){
  hud(practice?'自由练习':day,'机会 '+(3-misses.length))
  tips.forEach((s,i)=>text(i<=misses.length?s:'· · ·',200,98+i*43,i?19:26,i?accent:'#fff'))
  options.forEach((v,i)=>tile(25+i%4*90,231+Math.floor(i/4)*84,80,74,misses.includes(v)?'#465172':'#fff1cd',v,34))
 }}
}
