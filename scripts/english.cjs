// Run from the repository root after editing a game page or its English strings.
const fs=require('node:fs'),vm=require('node:vm')
const read=p=>fs.readFileSync(p,'utf8')
const save=(p,s)=>fs.writeFileSync(p,s.replace(/[ \t]+$/gm,'').trimEnd()+'\n')
const {topics}=require('./features.cjs')
const root='https://play.mini-games.win/'
const home=read('index.html')
const catalog=vm.runInNewContext(home.match(/const GAMES = (\[[\s\S]+?\n\]);/)[1])
const translations=Object.fromEntries(read('shared/english.txt').trim().split('\n').map(row=>{
 const [id,name,desc]=row.split('|');return [id,{name,desc}]
}))
const labels=Object.fromEntries(read('shared/labels.txt').trim().split('\n').map(r=>r.split('=')))
const games=catalog.map(g=>{
 const id=g.path.split('/')[0]
 const {name,desc}=translations[id]
 if(/\p{Script=Han}/u.test(g.name))labels[g.name]=name
 return {...g,name,nameEn:name,desc}
})
const desc='Play '+games.length+' free browser games on mobile and desktop. Play Pocket Cosmos, explore puzzles and try two-player challenges.'
const attrs=(page,lang)=>{
 const folder=page==='home'||page==='privacy'?'':'../'
 const path=page==='home'?'':page==='privacy'?'privacy.html':page+'/'
 const base=lang?'../'+folder:folder
 const other=base+(lang?'':'en/')+(path.endsWith('html')?path:path+'index.html')
 return `<!-- locale -->
<link rel="alternate" hreflang="zh-CN" href="${root+path}">
<link rel="alternate" hreflang="en" href="${root}en/${path}">
<link rel="stylesheet" href="${base}shared/locale.css">
${lang?'<script src="'+base+'shared/translate.js"></script>':''}
<script src="${base}shared/locale.js${['farm','gravity','pool','meadow'].includes(page)?'?v=club1':''}" data-page="${page}" data-other="${other}"></script>
<!-- /locale -->`
}
const strip=s=>s.replace(/\n?<!-- locale -->[\s\S]*?<!-- \/locale -->/g,'')
let site=read('sitemap.xml').split('<!-- English -->')[0].replace('</urlset>','').trimEnd()+'\n<!-- English -->\n'
for(const game of [{path:'index.html',name:games.length+' Free Online Games',desc},...games,{path:'privacy.html',name:'Privacy Policy',desc:'Your privacy and local game data.'}]){
 const path=game.path,id=path==='index.html'?'home':path==='privacy.html'?'privacy':path.split('/')[0]
 const original=strip(read(path))
 const folder=id==='home'||id==='privacy'?'':'../'
 const url=root+'en/'+path.replace('index.html','')
 const zh=original.replace(/<head[^>]*>/i,m=>m+'\n'+attrs(id,false))
 fs.writeFileSync(path,zh)
 const title=game.name+' | Mini Games'
 let html=original.replace(/<html[^>]*>/i,'<html lang="en">').replace(/<head[\s\S]*?<\/head>/i,head=>{
  const styles=head.match(/<style[\s\S]*?<\/style>|<link[^>]+stylesheet[^>]*>/gi)||[]
  const scripts=head.match(/<script(?![^>]*application\/ld)[\s\S]*?<\/script>/gi)||[]
  const schema=id==='home'?{'@context':'https://schema.org','@type':'ItemList',numberOfItems:games.length,itemListElement:games.map((g,i)=>({'@type':'ListItem',position:i+1,name:g.name,url:root+'en/'+g.path.replace('index.html','')}))}:{'@context':'https://schema.org','@type':id==='privacy'?'WebPage':'VideoGame',name:game.name,url,inLanguage:'en',description:game.desc}
  return `<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${game.desc}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${game.desc}">
<link rel="canonical" href="${url}">
<script type="application/ld+json">${JSON.stringify(schema)}</script>
${styles.join('\n')}
${scripts.join('\n')}
</head>`
 })
 html=html.replace(/(src|href)="(\.\.\/shared\/|shared\/)/g,'$1="../$2').replace(/src="([\w-]+\.js(?:\?v=[\w-]+)?)"/g,'src="../../'+id+'/$1"')
 if(id==='home'){
  html=html.replace('>游戏专题</a>','>Game collections</a>').replace('∞ 星际探险','∞ Expeditions').replace('✦ 追星行动','✦ Star Hunt').replace('15 个世界短片','15 world clips').replace('玩家护照','Player passport').replace('观看吞噬宇宙预告片 · 15 秒','Watch the Pocket Cosmos trailer · 15s')
  html=html.replace('</head>',`<style>
.collections{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0}
.collections a{flex:1 0 auto;text-align:center;font:650 14px system-ui;background:#153243;color:#9af4dd;border:1px solid #34576b;padding:11px 8px;border-radius:13px;text-decoration:none}
.collections a:hover{background:#224b60}
</style></head>`)
  html=html.replace('url("covers/cosmos.webp")','url("../covers/cosmos.webp")').replace('★ POCKET COSMOS','★ FEATURED GAME').replace('<strong>吞噬宇宙</strong>','<strong>Pocket Cosmos</strong>').replace('从一粒星尘到整座城市','From stardust to skyscrapers').replace('立即开玩　▶','Play now ▶')
  const collections=topics.map(t=>'<a href="/en/'+t.slug+'/">'+t.label.replace('&','&amp;')+'</a>').join('')
  html=html.replace('<div id="spot">','<nav class="collections" aria-label="Game collections">'+collections+'</nav>\n  <div id="spot">')
  html=html.replace(/const GAMES = \[[\s\S]+?\n\];/,'const GAMES = '+JSON.stringify(games,null,2)+';').replace('共 <strong','<strong').replace('款游戏','games').replace('游戏中心','Mini Games').replace('迷你游戏合集','Mini Games').replace('href="/privacy.html"','href="privacy.html"').replace('搜索游戏名、英文名或标签','Search games and genres')
 }else if(id==='privacy'){
  html=html.replace(/<body[\s\S]*<\/body>/,read('shared/privacy.en.inc'))
 }else{
  const topic=topics.find(t=>t.ids.includes(id))
  if(topic){
   const links='<nav aria-label="More games" style="margin:12px 0;flex-wrap:wrap;justify-content:center"><a href="/en/guide/'+id+'/">How to play</a><a href="/en/'+topic.slug+'/">'+topic.label.replace('&','&amp;')+'</a></nav>'
   html=html.replace('</main>',links+'\n</main>')
  }
  html=html.replace(/aria-label="[^"]*"(?=><\/canvas>)/g,'aria-label="'+game.desc+'"').replace(/<h1>[^<]+<\/h1>/,'<h1>'+game.name+'</h1>')
 }
 html=html.replace('</head>',attrs(id,true)+'\n</head>')
 fs.mkdirSync('en/'+(folder?id:''),{recursive:true})
 save('en/'+path,html)
 site+='  <url><loc>'+url+'</loc></url>\n'
}
for(const lang of ['es','de','fr'])site+='<url><loc>'+root+lang+'/</loc></url>\n'
save('sitemap.xml',site+'</urlset>')
save('shared/translate.js',`// Generated by scripts/english.cjs
(()=>{
const labels=${JSON.stringify(labels,null,1)}
window.arcadeTranslate=value=>{
 if(typeof value!=='string'||!/[一-鿿]/.test(value))return value
 if(labels[value])return labels[value]
 return value.replace(/打 飞 机|庭 院 防 线|华 容 道|[一-鿿]+/g,s=>labels[s]?' '+labels[s]+' ':s).replace(/，/g,', ').replace(/。/g,'. ').replace(/！/g,'!').replace(/：/g,': ').trim()
}
})()`)

require('./europe.cjs')
require('./guides.cjs')
