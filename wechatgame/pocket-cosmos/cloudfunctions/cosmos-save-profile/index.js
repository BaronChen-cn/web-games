const cloud = require('@cloudbase/node-sdk');
function openId(event, context) {
  return context.OPENID || context.openId || process.env.WX_OPENID ||
    context.extendedContext?.environment?.WX_OPENID || event?.userInfo?.openId || '';
}
exports.main = async (event, context) => {
  const db = cloud.init({ env: cloud.SYMBOL_DEFAULT_ENV, context, accessKey: process.env.CLOUDBASE_APIKEY }).database();
  const openid = openId(event, context);
  if (!openid) return { ok: false, code: 'OPENID_REQUIRED' };
  const level = Math.max(1, Math.min(150, Number(event.level) || 1));
  const best = Math.max(0, Math.floor(Number(event.best) || 0));
  const powers = Array.isArray(event.powers) ? event.powers.filter(v => Number.isInteger(v) && v >= 0 && v < 12).slice(0, 12) : [];
  const now = db.serverDate();
  const existing = await db.collection('cosmos_profiles').where({ _openid: openid }).limit(1).get();
  if (existing.data.length) {
    await db.collection('cosmos_profiles').doc(existing.data[0]._id).update({ data: { level: Math.max(existing.data[0].level || 1, level), best: Math.max(existing.data[0].best || 0, best), powers, updatedAt: now } });
  } else {
    await db.collection('cosmos_profiles').add({ data: { _openid: openid, level, best, powers, createdAt: now, updatedAt: now } });
  }
  return { ok: true, level, best, powers };
};
