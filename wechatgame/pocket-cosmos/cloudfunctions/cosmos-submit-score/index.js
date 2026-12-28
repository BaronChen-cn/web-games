const cloud = require('@cloudbase/node-sdk');
function openId(event, context) {
  return context.OPENID || context.openId || process.env.WX_OPENID ||
    context.extendedContext?.environment?.WX_OPENID || event?.userInfo?.openId || '';
}
exports.main = async (event, context) => {
  const db = cloud.init({ env: cloud.SYMBOL_DEFAULT_ENV, context, accessKey: process.env.CLOUDBASE_APIKEY }).database();
  const score = Math.max(0, Math.min(100000000, Math.floor(Number(event.score) || 0)));
  const level = Math.max(1, Math.min(150, Math.floor(Number(event.level) || 1)));
  const mode = ['tour', 'endless', 'survival', 'duel', 'race'].includes(event.mode) ? event.mode : 'tour';
  const openid = openId(event, context);
  if (!openid) return { ok: false, code: 'OPENID_REQUIRED' };
  await db.collection('cosmos_scores').add({ data: { _openid: openid, game: 'cosmos', score, level, mode, source: 'wechat-mini-game', createdAt: db.serverDate() } });
  return { ok: true, score, level, mode };
};
