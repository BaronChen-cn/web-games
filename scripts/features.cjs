const fs=require('node:fs')
const root='https://play.mini-games.win/'
const topics=[
 {slug:'puzzle-games',label:'Puzzle games',title:'Free puzzle games for quick breaks',
  intro:'Choose from 84 levels of parking puzzles, screw sorting and hidden object hunts. Play in your browser with a mouse or touchscreen.',
  advice:'For a quiet break, start with Parking Escape. Take as long as you like to trace a route. Screw Master adds a three-slot limit, so you need to plan a second move before making the first. For a race against the clock, try Hidden Hunt.',
  ids:['parking','screws','hunt']},
 {slug:'cooking-and-management-games',label:'Cooking & management',title:'Free cooking and shop management games',
  intro:'Run a sushi counter or manage a supermarket. Serve orders, spot bottlenecks and build a better shift in these two free browser games.',
  advice:'Choose Sushi Studio for a fresh score chase every round. Switch to Rush for a 45-second sprint. Choose Market Tycoon to build a store over multiple one-minute shifts. Keep using the same browser to retain your stock and upgrades.',
  ids:['sushi','market']}
]
const articles={
 parking:{
  title:'Parking Escape guide to star cars and blocked lanes',tag:'30 levels · No timer',
  intro:'Read each hood arrow, find the cars that can leave and earn extra points by clearing the starred car first.',
  steps:[
   ['Read the entire lane','Tap either half of a car to drive it straight out. A gap of one square is not enough. Follow the arrow all the way to the edge. A blocked attempt costs 10 points and marks the cars in the way with red exclamation marks.'],
   ['Choose between two open exits','The star favors a free car that is the last obstacle for other cars. Removing it earns 15 extra points. Look for a new star after every departure. Toggle Lanes to see the route without spending points.'],
   ['Check your score','Each car is worth 30 points. On a ten-car board, eight starred departures and one blocked attempt give you 300 + 120 − 10 = 410 points. Hint costs 10 points too.']],
  question:'Can I undo a departure and collect the star twice?',answer:'Undo restores the previous bonus and puts the car back. You can try a better order, but the same star only counts once. Penalties stay on your score.'},
 screws:{
  title:'Screw Master guide to pairing bolts and protecting the tray',tag:'24 levels · No timer',
  intro:'Clear nine planks by pairing 18 bolts. Match the marks on the heads to keep the three-slot tray from filling.',
  steps:[
   ['Start on the top layer','Choose a plank with both ends visible. Tap one bolt and then the other. When two circles, two triangles or two diamonds meet in the tray, they disappear. A plank leaves after both bolts are gone.'],
   ['Read the tray before the board','Suppose the tray holds a circle and a triangle. A second circle or triangle frees a slot. A diamond fills the last space. If neither match is exposed, undo your last removal and look for another plank.'],
   ['Keep the guard for a mistake','Your guard blocks one move that would fill all three slots. It costs 15 points and leaves the bolt in place. The next overflow ends the round. A hint costs 5 points and prefers an exposed match.']],
  question:'What is a perfect score on level four?',answer:'You get 100 points per level number plus 90 for clearing the board. On level four that gives 490 points before hints and guard penalties.'},
 hunt:{
  title:'Hidden Hunt guide to faster finds and longer streaks',tag:'30 levels · Timed',
  intro:'Scan six shelves for the objects on your list. Combine a deliberate search pattern with quick pairs of finds to score more.',
  steps:[
   ['Scan by shape','Read the list before looking at the shelves. Search for a large silhouette such as a violin or a hat when one appears. Work left to right on the first shelf, then right to left on the next.'],
   ['Plan two taps','Spot your second object before tapping the first. Each new find within four seconds adds 10 more bonus points than the last, up to 50 per find. A wrong tap costs two seconds and breaks the streak.'],
   ['Spend time carefully','Freeze stops the round clock for five seconds once per level. The streak still runs down. Hint highlights the first remaining target for two seconds, costs five seconds and resets the streak.']],
  question:'Does Focus change which items count?',answer:'Focus enlarges the first item on the list. You can still collect any listed object. Tap Focus again to see the full list. Each second left at the end is worth 10 points.'},
 sushi:{
  title:'Sushi Studio guide to faster service and Rush mode',tag:'85 seconds · 45-second Rush',
  intro:'Build sushi orders from left to right. Watch three timers and keep your streak alive by delivering a matching ticket before its timer runs out.',
  steps:[
   ['Build the first plate','Start with rice. For a rice, fish and avocado ticket, tap those three ingredients in order and tap the plate. Green tickets show which orders still match. A check mark means you can serve.'],
   ['Fix a mistake before serving','Undo ingredient removes the last item. Tap any ticket to empty the plate. Neither action loses your streak. Serving a wrong plate or letting any order expire resets it.'],
   ['Choose a pace','Classic gives you 85 seconds and each ticket lasts 24 seconds. Rush gives you 45 seconds with 13 seconds per ticket. Rush begins with three ingredients and adds 10 points per successful plate. Switching modes starts a new round.']],
  question:'How much is a five-order streak worth?',answer:'In Classic, the first five plates earn 20, 25, 30, 35 and 40 points for a total of 150. Further plates earn 40 each until the streak breaks. New tickets get longer as your score rises.'},
 market:{
  title:'Market Tycoon guide to contracts, restocking and staff',tag:'60-second shifts · Saved shop',
  intro:'Manage a six-customer queue while growing a supermarket. Keep cash for stock, sell contract items and decide when to expand.',
  steps:[
   ['Make the first contract pay','Tap a customer to sell one item. Red cards mean the item is out of stock. The first contract asks for three bread sales. Those bring in $18 plus a $20 contract bonus. Look at the banner for the next item.'],
   ['Reserve cash for busy shelves','Tap an open shelf to buy four units for $8. If you have $62, opening a $60 aisle leaves only $2. Restock a busy shelf first. Each extra aisle also brings customers in faster.'],
   ['Hire when the queue grows','One $80 cashier serves the first customer with available stock every five seconds. Two halve the interval. When a seventh customer arrives, the oldest leaves. Losing four customers closes the shop early.']],
  question:'What carries over to the next shift?',answer:'Cash, stock, aisles and staff stay in this browser. Each shift starts with a new score. Ten sales and two completed contracts earn 10 × 10 + 2 × 50 = 200 points.'}
}
function render(english){
 const output=[]
 const analytics=fs.readFileSync('market/index.html','utf8').match(/<script async src="https:\/\/www.googletagmanager.com[^]*?<\/script>\s*<script>[^]*?<\/script>/)?.[0]||''
 const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;')
 function page(path,title,desc,hero,schema,body){
  const canonical=root+path+'/'
  const html=`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} | Mini Games</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canonical}"><meta property="og:image" content="${root}covers/${hero}.webp">
<link rel="stylesheet" href="/shared/features.css">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org',name:title,description:desc,url:canonical,inLanguage:'en',...schema})}</script>
${analytics}
</head><body><main>
<nav><a href="/en/">‹ All games</a>${topics.map(t=>'<a href="/en/'+t.slug+'/">'+esc(t.label)+'</a>').join('')}</nav>
${body}
<footer><a href="/en/">Browse all games</a><a href="/en/privacy.html">Privacy</a></footer>
</main></body></html>\n`
  fs.mkdirSync(path,{recursive:true})
  fs.writeFileSync(path+'/index.html',html)
 }
 for(const topic of topics){
  const path='en/'+topic.slug
  const cards=topic.ids.map(id=>{
   const a=articles[id],name=english[id][0]
   const play='<a class="play" href="/en/'+id+'/">Play '+name+' ↗</a>'
   const photo='<img width="560" height="320" src="/covers/'+id+'.webp" alt="'+name+'">'
   const body=`<article><span>${a.tag}</span><h1>${a.title}</h1><p>${a.intro}</p>
${play}${photo}
${a.steps.map(([h,p],i)=>'<h2>'+(i+1)+'. '+h+'</h2><p>'+p+'</p>').join('\n')}
<aside><h2>${a.question}</h2><p>${a.answer}</p></aside>
${play}<h2>Try another game</h2>
${topic.ids.filter(k=>k!==id).map(k=>'<a href="/en/guide/'+k+'/">'+articles[k].title+' →</a>').join('<br>')}</article>`
   page('en/guide/'+id,a.title,a.intro,id,{'@type':'Article',headline:a.title,image:root+'covers/'+id+'.webp',about:{'@type':'VideoGame',name,url:root+'en/'+id+'/'}},body)
   return `<section>${photo}<span>${a.tag}</span><h2>${name}</h2><p>${a.intro}</p><div>${play}<a href="/en/guide/${id}/">Read guide</a></div></section>`
  })
  page(path,topic.title,topic.intro,topic.ids[0],{'@type':'CollectionPage',mainEntity:{'@type':'ItemList',itemListElement:topic.ids.map((id,i)=>({'@type':'ListItem',position:i+1,name:english[id][0],url:root+'en/'+id+'/'}))}},
   `<header><span>MINI GAMES  /  COLLECTIONS</span><h1>${topic.title}</h1><p>${topic.intro}</p></header>
<div class="cards">${cards.join('\n')}</div>
<aside><h2>Which game should I start with?</h2><p>${topic.advice}</p></aside>`)
  output.push(root+path+'/')
 }
 return output
}
module.exports={topics,articles,render}
