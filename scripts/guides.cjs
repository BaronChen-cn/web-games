const fs=require('node:fs'),vm=require('node:vm')
const games=vm.runInNewContext(fs.readFileSync('index.html','utf8').match(/const GAMES = (\[[\s\S]+?\n\]);/)[1])
const english=Object.fromEntries(fs.readFileSync('shared/english.txt','utf8').trim().split('\n').map(s=>{const [id,...rest]=s.split('|');return [id,rest]}))
const url='https://play.mini-games.win/'
const tips={
cosmos:['按住并拖动来控制方向，也可按方向键移动、空格冲刺。先沿街收集星尘，再吞噬树木、车辆和建筑。每次进化三选一。达到目标后可提前结算，也可留下冲分。用材料在我的星球建造森林、卫星和城市。每日地图按 UTC 日期更新。150 关分为十五个世界。第 60、70、80、90 关达标后，对准雷达红点冲刺撞击首领三次。第 100、150 关需要五次，第 110 至 140 关每十关首领需要四次。避开预警圈或冲刺免伤。星环银河中冲刺可以摆脱引力，恒星之心的周期脉冲扩大吞噬范围。每个赛季 28 天，累积 600 分解锁极光外观。昵称和战绩保存在本机，可从「赛季与战绩」导出存档。结算后领取每日任务经验，每 100 XP 升一级。拖动星球旋转，建造解锁外观。海岛留意横流，冰面提前转弯，火山喷发时冲刺穿过熔岩。人机竞速最多 90 秒，红点代表对手，吞噬数量更多的一方获胜。','Hold and drag to steer, or use arrow keys and Space to dash. Sweep up gems first, then trees, cars and buildings. Pick one of three upgrades when evolution pauses the clock. After reaching your goal, bank the run or chase a higher score. Build forests, satellites and cities on your planet. The daily map changes at midnight UTC. Explore 150 levels across fifteen worlds. On levels 60, 70, 80 and 90, hit the goal and dash into the red boss three times. Bosses at 100 and 150 take five hits. Those at 110, 120, 130 and 140 take four. Dash through warning circles or leave before impact. Dash against orbital gravity or ride a solar pulse to extend your reach. Earn 600 points in a 28-day season to unlock Aurora. Use Season &amp; stats to export your local save. Claim daily rewards after each run. Every 100 XP adds a level. Drag to rotate your planet and build to unlock skins. Steer against island currents, turn early on ice and dash through active lava lanes. Try any world in a 90-second CPU race. The red dot marks your rival. Whoever swallows more items wins.'],
gravity:['浅色屋顶代表可吞噬的建筑。观察左下角雷达，点冲刺赶在对手前到达。','Follow pale rooftops and radar dots. Dash to reach a cluster ahead of the rival.'],
meadow:['优先凑齐第三张，连续三步内再次配对可叠加奖励。每次提示或撤销扣十分。','Match again within three moves to grow a streak. Each hint or undo costs ten points.'],
farm:['先种两块小麦交首单。浇水一次能缩短三成生长时间。','Plant two wheat plots first. Water once to cut growth time by 30%. Check Market for recipes and income.'],
pool:['从白球反方向拖动。白线显示首次碰撞位置，黄线预测目标球方向。','Drag opposite the shot. The white line previews first contact and the yellow line shows the target ball direction.'],
screws:['先取同一块板上的两枚螺丝，避免三种颜色占满槽。','Remove both bolts from a single plank before switching colors.'],
parking:['先看最外围车辆，移走阻挡其他车出口的车。','Check the perimeter first. Clear cars that block several lanes.'],
hunt:['先找轮廓独特的大物件，最后再用提示找容易混淆的物品。','Search for distinctive silhouettes first. Save the hint for your last few objects.'],
rent:['空房不赚钱，先招租再花钱装修。每四天查看搬走的房客。','Fill vacancies before upgrading. Check for move-outs every fourth day.'],
market:['保留八金币补货，优先卖出队列中积压的商品。','Keep eight coins for restocking and prioritize goods that multiple customers want.'],
sushi:['先做短单。顺序错误时点击订单清空盘子，重新放入米饭。','Start with short orders. Tap a ticket to clear a mistake and begin with rice.'],
landlord:['你固定为地主。优先打出长顺子，保留炸弹压制对手。','You always play the landlord. Lead with a long straight and keep bombs in reserve.'],
ludo:['落在非安全格可把对方送回起点。终点需要恰好走满三十二步。','Land on rivals outside safe spots to send them home. Finish with an exact roll.'],
demolition:['观察积木落下后的得分。打开慢放查看哪些积木还没有落下。','Check your score after the blocks settle. Use slow motion to see which pieces remain.'],
moto:['先在右侧靠中间轻压加速，再调整位置保持车身平衡。','Start just right of center. Adjust your lean to stay balanced over bumps.'],
shelf:['预留一个空货架，优先把相同的两件商品放在一起。','Keep a shelf empty as a buffer. Group pairs first.'],
hotpot:['只看左侧第一单。内圈与外圈方向相反，等目标转到手边再点击。','Focus on the leftmost order. The rings spin in opposite directions.']
}
let sitemap=fs.readFileSync('sitemap.xml','utf8').split('<!-- Guides -->')[0].replace('</urlset>','')+'<!-- Guides -->\n'
for(const g of games){
 const k=g.path.split('/')[0]
 for(const lang of [0,1]){
 const dir=(lang?'en/':'')+'guide/'+k
 const [name,desc]=lang?english[k]:[g.name,g.desc]
 const title=name+(lang?' · How to play':' · 玩法指南')
 const tip=tips[k]?.[lang]
 const body=`<!doctype html><html lang="${lang?'en':'zh-CN'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<link rel="canonical" href="${url+dir}/"><link rel="stylesheet" href="${lang?'../':''}../../shared/europe.css"></head>
<body style="max-width:700px"><a href="../../index.html">‹ ${lang?'All games':'游戏合集'}</a><h1>${title}</h1>
<img style="border-radius:20px" alt="${name}" src="${lang?'../':''}../../covers/${k}.webp"><p>${desc}</p>
${tip?'<p>'+tip+'</p>':''}
<a style="padding:14px;background:#185a67;border-radius:12px" href="../../${k}/index.html">▶ ${lang?'Play':'开始游戏'}</a>
<h2>FAQ</h2><p>${lang?'Do I need an account? No. Play directly in your browser.':'需要注册吗？打开网页就可以直接游玩。'}</p>
<p>${lang?'Can I switch languages? Use the language button in the game.':'如何切换语言？点击游戏页的语言按钮。'}</p></body></html>`
 fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(dir+'/index.html',body+'\n')
 sitemap+='<url><loc>'+url+dir+'/</loc></url>\n'
 }
}
for(const link of require('./features.cjs').render(english))sitemap+='<url><loc>'+link+'</loc></url>\n'
for(const route of require('./cosmos-brand.cjs')(url))sitemap+='<url><loc>'+url+route+'</loc></url>\n'
for(const route of require('./collections.cjs')(url,games,english))sitemap+='<url><loc>'+url+route+'</loc></url>\n'
fs.writeFileSync('sitemap.xml',sitemap+'</urlset>\n')
