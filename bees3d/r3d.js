'use strict';
// ================= ESCENA 3D: mundos, cámara, entidades =================
const LAT = 112 / 72, ZL = 1 / 72;
const W3 = (x, y) => new THREE.Vector3((y - 224) / 72, 0, -x / 72);
const GL = document.createElement('canvas'); GL.id = 'gl'; document.getElementById('stage').insertBefore(GL, document.getElementById('game'));
let RND = null, SC3 = null, CAM3 = null, WG = null, AG = null, HIVE = null, QUEEN = null, ELDER = null, SHOW = null, TILES = [], WATER = null, SUN = null, HEMI = null, PTS = null;
const E3 = new Map(), DY3 = [], PR3 = new Map(), MW3 = new Map(), PAD3 = new Map();
const CAMS = { play: { p: [0, 17, 7], l: [0, 0, -1.7], fov: 42 }, menu: { p: [0, 3.4, 9.5], l: [0, 1.3, 0], fov: 50 } };
const camS = { p: new THREE.Vector3(0, 17, 7), l: new THREE.Vector3(0, 0, -1.7), fov: 42, ovr: null };
function init3D() {
  RND = new THREE.WebGLRenderer({ canvas: GL, antialias: true }); RND.setPixelRatio(1); RND.setSize(VW * 1.6, VH * 1.6, false); RND.shadowMap.enabled = true; RND.shadowMap.type = THREE.PCFSoftShadowMap;
  SC3 = new THREE.Scene(); CAM3 = new THREE.PerspectiveCamera(55, VW / VH, .1, 120);
  HEMI = new THREE.HemisphereLight(0xffffff, 0x88aa66, .9); SC3.add(HEMI);
  SUN = new THREE.DirectionalLight(0xffffff, .9); SUN.position.set(5, 11, 6); SUN.castShadow = true; SUN.shadow.mapSize.set(1024, 1024); const sc = SUN.shadow.camera; sc.left = -9; sc.right = 9; sc.top = 12; sc.bottom = -12; sc.near = 1; sc.far = 40; SC3.add(SUN);
  AG = new THREE.Group(); SC3.add(AG); S_updateCam(0);
}
function S(x, y, h) { const v = W3(x, y); v.y = h || 0; v.project(CAM3); return [(v.x + 1) / 2 * VW, (1 - v.y) / 2 * VH]; }
function unprojectGround(sx, sy) {
  const v = new THREE.Vector3(sx / VW * 2 - 1, 1 - sy / VH * 2, .5).unproject(CAM3), d = v.sub(CAM3.position), t = -CAM3.position.y / d.y; if (t < 0) return null;
  const X = CAM3.position.x + d.x * t, Z = CAM3.position.z + d.z * t; return { x: -Z * 72, y: X * 72 + 224 };
}
function S_updateCam(dt) {
  const o = camS.ovr, p = o ? o.p : camS.p, l = o ? o.l : camS.l, f = o ? o.fov : camS.fov;
  const sh = P && P.shake > 0 ? P.shake : 0;
  CAM3.position.set(p.x + (sh ? rnd(-.12, .12) * sh * 2 : 0), p.y + (sh ? rnd(-.1, .1) * sh * 2 : 0), p.z); CAM3.lookAt(l); if (CAM3.fov !== f) { CAM3.fov = f; CAM3.updateProjectionMatrix(); } CAM3.updateMatrixWorld(true);
}
function camGoto(name, k) { k = 1 - Math.pow(1 - k, 3); const c = CAMS[name]; camS.p.lerp(new THREE.Vector3(...c.p), k); camS.l.lerp(new THREE.Vector3(...c.l), k); camS.fov += (c.fov - camS.fov) * k; }
function camSnap(name) { camGoto(name, 1); }
// ---------- mundo ----------
const WCOL = [
  { sky: 0x8fd8ff, fog: 0xcdf0ff, ground: 0x74cf5c, lane: [0xecc891, 0xdfb67a], edge: 0x8a5a2a, hemi: [0xffffff, 0x88aa66], sun: 0xfff2d0, si: .95 },
  { sky: 0xa6d6e6, fog: 0xd2eee8, ground: 0x6a9f52, lane: [0x7fa764, 0x6e9656], edge: 0x3a5a2a, hemi: [0xe8f6ff, 0x5a8a5a], sun: 0xe8f6ff, si: .8 },
  { sky: 0xffb866, fog: 0xffd9a0, ground: 0xebc078, lane: [0xf5d9a2, 0xecc98a], edge: 0xa8782e, hemi: [0xfff0cc, 0xd9a860], sun: 0xffc27a, si: 1 },
  { sky: 0x0d1546, fog: 0x141c58, ground: 0x1b3b46, lane: [0x2f5260, 0x274858], edge: 0x0a1a22, hemi: [0x6a7ad0, 0x203a58], sun: 0x8fa8ff, si: .55 }
];
const rng3 = seed => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
function treeM(s, pal, trunk) { const g = new THREE.Group(); g.add(mk('cyl', trunk, 0, .5 * s, 0, .13 * s, s, .13 * s, 1)); [[0, 1.25, .55], [-.35, 1.05, .4], [.35, 1.05, .4], [0, 1.0, .45]].forEach((a, i) => g.add(mk('sph', pal[i % pal.length], a[0] * s, a[1] * s, 0, a[2] * s, a[2] * s * .92, a[2] * s, 1))); return g; }
function pineM(s, c1, c2) { const g = new THREE.Group(); g.add(mk('cyl', 0x4a2e1a, 0, .25 * s, 0, .08 * s, .5 * s, .08 * s)); [[.5, .55], [.95, .42], [1.35, .28]].forEach((a, i) => g.add(mk('cone', i % 2 ? c1 : c2, 0, a[0] * s, 0, a[1] * s, .75 * s, a[1] * s, 1))); return g; }
function cactM(s) { const g = new THREE.Group(); g.add(mk('cyl', 0x4fb25a, 0, .55 * s, 0, .2 * s, 1.1 * s, .2 * s, 1)); g.add(mk('sph', 0x4fb25a, 0, 1.1 * s, 0, .2 * s, .2 * s, .2 * s, 1)); [-1, 1].forEach(sd => { g.add(mk('cyl', 0x4fb25a, sd * .35 * s, .6 * s, 0, .1 * s, .5 * s, .1 * s, 1)); g.add(mk('sph', 0x4fb25a, sd * .35 * s, .86 * s, 0, .1 * s, .1 * s, .1 * s, 1)); }); return g; }
function mushM(s, col) { const g = new THREE.Group(); g.add(mk('cyl', 0xefe4d0, 0, .25 * s, 0, .1 * s, .5 * s, .1 * s, 1)); g.add(mk('hemi', col, 0, .45 * s, 0, .4 * s, .32 * s, .4 * s, 1, { emissive: col, emissiveIntensity: .5 })); const l = new THREE.PointLight(col, .6, 3); l.position.y = .6 * s; g.add(l); return g; }
function rockM(s) { const g = new THREE.Group(); g.add(mk('sph', 0xc9a57a, 0, .2 * s, 0, .55 * s, .38 * s, .45 * s, 1)); g.add(mk('sph', 0xd8b68c, .35 * s, .12 * s, .1, .3 * s, .22 * s, .28 * s, 1)); return g; }
function buildWorld(w) {
  if (WG) { SC3.remove(WG); WG = null; } E3.clear(); while (AG.children.length) AG.remove(AG.children[0]); DY3.length = 0; PR3.clear(); MW3.clear(); PAD3.clear();
  const C = WCOL[w], rd = rng3(w * 131 + 7); WG = new THREE.Group(); SC3.add(WG);
  SC3.background = new THREE.Color(C.sky); SC3.fog = new THREE.Fog(C.fog, 22, 52); HEMI.color.set(C.hemi[0]); HEMI.groundColor.set(C.hemi[1]); HEMI.intensity = w === 3 ? .5 : .55; SUN.color.set(C.sun); SUN.intensity = C.si * .7;
  const gr = new THREE.Mesh(new THREE.CircleGeometry(60, 48), toon(C.ground)); gr.rotation.x = -Math.PI / 2; gr.position.y = -.02; gr.receiveShadow = true; WG.add(gr);
  for (let i = 0; i < 90; i++) { const t = mk('sph', rd() > .5 ? new THREE.Color(C.ground).offsetHSL(0, 0, .06) : new THREE.Color(C.ground).offsetHSL(0, 0, -.06), (rd() - .5) * 40, 0, (rd() - .6) * 44, .5 + rd() * .8, .05, .5 + rd() * .8); t.castShadow = false; WG.add(t); }
  // carril
  const slab = mk('box', C.edge, 0, -.05, -3.9, LAT * 4 + .5, .3, 8.4); slab.castShadow = false; slab.receiveShadow = true; WG.add(slab);
  TILES = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const t = mk('box', C.lane[(r + c) % 2], (tcy(r) - 224) / 72, .08, -(c + .5), LAT - .05, .16, .95); t.castShadow = false; t.receiveShadow = true; WG.add(t);
    const hl = new THREE.Mesh(new THREE.PlaneGeometry(LAT - .16, .82), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); hl.rotation.x = -Math.PI / 2; hl.position.set(t.position.x, .175, t.position.z); hl.visible = false; WG.add(hl); TILES.push(hl);
  }
  if (w === 1) {
    WATER = mk('box', 0x3aa0dc, 0, .11, -3.9, LAT * 2, .14, 8.2, 0, { transparent: true, opacity: .92 }); WATER.castShadow = false; WG.add(WATER);
    for (let i = 0; i < 18; i++) { const r = mk('tor', 0xffffff, (rd() - .5) * 2.8, .2, -rd() * 8, .22, .22, .22, 0, { transparent: true, opacity: .6 }); r.rotation.x = Math.PI / 2; r.userData.rip = rd() * 6; r.castShadow = false; WG.add(r); }
  } else WATER = null;
  // puerta de insectos y plaza
  const gate = mk('cyl', 0x1a0a14, 0, .02, -8.9, 2.3, .1, 1.2); WG.add(gate); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; WG.add(mk('sph', w === 3 ? 0x24424e : 0x6a5a4a, Math.cos(a) * 2.5, .2, -8.9 + Math.sin(a) * 1.4, .35, .3, .3, 1)); }
  const gl = new THREE.PointLight(0xff3a2a, .9, 7); gl.position.set(0, 1, -8.4); WG.add(gl);
  const plaza = mk('cyl', C.lane[1], 0, -.02, 2.2, 4.3, .2, 2.4, 0); plaza.receiveShadow = true; plaza.castShadow = false; WG.add(plaza);   // colmena
  HIVE = new THREE.Group(); [[0, .55, 1.5, .8], [0, 1.3, 1.15, .75], [0, 1.95, .82, .7], [0, 2.5, .5, .55]].forEach((a, i) => HIVE.add(mk('sph', [0xe0a020, 0xf0b52a, 0xffc93a, 0xffd75a][i], a[0], a[1], 0, a[2], a[3], a[2], 1)));
  [.9, 1.55, 2.2].forEach((y, i) => { const t = mk('tor', 0xa8680f, 0, y - .1, 0, 1.42 - i * .35, 1.42 - i * .35, .5); t.rotation.x = Math.PI / 2; HIVE.add(t); });
  const door = mk('sph', 0x1a0a04, 0, .55, 1.15, .45, .5, .25); HIVE.add(door); HIVE.add(mk('cyl', 0x6a4a2a, 0, 3.1, 0, .06, .5, .06)); HIVE.add(mk('sph', 0x55c060, .3, 3.3, 0, .28, .1, .18, 1));
  HIVE.position.set(0, 0, 2.5); HIVE.scale.setScalar(.7); AG.add(HIVE);
  const hl = new THREE.PointLight(0xffb84a, w === 3 ? 1.4 : .5, 9); hl.position.set(0, 2.4, 3.6); AG.add(hl);
  QUEEN = mkBee('real'); QUEEN.position.set(-2.1, .4, 3.4); QUEEN.rotation.y = Math.PI / 2.3; AG.add(QUEEN);
  ELDER = elderModel(); ELDER.position.set(2.1, .35, 3.5); ELDER.rotation.y = Math.PI * .75; ELDER.scale.setScalar(1.15); AG.add(ELDER);
  // laterales
  for (let i = 0; i < 16; i++) for (const sd of [-1, 1]) {
    const x = sd * (4.1 + rd() * 2.8), z = -9 + i * 1.0 + rd() * .6; let m;
    if (w === 0) m = treeM(1.9 + rd() * 1.2, [0x34a050, 0x46bd62, 0x5fd678], 0x7a4a28);
    else if (w === 1) m = treeM(1.8 + rd(), [0x3f9a74, 0x52b58a, 0x6acea0], 0x5a4a30);
    else if (w === 2) m = rd() > .45 ? cactM(1.2 + rd() * .9) : rockM(1.2 + rd());
    else m = rd() > .45 ? pineM(1.8 + rd() * 1.2, 0x0f4a48, 0x0b3a3c) : mushM(1.3 + rd(), [0x40e0d0, 0xff7ad0, 0x7affb0][i % 3]);
    m.position.set(x, 0, z); m.rotation.y = rd() * 6; WG.add(m);
  }
  if (w < 2) for (let i = 0; i < 70; i++) { const sd = rd() > .5 ? 1 : -1, f = mk('sph', [0xffffff, 0xffe14a, 0xff9ac8, 0xc59aff][i % 4], sd * (3.5 + rd() * 5), .1, -9 + rd() * 14, .09, .09, .09); f.castShadow = false; WG.add(f); }
  // fondo: colinas / dunas / luna / sol
  for (let i = 0; i < 7; i++) { const h = mk('sph', w === 2 ? 0xe49a4c : w === 3 ? 0x10243a : 0x8fd8a8, -24 + i * 8, -3, -34 - (i % 2) * 4, 8, 6 + (i % 3), 6, 0); h.castShadow = false; WG.add(h); }
  const sun = mk('sph', w === 3 ? 0xfffbe0 : w === 2 ? 0xfff0c0 : 0xfffbd0, w === 2 ? 10 : 14, 14, -40, w === 2 ? 5 : 3, w === 2 ? 5 : 3, 3, 0, { fog: false }); sun.material = new THREE.MeshBasicMaterial({ color: w === 3 ? 0xfffbe0 : w === 2 ? 0xffe9a8 : 0xfffbd0, fog: false }); sun.castShadow = false; WG.add(sun);
  if (w < 2) for (let i = 0; i < 6; i++) { const c = new THREE.Group(); for (let k = 0; k < 4; k++) c.add(new THREE.Mesh(G.sph, new THREE.MeshBasicMaterial({ color: 0xffffff })).translateX(k * .9 - 1.3).translateY(Math.sin(k) * .2)); c.children.forEach(m => m.scale.set(1.1, .8, .9)); c.position.set(-20 + i * 9, 9 + (i % 3) * 2, -26 - i * 2); c.userData.cloud = 1 + i * .15; WG.add(c); }
  if (w === 3) { const gp = []; for (let i = 0; i < 260; i++) gp.push((rd() - .5) * 80, 8 + rd() * 26, -30 - rd() * 20); const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3)); WG.add(new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xffffff, size: .35, fog: false })));
    const fp = []; for (let i = 0; i < 40; i++) fp.push((rd() - .5) * 12, .6 + rd() * 2, -10 + rd() * 14); const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3)); PTS = new THREE.Points(fg, new THREE.PointsMaterial({ color: 0xd8ff4a, size: .22, transparent: true, opacity: .9 })); WG.add(PTS); } else PTS = null;
  R3.world = w;
}
const R3 = { world: -1, hl: -1 };
// ---------- entidades ----------
function tint(g, hex, k) { g.traverse(m => { if (m.isMesh && m.material && m.material.emissive && !m.userData.skip) { m.material.emissive.set(hex); m.material.emissiveIntensity = k; } }); }
function own(g) { g.traverse(m => { if (m.isMesh && m.material !== OLM && !m.material.transparent) m.material = m.material.clone(); }); }
function flap(g, t) { const w = g.userData.wings; if (!w) return; w.forEach(p => { p.rotation.x = p.userData.sd * Math.sin(t * 38) * .65; }); }
function syncEntities(dt) {
  if (R3.P !== P) { E3.forEach(e => AG.remove(e.g)); E3.clear(); DY3.forEach(d => AG.remove(d.g)); DY3.length = 0; PR3.forEach(m => AG.remove(m)); PR3.clear(); MW3.forEach(m => AG.remove(m)); MW3.clear(); PAD3.forEach(m => AG.remove(m)); PAD3.clear(); R3.P = P; }
  const seen = new Set();
  const doObj = (o, enemy) => {
    seen.add(o); let e = E3.get(o);
    if (!e) { const g = enemy ? mkEnemy(o.id, o) : (SP.bee[o.id] ? mkBee(o.id, SAVE.skin) : PLANT3[o.id]()); own(g); const w = new THREE.Group(); w.add(g); AG.add(w); e = { w, g, t: 0, ph: Math.random() * 6, base: enemy ? (o.boss ? .8 : o.elite ? 1 : .78) : .8 }; if (enemy && o.id !== 'avispa' && o.id !== 'zombi' && !o.boss) g.scale.multiplyScalar(1); E3.set(o, e); }
    e.t += dt; const p = W3(o.x, o.y), isBee = !enemy && !!SP.bee[o.id], air = enemy && o.air;
    const bob = Math.sin(T * 4 + e.ph) * (isBee || air ? .07 : .02);
    let lunge = 0; if (!enemy && o.atk > 0) lunge = Math.sin(o.atk / .22 * Math.PI) * .35;
    const w = e.w; w.position.set(p.x, (isBee ? .35 : air ? 1.05 : 0) + bob, p.z - lunge * (enemy ? -1 : 1));
    w.rotation.y = enemy ? -Math.PI / 2 + Math.sin(e.t * 6) * .06 : Math.PI / 2;
    const born = enemy ? 1 : Math.min(1, (T - (o.born || 0)) * 4), pop = born < 1 ? (.4 + .6 * born + Math.sin(born * 3.1) * .25) : 1, hs = enemy && o.hitT > 0 ? 1 + o.hitT * 1.2 : 1;
    let sc = e.base * pop * (isBee ? .9 : 1) * (1 + Math.sin(T * 4 + e.ph) * .02); if (!enemy && o.id === 'obrera' && o.t > 7) sc *= 1 + Math.sin(T * 14) * .06;
    if (!enemy && o.id === 'hongo' && o.arm < 7 && !e.seed) { e.seed = 1; w.remove(e.g); e.g = PLANT3.hongoSeed(); own(e.g); w.add(e.g); } else if (!enemy && o.id === 'hongo' && o.arm >= 7 && e.seed) { e.seed = 0; w.remove(e.g); e.g = PLANT3.hongo(); own(e.g); w.add(e.g); }
    e.w.scale.set(sc * hs, sc / hs, sc * hs); flap(e.g, T + e.ph);
    let em = 0, ec = 0xffffff; if (enemy && o.flash > 0) { em = .9; } else if (o.frozen > 0 || (enemy && (o.slowT > 0 || o.webT > 0))) { em = .45; ec = 0x66ccff; } else if (o.poison > 0) { em = .4; ec = 0x66ff33; } else if (enemy && P.honey > 0) { em = .4; ec = 0xffb81f; } else if (enemy && o.inv > 0) { em = .6 + Math.sin(T * 20) * .2; ec = 0xffe14a; } else if (!enemy && o.buff > 1) { em = .3; ec = 0xffe680; }
    if (e.em !== em + ec) { e.em = em + ec; tint(e.g, ec, em); }
    if (enemy && o.reviveT > 0) e.w.scale.multiplyScalar(.01);
  };
  P.units.forEach(o => doObj(o, false)); P.en.forEach(o => doObj(o, true));
  E3.forEach((e, o) => { if (!seen.has(o)) { E3.delete(o); DY3.push({ g: e.w, t: 0, enemy: !!ED[o.id] }); } });
  for (let i = DY3.length - 1; i >= 0; i--) { const d = DY3[i]; d.t += dt; const k = d.t / .5; d.g.rotation.y += dt * 9; d.g.position.y += dt * 2.2; d.g.scale.multiplyScalar(Math.max(.01, 1 - dt * 3.4)); if (k >= 1) { AG.remove(d.g); DY3.splice(i, 1); } }
  // proyectiles
  const ps = new Set(); P.pr.forEach(p => { return; ps.add(p); let m = PR3.get(p); if (!m) { m = new THREE.Mesh(G.sph, new THREE.MeshBasicMaterial({ color: p.ty === 'magic' ? 0xc08aff : 0xfff0a0 })); m.scale.set(.14, .14, .14); AG.add(m); PR3.set(p, m); } const v = W3(p.x, p.y); m.position.set(v.x, .9, v.z); });
  PR3.forEach((m, p) => { if (!ps.has(p)) { AG.remove(m); PR3.delete(p); } });
  // zánganos guardianes
  const ms = new Set(); P.mow.forEach(mw => { if (mw.used && !mw.on) return; ms.add(mw); let m = MW3.get(mw); if (!m) { m = mkBee('kamikaze'); m.scale.setScalar(.7); AG.add(m); MW3.set(mw, m); } const v = W3(mw.x, tcy(mw.r)); m.position.set(v.x, .5 + Math.sin(T * 5 + mw.r) * .05, v.z); m.rotation.y = Math.PI / 2; flap(m, T); m.scale.setScalar(mw.on ? 1.1 : .7); });
  MW3.forEach((m, mw) => { if (!ms.has(mw)) { AG.remove(m); MW3.delete(mw); } });
  // nenúfares
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const k = r * 10 + c, has = P.grid[r][c].pad, cur = PAD3.get(k); if (has && !cur) { const m = PLANT3.nenufar(); m.position.copy(W3(tcx(c), tcy(r))); m.position.y = .18; AG.add(m); PAD3.set(k, m); } else if (!has && cur) { AG.remove(cur); PAD3.delete(k); } }
  // colmena, reina, anciano
  if (HIVE) { const hit = P.hive.hit > 0; HIVE.position.x = hit ? (Math.random() - .5) * .25 : 0; HIVE.scale.set(.7 + Math.sin(T * 1.5) * .006, .7 + Math.sin(T * 1.5) * .012, .7); if (hit !== HIVE.userData.hit) { HIVE.userData.hit = hit; tint(HIVE, 0xff4040, hit ? .55 : 0); } }
  if (QUEEN) { const c = P.queenCast > 0 ? P.queenCast / .55 : 0; QUEEN.position.y = .5 + Math.sin(T * 2.4) * .12 + c * .15; QUEEN.rotation.z = -c * .25; flap(QUEEN, T * 1.1); if (c > 0 && P.castTo) QUEEN.rotation.y = Math.PI / 2.3 - c * .4; }
  if (ELDER) { ELDER.position.y = .45 + Math.sin(T * 2.2) * .07; const sp = !!(P.dlg || P.hint); ELDER.rotation.y = Math.PI * .75 + (sp ? Math.sin(T * 6) * .06 : 0); flap(ELDER, T * .6); }
  if (!R3.shield) { R3.shield = new THREE.Mesh(G.sph, new THREE.MeshBasicMaterial({ color: 0x78dcff, transparent: true, opacity: .22, depthWrite: false })); R3.shield.scale.set(4.6, 2.4, 5); R3.shield.position.set(0, 0, 1.6); AG.add(R3.shield); } R3.shield.visible = P.shield > 0; if (P.shield > 0) R3.shield.material.opacity = .15 + Math.sin(T * 8) * .06;
  // casillas resaltadas
  const sel = P.sel >= 0 ? P.cards[P.sel].id : null, hv = tileAt(mouse.x, mouse.y);
  TILES.forEach((h, i) => { const r = (i / COLS) | 0, c = i % COLS; if (!sel && !P.shovel) { h.visible = false; return; } const ok = sel ? canPlace(sel, r, c) : !!P.grid[r][c].unit, hov = hv && hv.r === r && hv.c === c; h.visible = true; h.material.color.set(ok ? (P.shovel ? 0xff8a5a : 0x35e86a) : 0xff4a4a); h.material.opacity = ok ? (hov ? .8 : .32 + Math.sin(T * 4 + c) * .08) : (hov ? .5 : .1); });
  // vista previa al pasar el ratón
  if (!R3.ghost) { R3.ghost = new THREE.Group(); AG.add(R3.ghost); } const gk = sel && hv && canPlace(sel, hv.r, hv.c) ? sel + hv.r + '_' + hv.c : '';
  if (R3.ghostK !== gk) { R3.ghostK = gk; while (R3.ghost.children.length) R3.ghost.remove(R3.ghost.children[0]); if (gk) { const m = SP.bee[sel] ? mkBee(sel, SAVE.skin) : PLANT3[sel](); own(m); m.traverse(q => { if (q.isMesh && q.material !== OLM) { q.material.transparent = true; q.material.opacity = .6; } }); m.rotation.y = Math.PI / 2; m.position.copy(W3(tcx(hv.c), tcy(hv.r))); m.position.y = SP.bee[sel] ? .4 : 0; R3.ghost.add(m); } }
  if (WATER) WG.children.forEach(m => { if (m.userData.rip != null) { m.userData.rip += dt; const k = (m.userData.rip % 3) / 3; m.scale.setScalar(.2 + k * .5); m.material.opacity = .7 * (1 - k); } });
  if (WG) WG.children.forEach(m => { if (m.userData.cloud) { m.position.x += dt * .6 * m.userData.cloud; if (m.position.x > 30) m.position.x = -30; } });
  if (PTS) PTS.rotation.y += dt * .05;
}
function tileAt(x, y) { const g = unprojectGround(x, y); if (!g) return null; const c = Math.floor(g.x / CW), r = Math.floor(g.y / CH); return c < 0 || c >= COLS || r < 0 || r >= ROWS ? null : { r, c }; }
function render3D() { if (RND) RND.render(SC3, CAM3); }
