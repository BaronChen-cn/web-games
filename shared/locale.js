(()=>{
 const config=document.currentScript.dataset
 const en=document.documentElement.lang==='en'
 const key=config.page
 const target=config.other
 const origin=location.search?.match(/[?&]from=(es|de|fr)\b/)?.[1]
 const pref=()=>{
  try{return localStorage.getItem('arcade-language')}catch{}
 }
 if(key==='home'&&!en&&location.protocol!=='file:'&&location.pathname==='/'&&!location.search&&
   (pref()==='en'||(!pref()&&!navigator.language.toLowerCase().startsWith('zh')))){
  location.replace(target)
 }
 if(en){
  const translate=window.arcadeTranslate||((value)=>value)
  const update=node=>{
   if(node.nodeType===3){
    if(node.parentElement?.id==="locale-link"||!node.parentElement||node.parentElement.closest('script,style,textarea,[contenteditable]'))return
    const value=translate(node.data)
    if(value!==node.data)node.data=value
   }else if(node.nodeType===1){
    for(const attr of ['aria-label','placeholder','title']){
     if(node.hasAttribute(attr))node.setAttribute(attr,translate(node.getAttribute(attr)))
    }
    for(const child of node.childNodes)update(child)
   }
  }
  new MutationObserver(entries=>{
   for(const record of entries){
    if(record.type==='characterData')update(record.target)
    else for(const node of record.addedNodes)update(node)
   }
  }).observe(document.documentElement,{subtree:true,childList:true,characterData:true})
  for(const method of ['fillText','strokeText','measureText']){
   const original=CanvasRenderingContext2D.prototype[method]
   CanvasRenderingContext2D.prototype[method]=function(value,...args){
    const label=translate(value)
    if(method!=='measureText'&&label!==value&&args.length===2){
     args.push(Math.max(44,String(value).length*(parseFloat(this.font.match(/[\d.]+px/)?.[0])||18)*1.28))
    }
    return original.call(this,label,...args)
   }
  }
 }
 document.addEventListener('DOMContentLoaded',()=>{
  const link=document.createElement('a')
  link.id='locale-link';link.href=target+location.search;link.textContent=en?'中文':'EN'
  link.onclick=()=>{try{localStorage.setItem('arcade-language',en?'zh':'en')}catch{}}
  if(key==='home')document.querySelector('.header-count').append(link)
  else if(document.querySelector('header nav')&&document.body.dataset.id)document.querySelector('header nav').append(link)
  else document.body.append(link)
  if(key==='home'||key==='privacy')return
  if(origin&&en){
   for(const a of document.querySelectorAll('a[href="../index.html"],a[href="../"]'))a.href='../../'+origin+'/'
  }
  const lang=en?'en':'zh'
  const emit=(name,detail={})=>window.gtag?.('event',name,{game_id:key,site_lang:lang,portal_lang:['es','de','fr'].includes(origin)?origin:lang,...detail})
  emit('arcade_view')
  function engage(e){
   if(e.target.closest?.('a,#sound,#pause,#restart,#club-open,.club')||e.type==='keydown'&&['Tab','Escape','Shift','Meta','Control','Alt'].includes(e.key))return
   document.removeEventListener('pointerdown',engage,true)
   document.removeEventListener('keydown',engage,true)
   emit('arcade_interaction')
   try{
    const today=Math.floor(Date.now()/86400000)
    const id='wg_cohort_'+key,first=Number(localStorage.getItem(id))
    if(!first){
     localStorage.setItem(id,today)
     localStorage.setItem(id+'_source',lang+'|'+(origin||lang))
     emit('arcade_first',{cohort_day:today})
    }
    else if([1,7].includes(today-first)&&localStorage.getItem(id+'_last')!==String(today)){
     const [site,portal]=(localStorage.getItem(id+'_source')||'').split('|')
     localStorage.setItem(id+'_last',today)
     emit('arcade_return_d'+(today-first),{
      cohort_day:first,
      site_lang:['zh','en'].includes(site)?site:lang,
      portal_lang:['zh','en','de','fr','es'].includes(portal)?portal:origin||lang
     })
    }
   }catch{}
  }
  document.addEventListener('pointerdown',engage,true)
  document.addEventListener('keydown',engage,true)
 })
})()
