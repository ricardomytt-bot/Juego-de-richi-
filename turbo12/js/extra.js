/* Pantalla de carga, clima y hora, daños, cámaras, repetición y boxes animados.
   Usa las variables de game.js (se cargan antes de que empiece el juego). */

/* ---------- pantalla de carga ---------- */
window.LOAD = (() => {
  const q = id => document.getElementById(id), box = q('load'), LT = [...document.querySelectorAll('#lights i')];
  const TIPS = ['Suelta el acelerador un poco antes de la curva: sales más rápido.', 'Ve justo detrás de otro auto: el aire te empuja. Se llama rebufo.', 'Guarda el turbo para las rectas largas.', 'Si se rompe tu alerón, entra a boxes: te ponen uno nuevo.', 'Toca 📷 para cambiar a la cámara de cabina.', 'Con lluvia, frena antes y gira con suavidad.', 'Al terminar puedes ver la repetición de tu carrera.', 'Los muros quitan velocidad y rompen piezas.'];
  let tip = Math.random() * TIPS.length | 0, on = true, shown = performance.now(), pr = 0;
  const step = v => { pr = Math.max(pr, v); LT.forEach((l, i) => l.classList.toggle('on', pr * 5 > i + .02)); q('loadbar').style.transform = 'scaleX(' + pr + ')'; };
  // espera a que la pantalla de verdad se haya pintado antes de ocupar el procesador
  const paint = () => new Promise(r => { let d = 0; const f = () => { if (!d) { d = 1; r(); } }; requestAnimationFrame(() => setTimeout(f, 0)); setTimeout(f, 120); });
  function show(title, sub, img) { on = true; pr = 0; shown = performance.now(); q('loadT').textContent = title || ''; q('loadS').textContent = sub || ''; q('loadtip').textContent = '💡 ' + TIPS[tip = (tip + 1) % TIPS.length]; q('loadbg').style.backgroundImage = img ? `url(img/${img}.jpg)` : ''; box.classList.remove('out', 'go'); box.style.display = 'flex'; step(.04); return paint(); }
  async function hide(min = 550) { step(1); const w = min - (performance.now() - shown); if (w > 0) await new Promise(r => setTimeout(r, w)); box.classList.add('go'); await new Promise(r => setTimeout(r, 140)); box.classList.add('out'); on = false; setTimeout(() => { if (!on) box.style.display = 'none'; }, 480); }
  const most = (list, ms, a = 0, b = 1) => { let n = 0; list = list.filter(Boolean); return Promise.race([Promise.all(list.map(x => Promise.resolve(x).catch(() => { }).then(() => { n++; step(a + (b - a) * n / list.length); }))), new Promise(r => setTimeout(r, ms))]); };
  return { show, hide, step, paint, most, get on() { return on; } };
})();

/* ---------- clima y hora: un plan por carrera ---------- */
const WX = {
  plan() {
    const m = race.mode, q0 = m === 'quali'; let s = m === 'online' ? (Math.abs(race.rid || 7) % 2147483646) + 1 : 1 + Math.random() * 2e9 | 0; const r = () => (s = s * 16807 % 2147483647) / 2147483647; r(); r();
    this.t0 = q0 ? .3 : 0; this.t1 = q0 ? .3 : 1; this.base = race.rain ? 1 : 0; this.ev = null; this.rk = this.wet = this.base; this.snow = race.track === 3 && !race.rain; this.told = 0; this.dt_ = 0;
    if (!race.rain && (m === 'quick' || m === 'tour' || m === 'online') && r() < .6) { const a = .2 + r() * .25; this.ev = [a, a + .28 + r() * .12]; }
    race.wet = this.wet; FX.sky(this.rk, this.t0, this.wet); weather(!!this.rk || !!this.ev || m === 'demo', this.snow);
  },
  step(dt) {
    const k = demo ? 0 : Math.min(1, p.d / (L * race.laps)); let goal = this.base, tod = this.t0 + (this.t1 - this.t0) * Math.max(0, k);
    if (demo) { goal = FX.on.wx && demo.n >= 0 && ['wx', 'dmg'].includes((DEMO[demo.n] || [])[0]) ? 1 : 0; this.dt_ = (this.dt_ || 0) + ((FX.on.tod ? .85 : 0) - (this.dt_ || 0)) * Math.min(1, dt * .9); tod = this.dt_; }
    if (this.ev && FX.on.wx) { goal = k > this.ev[0] && k < this.ev[1] ? 1 : 0; const w = this.snow; if (goal && this.told < 1) { this.told = 1; radio(w ? 'Empieza a nevar. La pista va a resbalar, con calma.' : 'Está empezando a llover. Frena antes y gira suave.', true); if (!w) sfx('thunder'); } if (!goal && this.told === 1) { this.told = 2; radio(w ? 'Ya paró la nieve. Aprieta otra vez.' : 'Ya paró de llover. La línea se seca primero.', true); } }
    const go = (v, a, up, dn) => v + Math.max(-dt / dn, Math.min(dt / up, a - v)); this.rk = go(this.rk, goal, demo ? 1.6 : 7, demo ? 2 : 9); this.wet = go(this.wet, goal, demo ? 2 : 10, demo ? 2 : 20);
    race.wet = this.wet; FX.sky(this.rk, tod, this.snow ? this.wet * .35 : this.wet); if (drops) drops.k = this.rk;
  }
};

/* ---------- daños: alerones que se rompen y piezas con física ---------- */
const DMG = {
  bits: [], sh: null, n: 0,
  reset() { for (const b of this.bits) { b.g.parent && b.g.parent.remove(b.g); } this.bits = []; this.n = 0; if (this.sh && this.sh.parent) this.sh.parent.remove(this.sh); if (!this.shG) { const g = this.shG = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, .16, .01, .02, .05, .02, .13, 0, 0, 0, .05, .02, .13, -.07, 0, .06], 3)); g.computeVertexNormals(); g.userData.keep = true; } this.sh = new T.InstancedMesh(this.shG, this.shM || (this.shM = new T.MeshStandardMaterial({ color: 0x08090b, roughness: .4, side: T.DoubleSide })), 60); this.sh.frustumCulled = false; this.sh.castShadow = true; this.S = Array.from({ length: 60 }, () => ({ l: 0 })); const o = new T.Object3D(); o.scale.setScalar(0); o.updateMatrix(); for (let i = 0; i < 60; i++) this.sh.setMatrixAt(i, o.matrix); world.add(this.sh); },
  fresh: () => ({ f: 0, r: 0, bits: 0 }),
  shards(m, z, n, v) { const h = m.rotation.y, fx = Math.sin(h), fz = Math.cos(h), R = Math.random; for (let i = 0; i < n; i++) { const s = this.S[this.n = (this.n + 1) % 60]; Object.assign(s, { l: 5, x: m.position.x + fx * z + (R() - .5) * 1.4, y: .3 + R() * .5, z: m.position.z + fz * z + (R() - .5) * 1.4, vx: fx * v * (.35 + R() * .5) + (R() - .5) * 8, vy: 2 + R() * 5, vz: fz * v * (.35 + R() * .5) + (R() - .5) * 8, a: R() * 6, b: R() * 6, w: 8 + R() * 14, s: .6 + R() * 1.3 }); } },
  sparks(m, x, z, v, n) { const h = m.rotation.y, fx = Math.sin(h), fz = Math.cos(h), rx = Math.cos(h), rz = -Math.sin(h), R = Math.random; for (let i = 0; i < n; i++) FX.spark(m.position.x + rx * x + fx * z, .15 + R() * .45, m.position.z + rz * x + fz * z, fx * v * (.4 + R() * .5) - rx * x * R() * 3 + (R() - .5) * 7, 1 + R() * 5.5, fz * v * (.4 + R() * .5) - rz * x * R() * 3 + (R() - .5) * 7, 6, 2.6, .6, 1, .07 + R() * .08, .3 + R() * .6, 0); },
  // suelta la pieza "bit" del auto c (tiene m, v, dmg)
  lose(c, bit) {
    const d = c.dmg || (c.dmg = this.fresh()); if (d.bits & bit) return; d.bits |= bit; const m = c.m || me; if (!FX.on.dmg || !m.piece) return; m.look && m.look(d.bits | (m.ck ? 8 : 0));
    const g = m.piece(bit), h = m.rotation.y, z = bit === 4 ? -2.05 : 2.6, x = bit === 1 ? -.5 : bit === 2 ? .5 : 0, y = bit === 4 ? 1.05 : .25, R = Math.random; if (!g.children.length) return; g.children.forEach(o => o.position.set(-x, -y, -z)); const w = new T.Vector3(x, y, z).applyMatrix4(m.matrixWorld), v = c.v || 0; g.position.copy(w); g.rotation.set(0, h, 0); world.add(g);
    this.bits.push({ g, l: 14, vx: Math.sin(h) * v * .62 + Math.cos(h) * x * 9 + (R() - .5) * 3, vy: 3.5 + R() * 3.5, vz: Math.cos(h) * v * .62 - Math.sin(h) * x * 9 + (R() - .5) * 3, ax: (R() - .5) * 16, ay: (R() - .5) * 12, az: (R() - .5) * 16, near: c === p }); if (this.bits.length > 8) { const o = this.bits.shift(); world.remove(o.g); }
    this.shards(m, z, FX.level === 'low' ? 5 : 12, v); this.sparks(m, x, z, v, 14);
    if (c === p || m.position.distanceTo(me.position) < 40) { sfx('snap'); setTimeout(() => sfx('debris'), 260); }
  },
  repair(c) { c.dmg = this.fresh(); const m = c.m || me; m.look && m.look(m.ck ? 8 : 0); },
  // golpe: cuánto, dónde (f = frente, r = atrás) y de qué lado
  hit(c, w, sev, side) { const d = c.dmg || (c.dmg = this.fresh()); d[w] += sev; if (w === 'f') { if (d.f > .55) this.lose(c, side < 0 ? 1 : 2); if (d.f > 1.15) { this.lose(c, 1); this.lose(c, 2); } } else if (d.r > .8) this.lose(c, 4); },
  grip(c) { const b = FX.on.dmg && c.dmg ? c.dmg.bits : 0; return ((b & 1) + (b >> 1 & 1) + (b >> 2 & 1)) * (cfg.easy === 1 ? .5 : 1); },
  sync() { for (const c of [p, ...cars]) { const m = c && (c === p ? me : c.m); if (m && m.look) m.look((FX.on.dmg && c.dmg ? c.dmg.bits : 0) | (m.ck ? 8 : 0)); } },
  step(dt) {
    for (const b of this.bits) { b.l -= dt; const q = b.g; b.vy -= 13 * dt; q.position.x += b.vx * dt; q.position.y += b.vy * dt; q.position.z += b.vz * dt; const sp = Math.min(1, Math.hypot(b.vx, b.vz) / 8); q.rotation.x += b.ax * dt * sp; q.rotation.y += b.ay * dt * sp; q.rotation.z += b.az * dt * sp; if (q.position.y < .09) { q.position.y = .09; if (b.vy < -2 && b.near && Math.random() < .6) for (let i = 0; i < 4; i++) FX.spark(q.position.x, .1, q.position.z, b.vx * .6 + (Math.random() - .5) * 4, 1 + Math.random() * 3, b.vz * .6 + (Math.random() - .5) * 4, 5, 2, .5, 1, .08, .4, 0); b.vy = Math.abs(b.vy) > 1.4 ? -b.vy * .38 : 0; b.vx *= 1 - 2.4 * dt - (b.vy ? .12 : 0); b.vz *= 1 - 2.4 * dt - (b.vy ? .12 : 0); if (!b.vy) { q.rotation.x *= 1 - 5 * dt; q.rotation.z *= 1 - 5 * dt; } } }
    this.bits = this.bits.filter(b => b.l > 0 || (world.remove(b.g), false));
    const o = this.o || (this.o = new T.Object3D()); let any = false; this.S.forEach((s, i) => { if (s.l <= 0) return; any = true; s.l -= dt; s.vy -= 14 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; if (s.y < .03) { s.y = .03; s.vy *= -.3; s.vx *= .82; s.vz *= .82; s.w *= .7; } s.a += s.w * dt; s.b += s.w * .7 * dt; o.position.set(s.x, s.y, s.z); o.rotation.set(s.a, s.b, 0); o.scale.setScalar(s.l > 0 ? s.s * Math.min(1, s.l) : 0); o.updateMatrix(); this.sh.setMatrixAt(i, o.matrix); }); if (any) this.sh.instanceMatrix.needsUpdate = true;
  }
};

/* ---------- cámaras ---------- */
const CAMS = ['🎥 Persecución', '🪖 Cabina', '📹 Sobre el casco', '🏁 Nariz'], CV = {
  shake: 0, pop: 0, wheel: null,
  // volante propio con pantalla: gira con el auto y muestra marcha y velocidad
  makeWheel() {
    const g = new T.Group(), m = new T.MeshStandardMaterial({ color: 0x08090b, roughness: .5 }), rb = new T.MeshStandardMaterial({ color: 0x050506, roughness: .85 }); soft(g, .20, .115, .024, m, 0, 0, 0); for (const s of [-1, 1]) { const h = add(g, new T.CylinderGeometry(.021, .019, .125, 12), rb, s * .118, -.004, .002); h.rotation.z = s * .16; const gl = add(g, new T.SphereGeometry(.033, 14, 10), this.gm = this.gm || new T.MeshStandardMaterial({ color: 0x101114, roughness: .8 }), s * .122, -.006, -.012); gl.scale.set(.85, 1.35, .9); for (let k = 0; k < 4; k++) { const f = add(g, new T.SphereGeometry(.0125, 8, 6), this.gm, s * .118, .030 - k * .019, -.036); f.scale.set(1.9, .8, 1.1); } const th = add(g, new T.SphereGeometry(.0125, 8, 6), this.gm, s * .098, .024, -.026); th.scale.set(1.7, .9, 1); th.rotation.z = -s * .6; }
    [['#e01b1b', -.072, .036], ['#18b04a', .072, .036], ['#f2c400', -.074, -.030], ['#1f7bff', .074, -.030], ['#ffffff', -.05, -.042], ['#ff7a00', .05, -.042]].forEach(([c, x, y]) => { const b = add(g, new T.CylinderGeometry(.0065, .0065, .008, 12), mat(c, .4), x, y, -.017); b.rotation.x = Math.PI / 2; });
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; this.cx = c.getContext('2d'); this.tx = new T.CanvasTexture(c); this.tx.encoding = T.sRGBEncoding; const s = add(g, new T.PlaneGeometry(.098, .049), new T.MeshBasicMaterial({ map: this.tx }), 0, .010, -.0165); s.rotation.y = Math.PI; this.leds = []; for (let i = 0; i < 9; i++) { const l = add(g, new T.PlaneGeometry(.0075, .0045), new T.MeshBasicMaterial({ color: 0x111111 }), (4 - i) * .0105, .044, -.0165); l.rotation.y = Math.PI; this.leds.push(l); } g.position.set(0, .725, .37); g.rotation.x = .30; g.traverse(o => { if (o.geometry) o.geometry.userData.keep = true; }); return g;
  },
  set(n) { cfg.cam = ((n % CAMS.length) + CAMS.length) % CAMS.length; save(); this.apply(); },
  apply() { if (!me) return; const on = this.mode() === 1; if (me.ck !== on) { me.ck = on; me.look && me.look((p.dmg && FX.on.dmg ? p.dmg.bits : 0) | (on ? 8 : 0)); if (on) { this.wheel = this.wheel || this.makeWheel(); me.add(this.wheel); this.gm.color.copy(col(D[ME][3])).multiplyScalar(.55); } else if (this.wheel && this.wheel.parent) this.wheel.parent.remove(this.wheel); } },
  mode() { return demo ? 0 : REP.on ? REP.shot : me && me.piece ? cfg.cam | 0 : (cfg.cam | 0) === 1 ? 2 : cfg.cam | 0; },
  dash(dt) {
    if (!this.wheel || !me.ck) return; this.wheel.rotation.z = (this.wr = (this.wr || 0) + (p.steer * 1.05 - (this.wr || 0)) * Math.min(1, dt * 14)); if ((this.dt = (this.dt || 0) - dt) > 0) return; this.dt = .09; const x = this.cx, s = SND.state(), kmh = Math.round(p.v * 3.6), gear = p.v < 1 ? 'N' : String(1 + [15, 23, 32, 42, 53, 65, 80].filter(k => p.v > k).length), rp = Math.min(1, p.v < 1 ? .1 : (s.run ? s.rpm / 12400 : .4 + p.v % 13 / 22));
    x.fillStyle = '#04070c'; x.fillRect(0, 0, 256, 128); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffd83d'; x.font = '900 86px system-ui'; x.fillText(gear, 128, 66); x.fillStyle = '#fff'; x.font = '800 38px system-ui'; x.fillText(kmh, 45, 44); x.fillText(rank() + '°', 212, 44); x.font = '700 17px system-ui'; x.fillStyle = '#7fd4ff'; x.fillText('KM/H', 45, 76); x.fillText('V ' + Math.min(race.laps, Math.floor(p.d / L) + 1) + '/' + race.laps, 212, 76); x.fillStyle = '#123'; x.fillRect(10, 106, 236, 12); x.fillStyle = p.boost ? '#ff7a00' : '#2fd0ff'; x.fillRect(10, 106, 2.36 * p.e, 12); this.tx.needsUpdate = true;
    this.leds.forEach((l, i) => l.material.color.setHex(rp * 11 - 1.5 > i ? i < 3 ? 0x22ff55 : i < 6 ? 0xff2222 : 0x7744ff : 0x101216));
  },
  a: new THREE.Vector3(), b: new THREE.Vector3(),
  // coloca la cámara; devuelve true si no es la de persecución
  place(dt) {
    const m = this.mode(), a = this.a, b = this.b; this.shake = Math.max(0, this.shake - dt * 2.2); const near = m === 1 ? .09 : .3; if (cam.near !== near) { cam.near = near; cam.updateProjectionMatrix(); } cam.up.set(0, 1, 0); if (!m || m > 3) return false; me.updateMatrixWorld(true);
    const v = p.v / 90, tt = performance.now() / 1000, off = Math.abs(p.x) > 7 ? 1 : 0, j = (v * v * .0035 + off * v * .012 + this.shake * .05) * (matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 1), jx = Math.sin(tt * 61) * j, jy = Math.sin(tt * 47 + 1) * j, turn = -(p.steer * .10) * Math.min(1, v * 2), tall = cam.aspect < 1;
    if (m === 1) { a.set(-turn * .25 + jx, .935 + jy, .075); b.set(-turn * 9, .60, 9); } else if (m === 2) { a.set(jx, 1.27 + jy, -.62); b.set(-turn * 6, .72, 9); } else { a.set(jx, .60 + jy, 2.30); b.set(-turn * 9, .42, 14); }
    a.applyMatrix4(me.matrixWorld); b.applyMatrix4(me.matrixWorld); cam.position.copy(a); cam.up.set(Math.cos(me.rotation.y) * turn * .22, 1, -Math.sin(me.rotation.y) * turn * .22); cam.lookAt(b); const f = (m === 1 ? (tall ? 84 : 66) : tall ? 80 : 62) + v * 9 + (p.boost ? 7 : 0); cam.fov += (f - cam.fov) * Math.min(1, dt * 6); cam.updateProjectionMatrix(); this.dash(dt); return true;
  }
};

/* ---------- repetición ---------- */
const REP = {
  on: false, F: [], t: 0, shot: 4, spots: [],
  reset() { this.F = []; this.acc = 0; this.on = false; this.spots = []; const n = 16; for (let i = 0; i < n; i++) { const d = (i + .5) * L / n, s = i % 2 ? 1 : -1, v = new T.Object3D(); place(v, d, s * (i % 3 === 0 ? 10.2 : 12.7), i % 3 === 0 ? .9 : 2.6 + i % 4 * 1.1); this.spots.push({ d, p: v.position.clone() }); } },
  rec(dt) { if (this.on || demo || count > .6 && this.F.length > 20) return; if ((this.acc += dt) < .066) return; this.acc = 0; const f = [t, WX.rk, FX.world.tod, WX.wet, +(keys.g || 0), +(keys.b || 0), +p.boost, count]; for (const c of [p, ...cars]) f.push(c.d, c.x, c.v, c.steer || 0, c.dmg ? c.dmg.bits : 0); this.F.push(f); if (this.F.length > 9000) this.F.shift(); },
  get ok() { return this.F.length > 40 && !!world && !!me && this.F[0].length === 8 + 5 * (cars.length + 1); },
  play(from, done, label) {
    if (!this.ok) return done(); this.done = done; this.on = true; this.i = Math.max(0, from < 0 ? this.F.length + from * 15 | 0 : from); this.tt = this.F[this.i | 0][0]; this.over = 0; this.cut = 0; this.shot = 4; this.keep = { p: { ...p, dmg: p.dmg && { ...p.dmg } }, t, cars: cars.map(c => ({ d: c.d, x: c.x, v: c.v, dmg: c.dmg && { ...c.dmg } })) }; DMG.reset(); for (const c of [p, ...cars]) { c.dmg = DMG.fresh(); } me.look && me.look(0); me.ck = false; for (const c of cars) c.m.look && c.m.look(0); state = 'race'; cam.clearViewOffset(); show(true); for (const id of ['steer', 'right', 'hud', 'quit', 'ba', 'cam']) $(id).style.display = 'none'; $('rep').style.display = 'flex'; $('repT').textContent = label || 'REPETICIÓN'; FX.lost(); fade(); setSong('win'); const f = this.F[this.i | 0]; [p, ...cars].forEach((c, k) => { const o = 8 + k * 5; if (f[o + 4]) { c.dmg.bits = f[o + 4]; (c.m || me).look && (c.m || me).look(f[o + 4]); } });
  },
  stop() { if (!this.on) return; this.on = false; $('rep').style.display = 'none'; const k = this.keep; Object.assign(p, k.p); t = k.t; cars.forEach((c, i) => Object.assign(c, k.cars[i])); keys.g = keys.b = 0; CV.apply(); cam.near = .3; cam.up.set(0, 1, 0); const d = this.done; this.done = null; fade(); d && d(); },
  step(dt) {
    const F = this.F, slow = this.over ? .45 : 1; dt *= slow; this.tt += dt; while (this.i < F.length - 2 && F[this.i + 1 | 0][0] < this.tt) this.i++; const a = F[this.i | 0], b = F[Math.min(F.length - 1, (this.i | 0) + 1)], u = b[0] > a[0] ? Math.max(0, Math.min(1, (this.tt - a[0]) / (b[0] - a[0]))) : 1, last = this.i >= F.length - 2 && this.tt > b[0]; if (last) this.over += dt; t = this.tt;
    [p, ...cars].forEach((c, k) => { const o = 8 + k * 5, g = j => a[o + j] + (b[o + j] - a[o + j]) * u; if (last) { c.d += c.v * dt; } else { c.d = g(0); c.x = g(1); c.v = g(2); c.steer = g(3); } const nb = b[o + 4]; if (nb !== (c.dmg ? c.dmg.bits : 0)) { if (!nb) DMG.repair(c); else for (const q of [1, 2, 4]) if (nb & q) DMG.lose(c, q); } });
    keys.g = a[4]; keys.b = a[5]; p.boost = !!a[6]; WX.rk = a[1]; race.wet = a[3]; FX.sky(a[1], a[2], WX.snow ? a[3] * .35 : a[3]); if (drops) drops.k = a[1]; if (this.over > 1.1) this.stop();
  },
  // director: tribuna, dron, cabina… cambia de toma solo
  camera(dt) {
    if ((this.cut -= dt) < 0 || this.shot === 4 && this.sp && me.position.distanceTo(this.sp.p) > 95 && (p.d - this.sp.d) > 0) { const r = this.k = ((this.k || 0) + 1) % 7; this.shot = r === 2 && me.piece ? 1 : r === 4 ? 5 : r === 6 ? 3 : 4; this.cut = this.shot === 4 ? 7 : 3.2; const dl = (p.d + 48 + p.v * .5) % L; this.sp = this.spots.slice().sort((x, y) => Math.abs(wr(x.d - dl)) - Math.abs(wr(y.d - dl)))[0]; if (this.sp) this.sp = { p: this.sp.p, d: p.d + wr(this.sp.d - p.d % L) }; this.f0 = 1; FX.lost(); CV.apply(); }
    if (this.shot < 4) return CV.place(dt); cam.up.set(0, 1, 0); if (cam.near !== .3) cam.near = .3; const q = me.position;
    if (this.shot === 5) { const h = camH + .5 + Math.sin(this.tt * .3) * .4; cam.position.set(q.x - Math.sin(h) * 13, 6.5, q.z - Math.cos(h) * 13); cam.lookAt(q.x + Math.sin(camH) * 5, .5, q.z + Math.cos(camH) * 5); cam.fov = cam.aspect < 1 ? 62 : 46; }
    else { cam.position.copy(this.sp.p); cam.position.y += Math.sin(this.tt * .9) * .04; const d = Math.max(4, cam.position.distanceTo(q)); cam.lookAt(q.x, .6, q.z); const f = Math.max(9, Math.min(62, Math.atan((cam.aspect < 1 ? 6.2 : 4.4) / d) * 114.6)); cam.fov = this.f0 ? f : cam.fov + (f - cam.fov) * Math.min(1, dt * 8); this.f0 = 0; } cam.updateProjectionMatrix(); return true;
  }
};
const wr = v => ((v % L) + L * 1.5) % L - L * .5;

/* ---------- boxes ---------- */
const PIT = {
  sc: null, crew: [], t: 0,
  // se arma durante la pantalla de carga para que la entrada sea inmediata
  build() {
    if (this.sc) { for (const k of ['car', 'wing']) if (this[k]) { this.sc.remove(this[k]); } } else {
      const s = this.sc = new T.Scene(), night = 0; this.hemi = new T.HemisphereLight(0xdfeaff, 0x4a4238, .1); s.add(this.hemi); this.sun = softSun(new T.DirectionalLight(0xffffff, 2)); s.add(this.sun); const k = add(s, new T.SphereGeometry(900, 32, 20), FX.skyMat); k.frustumCulled = false; this.fl = add(s, new T.PlaneGeometry(90, 90), FX.floor('#34363b')); this.fl.material.metalness = 0; this.fl.rotation.x = -Math.PI / 2; this.fl.receiveShadow = true;
      const g = new T.Group(), y = mat('#f2c400', .7), w = mat('#e9edf2', .7), dk = mat('#15171c', .6), st = mat('#565c68', .4, .7), red = mat('#b80f0f', .45); s.add(g); for (const x of [-1.75, 1.75]) box(g, .1, .012, 7.4, y, x, .006, 0); for (const z of [-3.7, 3.7]) box(g, 3.6, .012, .1, y, 0, .006, z); for (const z of [1.75, -1.55]) for (const x of [-1.35, 1.35]) box(g, .7, .012, .07, w, x, .006, z + .5); box(g, .14, .012, 60, w, 3.6, .006, 0);
      // garajes abiertos con herramientas y luz adentro
      for (let i = -3; i < 4; i++) { const z = i * 7.2; box(g, .5, 4.2, .6, w, -6.2, 2.1, z + 3.6); const inn = mat(i ? '#8f959f' : '#a7adb6', .8); box(g, .2, 4.2, 6.6, inn, -12.5, 2.1, z); box(g, 6.2, .12, 6.7, mat('#2c2e34', .8), -9.4, 3.72, z); for (const q of [-1.6, 1.6]) box(g, 4.6, .05, .22, lamp_(3), -9.2, 3.63, z + q); for (let c = 0; c < 4; c++) { box(g, .6, .95, 1, red, -12, .48, z - 2 + c * 1.15); box(g, .5, .05, .9, dk, -12, .98, z - 2 + c * 1.15); } box(g, .1, .9, 1.5, dk, -12.35, 2.3, z - 1); box(g, .02, .78, 1.36, new T.MeshBasicMaterial({ color: i % 2 ? 0x1f7bff : 0x19c37d }), -12.29, 2.3, z - 1); box(g, 5, .02, .1, y, -9.4, .012, z + 2.9); }
      box(g, 7.2, 1.2, 52, w, -9.7, 4.8, 0); box(g, 7.4, .25, 52.2, red, -9.7, 5.5, 0); box(g, 6.8, 2.6, 52, mat('#39424f', .15, .5), -9.9, 6.9, 0); for (let i = -12; i < 13; i++) box(g, .08, 2.6, .12, w, -6.46, 6.9, i * 2.1); box(g, 7.6, .25, 52.4, w, -9.7, 8.3, 0); const sg = add(g, new T.PlaneGeometry(9, .95), textMat('EQUIPO HALCÓN', '#b80f0f', '#fff', 1024, 108), -6.07, 4.8, 0); sg.rotation.y = Math.PI / 2;
      // pórtico con semáforo sobre el auto
      box(g, .16, 3.5, .16, st, -5.9, 1.75, .2); box(g, 8.2, .16, .22, st, -2, 3.42, .2); for (const z of [1.75, -1.55]) { box(g, .12, .12, 3.6, st, 1.75, 3.42, z / 2 + .2); box(g, .12, .12, 3.6, st, -1.75, 3.42, z / 2 + .2); } box(g, .1, .1, 4.4, st, 0, 3.36, 2.3); box(g, .5, .22, .12, dk, 0, 2.5, 4.4); box(g, .05, .8, .05, st, 0, 2.95, 4.4); this.lt = [0, 1].map(i => { const m = new T.MeshBasicMaterial({ color: 0x220000 }); const b = add(g, new T.CircleGeometry(.075, 18), m, i ? .12 : -.12, 2.5, 4.335); b.rotation.y = Math.PI; return m; });
      box(g, .4, 1.05, 56, w, 7.4, .52, 0); box(g, .44, .22, 56, red, 7.4, .85, 0); for (let i = -4; i < 5; i++) for (let k = 0; k < 4; k++) { const o = add(g, new T.TorusGeometry(.29, .14, 10, 22), mat('#0d0d0f', .9), -5.2, .15 + k * .29, i * 7.2 + 2.6); o.rotation.x = Math.PI / 2; } bake(g); castAll(g); g.traverse(o => { if (o.isMesh && !o.material.isMeshStandardMaterial) o.castShadow = false; });
      const j = () => { const q = new T.Group(); box(q, .07, .07, 1.3, st, 0, .16, 0); box(q, .5, .05, .1, st, 0, .2, .6); const h = box(q, .05, 1.0, .05, red, 0, .6, -.75); h.rotation.x = -.35; for (const x of [-.18, .18]) { const c = cyl(q, .08, .08, .05, dk, x, .08, .35); c.rotation.z = Math.PI / 2; } castAll(q); return q; }; this.jk = [j(), j()]; this.jk[0].rotation.y = Math.PI; this.jk.forEach(q => s.add(q));
    }
    this.car = mk(ME, cfg, true); this.sc.add(this.car); this.look = 0; this.wing = null;
    // mecánicos con casco: cuatro con pistola, cuatro con llantas y dos con gato
    if (!this.crew.length || this.lv !== FX.level) { this.crew.forEach(c => { this.sc.remove(c.g); dispose(c.g); }); this.crew = []; this.lv = FX.level; const full = FX.level !== 'low', IDS = ['m1', 'f1', 'm2', 'f2']; const base = [...D[ME]]; base[3] = 0x14161c; base[4] = D[ME][3]; base[7] = 3; const one = (role, x, z, i) => { const id = IDS[i % 4], g = PEOPLE.has(id, base) ? PEOPLE.make(id, base, { crew: true }) : null; if (!g) return; castAll(g); this.sc.add(g); this.crew.push({ g, role, x, z, i }); if (role === 'gun') { const q = new T.Group(); const b = cyl(q, .055, .05, .24, mat('#c9ced8', .3, .8), 0, 0, 0); b.rotation.x = Math.PI / 2; box(q, .05, .15, .06, mat('#101114', .7), 0, -.09, -.05); cyl(q, .03, .03, .10, mat('#30343c', .3, .9), 0, 0, .16).rotation.x = Math.PI / 2; castAll(q); this.sc.add(q); this.crew[this.crew.length - 1].q = q; } };
      [[1, 1.75], [-1, 1.75], [1, -1.55], [-1, -1.55]].forEach(([s, z], i) => { one('gun', s * 1.62, z - .1, i); if (full) one('tyre', s * 1.72, z + .72, i + 1); }); one('jack', 0, 4.3, 0); one('jack', 0, -3.95, 3); }
    this.old = this.old || []; this.old.forEach(o => this.sc.remove(o)); this.old = this.car.wheels ? this.car.wheels.map(w => { const c = w.p.clone(); this.sc.add(c); c.visible = false; return c; }) : [];
  },
  // compila los materiales de los boxes antes de necesitarlos
  warm() { this.sc.environment = world.environment; try { ren.compile(this.sc, cam); } catch (e) { } },
  need: () => Promise.all(['m1', 'm2', 'f1', 'f2'].map(id => { const c = [...D[ME]]; c[7] = 3; return PEOPLE.need(id, c); })),
  enter() { this.fix = p.dmg && p.dmg.bits; this.car.look && this.car.look(FX.on.dmg ? this.fix || 0 : 0); this.look = this.fix; this.snd = 0; this.gone = 0; if (this.wing) this.sc.remove(this.wing); this.wing = null; if (this.fix && this.car.piece && FX.on.dmg) { this.wing = new T.Group(); for (const b of [1, 2, 4]) if (this.fix & b) this.wing.add(this.car.piece(b)); this.sc.add(this.wing); this.wing.visible = false; } this.lt[0].color.setHex(0xff2010); this.lt[1].color.setHex(0x062008); FX.lost(); fade(); },
  step(dt) {
    const q = pit, tt = q.time, C = this.car, E = (a, b) => { const x = Math.max(0, Math.min(1, (tt - a) / (b - a))); return x * x * (3 - 2 * x); }, bang = (n, at, s) => { if (tt >= at && this.snd < n) { this.snd = n; s(); } };
    const z = tt < 1 ? -15 * Math.pow(1 - tt, 2.2) : 0, out = q.out ? tt - q.out : 0; C.position.set(0, (E(1.02, 1.2) - E(2.6, 2.72)) * .13, z + 26 * out * out * 1.6); const v = tt < 1 ? 30 * (1 - tt) : out * 60; C.rotation.x = tt < 1 && tt > .3 ? .008 : out ? -.012 : 0;
    bang(1, 1.0, () => { sfx('jack'); }); bang(2, 1.16, () => sfx('gun')); bang(3, 2.12, () => sfx('gun')); bang(4, 2.62, () => sfx('jack'));
    const off = E(1.5, 1.68), away = E(1.66, 2.1), inn = E(1.72, 2.16); C.wheels && C.wheels.forEach((w, i) => { const s = Math.sign(w.p.position.x), bx = w.bx || (w.bx = w.p.position.x), bz = w.p.position.z; w.spin.rotation.x += v * dt / .43; const o = this.old[i]; if (o) { o.visible = tt > 1.5 && tt < 3.4; o.position.set(bx + s * (off * .55 + away * 1.15), .43 + .16 * Math.sin(Math.min(1, off + away) * 3.1) - .0 * away, bz - away * .8); o.rotation.z = away * s * .25; } const nw = tt < 1.5 ? 0 : 1 - inn; w.p.position.x = bx + s * nw * .95; w.p.position.y = .43 + nw * .05; w.p.position.z = bz; w.p.visible = tt < 1.5 || tt > 1.7; if (nw) { w.p.position.z += nw * .75; } });
    this.old.forEach((o, i) => { if (this.car.wheels[i]) this.car.wheels[i].p.position.z = i < 2 ? 1.75 + (tt > 1.5 ? 1 - inn : 0) * .75 : -1.55 + (tt > 1.5 ? 1 - inn : 0) * .75; });
    if (this.wing) { if (tt > 1.35 && this.look) { this.look = 0; C.look(7 & this.fix); } const k = E(1.45, 2.3); this.wing.visible = tt > 1.45 && tt < 2.4; const f = this.fix & 3 ? 1 : 0, r_ = !f; this.wing.position.set(0, .13 + (1 - k) * .35, (f ? 1 : -1) * (1 - k) * 1.5); if (tt > 2.36 && !this.fixed) { this.fixed = 1; C.look(0); sfx('shift'); } } if (tt < .1) this.fixed = 0;
    if (q.lit) { this.lt[0].color.setHex(0x200000); this.lt[1].color.setHex(0x20ff50); }
    const T_ = performance.now() / 1000, up = E(2.66, 2.95); for (const c of this.crew) {
      const s = Math.sign(c.x) || 1, g = c.g; let o; if (c.role === 'gun') { const ready_ = tt < 1.0, buzz = tt > 1.15 && tt < 1.52 || tt > 2.12 && tt < 2.6; g.position.set(c.x + s * (up * .55 + (1 - E(.55, 1.05)) * .35), 0, c.z); g.rotation.y = -s * 1.57; const j = buzz ? Math.sin(T_ * 90) * .03 : 0; o = { crouch: 1 - up * .95, lean: .30 * (1 - up), armL: [[.35, -.75, .7], [-.25, -.05 + j, 1]], armR: up > .6 ? [[-.4, .9, .1], [-.05, 1, .1]] : [[-.25, -.7, .75], [.12, .02 + j, 1]], turn: 0 }; g.human.act(dt, T_ + c.i, { work: o }); if (c.q) { const w = new T.Vector3(0, .02, .10).applyMatrix4(g.human.H.fingR.matrixWorld.clone().setPosition(0, 0, 0)); g.updateMatrixWorld(true); c.q.position.setFromMatrixPosition(g.human.H.fingR.matrixWorld); c.q.position.y += .03; c.q.rotation.set(0, -s * 1.57, 0); if (up > .5) c.q.rotation.x = 0; } }
      else if (c.role === 'tyre') { const k = E(1.72, 2.16), bk = E(2.2, 2.6); g.position.set(c.x + s * (.45 * (1 - k) + .7 * bk), 0, c.z + (1 - k) * .15 + bk * .25); g.rotation.y = -s * (1.57 + .35 * (1 - bk)); g.human.act(dt, T_ + c.i, { work: { crouch: tt < 1.4 ? .55 : .85 - .8 * bk, lean: .32 * (1 - bk), armL: [[.3, -.7, .75], [.0, -.25 - .3 * bk, 1]], armR: [[-.3, -.7, .75], [-.0, -.25 - .3 * bk, 1]] } }); }
      else { const f = c.z > 0, dn = E(1.0, 1.2) - E(2.6, 2.72), aw = q.lit ? E(q.green, q.green + .35) : 0; const jz = f ? 3.35 : -2.75, ap = tt < 1 && !f ? 0 : 1; const zz = (f ? c.z : c.z) + (f ? 1 : -1) * ((1 - E(.8, 1.05)) * (f ? 0 : 1.6)); g.position.set(f ? aw * 1.9 : 0, 0, zz + (f ? 0 : -aw * .4)); g.rotation.y = f ? Math.PI : 0; g.human.act(dt, T_, { work: { crouch: .12 + dn * .22, lean: .2 + dn * .3, armL: [[.12, -.85, .5], [-.08, -.45 - dn * .5, 1]], armR: [[-.12, -.85, .5], [.08, -.45 - dn * .5, 1]] } }); const J = this.jk[f ? 0 : 1]; J.position.set(g.position.x, 0, g.position.z + (f ? -1.15 : 1.15)); J.rotation.x = 0; }
    }
    // tomas: llegada, rueda, vista alta y salida
    const tall = cam.aspect < 1, k = tall ? 1.32 : 1, shot = out > 0 ? 3 : tt < 1.12 ? 0 : tt < 2.05 ? 1 : 2, P_ = [[4.9, 2.35, 6.9, -.3, .55, .4], [3.5, 2.05, 4.7, .75, .45, 1.45], [3.3, 3.5, -5.1, 0, .35, .5], [2.7, 1.0, -4.6, 0, .75, 3]][shot], sl = Math.min(1.2, tt) * .12; if (this.sh !== shot) { this.sh = shot; FX.lost(); } cam.up.set(0, 1, 0); cam.near = .2; cam.position.set(P_[0] * k - sl, P_[1] * (shot === 2 ? k : 1), P_[2] * k); cam.lookAt(P_[3], P_[4], P_[5] + (shot === 3 ? Math.min(8, C.position.z * .6) : 0)); cam.fov = [44, 38, 48, 44][shot] * (tall ? 1.18 : 1); cam.updateProjectionMatrix();
    const M = FX.mood; this.sc.environment = world.environment; if (M) { this.sun.color.setRGB(...M.sc); this.sun.intensity = world ? FX.world.sun.intensity : 2; } this.sun.position.copy(FX.U.uSun.value).multiplyScalar(130); this.sun.position.x = Math.abs(this.sun.position.x) + 25; this.sun.castShadow = FX.on.shadow; this.hemi.intensity = FX.world.hemi.intensity + .12; FX.draw(this.sc, cam, { dt, floor: [this.fl], set: race.track, wet: race.wet });
  }
};
