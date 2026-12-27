// Música y sonidos sintetizados en vivo (sin archivos).
export const A = { muted: false, vol: .55 };
let AC = null, mg = null, rev = null, cur = '', step = 0, next = 0, tm = null, mus = null;
export function ac() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); mg = AC.createGain(); mg.gain.value = A.muted ? 0 : A.vol; const cp = AC.createDynamicsCompressor(); mg.connect(cp); cp.connect(AC.destination); mus = AC.createGain(); mus.gain.value = 1; mus.connect(mg); const len = AC.sampleRate * 2.2, b = AC.createBuffer(2, len, AC.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); } rev = AC.createConvolver(); rev.buffer = b; const rg = AC.createGain(); rg.gain.value = .32; rev.connect(rg); rg.connect(mg); } catch (e) { AC = null; } }
  if (AC && AC.state === 'suspended') { try { AC.resume(); } catch (e) { } } return AC;
}
export function mute(v) { A.muted = v; if (mg) mg.gain.value = v ? 0 : A.vol; }
addEventListener('visibilitychange', () => { if (AC && mg) mg.gain.value = document.hidden || A.muted ? 0 : A.vol; });
function tone(f, d, type, v, delay = 0, glide, o = {}) { const a = AC; if (!a || A.muted) return; const t = (o.at || a.currentTime) + delay, os = a.createOscillator(), g = a.createGain(); os.type = type || 'sine'; os.frequency.setValueAtTime(f, t); if (glide) os.frequency.exponentialRampToValueAtTime(Math.max(30, f * glide), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v || .15, t + (o.a || .008)); g.gain.exponentialRampToValueAtTime(.0001, t + d); let n = os; if (o.lp) { const l = a.createBiquadFilter(); l.type = 'lowpass'; l.frequency.setValueAtTime(o.lp, t); os.connect(l); n = l; } n.connect(g); g.connect(o.m ? mus : mg); if (o.rv) g.connect(rev); os.start(t); os.stop(t + d + .03); }
let nb = null; function noise(d, v, f0, f1, delay = 0, q = 1, o = {}) { const a = AC; if (!a || A.muted) return; if (!nb) { nb = a.createBuffer(1, a.sampleRate, a.sampleRate); const x = nb.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; } const t = (o.at || a.currentTime) + delay, s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(); s.buffer = nb; s.loop = true; b.type = o.t || 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b); b.connect(g); g.connect(o.m ? mus : mg); if (o.rv) g.connect(rev); s.start(t, Math.random() * .5); s.stop(t + d + .02); }
const mid = n => 440 * Math.pow(2, (n - 69) / 12);
const splat = (v = 1) => { noise(.16, .35 * v, 900, 180, 0, .8); noise(.3, .2 * v, 2600, 500, .03, 2, { rv: 1 }); for (let i = 0; i < 4; i++) tone(500 + Math.random() * 700, .07, 'sine', .05 * v, .06 + Math.random() * .22, .5, { rv: 1 }); };
export function sfx(k) {
  if (!ac()) return; const r = { rv: 1 }; switch (k) {
    case 'tap': tone(660, .06, 'triangle', .09); break;
    case 'ok': tone(523, .1, 'triangle', .12, 0, 0, r); tone(784, .16, 'triangle', .12, .07, 0, r); break;
    case 'hit': tone(170, .2, 'triangle', .3, 0, .35); splat(); break;
    case 'super': tone(150, .3, 'triangle', .36, 0, .3); splat(1.3); tone(560, .25, 'square', .06, .08, 1.5, r); tone(840, .3, 'triangle', .1, .16, 1.2, r); break;
    case 'weak': tone(240, .16, 'sine', .16, 0, .7); noise(.14, .12, 600, 200); break;
    case 'sleep': tone(420, .6, 'sine', .12, 0, .5, r); tone(320, .7, 'sine', .1, .25, .5, r); break;
    case 'win': [0, 4, 7, 12, 16].forEach((n, i) => { tone(mid(64 + n), .4, 'triangle', .14, i * .11, 0, r); tone(mid(52 + n), .4, 'sine', .08, i * .11); }); break;
    case 'bad': tone(230, .4, 'sawtooth', .08, 0, .5, { lp: 900, rv: 1 }); tone(170, .5, 'sawtooth', .08, .2, .5, { lp: 700, rv: 1 }); break;
    case 'evo': [0, 4, 7, 12, 16, 19, 24, 28].forEach((n, i) => tone(mid(67 + n), .5, 'triangle', .11, i * .08, 0, r)); noise(1, .08, 3000, 9000, 0, 1, r); break;
    case 'draw': noise(.05, .05, 2600 + Math.random() * 900, 2000, 0, 3); break;
    case 'heal': [0, 4, 7, 11].forEach((n, i) => tone(mid(72 + n), .5, 'sine', .1, i * .08, 0, r)); break;
    case 'ink': tone(300, .16, 'sine', .14, 0, 2.2, r); noise(.2, .07, 500, 1600, 0, 2); break;
    case 'brush': noise(.34, .26, 700, 3200, 0, 1.4, r); break;
    case 'step': noise(.07, .045, 900, 400, 0, 1); break; case 'grass': noise(.12, .05, 3800, 2400, 0, 1.2); break;
    case 'glass': noise(.4, .3, 5200, 3000, 0, 3, r); [2100, 2900, 3700].forEach((f, i) => tone(f, .3, 'sine', .07, i * .03, .9, r)); break; case 'thud': tone(120, .22, 'sine', .5, 0, .4); noise(.12, .3, 400, 120); break;
    case 'whoosh': noise(.55, .22, 300, 1500, 0, .9, r); break; case 'alert': tone(784, .1, 'square', .05, 0, 0, r); tone(1175, .2, 'square', .05, .09, 0, r); break;
    case 'roar': tone(95, 1, 'sawtooth', .3, 0, .5, { lp: 700, rv: 1 }); tone(142, .9, 'sawtooth', .18, .04, .45, { lp: 800, rv: 1 }); noise(.8, .22, 500, 160, 0, .7, r); break;
  }
}
export function cry(idx, big) { if (!ac()) return; const f = (big ? 130 : 330) + (idx * 97 % 7) * 55, t = ['triangle', 'square', 'sawtooth'][idx % 3]; tone(f, .12, t, .07, 0, 1.4, { lp: 2400, rv: 1 }); tone(f * 1.3, .2, t, .07, .1, .6 + (idx % 4) * .2, { lp: 2400, rv: 1 }); }
export const VOICE = { p: [360, 'triangle'], gar: [430, 'square'], tiz: [300, 'sawtooth'], ana: [250, 'triangle'], imp: [92, 'sawtooth'], npc: [330, 'square'], kid: [560, 'square'], don: [200, 'square'] };
export function blip(v) { if (!AC) return; const p = v || [330, 'square']; tone(p[0] * (.9 + Math.random() * .38), .06, p[1], p[1] === 'triangle' ? .06 : .03, 0, 0, { lp: 2200 }); }
const TR = {
  gray: { root: 50, sc: [0, 3, 5, 7, 10], bpm: 60, w: 'sine', pat: [0, 2, 1, 3, 2, 4, 3, 1], ch: [[0, 3, 7], [-4, 0, 3], [-2, 2, 5], [0, 3, 7]], pad: .05, dr: 0 },
  cozy: { root: 57, sc: [0, 2, 4, 7, 9], bpm: 84, w: 'triangle', pat: [0, 2, 4, 2, 3, 1, 2, 0, 5, 4, 2, 3, 1, 2, 4, 2], ch: [[0, 4, 7], [5, 9, 12], [-3, 0, 4], [-5, -1, 2]], pad: .035, dr: 1 },
  spring: { root: 62, sc: [0, 2, 4, 7, 9], bpm: 108, w: 'triangle', pat: [0, 1, 2, 4, 3, 2, 4, 5, 7, 5, 4, 2, 3, 4, 2, 1], ch: [[0, 4, 7], [-5, -1, 2], [-3, 0, 4], [5, 9, 12]], pad: .03, dr: 1 },
  path: { root: 55, sc: [0, 2, 4, 7, 9], bpm: 94, w: 'triangle', pat: [0, 2, 1, 3, 4, 2, 3, 1, 5, 4, 3, 2, 4, 3, 1, 0], ch: [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [-5, -1, 2]], pad: .035, dr: 1 },
  battle: { root: 52, sc: [0, 3, 5, 7, 10], bpm: 134, w: 'square', pat: [0, 0, 2, 0, 3, 0, 2, 4, 5, 4, 3, 2, 3, 2, 1, 2], ch: [[0, 3, 7], [-4, 0, 3], [-2, 2, 5], [-5, -1, 2]], pad: .03, dr: 3 },
  boss: { root: 46, sc: [0, 1, 5, 7, 8], bpm: 148, w: 'sawtooth', pat: [0, 2, 0, 3, 0, 4, 1, 3, 5, 3, 4, 1, 0, 2, 1, 0], ch: [[0, 3, 7], [1, 5, 8], [-4, 0, 3], [-5, -1, 2]], pad: .045, dr: 3 },
  title: { root: 55, sc: [0, 2, 4, 7, 9], bpm: 76, w: 'triangle', pat: [0, 2, 4, 3, 2, 1, 2, 0, 5, 4, 2, 4, 3, 2, 1, 2], ch: [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [-5, -1, 2]], pad: .045, dr: 0 },
  sad: { root: 48, sc: [0, 3, 5, 7, 10], bpm: 56, w: 'sine', pat: [2, 1, 0, 1, 3, 2, 1, 0], ch: [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]], pad: .05, dr: 0 } };
function sched() { if (!AC || !cur) return; if (A.muted || document.hidden) { next = AC.currentTime + .1; return; } const tr = TR[cur], e8 = 30 / tr.bpm; if (next < AC.currentTime) next = AC.currentTime + .05; while (next < AC.currentTime + .28) { const at = next, s = step, bar = Math.floor(s / 8), ch = tr.ch[bar % 4], loop = Math.floor(s / 64), O = { at, m: 1, rv: 1 }; const pi = tr.pat[(s + (loop % 2 ? 3 : 0)) % tr.pat.length], n = tr.root + tr.sc[pi % 5] + 12 * Math.floor(pi / 5) + 12; if (!(tr.dr < 3 && s % 8 === 7) && !(tr.dr === 0 && s % 2 && loop % 2 === 0)) { tone(mid(n), e8 * 1.9, tr.w, tr.w === 'sawtooth' || tr.w === 'square' ? .022 : .045, 0, 0, { ...O, lp: 2600 }); if (tr.w === 'triangle') tone(mid(n + 12), e8 * 1.2, 'sine', .014, 0, 0, O); } if (s % 8 === 0) ch.forEach(c => { [0, .06].forEach(d => tone(mid(tr.root + c) * (1 + d * .06), e8 * 8.6, 'sawtooth', tr.pad * .34, 0, 0, { ...O, a: e8 * 1.6, lp: 750 })); }); if (tr.dr > 1 ? s % 2 === 0 : s % 4 === 0) tone(mid(tr.root - 12 + ch[0] + (s % 8 === 6 ? 7 : 0)), e8 * (tr.dr > 1 ? 1.6 : 3.4), 'triangle', .11, 0, 0, { at, m: 1, lp: 600 }); if (tr.dr === 1) { if (s % 2) noise(.04, .012, 7000, 6000, 0, 1, { at, m: 1 }); if (s % 8 === 4) noise(.1, .03, 1900, 1200, 0, 1.2, { at, m: 1, rv: 1 }); } if (tr.dr === 3) { if (s % 4 === 0) tone(125, .16, 'sine', .22, 0, .35, { at, m: 1 }); if (s % 4 === 2) noise(.13, .07, 1900, 900, 0, .8, { at, m: 1, rv: 1 }); noise(.03, .018, 8000, 7000, 0, 1, { at, m: 1 }); } step++; next += e8; } }
export function music(n) { if (cur === n) return; cur = n; step = 0; if (AC) next = AC.currentTime + .15; if (!tm) tm = setInterval(sched, 90); }
