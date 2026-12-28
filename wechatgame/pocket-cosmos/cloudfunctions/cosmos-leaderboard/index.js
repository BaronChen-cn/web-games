const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();
exports.main = async (event) => {
  const mode = ['tour', 'endless', 'survival', 'duel', 'race'].includes(event.mode) ? event.mode : 'tour';
  const limit = Math.max(1, Math.min(50, Number(event.limit) || 20));
  const result = await db.collection('cosmos_scores').where({ game: 'cosmos', mode }).orderBy('score', 'desc').orderBy('createdAt', 'asc').limit(limit).get();
  return { ok: true, mode, items: result.data.map((item, index) => ({ rank: index + 1, score: item.score, level: item.level, mode: item.mode })) };
};
