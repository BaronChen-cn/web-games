// ===================== CONFIG =====================
const ROWS = 5, COLS = 9;
const CELL = 80, W = COLS * CELL, H = ROWS * CELL;

// Plant definitions
const PLANT_DEFS = [
  { id:'sunflower',  name:'向日葵',   cost:50,  cd:7,   hp:100, color:'#f5e200', desc:'产出阳光' },
  { id:'peashooter', name:'豌豆射手', cost:100, cd:7.5, hp:100, color:'#39ff14', desc:'射出豌豆' },
  { id:'wallnut',    name:'坚果',     cost:50,  cd:20,  hp:600, color:'#c8830a', desc:'高血量防墙' },
  { id:'iceshooter', name:'寒冰射手', cost:175, cd:7.5, hp:100, color:'#00cfff', desc:'冰冻减速' },
  { id:'cherry',     name:'樱桃炸弹', cost:150, cd:15,  hp:100, color:'#ff3333', desc:'范围爆炸' },
  { id:'twinsun',    name:'双枪向日葵',cost:200,cd:7.5, hp:100, color:'#ffaa00', desc:'双豌豆射击' },
];

// Zombie definitions
const ZOMBIE_DEFS = {
  normal:  { name:'普通僵尸', hp:80,   speed:24,  dmg:1,  armor:0,   score:10  },
  cone:    { name:'路障僵尸', hp:150,  speed:24,  dmg:1,  armor:60,  score:20  },
  bucket:  { name:'铁桶僵尸', hp:280,  speed:16,  dmg:1,  armor:160, score:40  },
  jumper:  { name:'跳跳僵尸', hp:100,  speed:30,  dmg:1,  armor:0,   score:25  },
};

// Level definitions: waves array, each wave is array of {type,count,interval}
const LEVELS = [
  { // Level 1
    waves:[
      [{type:'normal',count:2,interval:3500}],
      [{type:'normal',count:3,interval:3000}],
      [{type:'normal',count:3,interval:2800},{type:'cone',count:1,interval:4000}],
      [{type:'normal',count:4,interval:2500},{type:'cone',count:1,interval:3500}],
      [{type:'normal',count:4,interval:2000},{type:'cone',count:1,interval:3000}],
    ]
  },
  { // Level 2
    waves:[
      [{type:'normal',count:3,interval:2800},{type:'cone',count:1,interval:3500}],
      [{type:'normal',count:4,interval:2500},{type:'cone',count:2,interval:3000}],
      [{type:'cone',count:3,interval:2500},{type:'jumper',count:1,interval:4000}],
      [{type:'normal',count:5,interval:2000},{type:'cone',count:2,interval:2500},{type:'bucket',count:1,interval:4500}],
      [{type:'normal',count:6,interval:1800},{type:'cone',count:3,interval:2200},{type:'bucket',count:2,interval:4000}],
    ]
  },
  { // Level 3
    waves:[
      [{type:'normal',count:5,interval:2000},{type:'cone',count:2,interval:2500}],
      [{type:'cone',count:4,interval:2000},{type:'jumper',count:2,interval:3000}],
      [{type:'normal',count:5,interval:1800},{type:'bucket',count:2,interval:3500}],
      [{type:'cone',count:5,interval:2000},{type:'bucket',count:2,interval:3200},{type:'jumper',count:2,interval:3000}],
      [{type:'normal',count:10,interval:1200},{type:'cone',count:5,interval:1800},{type:'bucket',count:3,interval:3000}],
    ]
  },
  { // Level 4
    waves:[
      [{type:'cone',count:4,interval:2000},{type:'bucket',count:2,interval:3000}],
      [{type:'jumper',count:4,interval:2500},{type:'normal',count:4,interval:1800}],
      [{type:'bucket',count:4,interval:3000},{type:'cone',count:4,interval:2200}],
      [{type:'normal',count:8,interval:1500},{type:'jumper',count:4,interval:2500},{type:'bucket',count:3,interval:3000}],
      [{type:'normal',count:12,interval:1000},{type:'cone',count:6,interval:1800},{type:'bucket',count:4,interval:2800},{type:'jumper',count:3,interval:2500}],
    ]
  },
  { // Level 5
    waves:[
      [{type:'bucket',count:4,interval:2800},{type:'jumper',count:3,interval:2500}],
      [{type:'cone',count:6,interval:1800},{type:'bucket',count:3,interval:2800}],
      [{type:'normal',count:8,interval:1300},{type:'jumper',count:5,interval:2200},{type:'bucket',count:3,interval:2800}],
      [{type:'cone',count:8,interval:1600},{type:'bucket',count:5,interval:2500},{type:'jumper',count:4,interval:2200}],
      [{type:'normal',count:15,interval:800},{type:'cone',count:8,interval:1500},{type:'bucket',count:6,interval:2500},{type:'jumper',count:5,interval:2000}],
    ]
  },
  { // Level 6 - Final
    waves:[
      [{type:'bucket',count:5,interval:2500},{type:'jumper',count:4,interval:2200}],
      [{type:'normal',count:10,interval:1200},{type:'cone',count:6,interval:1800},{type:'bucket',count:4,interval:2800}],
      [{type:'jumper',count:8,interval:1800},{type:'bucket',count:5,interval:2500}],
      [{type:'normal',count:12,interval:1000},{type:'cone',count:8,interval:1500},{type:'bucket',count:6,interval:2500},{type:'jumper',count:6,interval:2000}],
      [{type:'normal',count:20,interval:600},{type:'cone',count:12,interval:1200},{type:'bucket',count:8,interval:2200},{type:'jumper',count:8,interval:1800}],
    ]
  },
];

