function createGame(){
  const SAVE='lightbound-atelier-save',MAX=45,cols=4,rows=5,cell=68,ox=64,oy=118
  const themes=[L('晨雾玻璃园','Mistglass Garden'),L('星灯回廊','Starlight Gallery'),L('月影钟塔','Moonshadow Clocktower'),L('极光遗迹馆','Aurora Relic Hall'),L('暮色天文台','Dusk Observatory')]
  const artifacts=[L('晨光花窗','Dawn Window'),L('星尘灯笼','Stardust Lantern'),L('月影八音盒','Moonlit Music Box'),L('极光棱镜','Aurora Prism'),L('天文怀表','Astral Pocket Watch')]
  const fresh=()=>({level:1,stars:0,dust:3,best:{},gallery:[],hints:0})
  let s=read(SAVE,null);if(!s||!Number.isInteger(s.level)||s.level<1||s.level>MAX||!Array.isArray(s.gallery))s=fresh()
  let level=Math.min(MAX,s.level), puzzle,selected=-1,dragX=0,particles=[],pulse=0,solved=false
  const save=()=>write(SAVE,s)
  const rot=(mask,n)=>{for(let i=0;i<(n+4)%4;i++)mask=((mask<<1)&15)|(mask>>3);return mask}
  const neighbors=(i)=>{const x=i%cols,y=Math.floor(i/cols),out=[];if(x>0)out.push([i-1,8,2]);if(x<cols-1)out.push([i+1,2,8]);if(y>0)out.push([i-cols,1,4]);if(y<rows-1)out.push([i+cols,4,1]);return out}
  function makePuzzle(n){
    const r=random(n*982451653),masks=Array(cols*rows).fill(0),seen=new Set([0]),stack=[0]
    while(stack.length){const i=stack[stack.length-1],choices=neighbors(i).filter(([j])=>!seen.has(j));if(!choices.length){stack.pop();continue}const [j,a,b]=choices[Math.floor(r()*choices.length)];masks[i]|=a;masks[j]|=b;seen.add(j);stack.push(j)}
    const tiles=masks.map((solution,i)=>{let scramble=1+Math.floor(r()*3);if(n<4&&i%5===0)scramble=0;return {solution,current:rot(solution,scramble),flash:0}})
    return {n,chapter:Math.floor((n-1)/9),theme:themes[Math.floor((n-1)/9)],tiles,r}
  }
  function load(n){level=n;puzzle=makePuzzle(n);selected=-1;solved=false;particles=[];hint(L(`第 ${n} 关 · ${puzzle.theme}`,`Level ${n} · ${puzzle.theme}`))}
  function edges(mask){return [mask&1,mask&2,mask&4,mask&8]}
  function connected(){const seen=new Set([0]),queue=[0];while(queue.length){const i=queue.shift();for(const [j,a,b] of neighbors(i))if((puzzle.tiles[i].current&a)&&(puzzle.tiles[j].current&b)&&!seen.has(j)){seen.add(j);queue.push(j)}}return seen.size===cols*rows}
  function isSolved(){for(let i=0;i<puzzle.tiles.length;i++){const x=i%cols,y=Math.floor(i/cols),m=puzzle.tiles[i].current;if((y===0&&m&1)||(x===cols-1&&m&2)||(y===rows-1&&m&4)||(x===0&&m&8))return false;for(const [j,a,b] of neighbors(i))if(Boolean(m&a)!==Boolean(puzzle.tiles[j].current&b))return false}return connected()}
  function burst(x,y,color){for(let i=0;i<18;i++)particles.push({x,y,vx:(Math.random()-.5)*120,vy:(Math.random()-.5)*120,t:.7,color})}
  function rotateTile(i,dir=1){if(solved||i<0)return;puzzle.tiles[i].current=rot(puzzle.tiles[i].current,dir);puzzle.tiles[i].flash=1;tone(470+i*12);paint();if(isSolved())finishLevel()}
  function hintTile(){if(solved)return;const i=puzzle.tiles.findIndex(t=>t.current!==t.solution);if(i<0)return;if(s.dust<=0){hint(L('光尘不足，先完成更多关卡吧','No light dust left. Clear more levels first'));return}s.dust--;s.hints++;puzzle.tiles[i].current=puzzle.tiles[i].solution;puzzle.tiles[i].flash=1;burst(ox+(i%cols)*cell+cell/2,oy+Math.floor(i/cols)*cell+cell/2,'#ffeb7d');save();tone(920);hint(L('提示点亮了一块光片','A hint restored one light shard'));paint();if(isSolved())finishLevel()}
  function finishLevel(){if(solved)return;solved=true;const moves=puzzle.tiles.reduce((a,t)=>a+(t.current!==t.solution?1:0),0),stars=moves===0?3:moves<5?2:1;s.best[level]=Math.max(s.best[level]||0,stars);s.stars=Object.values(s.best).reduce((a,b)=>a+b,0);s.dust+=stars;const art=Math.floor((level-1)/9);if(!s.gallery.includes(art))s.gallery.push(art);if(level<MAX)s.level=Math.max(s.level,level+1);save();burst(200,280,'#ffeb7d');tone(1100);dialog(level===MAX?L('光影工坊焕然一新','The atelier shines again'):L(`修复完成！${stars} 颗星`,`Restored! ${stars} stars`),L(`${artifacts[art]} 已收入展馆 · 获得 ${stars} 枚光尘`,`${artifacts[art]} added to your gallery · ${stars} light dust`),level===MAX?L('再看一次','View again'):L('下一件作品 ›','Next exhibit ›'),()=>{closeDialog();if(level<MAX)load(level+1);else load(1);paint()})}
  function restart(){load(level)}
  action(L('使用提示','Hint'),hintTile)
  load(level)
  return {restart,down(x,y){if(x>=ox&&x<ox+cols*cell&&y>=oy&&y<oy+rows*cell){selected=Math.floor((x-ox)/cell)+cols*Math.floor((y-oy)/cell);dragX=x}},up(x){if(selected>=0){const i=selected;selected=-1;rotateTile(i,x-dragX>18?-1:1)}},tick(dt){pulse+=dt;for(const t of puzzle.tiles)t.flash=Math.max(0,t.flash-dt*2);particles=particles.filter(p=>(p.t-=dt)>0);particles.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt});},draw(){
    const bg=['#102746','#14224b','#282044','#182d4d','#201b3d'][puzzle.chapter],accent=['#8fe9ff','#b7a5ff','#ff9ad8','#82f3d2','#ffd27e'][puzzle.chapter];c.fillStyle=bg;c.fillRect(0,0,400,500);for(let i=0;i<32;i++)dot((i*71+13)%400,(i*37+27)%180,1.2,'#ffffff55');dot(324,71,26,'#edf8ff');
    hud(L(`第 ${level} 关 · ${puzzle.theme}`,`Level ${level} · ${puzzle.theme}`),`⭐ ${s.stars}　✦ ${s.dust}`);text(L('拾光工坊','LIGHTBOUND ATELIER'),200,78,18,'#e9fbff');text(L('旋转光片，修复完整光路','Rotate the shards to restore every light path'),200,101,11,'#c6e9ff');
    box(40,108,320,360,22,'#06152d99');for(let i=0;i<puzzle.tiles.length;i++){const x=ox+(i%cols)*cell,y=oy+Math.floor(i/cols)*cell,t=puzzle.tiles[i],cx=x+cell/2,cy=y+cell/2,active=t.current!==0&&t.flash>0;box(x+4,y+4,60,60,16,active?'#fff2a855':'#0d2342');box(x+8,y+8,52,52,14,selected===i?'#244a70':'#152f55');const m=t.current;const col=connected()?'#9fffe4':accent;c.save();c.translate(cx,cy);c.strokeStyle=col;c.lineWidth=8;c.lineCap='round';if(m&1)line(0,0,0,-23,8,col);if(m&2)line(0,0,23,0,8,col);if(m&4)line(0,0,0,23,8,col);if(m&8)line(0,0,-23,0,8,col);dot(0,0,11,col);c.restore();if(i===0){dot(cx,cy,6,'#fff3ad');text('✦',cx,cy-1,14,'#fff7be')}}
    box(40,438,320,34,12,'#07152ce8');text(L(`展馆 ${s.gallery.length}/5　轻触或拖动旋转光片`,`Gallery ${s.gallery.length}/5　Tap or drag to rotate`),200,455,11,'#dff8ff');particles.forEach(p=>{c.globalAlpha=p.t/.7;dot(p.x,p.y,3,p.color)});c.globalAlpha=1
  }}
}
