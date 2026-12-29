const sounds = {};
let enabled = true;
const files = { bite: 'assets/audio/bite.wav', dash: 'assets/audio/dash.wav', bossHit: 'assets/audio/boss-hit.wav', result: 'assets/audio/result.wav' };
function init() {
  if (!wx.createInnerAudioContext) { enabled = false; return; }
  Object.keys(files).forEach(key => {
    try { const audio = wx.createInnerAudioContext(); audio.src = files[key]; audio.volume = .42; sounds[key] = audio; } catch (error) { enabled = false; }
  });
}
function play(key) {
  if (!enabled || !sounds[key]) return;
  try { sounds[key].stop(); sounds[key].play(); } catch (error) {}
}
function setEnabled(value) { enabled = !!value; }
module.exports = { init, play, setEnabled };
