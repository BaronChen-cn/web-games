function resize(){
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  canvas.width = W*dpr;
  canvas.height = H*dpr;
  ctx.scale(dpr,dpr);
  draw();
}

// ===================== DRAWING =====================
function drawBackground(){
  // Sun glow at top-right corner
  const sunGlow=ctx.createRadialGradient(W,0,0,W,0,CELL*2.5);
  sunGlow.addColorStop(0,'rgba(255,240,100,0.12)');
  sunGlow.addColorStop(1,'rgba(255,240,100,0)');
  ctx.fillStyle=sunGlow;
  ctx.fillRect(0,0,W,H);

  // Row stripes
  for(let r=0;r<ROWS;r++){
    ctx.fillStyle = r%2===0 ? '#0b2108' : '#0f2b0c';
    ctx.fillRect(0,r*CELL,W,CELL);

    // Subtle grass texture per cell
    ctx.save();
    ctx.strokeStyle='rgba(50,180,30,0.18)';
    ctx.lineWidth=1;
    ctx.lineCap='round';
    for(let c=0;c<COLS;c++){
      const baseX=c*CELL;
      const baseY=(r+1)*CELL;
      // 4–5 random-looking but deterministic grass blades per cell
      for(let g=0;g<5;g++){
        const bx=baseX+CELL*((g*17+c*7+r*13)%100)/100;
        const h2=CELL*0.12+CELL*0.08*((g+c+r)%3)/2;
        ctx.beginPath();
        ctx.moveTo(bx,baseY);
        ctx.quadraticCurveTo(bx+CELL*0.03*(((g+c)%3)-1),baseY-h2*0.5,bx+CELL*0.02*(((g+r)%3)-1),baseY-h2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // Grid lines — slightly more visible
  ctx.lineWidth=1;
  for(let c=0;c<=COLS;c++){
    ctx.strokeStyle='rgba(80,200,60,0.1)';
    ctx.beginPath();ctx.moveTo(c*CELL,0);ctx.lineTo(c*CELL,H);ctx.stroke();
  }
  for(let r=0;r<=ROWS;r++){
    ctx.strokeStyle= r===0||r===ROWS ? 'rgba(80,200,60,0.22)' : 'rgba(80,200,60,0.1)';
    ctx.beginPath();ctx.moveTo(0,r*CELL);ctx.lineTo(W,r*CELL);ctx.stroke();
  }

  // Left "danger zone" — stone path appearance
  const stoneW=CELL*0.55;
  ctx.fillStyle='rgba(180,30,30,0.07)';
  ctx.fillRect(0,0,stoneW,H);
  // Draw grey stone tiles
  ctx.save();
  for(let r=0;r<ROWS;r++){
    const sx=CELL*0.04, sy=r*CELL+CELL*0.06;
    const sw=stoneW-CELL*0.08, sh=CELL-CELL*0.12;
    const stg=ctx.createLinearGradient(sx,sy,sx+sw,sy+sh);
    stg.addColorStop(0,'rgba(90,100,90,0.35)');
    stg.addColorStop(1,'rgba(50,60,50,0.2)');
    ctx.fillStyle=stg;
    ctx.beginPath();
    ctx.roundRect(sx,sy,sw,sh,CELL*0.08);
    ctx.fill();
    ctx.strokeStyle='rgba(100,120,100,0.3)';
    ctx.lineWidth=1;
    ctx.beginPath();
    ctx.roundRect(sx,sy,sw,sh,CELL*0.08);
    ctx.stroke();
  }
  ctx.restore();
}

// Plant icons for cards and game
function drawPlantIcon(cx,id,x,y,size){
  cx.save();
  cx.translate(x,y);
  switch(id){

    case 'sunflower': {
      // 12 petals with gradient
      for(let i=0;i<12;i++){
        cx.save();
        cx.rotate(i*Math.PI/6);
        const pg=cx.createRadialGradient(0,-size*0.55,size*0.05,0,-size*0.7,size*0.3);
        pg.addColorStop(0,'#ffe033');
        pg.addColorStop(1,'#e07800');
        cx.fillStyle=pg;
        cx.beginPath();cx.ellipse(0,-size*0.65,size*0.16,size*0.32,0,0,Math.PI*2);cx.fill();
        cx.restore();
      }
      // Center dark ring
      const cg=cx.createRadialGradient(-size*0.1,-size*0.1,0,0,0,size*0.38);
      cg.addColorStop(0,'#7a4200');
      cg.addColorStop(1,'#3d1e00');
      cx.fillStyle=cg;
      cx.beginPath();cx.arc(0,0,size*0.38,0,Math.PI*2);cx.fill();
      // Seed dots
      cx.fillStyle='#c8700a';
      for(let i=0;i<7;i++){
        const a=i*Math.PI*2/7, r=size*0.2;
        cx.beginPath();cx.arc(Math.cos(a)*r,Math.sin(a)*r,size*0.055,0,Math.PI*2);cx.fill();
      }
      cx.fillStyle='#a05000';
      cx.beginPath();cx.arc(0,0,size*0.065,0,Math.PI*2);cx.fill();
      // White eyes
      cx.fillStyle='#fff';
      cx.beginPath();cx.arc(-size*0.1,-size*0.05,size*0.085,0,Math.PI*2);cx.fill();
      cx.beginPath();cx.arc(size*0.1,-size*0.05,size*0.085,0,Math.PI*2);cx.fill();
      // Pupils
      cx.fillStyle='#1a0800';
      cx.beginPath();cx.arc(-size*0.09,-size*0.04,size*0.05,0,Math.PI*2);cx.fill();
      cx.beginPath();cx.arc(size*0.11,-size*0.04,size*0.05,0,Math.PI*2);cx.fill();
      // Pupil highlight
      cx.fillStyle='#fff';
      cx.beginPath();cx.arc(-size*0.075,-size*0.055,size*0.02,0,Math.PI*2);cx.fill();
      cx.beginPath();cx.arc(size*0.125,-size*0.055,size*0.02,0,Math.PI*2);cx.fill();
      // Smile
      cx.strokeStyle='#1a0800';cx.lineWidth=Math.max(1.2,size*0.065);cx.lineCap='round';
      cx.beginPath();cx.arc(0,size*0.02,size*0.15,0.25,Math.PI-0.25);cx.stroke();
      break;
    }

    case 'peashooter': {
      // Stem / base
      const sg=cx.createLinearGradient(-size*0.28,size*0.05,size*0.28,size*0.8);
      sg.addColorStop(0,'#2ad400');
      sg.addColorStop(1,'#0f6600');
      cx.fillStyle=sg;
      cx.beginPath();cx.ellipse(0,size*0.48,size*0.22,size*0.36,0,0,Math.PI*2);cx.fill();
      // Head body gradient
      const hg=cx.createRadialGradient(-size*0.15,-size*0.22,0,0,-size*0.1,size*0.44);
      hg.addColorStop(0,'#66ff44');
      hg.addColorStop(0.5,'#2cd400');
      hg.addColorStop(1,'#0d8000');
      cx.fillStyle=hg;
      cx.beginPath();cx.arc(0,-size*0.08,size*0.44,0,Math.PI*2);cx.fill();
      // Nozzle / mouth tube
      const ng=cx.createLinearGradient(size*0.22,-size*0.22,size*0.22,size*0.04);
      ng.addColorStop(0,'#1a6600');
      ng.addColorStop(1,'#093300');
      cx.fillStyle=ng;
      cx.beginPath();
      cx.roundRect(size*0.24,-size*0.2,size*0.42,size*0.24,size*0.06);
      cx.fill();
      // Nozzle opening (dark oval)
      cx.fillStyle='#001800';
      cx.beginPath();cx.ellipse(size*0.64,-size*0.08,size*0.07,size*0.1,0,0,Math.PI*2);cx.fill();
      // Highlight on head
      cx.fillStyle='rgba(255,255,255,0.18)';
      cx.beginPath();cx.ellipse(-size*0.1,-size*0.26,size*0.2,size*0.12,Math.PI*0.3,0,Math.PI*2);cx.fill();
      // Eye white
      cx.fillStyle='#fff';
      cx.beginPath();cx.arc(-size*0.14,-size*0.14,size*0.1,0,Math.PI*2);cx.fill();
      // Pupil
      cx.fillStyle='#001800';
      cx.beginPath();cx.arc(-size*0.12,-size*0.13,size*0.065,0,Math.PI*2);cx.fill();
      // Pupil highlight
      cx.fillStyle='#fff';
      cx.beginPath();cx.arc(-size*0.1,-size*0.155,size*0.025,0,Math.PI*2);cx.fill();
      break;
    }

    case 'wallnut': {
      // Outer nut — gradient for 3D
      const wg=cx.createRadialGradient(-size*0.18,-size*0.2,size*0.05,0,0,size*0.56);
      wg.addColorStop(0,'#e8a840');
      wg.addColorStop(0.5,'#c07818');
      wg.addColorStop(1,'#6b3800');
      cx.fillStyle=wg;
      cx.beginPath();cx.arc(0,0,size*0.56,0,Math.PI*2);cx.fill();
      // Shadow lower-right
      cx.fillStyle='rgba(50,20,0,0.3)';
      cx.beginPath();cx.arc(size*0.1,size*0.12,size*0.44,0,Math.PI*2);cx.fill();
      // Nut texture lines
      cx.strokeStyle='rgba(100,50,0,0.5)';cx.lineWidth=Math.max(1,size*0.055);cx.lineCap='round';
      cx.beginPath();cx.moveTo(-size*0.3,-size*0.25);cx.quadraticCurveTo(0,-size*0.45,size*0.28,-size*0.15);cx.stroke();
      cx.beginPath();cx.moveTo(-size*0.35,size*0.05);cx.quadraticCurveTo(0,size*0.3,size*0.3,size*0.1);cx.stroke();
      // Eyes — droopy/worried
      cx.fillStyle='#fff';
      cx.beginPath();cx.ellipse(-size*0.17,-size*0.1,size*0.12,size*0.09,0.3,0,Math.PI*2);cx.fill();
      cx.beginPath();cx.ellipse(size*0.17,-size*0.1,size*0.12,size*0.09,-0.3,0,Math.PI*2);cx.fill();
      // Droopy eyelid
      cx.fillStyle='rgba(140,80,0,0.5)';
      cx.beginPath();cx.ellipse(-size*0.17,-size*0.14,size*0.12,size*0.06,0.3,Math.PI,Math.PI*2);cx.fill();
      cx.beginPath();cx.ellipse(size*0.17,-size*0.14,size*0.12,size*0.06,-0.3,Math.PI,Math.PI*2);cx.fill();
      // Pupils
      cx.fillStyle='#2a1000';
      cx.beginPath();cx.arc(-size*0.17,-size*0.1,size*0.055,0,Math.PI*2);cx.fill();
      cx.beginPath();cx.arc(size*0.17,-size*0.1,size*0.055,0,Math.PI*2);cx.fill();
      // Slight frown
      cx.strokeStyle='#5a2800';cx.lineWidth=Math.max(1.2,size*0.06);cx.lineCap='round';
      cx.beginPath();cx.arc(0,size*0.18,size*0.18,Math.PI+0.3,Math.PI*2-0.3);cx.stroke();
      break;
    }

    case 'iceshooter': {
      // Stem
      const isg=cx.createLinearGradient(-size*0.24,size*0.1,size*0.24,size*0.8);
      isg.addColorStop(0,'#0090b8');
      isg.addColorStop(1,'#003d55');
      cx.fillStyle=isg;
      cx.beginPath();cx.ellipse(0,size*0.48,size*0.22,size*0.36,0,0,Math.PI*2);cx.fill();
      // Head
      const ihg=cx.createRadialGradient(-size*0.15,-size*0.22,0,0,-size*0.1,size*0.44);
      ihg.addColorStop(0,'#aaeeff');
      ihg.addColorStop(0.45,'#00b8e0');
      ihg.addColorStop(1,'#004466');
      cx.fillStyle=ihg;
      cx.beginPath();cx.arc(0,-size*0.08,size*0.44,0,Math.PI*2);cx.fill();
      // Nozzle tube
      const ing=cx.createLinearGradient(size*0.22,-size*0.22,size*0.22,size*0.04);
      ing.addColorStop(0,'#005577');
      ing.addColorStop(1,'#002233');
      cx.fillStyle=ing;
      cx.beginPath();
      cx.roundRect(size*0.24,-size*0.2,size*0.42,size*0.24,size*0.06);
      cx.fill();
      // Ice crystal accent near nozzle (small star spikes)
      cx.strokeStyle='rgba(180,240,255,0.8)';cx.lineWidth=Math.max(1,size*0.05);cx.lineCap='round';
      const crystalX=size*0.58, crystalY=-size*0.26;
      for(let a=0;a<6;a++){
        const ang=a*Math.PI/3;
        cx.beginPath();
        cx.moveTo(crystalX,crystalY);
        cx.lineTo(crystalX+Math.cos(ang)*size*0.1,crystalY+Math.sin(ang)*size*0.1);
        cx.stroke();
      }
      // Nozzle opening
      cx.fillStyle='#001a2a';
      cx.beginPath();cx.ellipse(size*0.64,-size*0.08,size*0.07,size*0.1,0,0,Math.PI*2);cx.fill();
      // Highlight
      cx.fillStyle='rgba(255,255,255,0.22)';
      cx.beginPath();cx.ellipse(-size*0.1,-size*0.26,size*0.2,size*0.12,Math.PI*0.3,0,Math.PI*2);cx.fill();
      // Eye white
      cx.fillStyle='#fff';
      cx.beginPath();cx.arc(-size*0.14,-size*0.14,size*0.1,0,Math.PI*2);cx.fill();
      // Cyan pupil
      cx.fillStyle='#007aaa';
      cx.beginPath();cx.arc(-size*0.12,-size*0.13,size*0.065,0,Math.PI*2);cx.fill();
      cx.fillStyle='#fff';
      cx.beginPath();cx.arc(-size*0.1,-size*0.155,size*0.025,0,Math.PI*2);cx.fill();
      break;
    }

    case 'cherry': {
      // Left cherry
      const lcg=cx.createRadialGradient(-size*0.28,-size*0.05,size*0.04,-size*0.22,size*0.08,size*0.38);
      lcg.addColorStop(0,'#ff8888');
      lcg.addColorStop(0.4,'#ee1111');
      lcg.addColorStop(1,'#7a0000');
      cx.fillStyle=lcg;
      cx.beginPath();cx.arc(-size*0.24,size*0.1,size*0.36,0,Math.PI*2);cx.fill();
      // Left cherry specular
      cx.fillStyle='rgba(255,255,255,0.45)';
      cx.beginPath();cx.ellipse(-size*0.34,-size*0.04,size*0.1,size*0.07,-0.5,0,Math.PI*2);cx.fill();
      // Left cherry angry face
      cx.strokeStyle='#4a0000';cx.lineWidth=Math.max(1,size*0.055);cx.lineCap='round';
      cx.beginPath();cx.moveTo(-size*0.38,size*0.0);cx.lineTo(-size*0.24,size*0.05);cx.stroke(); // left brow
      cx.fillStyle='#1a0000';
      cx.beginPath();cx.arc(-size*0.28,size*0.12,size*0.05,0,Math.PI*2);cx.fill();
      cx.beginPath();cx.arc(-size*0.14,size*0.12,size*0.05,0,Math.PI*2);cx.fill();
      cx.strokeStyle='#4a0000';
      cx.beginPath();cx.arc(-size*0.21,size*0.26,size*0.1,Math.PI+0.4,Math.PI*2-0.4);cx.stroke(); // scowl

      // Right cherry
      const rcg=cx.createRadialGradient(size*0.16,-size*0.05,size*0.04,size*0.22,size*0.08,size*0.38);
      rcg.addColorStop(0,'#ff8888');
      rcg.addColorStop(0.4,'#ee1111');
      rcg.addColorStop(1,'#7a0000');
      cx.fillStyle=rcg;
      cx.beginPath();cx.arc(size*0.24,size*0.1,size*0.36,0,Math.PI*2);cx.fill();
      // Right cherry specular
      cx.fillStyle='rgba(255,255,255,0.45)';
      cx.beginPath();cx.ellipse(size*0.14,-size*0.04,size*0.1,size*0.07,-0.5,0,Math.PI*2);cx.fill();
      // Right cherry angry face
      cx.strokeStyle='#4a0000';cx.lineWidth=Math.max(1,size*0.055);
      cx.beginPath();cx.moveTo(size*0.1,size*0.0);cx.lineTo(size*0.24,size*0.05);cx.stroke();
      cx.beginPath();cx.moveTo(size*0.38,size*0.0);cx.lineTo(size*0.24,size*0.05);cx.stroke();
      cx.fillStyle='#1a0000';
      cx.beginPath();cx.arc(size*0.16,size*0.12,size*0.05,0,Math.PI*2);cx.fill();
      cx.beginPath();cx.arc(size*0.32,size*0.12,size*0.05,0,Math.PI*2);cx.fill();
      cx.strokeStyle='#4a0000';
      cx.beginPath();cx.arc(size*0.24,size*0.26,size*0.1,Math.PI+0.4,Math.PI*2-0.4);cx.stroke();

      // Stems arch
      cx.strokeStyle='#2a7000';cx.lineWidth=Math.max(1.5,size*0.08);cx.lineCap='round';
      cx.beginPath();cx.moveTo(-size*0.24,-size*0.26);cx.lineTo(-size*0.24,-size*0.02);cx.stroke();
      cx.beginPath();cx.moveTo(size*0.24,-size*0.26);cx.lineTo(size*0.24,-size*0.02);cx.stroke();
      cx.beginPath();cx.moveTo(-size*0.24,-size*0.26);cx.quadraticCurveTo(0,-size*0.54,size*0.24,-size*0.26);cx.stroke();
      // Fuse spark glow
      cx.save();
      cx.shadowColor='#ffcc00';cx.shadowBlur=8;
      cx.fillStyle='#ffe033';
      cx.beginPath();cx.arc(0,-size*0.56,size*0.08,0,Math.PI*2);cx.fill();
      cx.restore();
      break;
    }

    case 'twinsun': {
      // Two smaller sunflowers side by side
      const sfOffsets=[{ox:-size*0.26,oy:0},{ox:size*0.26,oy:-size*0.06}];
      sfOffsets.forEach(({ox,oy})=>{
        const s2=size*0.6;
        cx.save();cx.translate(ox,oy);
        // 8 petals
        for(let i=0;i<8;i++){
          cx.save();cx.rotate(i*Math.PI/4);
          const pg2=cx.createRadialGradient(0,-s2*0.5,s2*0.04,0,-s2*0.62,s2*0.22);
          pg2.addColorStop(0,'#ffdd33');
          pg2.addColorStop(1,'#e07800');
          cx.fillStyle=pg2;
          cx.beginPath();cx.ellipse(0,-s2*0.6,s2*0.12,s2*0.24,0,0,Math.PI*2);cx.fill();
          cx.restore();
        }
        // Center
        const cg2=cx.createRadialGradient(-s2*0.08,-s2*0.08,0,0,0,s2*0.3);
        cg2.addColorStop(0,'#7a4200');
        cg2.addColorStop(1,'#3d1e00');
        cx.fillStyle=cg2;
        cx.beginPath();cx.arc(0,0,s2*0.3,0,Math.PI*2);cx.fill();
        // seed dots
        cx.fillStyle='#c8700a';
        for(let i=0;i<5;i++){
          const a=i*Math.PI*2/5, r=s2*0.15;
          cx.beginPath();cx.arc(Math.cos(a)*r,Math.sin(a)*r,s2*0.045,0,Math.PI*2);cx.fill();
        }
        // Mini face
        cx.fillStyle='#fff';
        cx.beginPath();cx.arc(-s2*0.08,-s2*0.04,s2*0.07,0,Math.PI*2);cx.fill();
        cx.beginPath();cx.arc(s2*0.08,-s2*0.04,s2*0.07,0,Math.PI*2);cx.fill();
        cx.fillStyle='#1a0800';
        cx.beginPath();cx.arc(-s2*0.07,-s2*0.03,s2*0.04,0,Math.PI*2);cx.fill();
        cx.beginPath();cx.arc(s2*0.09,-s2*0.03,s2*0.04,0,Math.PI*2);cx.fill();
        cx.restore();
      });
      // Stem connecting
      cx.strokeStyle='#1a6600';cx.lineWidth=Math.max(2,size*0.1);cx.lineCap='round';
      cx.beginPath();cx.moveTo(-size*0.26,size*0.28);cx.lineTo(size*0.26,size*0.22);cx.stroke();
      // Double cannon barrels
      const bg=cx.createLinearGradient(size*0.26,-size*0.28,size*0.26,size*0.16);
      bg.addColorStop(0,'#2cd400');
      bg.addColorStop(1,'#0a5500');
      cx.fillStyle=bg;
      cx.beginPath();cx.roundRect(size*0.3,-size*0.28,size*0.44,size*0.16,size*0.04);cx.fill();
      cx.beginPath();cx.roundRect(size*0.3,-size*0.05,size*0.44,size*0.16,size*0.04);cx.fill();
      // Barrel opening
      cx.fillStyle='#001800';
      cx.beginPath();cx.ellipse(size*0.72,-size*0.2,size*0.05,size*0.07,0,0,Math.PI*2);cx.fill();
      cx.beginPath();cx.ellipse(size*0.72,size*0.03,size*0.05,size*0.07,0,0,Math.PI*2);cx.fill();
      break;
    }
  }
  cx.restore();
}

function drawPlant(plant){
  const t = plant.anim;
  ctx.save();
  ctx.translate(plant.x, plant.y);
  // Health-based alpha for damage
  const hpPct = plant.hp/plant.maxHp;
  if(hpPct<0.3) ctx.globalAlpha=0.5+Math.sin(Date.now()*0.01)*0.2;

  // Animations
  if(plant.type==='sunflower'){
    const bob = Math.sin(t*0.002)*4;
    ctx.translate(0,bob);
  } else if(plant.type==='cherry' && plant.explodeTimer>0){
    const scale = 1+0.1*Math.sin(t*0.01);
    ctx.scale(scale,scale);
  }

  drawPlantIcon(ctx, plant.type, 0, 0, CELL*0.38);
  ctx.restore();

  // HP bar (only when damaged)
  if(plant.hp < plant.maxHp){
    const bw=CELL*0.7, bh=4;
    const bx=plant.x-bw/2, by=plant.y-CELL*0.55;
    ctx.fillStyle='#333';
    ctx.fillRect(bx,by,bw,bh);
    const pct=plant.hp/plant.maxHp;
    ctx.fillStyle=pct>0.5?'#39ff14':pct>0.25?'#ffdd00':'#ff3333';
    ctx.fillRect(bx,by,bw*pct,bh);
  }
}

function drawZombie(z){
  if(z.dead) return;
  ctx.save();
  ctx.translate(z.x, z.y);

  const walk   = Math.sin(z.walkAnim*0.08)*5;
  const walkR  = Math.sin(z.walkAnim*0.08);  // -1..1 for leg angles
  const armSw  = Math.sin(z.walkAnim*0.08+0.5)*0.28;

  const hpPct = z.hp/z.maxHp;
  // Zombie skin gets more decayed (greener) when low HP
  const skinR = Math.round(hpPct>0.5 ? 130 : 100);
  const skinG = Math.round(hpPct>0.5 ? 165 : 140);
  const skinB = Math.round(hpPct>0.5 ? 110 : 90);
  const skinColor = `rgb(${skinR},${skinG},${skinB})`;
  const shirtColor = hpPct>0.5 ? '#5a6e8a' : '#3a4e6a';

  // Shadow
  ctx.fillStyle='rgba(0,0,0,0.28)';
  ctx.beginPath();ctx.ellipse(0,CELL*0.42,CELL*0.22,CELL*0.05,0,0,Math.PI*2);ctx.fill();

  // --- LEGS ---
  const legW=CELL*0.1, legH=CELL*0.25;
  // Left leg
  ctx.save();
  ctx.translate(-CELL*0.1,CELL*0.2+walk*0.1);
  ctx.rotate(walkR*0.38);
  const lgL=ctx.createLinearGradient(-legW/2,0,legW/2,0);
  lgL.addColorStop(0,'#4a5a7a');lgL.addColorStop(1,'#2a3a5a');
  ctx.fillStyle=lgL;
  ctx.beginPath();ctx.roundRect(-legW/2,0,legW,legH,legW*0.3);ctx.fill();
  // Shoe
  ctx.fillStyle='#1a1a1a';
  ctx.beginPath();ctx.ellipse(-legW*0.1,legH,legW*0.8,legH*0.18,0,0,Math.PI*2);ctx.fill();
  ctx.restore();
  // Right leg
  ctx.save();
  ctx.translate(CELL*0.1,CELL*0.2+walk*0.1);
  ctx.rotate(-walkR*0.38);
  const lgR=ctx.createLinearGradient(-legW/2,0,legW/2,0);
  lgR.addColorStop(0,'#4a5a7a');lgR.addColorStop(1,'#2a3a5a');
  ctx.fillStyle=lgR;
  ctx.beginPath();ctx.roundRect(-legW/2,0,legW,legH,legW*0.3);ctx.fill();
  ctx.fillStyle='#1a1a1a';
  ctx.beginPath();ctx.ellipse(legW*0.1,legH,legW*0.8,legH*0.18,0,0,Math.PI*2);ctx.fill();
  ctx.restore();

  // --- BODY (torso) ---
  ctx.save();
  ctx.translate(0,walk*0.15);
  const bodyGrad=ctx.createLinearGradient(-CELL*0.14,-CELL*0.05,CELL*0.14,CELL*0.22);
  bodyGrad.addColorStop(0,shirtColor);
  bodyGrad.addColorStop(1,'#2a3a4a');
  ctx.fillStyle=bodyGrad;
  ctx.beginPath();ctx.roundRect(-CELL*0.15,-CELL*0.05,CELL*0.3,CELL*0.3,CELL*0.05);ctx.fill();
  // Torn shirt detail: a couple of jagged strokes
  ctx.strokeStyle='rgba(0,0,0,0.35)';ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(-CELL*0.04,CELL*0.22);ctx.lineTo(-CELL*0.02,CELL*0.18);ctx.lineTo(CELL*0.02,CELL*0.22);ctx.stroke();
  ctx.beginPath();ctx.moveTo(CELL*0.06,CELL*0.24);ctx.lineTo(CELL*0.08,CELL*0.19);ctx.lineTo(CELL*0.12,CELL*0.24);ctx.stroke();
  ctx.restore();

  // --- ARMS ---
  const armW=CELL*0.09, armH=CELL*0.24;
  // Left arm (back arm, less visible)
  ctx.save();
  ctx.translate(-CELL*0.17,-CELL*0.0+walk*0.12);
  ctx.rotate(z.eating ? -0.5 : -armSw*0.6-0.2);
  const alg=ctx.createLinearGradient(-armW/2,0,armW/2,0);
  alg.addColorStop(0,skinColor);alg.addColorStop(1,`rgb(${skinR-20},${skinG-20},${skinB-20})`);
  ctx.fillStyle=alg;
  ctx.beginPath();ctx.roundRect(-armW/2,0,armW,armH,armW*0.4);ctx.fill();
  // Hand
  ctx.fillStyle=skinColor;
  ctx.beginPath();ctx.arc(0,armH,armW*0.55,0,Math.PI*2);ctx.fill();
  ctx.restore();
  // Right arm (front, outstretched toward left = negative x)
  ctx.save();
  ctx.translate(CELL*0.17,-CELL*0.0+walk*0.12);
  ctx.rotate(z.eating ? 0.3 : armSw*0.6-0.15);
  const arg=ctx.createLinearGradient(-armW/2,0,armW/2,0);
  arg.addColorStop(0,skinColor);arg.addColorStop(1,`rgb(${skinR-20},${skinG-20},${skinB-20})`);
  ctx.fillStyle=arg;
  ctx.beginPath();ctx.roundRect(-armW/2,0,armW,armH,armW*0.4);ctx.fill();
  ctx.fillStyle=skinColor;
  ctx.beginPath();ctx.arc(0,armH,armW*0.55,0,Math.PI*2);ctx.fill();
  ctx.restore();

  // --- HEAD ---
  const headY = -CELL*0.25 + walk*0.18;
  ctx.save();
  ctx.translate(0, headY);
  // Head gradient — pale zombie green
  const headGrad=ctx.createRadialGradient(-CELL*0.06,-CELL*0.08,CELL*0.02,0,0,CELL*0.2);
  headGrad.addColorStop(0,`rgb(${skinR+20},${skinG+15},${skinB+10})`);
  headGrad.addColorStop(0.7,skinColor);
  headGrad.addColorStop(1,`rgb(${skinR-30},${skinG-30},${skinB-20})`);
  ctx.fillStyle=headGrad;
  ctx.beginPath();ctx.ellipse(0,0,CELL*0.18,CELL*0.2,0,0,Math.PI*2);ctx.fill();
  // Skull hint: cheekbone shading
  ctx.fillStyle='rgba(0,0,0,0.12)';
  ctx.beginPath();ctx.ellipse(-CELL*0.07,CELL*0.06,CELL*0.08,CELL*0.05,0.3,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.ellipse(CELL*0.07,CELL*0.06,CELL*0.08,CELL*0.05,-0.3,0,Math.PI*2);ctx.fill();
  // Sunken eyes — dark circles
  ctx.fillStyle='rgba(0,0,0,0.5)';
  ctx.beginPath();ctx.ellipse(-CELL*0.07,-CELL*0.06,CELL*0.07,CELL*0.055,0,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.ellipse(CELL*0.07,-CELL*0.06,CELL*0.07,CELL*0.055,0,0,Math.PI*2);ctx.fill();
  // Glowing red eyes
  ctx.save();
  ctx.shadowColor='#ff2200';ctx.shadowBlur=6;
  ctx.fillStyle='#ff3300';
  ctx.beginPath();ctx.ellipse(-CELL*0.07,-CELL*0.062,CELL*0.045,CELL*0.038,0,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.ellipse(CELL*0.07,-CELL*0.062,CELL*0.045,CELL*0.038,0,0,Math.PI*2);ctx.fill();
  ctx.restore();
  // Drooping mouth
  ctx.strokeStyle='rgba(0,0,0,0.6)';ctx.lineWidth=Math.max(1,CELL*0.03);ctx.lineCap='round';
  ctx.beginPath();ctx.arc(0,CELL*0.08,CELL*0.07,Math.PI+0.5,Math.PI*2-0.5);ctx.stroke();
  // Tooth sticking out
  ctx.fillStyle='#ddd';
  ctx.beginPath();ctx.rect(-CELL*0.02,CELL*0.08,CELL*0.035,CELL*0.06);ctx.fill();
  ctx.restore();

  // --- ARMOR / HATS ---
  if(z.type==='cone' && z.armorHp>0){
    const armorPct=z.armorHp/z.maxArmorHp;
    ctx.save();
    ctx.translate(0,headY);
    // Orange/yellow cone with gradient and metallic sheen
    const coneGrad=ctx.createLinearGradient(-CELL*0.2,-CELL*0.38,CELL*0.2,-CELL*0.08);
    coneGrad.addColorStop(0,`rgba(255,210,60,${0.5+armorPct*0.5})`);
    coneGrad.addColorStop(0.5,`rgba(220,150,30,${0.5+armorPct*0.5})`);
    coneGrad.addColorStop(1,`rgba(180,100,10,${0.5+armorPct*0.5})`);
    ctx.fillStyle=coneGrad;
    ctx.beginPath();
    ctx.moveTo(-CELL*0.2,-CELL*0.08);
    ctx.lineTo(CELL*0.2,-CELL*0.08);
    ctx.lineTo(CELL*0.07,-CELL*0.38);
    ctx.lineTo(-CELL*0.07,-CELL*0.38);
    ctx.closePath();ctx.fill();
    // Metallic highlight
    ctx.fillStyle=`rgba(255,255,200,${armorPct*0.3})`;
    ctx.beginPath();
    ctx.moveTo(-CELL*0.02,-CELL*0.08);
    ctx.lineTo(CELL*0.04,-CELL*0.08);
    ctx.lineTo(CELL*0.02,-CELL*0.36);
    ctx.lineTo(-CELL*0.01,-CELL*0.36);
    ctx.closePath();ctx.fill();
    ctx.restore();
  } else if(z.type==='bucket' && z.armorHp>0){
    const armorPct=z.armorHp/z.maxArmorHp;
    ctx.save();
    ctx.translate(0,headY);
    // Metal bucket with gradient
    const bucketGrad=ctx.createLinearGradient(-CELL*0.22,-CELL*0.36,CELL*0.22,-CELL*0.08);
    bucketGrad.addColorStop(0,`rgba(180,185,200,${0.45+armorPct*0.55})`);
    bucketGrad.addColorStop(0.5,`rgba(130,135,150,${0.45+armorPct*0.55})`);
    bucketGrad.addColorStop(1,`rgba(90,95,110,${0.45+armorPct*0.55})`);
    ctx.fillStyle=bucketGrad;
    ctx.beginPath();ctx.roundRect(-CELL*0.22,-CELL*0.38,CELL*0.44,CELL*0.3,CELL*0.04);ctx.fill();
    // Rivets
    ctx.fillStyle=`rgba(200,205,220,${armorPct*0.8})`;
    [[-CELL*0.16,-CELL*0.27],[CELL*0.16,-CELL*0.27],[-CELL*0.16,-CELL*0.12],[CELL*0.16,-CELL*0.12]].forEach(([rx,ry])=>{
      ctx.beginPath();ctx.arc(rx,ry,CELL*0.025,0,Math.PI*2);ctx.fill();
    });
    // Rim at top
    ctx.strokeStyle=`rgba(210,215,230,${armorPct*0.7})`;ctx.lineWidth=CELL*0.03;
    ctx.beginPath();ctx.moveTo(-CELL*0.22,-CELL*0.38);ctx.lineTo(CELL*0.22,-CELL*0.38);ctx.stroke();
    ctx.restore();
  } else if(z.type==='jumper'){
    // Jumper has a sprightly look — small energy "bounce" arc
    if(!z.jumping){
      ctx.save();
      ctx.translate(0,headY-CELL*0.05);
      ctx.strokeStyle='rgba(100,220,255,0.4)';ctx.lineWidth=CELL*0.025;
      ctx.beginPath();ctx.arc(0,-CELL*0.12,CELL*0.12,Math.PI,0);ctx.stroke();
      ctx.restore();
    }
  }

  ctx.restore();

  // HP bar
  const bw=CELL*0.72, bh=Math.max(3,CELL*0.05);
  const bx=z.x-bw/2, by=z.y-CELL*0.62;
  ctx.fillStyle='rgba(0,0,0,0.55)';ctx.fillRect(bx-1,by-1,bw+2,bh+2);
  const hpPct2=z.hp/z.maxHp;
  ctx.fillStyle='#222';ctx.fillRect(bx,by,bw,bh);
  ctx.fillStyle=hpPct2>0.5?'#39ff14':hpPct2>0.25?'#ffdd00':'#ff3333';
  ctx.fillRect(bx,by,bw*Math.max(0,hpPct2),bh);

  // Slow indicator
  if(z.slowTimer>0){
    ctx.save();
    ctx.strokeStyle='rgba(0,210,255,0.45)';
    ctx.lineWidth=2;
    ctx.shadowColor='rgba(0,200,255,0.5)';ctx.shadowBlur=6;
    ctx.beginPath();ctx.arc(z.x,z.y,CELL*0.36,0,Math.PI*2);ctx.stroke();
    ctx.restore();
  }
}

function drawBullet(b){
  if(b.dead) return;
  ctx.save();
  if(b.ice){
    // Ice bullet — cyan crystalline diamond/snowflake shape
    ctx.translate(b.x,b.y);
    ctx.shadowColor='#00e0ff';ctx.shadowBlur=10;
    // Outer glow ring
    const ig=ctx.createRadialGradient(0,0,1,0,0,8);
    ig.addColorStop(0,'rgba(180,240,255,0.7)');
    ig.addColorStop(1,'rgba(0,200,255,0)');
    ctx.fillStyle=ig;
    ctx.beginPath();ctx.arc(0,0,8,0,Math.PI*2);ctx.fill();
    // Diamond shape
    ctx.fillStyle='#a0f0ff';
    ctx.beginPath();
    ctx.moveTo(0,-6);ctx.lineTo(5,0);ctx.lineTo(0,6);ctx.lineTo(-5,0);
    ctx.closePath();ctx.fill();
    // Inner bright core
    ctx.fillStyle='#ffffff';
    ctx.beginPath();
    ctx.moveTo(0,-3);ctx.lineTo(2.5,0);ctx.lineTo(0,3);ctx.lineTo(-2.5,0);
    ctx.closePath();ctx.fill();
    // Snowflake arms
    ctx.strokeStyle='rgba(200,240,255,0.7)';ctx.lineWidth=1;
    for(let a=0;a<4;a++){
      const ang=a*Math.PI/4;
      ctx.beginPath();ctx.moveTo(Math.cos(ang)*6,Math.sin(ang)*6);
      ctx.lineTo(Math.cos(ang+Math.PI/4)*4,Math.sin(ang+Math.PI/4)*4);ctx.stroke();
    }
  } else {
    // Pea bullet — green sphere with glow + highlight
    ctx.translate(b.x,b.y);
    ctx.shadowColor='#39ff14';ctx.shadowBlur=8;
    // Outer glow
    const pg=ctx.createRadialGradient(0,0,1,0,0,8);
    pg.addColorStop(0,'rgba(100,255,60,0.5)');
    pg.addColorStop(1,'rgba(57,255,20,0)');
    ctx.fillStyle=pg;
    ctx.beginPath();ctx.arc(0,0,8,0,Math.PI*2);ctx.fill();
    // Main pea sphere
    const sg=ctx.createRadialGradient(-2,-2,0,0,0,6);
    sg.addColorStop(0,'#aaffaa');
    sg.addColorStop(0.4,'#39ff14');
    sg.addColorStop(1,'#0d6600');
    ctx.fillStyle=sg;
    ctx.beginPath();ctx.arc(0,0,6,0,Math.PI*2);ctx.fill();
    // Specular highlight
    ctx.fillStyle='rgba(255,255,255,0.6)';
    ctx.beginPath();ctx.ellipse(-2,-2.5,2,1.4,-0.5,0,Math.PI*2);ctx.fill();
  }
  ctx.restore();
}

function drawSunDrop(s){
  if(s.dead) return;
  ctx.save();
  ctx.translate(s.x,s.y);
  ctx.rotate(s.rot);
  ctx.shadowColor='#f5c800';ctx.shadowBlur=12;
  // Glow circle
  const grad = ctx.createRadialGradient(0,0,2,0,0,20);
  grad.addColorStop(0,'rgba(255,240,80,0.9)');
  grad.addColorStop(0.5,'rgba(245,180,0,0.7)');
  grad.addColorStop(1,'rgba(245,130,0,0)');
  ctx.fillStyle=grad;
  ctx.beginPath();ctx.arc(0,0,20,0,Math.PI*2);ctx.fill();
  // Core
  ctx.fillStyle='#ffe94d';
  ctx.beginPath();ctx.arc(0,0,10,0,Math.PI*2);ctx.fill();
  // Sun rays
  ctx.strokeStyle='#ffd700';ctx.lineWidth=2;
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    ctx.beginPath();ctx.moveTo(Math.cos(a)*12,Math.sin(a)*12);
    ctx.lineTo(Math.cos(a)*17,Math.sin(a)*17);ctx.stroke();
  }
  ctx.restore();
}

function drawParticles(){
  particles.forEach(p=>{
    if(p.dead) return;
    ctx.save();
    ctx.globalAlpha=p.life/p.maxLife;
    ctx.fillStyle=p.color;
    ctx.beginPath();ctx.arc(p.x,p.y,p.size*(p.life/p.maxLife),0,Math.PI*2);ctx.fill();
    ctx.restore();
  });
  explosions.forEach(e=>{
    if(e.dead) return;
    ctx.save();
    ctx.globalAlpha=e.life*0.5;
    ctx.strokeStyle='#ff6600';
    ctx.lineWidth=3;
    ctx.beginPath();ctx.arc(e.x,e.y,e.r,0,Math.PI*2);ctx.stroke();
    ctx.restore();
  });
}

function drawNotifications(){
  notifications.forEach(n=>{
    if(n.dead) return;
    ctx.save();
    ctx.globalAlpha=Math.min(1,(n.life/n.maxLife)*2);
    ctx.fillStyle=n.color;
    ctx.font=`bold ${CELL*0.35}px sans-serif`;
    ctx.textAlign='center';
    ctx.shadowColor=n.color;ctx.shadowBlur=12;
    ctx.fillText(n.text,W/2,n.y);
    ctx.restore();
  });
}

function drawSelectedPlantCursor(mouseX,mouseY){
  if(!selectedCard||gameState!=='playing') return;
  const cell=xyToCell(mouseX||0,mouseY||0);
  if(cell.row<0||cell.row>=ROWS||cell.col<0||cell.col>=COLS) return;
  ctx.save();
  ctx.strokeStyle=grid[cell.row]&&grid[cell.row][cell.col] ? '#ff4444' : '#39ff14';
  ctx.lineWidth=2;
  ctx.globalAlpha=0.7;
  ctx.strokeRect(cell.col*CELL+2,cell.row*CELL+2,CELL-4,CELL-4);
  ctx.restore();
}

function draw(){
  ctx.clearRect(0,0,W,H); // logical coords — ctx.scale(dpr,dpr) already applied
  drawBackground();

  // Draw plants
  for(let r=0;r<ROWS;r++){
    for(let c=0;c<COLS;c++){
      if(grid[r][c]) drawPlant(grid[r][c]);
    }
  }

  // Draw zombies
  zombies.forEach(z=>drawZombie(z));

  // Draw bullets
  bullets.forEach(b=>drawBullet(b));

  // Draw sun drops
  sunDrops.forEach(s=>drawSunDrop(s));

  // Draw particles/explosions
  drawParticles();

  // Draw notifications
  drawNotifications();

  // Cursor highlight
  drawSelectedPlantCursor(mouseX,mouseY);
}

