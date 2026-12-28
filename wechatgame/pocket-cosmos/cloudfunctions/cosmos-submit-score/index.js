const cloud = require('@cloudbase/node-sdk');
const app = cloud.init({ env: process.env.CLOUDBASE_ENV_ID || process.env.TCB_ENV || process.env.TCB_ENV_ID || cloud.SYMBOL_CURRENT_ENV });
const db = app.database();
exports.main = async (event, context) => {
  const score = Math.max(0, Math.min(100000000, Math.floor(Number(event.score) || 0)));
  const level = Math.max(1, Math.min(150, Math.floor(Number(event.level) || 1)));
  const mode = ['tour', 'endless', 'survival', 'duel', 'race'].includes(event.mode) ? event.mode : 'tour';
  await db.collection('cosmos_scores').add({ data: { _openid: context.OPENID || context.openId || (event && event.userInfo && event.userInfo.openId) || 'anonymous', game: 'cosmos', score, level, mode, createdAt: db.serverDate() } });
  return { ok: true, score, level, mode };
};
