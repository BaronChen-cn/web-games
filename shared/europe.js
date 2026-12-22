(()=>{
 const query=document.querySelector('input'),cards=[...document.querySelectorAll('article')],tabs=[...document.querySelectorAll('#tabs button')]
 let mode=0
 function load(key){try{return JSON.parse(localStorage.getItem('wg_'+key))||[]}catch{return []}}
 function save(key,v){try{localStorage.setItem('wg_'+key,JSON.stringify(v))}catch{}}
 const fav=new Set(load('favorites'))
 function refresh(){
 const recent=load('recent')
 tabs.forEach((b,i)=>b.classList.toggle('active',mode===i))
 cards.forEach(card=>{
 const id=card.dataset.id
 card.hidden=!card.querySelector('strong').textContent.toLowerCase().includes(query.value.trim().toLowerCase())||(mode===1&&!fav.has(id))||(mode===2&&!recent.includes(id))
 card.style.order=mode===2?recent.indexOf(id):0
 card.querySelector('button').textContent=fav.has(id)?'★':'☆'
 })
 document.querySelector('p').hidden=cards.some(c=>!c.hidden)
 }
 cards.forEach(card=>{
 const id=card.dataset.id
 card.querySelector('button').onclick=()=>{if(!fav.delete(id))fav.add(id);save('favorites',[...fav]);refresh()}
 card.querySelector('a').onclick=()=>save('recent',[id,...load('recent').filter(v=>v!==id)].slice(0,12))
 })
 tabs.forEach((b,i)=>b.onclick=()=>{mode=i;refresh()})
 query.oninput=refresh;window.addEventListener('pageshow',refresh)
})()
