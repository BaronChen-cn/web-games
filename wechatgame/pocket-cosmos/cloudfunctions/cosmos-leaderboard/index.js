const cloud = require('@cloudbase/node-sdk');
const app = cloud.init({ env: process.env.CLOUDBASE_ENV_ID || process.env.TCB_ENV || process.env.TCB_ENV_ID || cloud.SYMBOL_CURRENT_ENV });
const db = app.database();
exports.main = async (event) => {
  const mode = ['tour', 'endless', 'survival', 'duel', 'race'].includes(event.mode) ? event.mode : 'tour';
  const limit = Math.max(1, Math.min(50, Number(event.limit) || 20));
  const result = await db.collection('cosmos_scores').where({ game: 'cosmos', mode }).orderBy('score', 'desc').orderBy('createdAt', 'asc').limit(limit).get();
  return { ok: true, mode, items: result.data.map((item, index) => ({ rank: index + 1, score: item.score, level: item.level, mode: item.mode })) };
};
