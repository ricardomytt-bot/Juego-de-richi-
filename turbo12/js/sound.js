/* Sonido realista: motor por capas, rivales en 3D, viento, llantas, público, golpes y música. Todos los audios son propios. */
window.SND = (() => {
  // duración exacta de cada bucle en segundos (los archivos traen un margen a cada lado para que no se note la unión)
  const LEN = {crowd:7.00000,gravel:3.00000,m_menu:36.92306,m_r0:37.89472,m_r1:41.73912,m_r2:34.28571,m_r3:39.45204,m_sad:30.96773,m_story:26.66667,m_tense:18.46152,m_win:22.85712,off5500:2.59637,off9500:2.60211,on11200:2.60358,on4500:2.61333,on6500:2.60308,on8800:2.60454,rain:5.00000,riv10800:2.60000,riv7600:2.60526,road:5.00000,skid:2.20000,wind:5.00000};
  const ONE = ['crash0', 'crash1', 'crash2', 'gun2', 'jack', 'snap', 'debris', 'thunder', 'shift', 'pop0', 'pop1', 'pop2', 'turbo', 'pass', 'light', 'go', 'radio', 'click', 'camera', 'kerb', 'cheer', 'ooh'], BUF = {}, PAD = .15, load = {};
  let ac = null, fx, mus, musDuck, eng, amb, wet, W = null, song = '', cur = null, ready = false, failed = false, all = null;
  const E = { gear: 0, rpm: 4200, load: 0, cut: 0, pops: 0, boost: false }, near = new Map();
  const G = (v, to) => { const g = ac.createGain(); g.gain.value = v; g.connect(to); return g; }, set = (p, v, k = .05) => p.setTargetAtTime(v, ac.currentTime, k), cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const get = n => load[n] || (load[n] = fetch('audio/' + n + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((y, x) => { const p = ac.decodeAudioData(b, y, x); if (p && p.catch) p.catch(() => { }); })).then(b => BUF[n] = b).catch(e => { delete load[n]; throw e; }));
  function loop(n, out, vol = 0) { const s = ac.createBufferSource(), g = G(vol, out); s.buffer = BUF[n]; s.loop = true; s.loopStart = PAD; s.loopEnd = PAD + LEN[n]; s.connect(g); s.start(0, PAD + Math.random() * LEN[n] * .9); return { s, g: g.gain, r: s.playbackRate, stop() { try { s.stop(); } catch (e) { } g.disconnect(); } }; }
  const pan = out => { if (!ac.createStereoPanner) return { node: out, set() { } }; const p = ac.createStereoPanner(); p.connect(out); return { node: p, set: v => set(p.pan, cl(v, -1, 1), .04), end: () => p.disconnect() }; };
  function play(n, vol = 1, rate = 1, pn = 0, out = fx) { if (!ac || !BUF[n] || ac.state !== 'running') return false; const s = ac.createBufferSource(), g = G(vol, null || out); s.buffer = BUF[n]; s.playbackRate.value = rate; if (pn && ac.createStereoPanner) { g.disconnect(); const p = ac.createStereoPanner(); p.pan.value = cl(pn, -1, 1); g.connect(p); p.connect(out); s.onended = () => { g.disconnect(); p.disconnect(); }; } else s.onended = () => g.disconnect(); s.connect(g); s.start(); return true; }
  function init(ctx, master, musBus) {
    ac = ctx; fx = G(1, master); mus = musBus; musDuck = G(1, mus); eng = G(0, fx); amb = G(0, fx);
    // eco de las gradas y los muros
    const n = ac.sampleRate * 1.1 | 0, ir = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++) { const t = i / ac.sampleRate; lp += ((Math.random() * 2 - 1) - lp) * .35; d[i] = lp * Math.exp(-t * 5.5) * (t < .02 ? 0 : 1); } for (const [t, a] of [[.031, .5], [.047, .4], [.083, .28]]) d[(t + c * .004) * ac.sampleRate | 0] += a; }
    const cv = ac.createConvolver(); cv.buffer = ir; wet = G(0, cv); cv.connect(fx); eng.connect(wet);
    all = Promise.all([...ONE, ...Object.keys(LEN).filter(k => k[1] !== '_')].map(get)).then(() => { ready = true; }).catch(() => { failed = true; });
    if (song) music(song);
  }
  const tracks = new Set();
  function music(n) {
    song = n; if (!ac) return; const k = 'm_' + n; if (cur && cur.k === k) return;
    get(k).then(() => { if (song !== n || (cur && cur.k === k)) return; const old = cur, l = loop(k, musDuck, 0); l.k = k; set(l.g, 1, .35); cur = l; tracks.add(l); l.stopOld = 0; if (old) { set(old.g, 0, .25); setTimeout(() => { old.stop(); tracks.delete(old); if (cur.k !== old.k) { delete BUF[old.k]; delete load[old.k]; } }, 1500); } }).catch(() => { musicFail = true; });
  }
  let musicFail = false;
  function duck(s) { if (!ac) return; const g = musDuck.gain, t = ac.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(.35, t, .08); g.setTargetAtTime(1, t + s, .4); }
  function begin() {
    W = {}; for (const n of ['on4500', 'on6500', 'on8800', 'on11200', 'off5500', 'off9500']) W[n] = loop(n, eng); for (const n of ['wind', 'road', 'rain', 'skid', 'gravel', 'crowd']) W[n] = loop(n, amb);
    set(eng.gain, 1, .1); set(amb.gain, 1, .1); Object.assign(E, { gear: 0, rpm: 4200, load: 0, cut: 0, pops: 0, boost: false, side: 0, kerb: 0 });
  }
  function end() { if (!W) return; const w = W; W = null; set(eng.gain, 0, .08); set(amb.gain, 0, .15); set(wet.gain, 0, .1); for (const [, r] of near) kill(r); near.clear(); setTimeout(() => { for (const k in w) w[k].stop(); }, 700); }
  const kill = r => { set(r.a.g, 0, .08); set(r.b.g, 0, .08); setTimeout(() => { r.a.stop(); r.b.stop(); r.p.end && r.p.end(); }, 400); };
  const TOP = [15, 23, 32, 42, 53, 65, 80, 104], ON = [['on4500', 4500], ['on6500', 6500], ['on8800', 8800], ['on11200', 11200]], OFF = [['off5500', 5500], ['off9500', 9500]];
  function blend(set_, rpm, vol) { // mezcla las dos capas vecinas con potencia constante
    let i = 0; while (i < set_.length - 1 && rpm > set_[i + 1][1]) i++; set_.forEach(([n, c], k) => { let g = 0; if (k === i || k === i + 1) { const a = set_[i][1], b = set_[Math.min(i + 1, set_.length - 1)][1], u = b > a ? cl(Math.log(rpm / a) / Math.log(b / a)) : 0; g = k === i ? Math.cos(u * 1.5708) : Math.sin(u * 1.5708); } set(W[n].g, g * vol, .03); set(W[n].r, cl(rpm / c, .5, 1.6), .025); });
  }
  // un paso por cuadro de la carrera
  function step(dt, o) {
    if (!ready || !ac) return false; if (ac.state !== 'running') return true; if (!W) begin(); const p = o.p, real = o.on.eng, sp = o.on.spat, v = p.v, gas = o.pit ? 0 : o.gas || o.boost ? 1 : 0;
    // caja de 8 marchas
    let g = E.gear, sh = 0; if (v > TOP[g] && g < 7) { g++; sh = 1; } else if (g > 0 && v < TOP[g - 1] * .86) { g--; sh = -1; } if (sh) { E.gear = g; E.cut = sh > 0 ? .055 : .09; if (real) { play('shift', .5, .95 + Math.random() * .1); if (sh < 0 || E.boost) play('pop' + (Math.random() * 3 | 0), .28); } }
    const lo = 5200 + g * 420, want = o.wait ? 4300 + (gas ? 4700 + Math.sin(o.t * 9) * 700 : Math.sin(o.t * 5) * 150) : v < 3 ? 4300 + gas * 2500 : Math.max(4300, 12000 * v / TOP[g] * (g === 7 ? 1.02 : 1)); E.rpm += (Math.max(o.wait ? 0 : Math.min(want, lo), want) - E.rpm) * Math.min(1, dt * (sh ? 30 : 16)); E.cut = Math.max(0, E.cut - dt); const was = E.load; E.load += (gas - E.load) * Math.min(1, dt * 14);
    if (was > .55 && E.load <= .55 && E.rpm > 7500) E.pops = 2 + Math.random() * 3 | 0; if (E.pops && real && Math.random() < dt * 14) { E.pops--; play('pop' + (Math.random() * 3 | 0), .22 + Math.random() * .16, .85 + Math.random() * .3); }
    const ld = E.cut > 0 ? .15 : E.load, R = real ? .62 : 0; blend(ON, E.rpm * (1 + .006 * Math.sin(o.t * 31)), ld * R); blend(OFF, E.rpm, (1 - ld) * R * .75); if (o.boost && !E.boost) play('turbo', .5); E.boost = o.boost;
    // aire, llantas, piano y grava
    const u = v / 95, ax = Math.abs(p.x), side = Math.sign(p.x) || 1; set(W.wind.g, u * u * .5, .1); set(W.wind.r, .75 + u * .6, .1); set(W.road.g, cl(u * 1.3) * .24 * (ax < 8.4 ? 1 : .4), .08); set(W.road.r, .6 + u * .7, .1); set(W.rain.g, o.rain * .4, .3);
    const sk = cl((o.lat - 11) / 26) * (v > 14 ? 1 : 0) + (o.brake && v > 25 ? .45 : 0) + (o.go && v < 14 && gas && !o.wait ? .5 : 0); set(W.skid.g, cl(sk) * .34 * (o.rain || o.snow ? .35 : 1), .05); set(W.skid.r, .85 + u * .3, .1); set(W.gravel.g, ax > 8.4 && v > 4 ? cl(.15 + u) * .55 : 0, .05); set(W.gravel.r, .7 + u * .6, .1);
    if (ax > 6.9 && ax < 8.6 && v > 8) { if ((E.kerb -= dt) <= 0) { play('kerb', .5, .9 + Math.random() * .2, side * .5); E.kerb = cl(2.1 / v, .035, .2); } } else E.kerb = 0;
    // público y eco según la cercanía de las gradas
    const c = cl(1 - (o.stand - 14) / 75); set(W.crowd.g, sp ? .05 + c * c * (.34 + .4 * o.hype) : .10, .15); set(wet.gain, sp ? c * .34 : 0, .12);
    // rivales: volumen por distancia, lado y efecto Doppler
    const seen = new Set(); if (real) o.cars.map((q, i) => ({ q, i, dx: q.m.position.x - o.me.x, dz: q.m.position.z - o.me.z })).map(e => (e.r = Math.hypot(e.dx, e.dz), e)).filter(e => e.r < 110).sort((a, b) => a.r - b.r).slice(0, 4).forEach(({ q, dx, dz, r }) => {
      let n = near.get(q); if (!n) { const pp = pan(eng); n = { p: pp, a: loop('riv7600', pp.node), b: loop('riv10800', pp.node), r, vr: 0, gap: q.d - p.d, k: .96 + Math.random() * .08 }; near.set(q, n); } seen.add(q);
      n.vr += (cl((r - n.r) / Math.max(dt, .004), -70, 70) - n.vr) * Math.min(1, dt * 7); n.r = r; const right = (dx * -Math.cos(o.h) + dz * Math.sin(o.h)), front = dx * Math.sin(o.h) + dz * Math.cos(o.h); n.p.set(sp ? right / Math.max(5, r) * 1.1 : 0);
      let gq = 0; while (gq < 7 && q.v > TOP[gq]) gq++; const rpm = o.wait ? 4800 + 900 * Math.sin(o.t * 7 + n.k * 90) : Math.max(5000, 11800 * q.v / TOP[gq]) * n.k, dop = sp ? 343 / (343 + n.vr * 1.6) : 1, vol = (sp ? .62 / (1 + (r / 9) ** 1.5) : .1) * (front < 0 ? .8 : 1), mix = cl((rpm - 7000) / 4000); set(n.a.g, vol * Math.cos(mix * 1.57), .05); set(n.b.g, vol * Math.sin(mix * 1.57), .05); set(n.a.r, cl(rpm / 7600 * dop, .4, 2), .04); set(n.b.r, cl(rpm / 10800 * dop, .4, 2), .04);
      const gap = q.d - p.d; if (sp && n.gap * gap < 0 && r < 9 && Math.abs(q.v - v) > 5) play('pass', cl(Math.abs(q.v - v) / 30, .2, .8), .9 + Math.random() * .2, right / 5); n.gap = gap;
    }); for (const [q, n] of near) if (!seen.has(q)) { near.delete(q); kill(n); }
    return true;
  }
  const MAP = { gun: ['gun2', .7], jack: ['jack', .7], snap: ['snap', .9], debris: ['debris', .55], thunder: ['thunder', .8], shift: ['shift', .8], radio: ['radio', .6], flash: ['camera', .25], click: ['click', .5], cheer: ['cheer', .75], ooh: ['ooh', .7], light: ['light', .7], go: ['go', .8], whoosh: ['pass', .5] };
  function sfx(n) { if (!ready) return false; if (n === 'screech' || n === 'curb') return !!W; if (n === 'crash') { play('crash' + (Math.random() * 3 | 0), .85, .92 + Math.random() * .16); return true; } const m = MAP[n] || MAP.click; return play(m[0], m[1], .97 + Math.random() * .06); }
  return { wait: () => all, init, music, step, end, sfx, duck, vol: v => { if (ac) set(fx.gain, v); }, get ready() { return ready; }, get song() { return !!cur && !musicFail; }, get pending() { return !musicFail; }, state: () => ({ rpm: E.rpm | 0, gear: E.gear + 1, load: E.load, near: near.size, run: !!W, song: cur && cur.k, ready, failed, gains: W && Object.fromEntries(Object.entries(W).map(([k, l]) => [k, +l.g.value.toFixed(3)])) }) };
})();
