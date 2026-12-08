'use strict';
// ====== Audio chiptune con WebAudio (sin archivos) ======
const AU = { ctx: null, mus: null, sfxG: null, step: 0, world: -1, timer: null, vol: { music: .5, sfx: .7 } };
function auInit() {
  if (AU.ctx) { if (AU.ctx.state === 'suspended') AU.ctx.resume(); return; }
  try {
    AU.ctx = new (window.AudioContext || window.webkitAudioContext)();
    AU.mus = AU.ctx.createGain(); AU.sfxG = AU.ctx.createGain();
    AU.mus.connect(AU.ctx.destination); AU.sfxG.connect(AU.ctx.destination);
    auVol();
  } catch (e) { AU.ctx = null; }
}
function auVol() { if (!AU.ctx) return; AU.mus.gain.value = AU.vol.music * .22; AU.sfxG.gain.value = AU.vol.sfx * .4; }
function tone(freq, t0, dur, type, gain, dest, slide) {
  const c = AU.ctx, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t0 + dur);
  g.gain.setValueAtTime(gain, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  o.connect(g); g.connect(dest); o.start(t0); o.stop(t0 + dur + .02);
}
const SFX = {
  click: [[660, .06, 'square', .5]], place: [[330, .07, 'square', .6, 520], [520, .08, 'square', .5]],
  nectar: [[880, .07, 'triangle', .7], [1320, .1, 'triangle', .6]], hit: [[200, .05, 'sawtooth', .35, 90]],
  shoot: [[900, .06, 'square', .25, 400]], boom: [[120, .35, 'sawtooth', .8, 30], [70, .4, 'square', .6, 25]],
  die: [[300, .15, 'square', .4, 60]], zap: [[1200, .15, 'sawtooth', .35, 200], [800, .12, 'square', .3, 100]],
  win: [[523, .12, 'square', .6], [659, .12, 'square', .6], [784, .12, 'square', .6], [1047, .3, 'square', .6]],
  lose: [[392, .2, 'square', .6], [330, .2, 'square', .6], [262, .2, 'square', .6], [196, .5, 'square', .6]],
  boss: [[110, .5, 'sawtooth', .7, 70], [82, .6, 'square', .6, 60]], flag: [[440, .1, 'square', .6], [440, .1, 'square', .6], [660, .3, 'square', .6]],
  heal: [[700, .08, 'triangle', .5], [900, .1, 'triangle', .5]], power: [[200, .4, 'sawtooth', .5, 900]], error: [[140, .12, 'square', .5]], chest: [[500, .08, 'square', .5], [700, .08, 'square', .5], [900, .08, 'square', .5], [1200, .25, 'square', .6]]
};
function sfx(n) {
  if (!AU.ctx || !SFX[n]) return;
  let t = AU.ctx.currentTime;
  SFX[n].forEach((s, i) => tone(s[0], t + (['win', 'lose', 'chest', 'nectar', 'place', 'flag', 'heal'].includes(n) ? i * .09 : 0), s[1], s[2], s[3], AU.sfxG, s[4]));
}
// canciones: [bajo..., melodía] por mundo (notas MIDI, 0 = silencio), 16 pasos
const NOTE = m => 440 * Math.pow(2, (m - 69) / 12);
const SONGS = [
  { bpm: 128, bass: [48, 0, 48, 0, 52, 0, 52, 0, 55, 0, 55, 0, 52, 0, 50, 0], mel: [72, 0, 76, 79, 0, 76, 74, 0, 72, 0, 67, 0, 69, 71, 72, 0] },
  { bpm: 112, bass: [45, 0, 0, 45, 48, 0, 0, 48, 43, 0, 0, 43, 47, 0, 0, 47], mel: [69, 72, 76, 0, 74, 72, 69, 0, 67, 71, 74, 0, 72, 71, 67, 0] },
  { bpm: 120, bass: [50, 0, 50, 51, 50, 0, 50, 53, 50, 0, 50, 51, 48, 0, 48, 0], mel: [74, 0, 75, 74, 0, 70, 0, 72, 74, 0, 75, 77, 75, 74, 72, 0] },
  { bpm: 100, bass: [40, 0, 0, 0, 43, 0, 0, 0, 38, 0, 0, 0, 41, 0, 0, 0], mel: [64, 0, 67, 0, 71, 0, 67, 0, 62, 0, 66, 0, 69, 0, 66, 0] },
  { bpm: 140, bass: [45, 45, 0, 45, 48, 48, 0, 48, 43, 43, 0, 43, 47, 47, 0, 47], mel: [81, 0, 79, 81, 84, 0, 81, 0, 79, 0, 76, 79, 81, 0, 0, 0] } // menú / online
];
function musicPlay(i) {
  if (AU.world === i) return; AU.world = i; AU.step = 0;
  clearInterval(AU.timer); if (i < 0) return;
  const s = SONGS[i];
  AU.timer = setInterval(() => {
    if (!AU.ctx || AU.ctx.state !== 'running') return;
    const t = AU.ctx.currentTime + .02, k = AU.step % 16, d = 60 / s.bpm / 2;
    if (s.bass[k]) tone(NOTE(s.bass[k]), t, d * .9, 'triangle', .9, AU.mus);
    if (s.mel[k]) tone(NOTE(s.mel[k]), t, d * .8, 'square', .35, AU.mus);
    if (k % 4 === 0) tone(60, t, .05, 'square', .4, AU.mus, 30);
    AU.step++;
  }, 60000 / s.bpm / 2);
}
