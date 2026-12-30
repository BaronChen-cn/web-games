'use strict';
const $ = s => document.querySelector(s);
const canvas = $('canvas'), c = canvas.getContext('2d');
c.scale(2,2);
c.lineCap='round';
const levels = [
  ['初遇雷云',[678,2]],
  ['双子峰',[545,1],[810,3]],
  ['连锁反应',[570,3],[670,2],[770,1]],
  ['越过高墙',[460,4,false],[620,1],[855,4]],
  ['错落山谷',[480,1],[590,4],[715,1],[845,3]],
  ['风暴之眼',[442,3],[545,1],[660,5],[765,1],[865,3]]
];
const X=160,Y=314,G=700,ground=430;
let level,objects,shots,ball,drag,particles,ring,finished,delay;
let stars = levels.map(()=>0);
try {
  const saved=JSON.parse(localStorage.getItem('skybird-stars'));
  stars=stars.map((_,i)=>[1,2,3].includes(saved?.[i])?saved[i]:0);
} catch {}
function menu(){
  $('nav').replaceChildren(...levels.map((_,i)=>{
    const b=document.createElement('button');
    b.innerHTML=(i+1)+'<small>'+ '★'.repeat(stars[i])+'☆'.repeat(3-stars[i])+'</small>';
    b.classList.toggle('active',i===level);
    b.onclick=()=>start(i);
    return b;
  }));
}
function start(i){
  level=i;
  objects=[];
  for(const [x,n,target=true] of levels[i].slice(1)){
    for(let j=0;j<n;j++) objects.push({x,y:ground-25-j*50,v:0});
    if(target) objects.push({x,y:ground-25-n*50,v:0,cloud:true});
  }
  shots=clouds()+2;
  ball=drag=ring=null;
  particles=[];
  finished=false;
  delay=0;
  $('aside').hidden=true;
  menu();
}
const clouds=()=>objects.filter(o=>o.cloud).length;
$('#reset').onclick=$('#retry').onclick=()=>start(level);
$('#next').onclick=()=>start((level+1)%levels.length);
function finish(win){
  finished=true;
  const score=Math.min(3,shots+1);
  if(win){
    stars[level]=Math.max(stars[level],score);
    try{localStorage.setItem('skybird-stars',JSON.stringify(stars))}catch{}
    menu();
  }
  $('aside').hidden=false;
  $('h2').textContent=win?'晴空重现  '+'★'.repeat(score)+'☆'.repeat(3-score):'还有 '+clouds()+' 朵雷云';
  $('#next').hidden=!win;
  $('#next').textContent=level===levels.length-1?'回到第一关':'下一关 ›';
}
function point(e){
  const r=canvas.getBoundingClientRect();
  return {x:(e.clientX-r.left)*960/r.width,y:(e.clientY-r.top)*500/r.height};
}
canvas.onpointerdown=e=>{
  if(finished||drag||delay||!clouds())return;
  if(ball){
    if(ball.power){
      ball.power=false;
      ring={x:ball.x,y:ball.y,t:0};
      hit(115);
    }
    return;
  }
  const p=point(e);
  if(Math.hypot(p.x-X,p.y-Y)>80)return;
  canvas.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,x:X,y:Y,vx:0,vy:0};
};
canvas.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  const p=point(e),dx=Math.max(0,X-p.x),dy=Y-p.y;
  const k=8/Math.max(1,Math.hypot(dx,dy)/108);
  drag.vx=dx*k;
  drag.vy=dy*k;
  drag.x=X-drag.vx/8;
  drag.y=Y-drag.vy/8;
};
canvas.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return;
  canvas.onpointermove(e);
  if(drag.vx>65){
    ball={...drag,power:true};
    shots--;
  }
  drag=null;
};
canvas.onlostpointercapture=canvas.onpointercancel=e=>{
  if(drag?.id===e.pointerId)drag=null;
};
function hit(radius){
  objects=objects.filter(o=>{
    const dx=Math.abs(ball.x-o.x),dy=Math.abs(ball.y-o.y);
    const dist=o.cloud?Math.hypot(dx,dy)-25:Math.hypot(Math.max(0,dx-25),Math.max(0,dy-25));
    if(dist>radius)return true;
    if(!o.cloud&&radius===18){
      ball.vx*=.67;
      ball.vy*=.7;
    }
    for(let i=0;i<18;i++)particles.push({x:o.x,y:o.y,vx:Math.random()*380-190,vy:-Math.random()*345,t:.6,color:o.cloud?['#8555db','#ffed74'][i%2]:'#e08a41'});
    return false;
  });
}
function step(dt){
  if(finished)return;
  if(ring&&(ring.t+=dt)>.32)ring=null;
  particles=particles.filter(p=>{
    p.x+=p.vx*dt;
    p.y+=(p.vy+=G*dt)*dt;
    return (p.t-=dt)>0;
  });
  // Each column is stored bottom up. Unsupported crates fall onto the next support.
  let last;
  for(const o of objects){
    const floor=last?.x===o.x?last.y-50:ground-25;
    o.y+=(o.v+=G*dt)*dt;
    if(o.y>=floor){o.y=floor;o.v=0}
    last=o;
  }
  if(ball){
    ball.x+=ball.vx*dt;
    ball.y+=ball.vy*dt+G*dt*dt/2;
    ball.vy+=G*dt;
    hit(18);
    if((ball.y>=ground-18&&ball.vy>0)||ball.x>990||!clouds()){
      ball=null;
      delay=.55;
    }
  }
  if(delay>0){
    delay=Math.max(0,delay-dt);
    if(!delay&&(!clouds()||!shots))finish(!clouds());
  }
}
function oval(x,y,w,h,color){
  c.fillStyle=color;
  c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill();
}
function box(x,y,w,h,r,color){
  c.fillStyle=color;
  c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
}
function line(x,y,u,v,w,color){
  c.strokeStyle=color;c.lineWidth=w;
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
}
function label(s,x,y,size,color='#fff'){
  c.fillStyle=color;c.font='900 '+size+'px system-ui';c.textAlign='center';c.fillText(s,x,y);
}
function bird(x,y){
  c.save();c.translate(x,y);
  if(ball)c.rotate(Math.atan2(ball.vy,ball.vx)*.5);
  line(-6,-12,-16,-24,7,'#126c86');
  line(-4,-14,-5,-25,6,'#25bda4');
  oval(0,0,23,21,'#125670');
  oval(0,-2,21,18,'#2ae4bc');
  oval(5,4,15,13,'#fffde0');
  line(15,0,25,3,7,'#ff9c35');
  oval(10,-4,5,7,'#103853');
  oval(11,-6,2,2,'white');
  oval(-14,4,12,8,'#08849b');
  line(-20,2,-12,3,3,'#59f3ce');
  c.restore();
}
function storm(x,y){
  for(const [dx,dy,r] of [[-17,2,15],[17,2,15],[0,-6,21]]){
    oval(x+dx,y+dy,r,r,'#392c6b');
  }
  for(const [dx,dy,r] of [[-16,1,13],[16,1,13],[0,-6,18]]){
    oval(x+dx,y+dy,r,r,'#7856bd');
  }
  oval(x,y+5,23,11,'#553c95');
  for(const d of [-1,1])line(x+d*12,y-4,x+d*6,y,5,'#fff180');
  label('ϟ',x,y+25,22,'#ffde46');
}
function crate(x,y){
  box(x-25,y-25,50,50,6,'#824527');
  box(x-22,y-22,44,42,4,'#ffc774');
  box(x-17,y-17,34,33,2,'#bd6938');
  for(const d of [-1,1])line(x-17,y-17*d,x+17,y+17*d,6,'#ffa84a');
  for(const d of [-18,18])for(const h of [-18,18])oval(x+d,y+h,2,2,'#824527');
}
function scene(t){
  const sky=c.createLinearGradient(0,0,0,430);
  sky.addColorStop(0,'#51bcf0');sky.addColorStop(.72,'#b5f1ef');sky.addColorStop(1,'#fff7b8');
  box(0,0,960,500,0,sky);
  for(const r of [83,65,49])oval(763,135,r,r,r===49?'#fff6a8':'#fffbd147');
  for(let i=0;i<7;i++){
    const x=(i*231+t*7)%1220-120,y=95+i*81%170;
    oval(x,y,74,14,'#ffffff92');
    oval(x-8,y-12,34,25,'#ffffff92');
  }
  for(let i=0;i<9;i++){
    oval(i*138,445,120,118+63*Math.sin(i*4),'#76cfc9');
    oval(i*138,456,100,114+63*Math.sin(i*4),'#57bdbd');
  }
  for(let i=0;i<15;i++)oval(i*74,442,82,52+23*Math.sin(i),'#229f95');
  box(0,430,960,80,0,'#176870');
  for(let i=0;i<42;i++)oval(i*24,440,16,15,'#34b577');
  box(0,430,960,11,0,'#a8ee62');
  for(let i=0;i<32;i++){
    const x=i*31+8,y=463+i*17%33;
    line(x,y,x+11,y,6,'#115968');
    if(i%3===0)oval(x,423,4,5,'#fff199');
  }
  line(X,428,X,365,22,'#734034');
  line(X,425,X,365,11,'#ce753e');
  for(const d of [-1,1]){
    line(X,366,X+d*32,Y,19,'#713d32');
    line(X,364,X+d*32,Y,10,'#ed9850');
    line(X+d*32,Y,X+d*29,Y+6,18,'#ffe268');
    if(!ball&&!delay)line(X+d*32,Y,drag?.x??X,drag?.y??Y,7,'#473142');
  }
  for(const o of objects)o.cloud?storm(o.x,o.y+3*Math.sin(t*4+o.x)):crate(o.x,o.y);
  if(drag){
    for(let s=.05;s<2;s+=.05){
      const y=drag.y+drag.vy*s+G*s*s/2;
      if(y>ground-18&&drag.vy+G*s>0)break;
      oval(drag.x+drag.vx*s,y,4,4,'#fff');
    }
  }
  if(!delay){
    const b=ball||drag||{x:X,y:Y};
    bird(b.x,b.y);
    if(!ball&&!drag){
      const y=247+5*Math.sin(t*3);
      box(99,y-26,122,36,18,'#155575');
      label('↙ 拉动我',160,y,20);
    }
  }
  if(ring){
    c.strokeStyle='#fff';c.lineWidth=9-ring.t*24;
    c.beginPath();c.arc(ring.x,ring.y,115*ring.t/.32,0,Math.PI*2);c.stroke();
  }
  for(const p of particles)box(p.x,p.y,8,8,2,p.color);
  box(20,18,222,46,23,'#114262d9');
  label('0'+(level+1)+'   '+levels[level][0],131,49,23);
  box(665,18,275,46,23,'#114262d9');
  label('小鸟 × '+shots+'    雷云 × '+clouds(),802,49,22);
  if(ball?.power)label('点击释放冲击波',480,483,22,'#fff494');
}
let prev=performance.now();
function frame(now){
  let dt=Math.min(.08,(now-prev)/1000);
  prev=now;
  while(dt>0){step(Math.min(dt,1/180));dt-=1/180}
  scene(now/1000);
  requestAnimationFrame(frame);
}
start(0);
requestAnimationFrame(frame);
