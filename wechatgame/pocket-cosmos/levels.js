const worlds = [
  ['阳光小镇', '#6df9ff'], ['霓虹都市', '#ff8dcc'], ['热带海岛', '#ffd055'],
  ['冰雪王国', '#89ff88'], ['火山大陆', '#ff784b'], ['珊瑚深海', '#99ccff'],
  ['恐龙山谷', '#ff69ae'], ['未来都市', '#b79eff'], ['星环银河', '#54fff1'],
  ['恒星之心', '#ffae31'], ['水晶星窟', '#63eeff'], ['雷暴云海', '#ff86ca'],
  ['极光天幕', '#75f9ad'], ['风暴之眼', '#d7bcff'], ['暮光星港', '#44cfec']
];
const goals = level => level <= 20 ? 160 + level * 28 : 510 + Math.floor((level - 1) / 10) * 32 + ((level - 1) % 10) * 15;
module.exports = {
  worlds,
  stage(level) {
    const safe = Math.max(1, Math.min(150, level));
    const biome = Math.floor((safe - 1) / 10);
    return {
      id: safe,
      world: worlds[biome][0],
      color: worlds[biome][1],
      biome,
      goal: goals(safe),
      time: 90,
      boss: safe >= 60 && safe % 10 === 0
    };
  }
};
