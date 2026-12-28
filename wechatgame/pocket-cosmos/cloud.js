const CLOUD_ENV = 'collective-manatee-d0cdj182e1937';
let enabled = false;
function init() {
  if (!CLOUD_ENV || !wx.cloud || !wx.cloud.init) return false;
  wx.cloud.init({ env: CLOUD_ENV, traceUser: true });
  enabled = true;
  return true;
}
function call(name, data) {
  if (!enabled || !wx.cloud.callFunction) return Promise.resolve(null);
  return wx.cloud.callFunction({ name, data }).then(result => result.result || null).catch(() => null);
}
function persist(profile) { return call('cosmos-save-profile', profile); }
function submitScore(score) { return call('cosmos-submit-score', { game: 'cosmos', score }); }
function leaderboard(limit = 20) { return call('cosmos-leaderboard', { game: 'cosmos', limit }); }
module.exports = { init, persist, submitScore, leaderboard };
