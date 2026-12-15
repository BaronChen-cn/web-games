// ===================== STATE =====================
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');


let gameState = 'menu'; // menu, playing, paused, win, lose
let sun = 300;
let lives = 3;
let currentLevel = 0;
let currentWave = 0;
let selectedCard = null;
let score = 0;

// Game objects
let grid = []; // grid[row][col] = plant or null
let zombies = [];
let bullets = [];
let sunDrops = [];
let particles = [];
let explosions = [];
let notifications = [];

// Timers
let lastTime = 0;
let sunDropTimer = 0;
let sunDropInterval = 3500; // ms
let preparation = 0;
let speed = 1;
let checkpoint = 0;
let waveActive = false;
let waveSpawnQueue = [];
let waveSpawnTimer = 0;
function initGrid(){
  grid = [];
  for(let r=0;r<ROWS;r++){
    grid[r]=[];
    for(let c=0;c<COLS;c++) grid[r][c]=null;
  }
}

function cellToXY(row,col){
  return { x: col*CELL + CELL/2, y: row*CELL + CELL/2 };
}

function xyToCell(x,y){
  return { col: Math.floor(x/CELL), row: Math.floor(y/CELL) };
}

// ===================== PLANTS =====================
let plantIdCounter = 0;
let cardCooldowns = {}; // id -> remaining seconds

PLANT_DEFS.forEach(p=>{ cardCooldowns[p.id]=0; });

function createPlant(type,row,col){
  const def = PLANT_DEFS.find(d=>d.id===type);
  const pos = cellToXY(row,col);
  return {
    id: plantIdCounter++,
    type,
    row, col,
    x: pos.x, y: pos.y,
    hp: def.hp,
    maxHp: def.hp,
    shootTimer: 0,
    sunTimer: 0,
    explodeTimer: type==='cherry' ? 2000 : -1,
    exploded: false,
    anim: 0, // animation tick
  };
}

function getShootInterval(type){
  if(type==='peashooter') return 1500;
  if(type==='iceshooter') return 1600;
  if(type==='twinsun') return 1400;
  return 9999999;
}

function plantHasFiringRow(plant){
  return ['peashooter','iceshooter','twinsun'].includes(plant.type);
}

function getZombiesInRow(row){
  return zombies.filter(z=>z.row===row && !z.dead);
}

// ===================== ZOMBIES =====================
let zombieIdCounter = 0;

function createZombie(type, row){
  const def = ZOMBIE_DEFS[type];
  return {
    id: zombieIdCounter++,
    type,
    row,
    x: W + CELL, // start off-screen right
    y: row*CELL + CELL/2,
    hp: def.hp,
    maxHp: def.hp,
    armorHp: def.armor,
    maxArmorHp: def.armor,
    speed: def.speed * (0.8 + Math.random()*0.4),
    dmg: def.dmg,
    eating: false,
    eatTimer: 0,
    walkAnim: 0,
    dead: false,
    hasJumped: false, // for jumper
    jumping: false,
    jumpTimer: 0,
    slowTimer: 0, // ice slowdown
    scoreValue: def.score,
  };
}

// ===================== BULLETS =====================
let bulletIdCounter = 0;

function createBullet(plant, targetRow){
  const isIce = plant.type==='iceshooter';
  const isTwin = plant.type==='twinsun';
  const bullets_to_create = [];
  const base = {
    id: bulletIdCounter++,
    x: plant.x + CELL/2,
    row: targetRow,
    speed: 350, // px/s
    dmg: 12,
    ice: isIce,
    dead: false,
  };
  if(isTwin){
    bullets_to_create.push({...base, id:bulletIdCounter++, y: plant.y - 6});
    bullets_to_create.push({...base, y: plant.y + 6});
  } else {
    bullets_to_create.push({...base, y: plant.y});
  }
  return bullets_to_create;
}

// ===================== SUN DROPS =====================
let sunDropIdCounter = 0;

function createSunDrop(x, y, fromSunflower){
  return {
    id: sunDropIdCounter++,
    x,
    y: fromSunflower ? y - CELL*0.3 : -20,
    targetY: fromSunflower ? y + CELL*0.4 : y,
    dead: false,
    timer: 0,
    lifetime: 7000,
    rot: 0,
    fromSunflower,
    amount: 25,
    falling: true,
  };
}

// ===================== PARTICLES =====================
function createExplosion(cx, cy){
  for(const z of zombies){
    if(z.dead || Math.abs(z.x-cx)>1.5*CELL || Math.abs(z.y-cy)>1.5*CELL) continue;
    z.hp -= 90;
    if(z.hp<=0){ z.dead=true; score+=z.scoreValue; }
  }
  // Visual particles
  for(let i=0;i<30;i++){
    const angle=Math.random()*Math.PI*2;
    const spd=60+Math.random()*180;
    particles.push({
      x:cx, y:cy,
      vx:Math.cos(angle)*spd, vy:Math.sin(angle)*spd,
      life:1, maxLife:0.8+Math.random()*0.4,
      color: Math.random()<0.5 ? '#ff4400' : '#ffaa00',
      size: 3+Math.random()*5,
      dead:false,
    });
  }
  explosions.push({x:cx,y:cy,r:0,maxR:CELL*1.8,life:1,dead:false});
}

// ===================== NOTIFICATIONS =====================
function addNotif(text,color='#39ff14'){
  notifications.push({text,color,y:H/2-40,life:2,maxLife:2,dead:false});
}

// ===================== WAVE SYSTEM =====================
function startWave(waveIdx){
  currentWave = waveIdx;
  waveActive = true;
  waveSpawnQueue = [];
  const waveDef = LEVELS[currentLevel].waves[waveIdx];
  // Build spawn queue
  let t = 500;
  waveDef.forEach(group=>{
    for(let i=0;i<group.count;i++){
      const row = Math.floor(Math.random()*ROWS);
      waveSpawnQueue.push({type:group.type, row, time:t});
      t += group.interval + (Math.random()-0.5)*500;
    }
  });
  waveSpawnQueue.sort((a,b)=>a.time-b.time);
  waveSpawnTimer = 0;
  if(waveIdx === LEVELS[currentLevel].waves.length-1){
    addNotif('最后一波！坚持住！','#ff4444');
  } else {
    addNotif(`第${waveIdx+1}波僵尸来袭！`,'#ffdd00');
  }
}

function update(dt){
  if(gameState!=='playing') return;

  // Sun drop timer
  sunDropTimer += dt;
  if(sunDropTimer >= sunDropInterval){
    sunDropTimer=0;
    sunDropInterval=5000+Math.random()*3000;
    const sx=CELL*0.5+Math.random()*(W-CELL);
    const sy=CELL*0.5+Math.random()*(H-CELL);
    sunDrops.push(createSunDrop(sx,sy,false));
  }

  // Update sun drops
  sunDrops.forEach(s=>{
    if(s.dead) return;
    s.rot+=dt*0.002;
    if(!s.falling) s.timer+=dt;
    if(s.falling){
      s.y+=dt*0.08;
      if(s.y>=s.targetY) { s.y=s.targetY; s.falling=false; }
    } else {
      if(s.timer>=s.lifetime) s.dead=true;
    }
  });
  sunDrops=sunDrops.filter(s=>!s.dead);

  // Update plants
  for(let r=0;r<ROWS;r++){
    for(let c=0;c<COLS;c++){
      const p=grid[r][c];
      if(!p) continue;
      p.anim+=dt;

      // Sunflower produces sun
      if(p.type==='sunflower'){
        p.sunTimer+=dt;
        if(p.sunTimer>=10000){
          p.sunTimer=0;
          sunDrops.push(createSunDrop(p.x,p.y,true));
        }
      }

      // Shooters shoot
      if(plantHasFiringRow(p)){
        const rowZombies=getZombiesInRow(r);
        if(rowZombies.length>0){
          p.shootTimer+=dt;
          const interval=getShootInterval(p.type);
          if(p.shootTimer>=interval){
            p.shootTimer=0;
            const newBullets=createBullet(p,r);
            bullets.push(...newBullets);
          }
        }
      }

      // Cherry bomb countdown
      if(p.type==='cherry' && !p.exploded){
        p.explodeTimer-=dt;
        if(p.explodeTimer<=0){
          p.exploded=true;
          createExplosion(p.x,p.y);
          grid[r][c]=null;
        }
      }

      // Plant death
      if(p.hp<=0){
        grid[r][c]=null;
      }
    }
  }

  // Update bullets
  bullets.forEach(b=>{
    if(b.dead) return;
    b.x+=b.speed*(dt/1000);
    if(b.x>W+20){ b.dead=true; return; }
    // Collision with zombies in same row
    zombies.forEach(z=>{
      if(z.dead||b.dead) return;
      if(z.row!==b.row) return;
      if(Math.abs(b.x-z.x)<CELL*0.35 && Math.abs(b.y-z.y)<CELL*0.4){
        // Hit armor first
        if(z.armorHp>0){
          z.armorHp-=b.dmg;
          if(z.armorHp<0){ z.hp+=z.armorHp; z.armorHp=0; }
        } else {
          z.hp-=b.dmg;
        }
        if(b.ice) z.slowTimer=3000;
        b.dead=true;
        if(z.hp<=0){ z.dead=true; score+=z.scoreValue; }
      }
    });
  });
  bullets=bullets.filter(b=>!b.dead);

  // Update zombies
  zombies.forEach(z=>{
    if(z.dead||lives<=0) return;
    z.slowTimer=Math.max(0,z.slowTimer-dt);
    const speedMult = z.slowTimer>0 ? 0.5 : 1;

    // Jumper logic - check if first plant in row is close
    if(z.type==='jumper'&&!z.hasJumped&&!z.jumping){
      // find first plant in row from right
      for(let c=COLS-1;c>=0;c--){
        const p=grid[z.row]&&grid[z.row][c];
        if(p){
          if(z.x-p.x<CELL*1.2 && z.x>p.x){
            z.jumpFrom=z.x;
            z.jumpTo=p.x-CELL*.65;
            z.jumping=true;
            z.jumpTimer=0;
            z.hasJumped=true;
          }
          break;
        }
      }
    }

    if(z.jumping){
      z.jumpTimer+=dt;
      const dur=600;
      const t2=z.jumpTimer/dur;
      z.x=z.jumpFrom+(z.jumpTo-z.jumpFrom)*Math.min(1,t2);
      z.y=(z.row*CELL+CELL/2)-Math.sin(t2*Math.PI)*CELL*0.8;
      if(z.jumpTimer>=dur){
        z.jumping=false;
        z.y=z.row*CELL+CELL/2;
      }
      return;
    }

    // Normal movement - check for blocking plant
    z.eating=false;
    let blocked=false;
    for(let c=COLS-1;c>=0;c--){
      const p=grid[z.row]&&grid[z.row][c];
      if(!p) continue;
      const px=c*CELL+CELL/2;
      if(z.x>px-CELL*0.3 && z.x<px+CELL*0.6){
        blocked=true;
        z.eating=true;
        // Eat plant
        z.eatTimer+=dt;
        if(z.eatTimer>=800){
          z.eatTimer=0;
          p.hp-=z.dmg*10;
          if(p.hp<=0) grid[z.row][c]=null;
        }
        break;
      }
    }

    if(!blocked){
      z.x-=z.speed*(dt/1000)*speedMult;
      z.walkAnim+=dt*speedMult;
    }

    // Reached left side
    if(z.x<-CELL*0.5){
      z.dead=true;
      lives--;
      updateLivesUI();
      addNotif('僵尸到家了！','#ff4444');
      if(lives<=0){
        gameState='lose';
        showOverlay('lose');
      }
    }
  });
  zombies=zombies.filter(z=>!z.dead);

  if(lives<=0) return;
  // Update particles
  particles.forEach(p=>{
    p.life-=dt/1000;
    p.x+=p.vx*(dt/1000);
    p.y+=p.vy*(dt/1000);
    p.vy+=100*(dt/1000);
    if(p.life<=0) p.dead=true;
  });
  particles=particles.filter(p=>!p.dead);
  explosions.forEach(e=>{
    e.r+=CELL*3*(dt/1000);
    e.life-=dt/1000;
    if(e.r>=e.maxR||e.life<=0) e.dead=true;
  });
  explosions=explosions.filter(e=>!e.dead);

  // Notifications
  notifications.forEach(n=>{
    n.life-=dt/1000;
    n.y-=30*(dt/1000);
    if(n.life<=0) n.dead=true;
  });
  notifications=notifications.filter(n=>!n.dead);

  // Wave system
  if(!waveActive){
    preparation-=dt;
    if(preparation<=0) startWave(currentWave);
  } else {
    waveSpawnTimer+=dt;
    // Spawn queued zombies
    while(waveSpawnQueue.length>0&&waveSpawnTimer>=waveSpawnQueue[0].time){
      const spawn=waveSpawnQueue.shift();
      zombies.push(createZombie(spawn.type,spawn.row));
    }
    // Wave ends when all spawned and all dead
    if(waveSpawnQueue.length===0&&zombies.length===0){
      if(currentWave===LEVELS[currentLevel].waves.length-1){
        gameState=currentLevel===LEVELS.length-1?'win':'levelwin';
        saveResult();
        showOverlay(gameState);
      } else {
        currentWave++;
        waveActive=false;
        preparation=3500;
        addNotif('防守成功，准备下一波');
      }
    }
  }

  for(const {id} of PLANT_DEFS){
    cardCooldowns[id]=Math.max(0,cardCooldowns[id]-dt/1000);
  }
}

