const recordRound=(()=>{
 let active=false,played=false
 const game_id=document.currentScript.dataset.game
 const emit=name=>window.gtag?.('event',name,{game_id})
 emit('game_enter')
 return state=>{
  if(state==='reset'){active=false;return}
  if(state==='start'&&!active){
   if(played)emit('game_restart')
   active=played=true;emit('game_start')
  }
  if(state==='end'&&active){active=false;emit('game_end')}
 }
})()
