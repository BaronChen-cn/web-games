const fs=require('node:fs')
const names=fs.readFileSync('shared/europe.txt','utf8').trim().split('\n').map(s=>s.split('|'))
const ids=fs.readFileSync('shared/english.txt','utf8').trim().split('\n').map(s=>s.split('|')[0])
if(ids.length!==names.length)throw Error('Incomplete translation')
const nav='<nav class="regions"><a href="../index.html">中文</a> <a href="../en/">English</a> <a href="../es/">Español</a> <a href="../de/">Deutsch</a> <a href="../fr/">Français</a></nav>'
const rows=[
 ['es','Juegos gratis','Buscar juegos','Jugar en inglés','Favoritos','Todos','Recientes','Sin resultados'],
 ['de','Kostenlose Spiele','Spiele suchen','Auf Englisch spielen','Favoriten','Alle','Zuletzt gespielt','Keine Ergebnisse'],
 ['fr','Jeux gratuits','Chercher un jeu','Jouer en anglais','Favoris','Tous','Jeux récents','Aucun résultat']]
for(const [j,[lang,title,search,play,fav,all,recent,empty]] of rows.entries()){
 fs.mkdirSync(lang,{recursive:true})
 const cards=names.map((n,i)=>`<article data-id="${ids[i]}"><a href="../en/${ids[i]}/?from=${lang}"><img loading="lazy" src="../covers/${ids[i]}.webp" alt=""><strong>${n[j]}</strong><small>${play} ↗</small></a><button aria-label="${fav}">☆</button></article>`).join('\n')
 fs.writeFileSync(lang+'/index.html',`<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${ids.length} ${title} | Mini Games</title>
<link rel="canonical" href="https://play.mini-games.win/${lang}/">
<link href="../shared/europe.css" rel="stylesheet">
<script async src="https://www.googletagmanager.com/gtag/js?id=G-X9Q3GDPLZC"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-X9Q3GDPLZC')</script>
</head><body>${nav}<h1>${title}</h1><a href="/${lang}/pocket-cosmos/" style="color:#8af7dd;padding:12px 0">✦ Pocket Cosmos · 150 ${["niveles","Level","niveaux"][j]} →</a><input type="search" placeholder="${search}" aria-label="${search}">
<nav id="tabs"><button>${all}</button><button>${fav}</button><button>${recent}</button></nav><p hidden>${empty}</p><main>${cards}</main><script src="../shared/europe.js"></script></body></html>`)
}
