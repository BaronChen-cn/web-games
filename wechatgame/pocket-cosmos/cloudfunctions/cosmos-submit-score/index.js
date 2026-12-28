const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();
exports.main = async (event, context) => {
  const score = Math.max(0, Math.min(100000000, Math.floor(Number(event.score) || 0)));
  const level = Math.max(1, Math.min(150, Math.floor(Number(event.level) || 1)));
  const mode = ['tour', 'endless', 'survival', 'duel', 'race'].includes(event.mode) ? event.mode : 'tour';
  await db.collection('cosmos_scores').add({ data: { _openid: context.OPENID, game: 'cosmos', score, level, mode, createdAt: db.serverDate() } });
  return { ok: true, score, level, mode };
};
