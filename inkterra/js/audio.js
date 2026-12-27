// Efectos sintetizados en vivo y música grabada.
export const A = { muted: false, vol: .8, mv: .8, sv: .8 };
let AC = null, mg = null, rev = null, cur = '', mus = null, lp = null, fxg = null, jg = null, out = null;
export function ac() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); out = AC.createGain(); out.gain.value = A.muted ? 0 : A.vol; const cp = AC.createDynamicsCompressor(); out.connect(cp); cp.connect(AC.destination); mg = fxg = AC.createGain(); fxg.gain.value = A.sv; fxg.connect(out); mus = AC.createGain(); mus.gain.value = A.mv; lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 19000; mus.connect(lp); lp.connect(out); jg = AC.createGain(); jg.gain.value = .95; jg.connect(out); const len = AC.sampleRate * 2.2, b = AC.createBuffer(2, len, AC.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); } rev = AC.createConvolver(); rev.buffer = b; const rg = AC.createGain(); rg.gain.value = .32; rev.connect(rg); rg.connect(mg); setTimeout(() => startM(cur), 0); } catch (e) { AC = null; } }
  if (AC && AC.state === 'suspended') { try { AC.resume(); } catch (e) { } } return AC;
}
export function mute(v) { A.muted = v; if (out) out.gain.value = v ? 0 : A.vol; }
addEventListener('visibilitychange', () => { if (AC && out) out.gain.value = document.hidden || A.muted ? 0 : A.vol; });
function tone(f, d, type, v, delay = 0, glide, o = {}) { const a = AC; if (!a || A.muted) return; const t = (o.at || a.currentTime) + delay, os = a.createOscillator(), g = a.createGain(); os.type = type || 'sine'; os.frequency.setValueAtTime(f, t); if (glide) os.frequency.exponentialRampToValueAtTime(Math.max(30, f * glide), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v || .15, t + (o.a || .008)); g.gain.exponentialRampToValueAtTime(.0001, t + d); let n = os; if (o.lp) { const l = a.createBiquadFilter(); l.type = 'lowpass'; l.frequency.setValueAtTime(o.lp, t); os.connect(l); n = l; } n.connect(g); g.connect(o.m ? mus : mg); if (o.rv) g.connect(rev); os.start(t); os.stop(t + d + .03); }
let nb = null; function noise(d, v, f0, f1, delay = 0, q = 1, o = {}) { const a = AC; if (!a || A.muted) return; if (!nb) { nb = a.createBuffer(1, a.sampleRate, a.sampleRate); const x = nb.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; } const t = (o.at || a.currentTime) + delay, s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(); s.buffer = nb; s.loop = true; b.type = o.t || 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b); b.connect(g); g.connect(o.m ? mus : mg); if (o.rv) g.connect(rev); s.start(t, Math.random() * .5); s.stop(t + d + .02); }
const mid = n => 440 * Math.pow(2, (n - 69) / 12);
const splat = (v = 1) => { noise(.16, .35 * v, 900, 180, 0, .8); noise(.3, .2 * v, 2600, 500, .03, 2, { rv: 1 }); for (let i = 0; i < 4; i++) tone(500 + Math.random() * 700, .07, 'sine', .05 * v, .06 + Math.random() * .22, .5, { rv: 1 }); };
export function sfx(k) {
  if (!ac()) return; const r = { rv: 1 }; switch (k) {
    case 'tap': tone(660, .06, 'triangle', .09); break;
    case 'pop': tone(420 + Math.random() * 90, .09, 'sine', .2, 0, 2.1); noise(.03, .06, 2400, 1800); break;
    case 'plop': tone(620, .13, 'sine', .2, 0, .45); tone(300, .12, 'sine', .14, .07, 1.9, r); break;
    case 'page': noise(.16, .16, 1500, 4200, 0, .8); noise(.12, .1, 3800, 1800, .1, .8, r); break;
    case 'boing': tone(230, .28, 'triangle', .16, 0, 1.9); tone(460, .2, 'sine', .08, .04, .7, r); break;
    case 'boom': tone(70, .9, 'sine', .5, 0, .4); noise(.5, .25, 300, 60, 0, .7, r); break;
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
/* ---------- música: grabaciones propias (music/*.mp3, partitura en music/compose.mjs) ---------- */
const LEN = { title: 83.4783, path: 68.5714, cozy: 83.4783, spring: 60.9524, battle: 55.3846, boss: 52.6829, gray: 58.1818, sad: 51.4286, imp: 37.8947, hope: 55.3846, draw: 36.9231 };
const raw = {}, buf = {}, use = []; let play = null, tok = 0;
const bytes = n => raw[n] || (raw[n] = fetch(new URL('../music/' + n + '.mp3', import.meta.url)).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).catch(e => { delete raw[n]; throw e; }));
const decode = b => new Promise((ok, no) => { const p = AC.decodeAudioData(b.slice(0), ok, no); if (p && p.catch) p.catch(no); });
async function load(n) { if (!buf[n]) buf[n] = await decode(await bytes(n)); const i = use.indexOf(n); if (i >= 0) use.splice(i, 1); use.push(n); while (use.length > 4) delete buf[use.shift()]; return buf[n]; }
export const preload = (...l) => l.forEach(n => bytes(n).catch(() => { }));
function stopM(d = .7) { if (!play) return; const { s, g } = play, t = AC.currentTime; play = null; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + d); s.stop(t + d + .05); }
async function startM(n) { if (!AC || !n) return; const id = ++tok; let b; try { b = await load(n); } catch (e) { return; } if (id !== tok || cur !== n) return; stopM(); const s = AC.createBufferSource(), g = AC.createGain(), t = AC.currentTime; s.buffer = b; s.loop = true; s.loopStart = .22; s.loopEnd = Math.min(b.duration - .01, .22 + LEN[n]); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + .35); s.connect(g); g.connect(mus); s.start(t, .13); play = { s, g, n }; }
export function music(n) { if (cur === n) return; cur = n; if (AC) startM(n); else bytes(n).catch(() => { }); }
// fanfarria corta por encima: baja la música mientras suena
export async function jingle(n) { if (!ac()) return; try { const b = await load(n), s = AC.createBufferSource(), t = AC.currentTime; s.buffer = b; s.connect(jg); s.start(); duck = t + b.duration - 1.6; mixM(); setTimeout(mixM, (b.duration - 1.5) * 1000); } catch (e) { } }
let duck = 0, muff = false; function mixM() { if (!AC) return; const t = AC.currentTime; mus.gain.setTargetAtTime(A.mv * (duck > t ? .12 : muff ? .6 : 1), t, .12); lp.frequency.setTargetAtTime(muff ? 850 : 19000, t, .1); }
export function muffle(v) { muff = v; mixM(); } // en el menú la música suena "bajo el agua"
export function volumes(m, s) { A.mv = m; A.sv = s; if (AC) { mixM(); fxg.gain.value = s; } }
export const audioState = () => ({ cur, on: !!play, name: play && play.n, st: AC && AC.state, bufs: use.slice() });
