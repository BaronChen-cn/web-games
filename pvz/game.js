const $ = id=>document.getElementById(id);
// ===================== CARD UI =====================
function buildCardPanel(){
  const panel = document.getElementById('card-panel');
  panel.innerHTML = '';
  PLANT_DEFS.forEach(def=>{
    const card = document.createElement('button');
    card.title=def.desc;
    card.className = 'plant-card';
    card.id = 'card-'+def.id;
    card.innerHTML = `
      <canvas class="card-canvas" id="cardcanvas-${def.id}" width="50" height="46"></canvas>
      <div class="card-name">${def.name}</div>
      <div class="card-cost">☀${def.cost}</div>
      <div class="card-cd-overlay"></div>
      <div class="card-cd" id="cdbar-${def.id}" style="width:100%"></div>
    `;
    card.addEventListener('click',()=>onCardClick(def.id));
    panel.appendChild(card);
    // Draw icon
    drawCardIcon(def.id);
  });
}

function drawCardIcon(id){
  const c = document.getElementById('cardcanvas-'+id);
  if(!c) return;
  const cx = c.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const w=50, h=46;
  c.width  = w * dpr;
  c.height = h * dpr;
  cx.scale(dpr, dpr);
  cx.clearRect(0,0,w,h);
  drawPlantIcon(cx,id,w/2,h/2,18);
}

function updateCardUI(){
  PLANT_DEFS.forEach(def=>{
    const card = document.getElementById('card-'+def.id);
    if(!card) return;
    const pct = cardCooldowns[def.id]/def.cd;
    const cdbar = document.getElementById('cdbar-'+def.id);
    const overlay = card.querySelector('.card-cd-overlay');
    if(pct>0){
      overlay.textContent=Math.ceil(cardCooldowns[def.id])+'s';
      card.classList.add('cooling','disabled');
      if(cdbar) cdbar.style.width=(pct*100)+'%';
      if(overlay) overlay.style.display='block';
    } else {
      card.classList.remove('cooling');
      const def2 = PLANT_DEFS.find(d=>d.id===def.id);
      if(sun >= def2.cost){
        card.classList.remove('disabled');
      } else {
        card.classList.add('disabled');
      }
      if(cdbar) cdbar.style.width='0%';
      if(overlay) overlay.style.display='none';
    }
    if(selectedCard===def.id) card.classList.add('selected');
    else card.classList.remove('selected');
  });
}

function onCardClick(id){
  if(gameState!=='playing') return;
  const def = PLANT_DEFS.find(d=>d.id===id);
  if(cardCooldowns[id]>0) return addNotif('卡片冷却中');
  if(sun<def.cost) return addNotif('还差 '+(def.cost-sun)+' 阳光','#ffda67');
  selectedCard = (selectedCard===id) ? null : id;
}

// ===================== INPUT =====================
canvas.addEventListener('click', e=>{
  if(gameState!=='playing') return;
  const rect = canvas.getBoundingClientRect();
  // Use logical W/H (not canvas.width which is scaled by dpr)
  const scaleX = W / rect.width;
  const scaleY = H / rect.height;
  const cx = (e.clientX-rect.left)*scaleX;
  const cy = (e.clientY-rect.top)*scaleY;

  // Check sun drops
  let collected = false;
  sunDrops.forEach(s=>{
    if(s.dead) return;
    const dx=cx-s.x,dy=cy-s.y;
    if(Math.sqrt(dx*dx+dy*dy)<22){
      sun+=s.amount;
      s.dead=true;
      collected=true;
      updateSunUI();
    }
  });
  if(collected) return;

  // Plant placement
  if(selectedCard){
    const cell = xyToCell(cx,cy);
    if(cell.row<0||cell.row>=ROWS||cell.col<0||cell.col>=COLS) return;
    if(selectedCard==='dig'){
      grid[cell.row][cell.col]=null;
      selectedCard=null;
      return;
    }
    if(grid[cell.row][cell.col]!==null) return addNotif('这里已有植物');
    const def = PLANT_DEFS.find(d=>d.id===selectedCard);
    if(sun<def.cost) return;
    if(cardCooldowns[selectedCard]>0) return;
    sun -= def.cost;
    cardCooldowns[selectedCard] = def.cd;
    const plant = createPlant(selectedCard,cell.row,cell.col);
    grid[cell.row][cell.col] = plant;
    selectedCard = null;
    updateSunUI();
  }
});

// ===================== HUD =====================
function updateSunUI(){
  document.getElementById('sun-count').textContent = sun;
}

function updateLivesUI(){
  const lives_div = document.getElementById('lives');
  lives_div.innerHTML = '';
  for(let i=0;i<3;i++){
    const sp = document.createElement('span');
    sp.className='life-icon';
    sp.textContent=i<lives?'❤':'🖤';
    lives_div.appendChild(sp);
  }
}

function updateWaveUI(){
  const totalWaves = LEVELS[currentLevel].waves.length;
  const wave=LEVELS[currentLevel].waves[currentWave];
  const count=wave.reduce((sum,g)=>sum+g.count,0);
  const remaining=waveSpawnQueue.length+zombies.length;
  const cleared=waveActive ? 1-remaining/count : 0;
  $('wave-bar').style.width=(currentWave+cleared)*100/totalWaves+'%';
  $('wave-label').textContent=waveActive ? '第 '+(currentWave+1)+' / '+totalWaves+' 波 · 剩 '+remaining : '准备 '+Math.ceil(preparation/1000)+' 秒';
  $('level-info').textContent='第 '+(currentLevel+1)+' 关';
  $('points').textContent=score+' 分';
  $('dig').classList.toggle('active',selectedCard==='dig');
  const card=PLANT_DEFS.find(p=>p.id===selectedCard);
  $('hint').textContent=card ? card.name+' · '+card.desc+' · 点击空地种植' :
    selectedCard==='dig' ? '选择要移除的植物，阳光不返还' : '点击阳光收集 · 选卡后点击草地种植';
}

let mouseX=-1,mouseY=-1;
canvas.addEventListener('mouseleave',()=>{mouseX=mouseY=-1});
canvas.addEventListener('mousemove',e=>{
  const rect=canvas.getBoundingClientRect();
  mouseX=(e.clientX-rect.left)*(W/rect.width);
  mouseY=(e.clientY-rect.top)*(H/rect.height);
});

// ===================== GAME LOOP =====================
function gameLoop(ts){
  if(lastTime===0) lastTime=ts;
  const dt=Math.min(ts-lastTime,50);
  lastTime=ts;
  if(gameState==='playing'){
    let remaining=dt*speed;
    while(remaining>0 && gameState==='playing'){
      update(Math.min(remaining,20));
      remaining-=20;
    }
    updateCardUI();
    updateWaveUI();
    draw();
  }
  requestAnimationFrame(gameLoop);
}

// ===================== OVERLAY =====================
function showOverlay(type){
  const ov=document.getElementById('overlay');
  $('app').inert=true;
  ov.style.display='flex';
  ov.innerHTML='';

  if(type==='menu'){
    renderMenu(ov);
  } else if(type==='paused'){
    ov.innerHTML='<h1>战斗暂停</h1><p>第 '+(currentLevel+1)+' 关 · '+score+' 分</p><button class="btn" id="resume">继续战斗</button><button id="retry">重开本关</button>';
    $('resume').onclick=togglePause;
    $('retry').onclick=startLevel;
  } else if(type==='win'){
    ov.innerHTML=`
      <h1 style="color:#f5e200">通关！</h1>
      <p>最终关防守成功！ ${"★".repeat(lives)}<br>得分：${score}</p>
      <button class="btn" id="restartBtn">再玩一次</button>
      <div id="ad-wrap">
        <ins class="adsbygoogle" style="display:block" data-ad-client="ca-pub-4328689115224962" data-ad-slot="7765106927" data-ad-format="auto" data-full-width-responsive="true"></ins>
      </div>
    `;
    document.getElementById('restartBtn').onclick=()=>{currentLevel=0;startGame();};
    try{(adsbygoogle=window.adsbygoogle||[]).push({});}catch(e){}
  } else if(type==='levelwin'){
    ov.innerHTML=`
      <h1>关卡完成！</h1>
      <p>第${currentLevel+1}关通过！ ${"★".repeat(lives)}<br>得分：${score}</p>
      <button class="btn" id="nextBtn">下一关</button>
    `;
    document.getElementById('nextBtn').onclick=()=>{ checkpoint=score; currentLevel++; startLevel(); };
  } else if(type==='lose'){
    ov.innerHTML=`
      <h1 style="color:#ff4444">游戏结束</h1>
      <p>僵尸攻破了你的防线！<br>得分：${score}</p>
      <button class="btn" id="retryBtn">重试本关</button>
      <button class="btn btn-red" id="menuBtn" style="margin-top:8px">返回菜单</button>
      <div id="ad-wrap">
        <ins class="adsbygoogle" style="display:block" data-ad-client="ca-pub-4328689115224962" data-ad-slot="7765106927" data-ad-format="auto" data-full-width-responsive="true"></ins>
      </div>
    `;
    document.getElementById('retryBtn').onclick=startLevel;
    document.getElementById('menuBtn').onclick=()=>{currentLevel=0;gameState='menu';showOverlay('menu');};
    try{(adsbygoogle=window.adsbygoogle||[]).push({});}catch(e){}
  }
  if(type!=='menu' && type!=='lose'){
    const back=document.createElement('button');
    back.textContent='返回选关';
    back.onclick=()=>{gameState='menu';showOverlay('menu')};
    ov.append(back);
  }
}

function hideOverlay(){
  $('app').inert=false;
  document.getElementById('overlay').style.display='none';
}

function startGame(index=0){
  currentLevel=index;
  checkpoint=0;
  startLevel();
}

function startLevel(){
  hideOverlay();
  gameState='playing';
  lives=3;
  sun=300;
  score=checkpoint;
  lastTime=0;
  initGrid();
  zombies=[];
  bullets=[];
  sunDrops=[];
  particles=[];
  explosions=[];
  notifications=[];
  sunDropTimer=0;
  sunDropInterval=3500;
  waveActive=false;
  preparation=5000;
  waveSpawnQueue=[];
  currentWave=0;
  selectedCard=null;

  // Reset card cooldowns
  PLANT_DEFS.forEach(p=>{cardCooldowns[p.id]=0;});

  updateSunUI();
  updateLivesUI();
  updateWaveUI();

  updateCardUI();
  addNotif(`第${currentLevel+1}关开始！`,'#39ff14');
}
const saveKey='pvz-stars-v1';
let results=LEVELS.map(()=>0);
try{
  const saved=JSON.parse(localStorage.getItem(saveKey));
  results=results.map((_,i)=>[1,2,3].includes(saved?.[i])?saved[i]:0);
}catch{}

function saveResult(){
  results[currentLevel]=Math.max(results[currentLevel],lives);
  try{localStorage.setItem(saveKey,JSON.stringify(results))}catch{}
}

function renderMenu(ov){
  const next=Math.max(0,results.indexOf(0));
  ov.innerHTML=`
    <div class="eyebrow">庭 院 防 线　 /　 ${results.reduce((a,b)=>a+b,0)} ★ 18</div>
    <h1>植物大战僵尸</h1>
    <p>点击阳光收集能量，选卡后点击草地种植。<br>守住三颗心，赢得三星。</p>
    <div id="stages"></div>
    <button class="btn" id="startBtn">${next?'继续第 '+(next+1)+' 关':'开始游戏'}　›</button>`;
  LEVELS.forEach((level,i)=>{
    const button=document.createElement('button');
    button.innerHTML=`第 ${i+1} 关 <small>${level.waves.length} 波</small><b>${'★'.repeat(results[i])+'☆'.repeat(3-results[i])}</b>`;
    button.onclick=()=>startGame(i);
    $('stages').append(button);
  });
  $('startBtn').onclick=()=>startGame(next);
}

function togglePause(){
  if(gameState==='playing'){
    gameState='paused';
    showOverlay('paused');
  }else if(gameState==='paused'){
    lastTime=0;
    gameState='playing';
    hideOverlay();
  }
}
$('pause').onclick=togglePause;
$('speed').onclick=()=>{
  speed=speed===1?2:1;
  $('speed').textContent=speed+'×';
};
$('dig').onclick=()=>{selectedCard=selectedCard==='dig'?null:'dig'};
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&gameState==='playing')togglePause();
});
document.addEventListener('keydown',e=>{
  if(e.repeat||e.altKey||e.metaKey||e.ctrlKey)return;
  if(e.key==='Escape')togglePause();
  if(gameState!=='playing')return;
  if(/^[1-6]$/.test(e.key))onCardClick(PLANT_DEFS[Number(e.key)-1].id);
  if(e.key.toLowerCase()==='x')$('dig').click();
});
window.addEventListener('resize',resize);
initGrid();
resize();
buildCardPanel();
showOverlay('menu');
requestAnimationFrame(gameLoop);
