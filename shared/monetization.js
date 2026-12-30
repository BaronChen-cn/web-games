/* Shared H5 Games Ads adapter. It remains a no-op until the AdSense H5 product is enabled. */
(function (window, document) {
  'use strict'
  var lastBreak = Number(localStorage.getItem('wg_ad_break_at') || 0)
  var minimumGap = 120000
  function log(name, data) {
    window.gtag && window.gtag('event', name, Object.assign({ game_id: document.body.dataset.id }, data || {}))
  }
  function api() { return typeof window.adBreak === 'function' ? window.adBreak : null }
  function configure(sound) {
    if (typeof window.adConfig === 'function') window.adConfig({ preloadAdBreaks: 'auto', sound: sound ? 'on' : 'off' })
  }
  function canBreak() { return Date.now() - lastBreak >= minimumGap }
  function replay(fn, reason) {
    var adBreak = api()
    if (!adBreak || !canBreak()) return fn()
    lastBreak = Date.now(); localStorage.setItem('wg_ad_break_at', String(lastBreak))
    var resumed = false
    function resume() { if (!resumed) { resumed = true; fn() } }
    log('ad_opportunity', { format: 'interstitial', placement: reason })
    adBreak({ type: 'next', name: reason,
      beforeAd: function () { log('ad_started', { format: 'interstitial', placement: reason }) },
      afterAd: function () { log('ad_closed', { format: 'interstitial', placement: reason }) },
      adBreakDone: resume })
    window.setTimeout(resume, 2500)
  }
  function rewardButton(label, handler) {
    var button = document.createElement('button')
    button.className = 'ad-reward'; button.textContent = label
    button.onclick = function () {
      var adBreak = api()
      if (!adBreak) { button.textContent = '广告服务暂不可用'; return }
      button.disabled = true
      var granted = false
      log('ad_opportunity', { format: 'rewarded', placement: 'result_bonus' })
      adBreak({ type: 'reward', name: 'result_bonus',
        beforeAd: function () { log('ad_started', { format: 'rewarded', placement: 'result_bonus' }) },
        beforeReward: function (showAd) { showAd() },
        adViewed: function () { granted = true; handler(); log('ad_reward_granted', { placement: 'result_bonus' }); button.textContent = '奖励已领取' },
        adDismissed: function () { button.disabled = false; log('ad_reward_dismissed', { placement: 'result_bonus' }) },
        adBreakDone: function () { if (!granted) button.disabled = false }
      })
    }
    return button
  }
  window.WebGamesAds = { configure: configure, replay: replay, rewardButton: rewardButton,
    onLevelComplete: function (data) { log('ad_level_complete', data) } }
  configure(true)
})(window, document)
