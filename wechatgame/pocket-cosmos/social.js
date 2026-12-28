const SOCIAL_TITLE = '吞噬宇宙 · 从一粒星尘成长到整座城市';
function init() {
  if (wx.showShareMenu) wx.showShareMenu({ menus: ['shareAppMessage', 'shareTimeline'] });
  if (wx.onShareAppMessage) wx.onShareAppMessage(() => ({ title: SOCIAL_TITLE, query: 'via=menu' }));
}
function login(onReady) {
  if (!wx.login) return;
  wx.login({ success: result => onReady && onReady(result.code), fail: () => onReady && onReady('') });
}
function share(payload) {
  if (!wx.shareAppMessage) return false;
  wx.shareAppMessage({
    title: payload.title || SOCIAL_TITLE,
    query: `level=${payload.level || 1}&mode=${payload.mode || 'tour'}&score=${payload.score || 0}`
  });
  return true;
}
module.exports = { init, login, share };
