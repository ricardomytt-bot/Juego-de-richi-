'use strict';
// ================= CINEMÁTICAS Y ESCENA DE MENÚ 3D =================
const V3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);
const CINE = { st: null, i: 0, t: 0, ty: 0, done: null, bars: 0, conf: [] };
function cine(steps, done) { CINE.st = steps; CINE.i = -1; CINE.done = done; CINE.bars = 0; CINE.conf = []; if (P) P.cine = true; cineNext(); }
function cineNext() {
  CINE.i++; CINE.t = 0; CINE.ty = 0; const s = CINE.st && CINE.st[CINE.i];
  if (!s) { const d = CINE.done; CINE.st = null; camS.ovr = null; if (P) P.cine = false; if (d) d(); return; }
  if (s.dyn) Object.assign(s, s.dyn()); if (s.on) s.on();
}
function cineSkip() { while (CINE.st) { CINE.i = CINE.st.length - 1; cineNext(); } }
function cineClick(x, y) {
  if (!CINE.st) return false; const s = CINE.st[CINE.i]; if (!s) return false;
  if (x > 420 && y > 90 && y < 134) { cineSkip(); return true; }
  if (s.say && CINE.ty < s.say.length) { CINE.ty = s.say.length; return true; }
  if (s.say || s.tap) { cineNext(); return true; } return true;
}
const ease = k => k * k * (3 - 2 * k);
function cineUpdate(dt) {
  if (!CINE.st) { CINE.bars = Math.max(0, CINE.bars - dt * 2); return; }
  const s = CINE.st[CINE.i]; CINE.t += dt; CINE.bars = Math.min(1, CINE.bars + dt * 2.2); if (s.say) CINE.ty += dt * 42;
  const k = ease(Math.min(1, CINE.t / (s.d || 3))), a = s.a, b = s.b || s.a;
  if (a) camS.ovr = { p: V3(a.p).lerp(V3(b.p), k), l: V3(a.l).lerp(V3(b.l), k), fov: a.fov + ((b.fov || a.fov) - a.fov) * k };
  if (s.fn) s.fn(k, dt);
  if (!s.say && !s.tap && CINE.t >= (s.d || 3)) cineNext();
  if (s.confetti) for (let i = 0; i < 2; i++) CINE.conf.push({ x: rnd(0, VW), y: -10, vx: rnd(-30, 30), vy: rnd(80, 200), c: pick(['#ffd23a', '#ff7bb5', '#7fe0ff', '#9aff7a', '#fff']), r: rnd(0, 6) });
  CINE.conf.forEach(c => { c.x += c.vx * dt; c.y += c.vy * dt; c.r += dt * 6; }); CINE.conf = CINE.conf.filter(c => c.y < VH + 10);
}
function drawCine() {
  const s = CINE.st && CINE.st[CINE.i]; if (!CINE.st && CINE.bars <= 0) return;
  const b = ease(CINE.bars) * 86; ctx.fillStyle = '#0b0614'; ctx.fillRect(0, 0, VW, b); ctx.fillRect(0, VH - b, VW, b);
  CINE.conf.forEach(c => { ctx.fillStyle = c.c; ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.r); ctx.fillRect(-4, -2, 8, 4); ctx.restore(); });
  if (!s) return;
  if (s.title) { const k = Math.min(1, CINE.t * 1.6), tt = s.title; ctx.globalAlpha = k; ctx.save(); ctx.translate(VW / 2, 230); ctx.scale(1 + (1 - k) * .3, 1 + (1 - k) * .3); text(tt, 0, 0, s.tsize || 46, '#ffd23a', 'center'); if (s.sub) text(s.sub, 0, 48, 20, '#fff', 'center'); ctx.restore(); ctx.globalAlpha = 1; }
  if (s.say) {
    const x = 16, y = VH - 86 - 168, w = 508, h = 156; box(x, y, w, h, '#fff3c8'); box(x + 10, y + 12, 104, 104, s.who === 'queen' ? '#e8d4ff' : '#cfe9ff', '#4a2a12');
    ctx.save(); ctx.translate(x + 62, y + 66); sprite(s.who === 'queen' ? SP.bee.real : SP.elder, 0, 0, 4.4, false); ctx.restore();
    text(s.who === 'queen' ? 'La Reina' : ELDER_NAME, x + 128, y + 24, 15, '#a03a10', 'left', '#fff3c8');
    const shown = s.say.slice(0, Math.floor(CINE.ty)), lines = wrap(shown, 360, 15); ctx.font = '700 15px "Fredoka","Trebuchet MS",sans-serif'; ctx.fillStyle = '#4a2a12'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; lines.forEach((l, i) => ctx.fillText(l, x + 128, y + 52 + i * 22));
    if (CINE.ty >= s.say.length && ((T * 3) | 0) % 2) text('▶ toca para continuar', x + w - 14, y + h - 14, 12, '#a03a10', 'right', '#fff3c8');
  }
  if (CINE.bars > .5) { box(428, 96, 100, 32, '#ffe9a0'); text('SALTAR ⏭', 478, 113, 13, '#4a2a12', 'center', '#ffe9a0'); }
}
// ---------- escena de menú ----------
const MENU3 = { mode: 'hub', bees: [], show: null, showK: 0 };
const MCAM = { hub: { p: [0, 3.4, 13], l: [0, 1.5, 2.6], fov: 50 }, title: { p: [0, 2.2, 17], l: [0, 2.6, 2], fov: 46 }, garden: { p: [0, 2.4, 11.5], l: [0, 1.3, 5.2], fov: 42 }, map: { p: [0, 12, 12], l: [0, 0, -2], fov: 55 }, play: { p: [0, 17, 7], l: [0, 0, -1.7], fov: 42 }, polen: { p: [0, 17, 7], l: [0, 0, -1.7], fov: 42 } };
function enterMenu(mode, w) {
  w = w == null ? (MENU3.w || 0) : w; MENU3.w = w; MENU3.mode = mode || MENU3.mode;
  if (R3.world !== w || R3.P !== null) { P = null; buildWorld(w); R3.P = null; MENU3.bees = []; MENU3.show = null; }
  if (!MENU3.bees.length) for (let i = 0; i < 8; i++) { const g = mkBee(Object.keys(BEE_COL)[i % 9], SAVE.skin); AG.add(g); g.scale.setScalar(.65); MENU3.bees.push({ g, a: rnd(0, 6.28), r: 2.6 + rnd(0, 2.2), h: 1.2 + rnd(0, 2), sp: .35 + rnd(0, .5), ph: rnd(0, 6) }); }
}
function showModel(kind, id) {
  if (MENU3.show) { AG.remove(MENU3.show); MENU3.show = null; } if (!id) return;
  const g = mkModel(kind, id, SAVE.skin); const w = new THREE.Group(); w.add(g); g.scale.setScalar(1.35); w.position.set(0, 1.1, 5.2); AG.add(w); MENU3.show = w; MENU3.showK = 0;
  [-1, 1].forEach(sd => { const pl = mk('cyl', 0xffe9a0, 0, -.55, 0, 1.2, .12, 1.2, 1); w.add(pl); }); w.children[1] && (w.children[1].position.y = -.5); w.remove(w.children[2]);
}
function menuScene(dt) {
  if (scene !== 'menu' && scene !== 'polen') return; const m = MENU3.mode, c = MCAM[m] || MCAM.hub;
  const sway = m === 'hub' || m === 'title' ? Math.sin(T * .22) : 0;
  const kk = 1 - Math.exp(-dt * 4); camS.p.lerp(V3([c.p[0] + sway * 2.2, c.p[1] + (m === 'title' ? Math.sin(T * .3) * .4 : 0), c.p[2]]), kk); camS.l.lerp(V3(c.l), kk); camS.fov += (c.fov - camS.fov) * kk;
  MENU3.bees.forEach(b => { b.g.visible = m === 'hub' || m === 'title'; b.a += dt * b.sp; const x = Math.cos(b.a) * b.r * 1.3, z = 2.2 + Math.sin(b.a) * b.r; b.g.position.set(x, b.h + Math.sin(T * 2 + b.ph) * .2, z); b.g.rotation.y = -b.a - Math.PI; flap(b.g, T + b.ph); });
  if (MENU3.show) { MENU3.show.rotation.y += dt * .9; MENU3.show.position.y = 1.1 + Math.sin(T * 2) * .06; flap(MENU3.show.children[0], T); }
  if (QUEEN) { QUEEN.position.y = .5 + Math.sin(T * 2.4) * .12; flap(QUEEN, T); QUEEN.rotation.y = Math.PI / 2.3; } if (ELDER) { ELDER.position.y = .45 + Math.sin(T * 2.2) * .07; flap(ELDER, T * .6); }
  if (HIVE) HIVE.scale.set(.7, .7 + Math.sin(T * 1.5) * .012, .7);
  if (WG) WG.children.forEach(q => { if (q.userData.cloud) { q.position.x += dt * .6 * q.userData.cloud; if (q.position.x > 30) q.position.x = -30; } });
  if (PTS) PTS.rotation.y += dt * .05;
  if (!CINE.st) camS.ovr = null; S_updateCam(dt); render3D();
}
// ---------- guiones ----------
const CAMW = { hive: { p: [3, 2.6, 8], l: [0, 2, 2.2] } };
function cineIntro(done) {
  const E = { who: 'elder' };
  cine([
    Object.assign({ d: 6, a: { p: [-13, 8, 15], l: [0, 2, 0], fov: 50 }, b: { p: [-5, 5, 12], l: [0, 2, 0], fov: 50 }, say: 'Hace mucho tiempo, nuestra colmena vivía en paz, entre flores y árboles gigantes... 🌳' }, E),
    Object.assign({ d: 5, a: { p: [4, 2.6, 8], l: [0, 2, 2.2], fov: 50 }, b: { p: [1, 3, 6.5], l: [0, 2, 2.2], fov: 50 }, say: 'Pero los insectos del bosque, del río, del desierto y de la noche quieren nuestra miel. 🍯' }, E),
    Object.assign({ d: 6, a: { p: [0, 1.4, -2], l: [0, .8, -9], fov: 55 }, b: { p: [0, 2, -4.5], l: [0, 1, -9], fov: 55 }, say: '¡Ya vienen! Se acercan por aquel camino oscuro... y la colmena no puede defenderse sola.', on: () => sfx('boss') }, E),
    { d: 5, a: { p: [-1, 1.2, 8], l: [-2.1, 1, 3.4], fov: 42 }, b: { p: [-2, 1.6, 6], l: [-2.1, 1.1, 3.4], fov: 38 }, who: 'elder', say: 'Y entonces llegaste tú: la nueva ABEJA REINA. 👑 ¡Solo tú puedes dirigir a todas las abejas!' },
    { d: 5, a: { p: [2, 1.4, 8], l: [2.1, 1, 3.5], fov: 42 }, b: { p: [2.8, 1.6, 6], l: [2.1, 1.1, 3.5], fov: 38 }, who: 'elder', say: 'Yo soy el Gran Abuelo Zumbón y te enseñaré todo. Si derriban la colmena... perdemos. ¿Estás lista, Majestad?' },
    { d: 3.6, a: { p: [0, 3, 12], l: [0, 3, 2], fov: 50 }, b: { p: [0, 3.6, 9], l: [0, 3, 2], fov: 50 }, title: "BEE'S", tsize: 70, sub: 'Defiende la Colmena 🍯', tap: true, confetti: false }
  ], done);
}
function cineBrief(w, l, done) {
  const W = WORLDS[w], first = l === 1 && !SAVE.seen['w3d' + w], st = [];
  if (first) { SAVE.seen['w3d' + w] = 1; saveGame(); st.push({ d: 4, a: { p: [-8, 6, 10], l: [0, 1, 0], fov: 55 }, b: { p: [8, 6, 10], l: [0, 1, 0], fov: 55 }, who: 'elder', say: W.story, title: W.e + ' ' + W.n }); }
  st.push({ d: 2.4, a: { p: [0, 3, -5.5], l: [0, .5, -9.5], fov: 60 }, b: { p: [0, 17, 7], l: [0, 0, -1.7], fov: 42 }, title: `Nivel ${w + 1}-${l}`, sub: ['¡Defiende la colmena!', 'Los insectos se acercan...'][l % 2], on: () => sfx('flag') });
  cine(st, done);
}
function cineBoss(e, done) {
  if (window.__NOCINE) return done();
  const v = W3(e.x, e.y);
  cine([{ d: 2.6, a: { p: [v.x * .5, 6, v.z + 9], l: [v.x, 1, v.z], fov: 50 }, b: { p: [v.x * .5, 2.6, v.z + 5], l: [v.x, 1.4, v.z], fov: 42 }, title: ED[e.id].n.toUpperCase(), sub: ED[e.id].mini ? '👹 MINI JEFE' : '👑 JEFE FINAL', tsize: 38, on: () => sfx('boss') }], done);
}
function endCine(res, info) {
  if (window.__NOCINE) { UI.end(info); return; }
  if (info.kind !== 'story' || !P) { setTimeout(() => UI.end(info), 700); return; }
  P.cine = true; const win = res === 'win', hv = HIVE ? HIVE.position : new THREE.Vector3(0, 0, 2.2);
  if (win) cine([{ d: 4.4, a: { p: [6, 2.4, 8], l: [0, 1.6, 2.2], fov: 50 }, b: { p: [-6, 3.6, 8.5], l: [0, 1.8, 2.2], fov: 50 }, title: '¡VICTORIA!', sub: '⭐'.repeat(info.stars) + '☆'.repeat(3 - info.stars), confetti: true, who: 'elder', on: () => { sfx('win'); P.hive.hit = 0; } }, { d: 3, a: { p: [-6, 3.6, 8.5], l: [0, 1.8, 2.2], fov: 50 }, b: { p: [-3, 2.4, 7], l: [0, 1.8, 2.2], fov: 46 }, who: 'elder', say: pick(WIN_LINES), confetti: true }], () => { UI.end(info); });
  else { let k0 = 0; cine([{ d: 3.6, a: { p: [0, 3, 9], l: [0, 1.6, 2.2], fov: 50 }, b: { p: [0, 2.2, 7], l: [0, 1.2, 2.2], fov: 44 }, title: '¡LA COLMENA CAYÓ!', tsize: 40, fn: (k) => { if (HIVE) { HIVE.rotation.z = k * .4; HIVE.scale.y = .7 * (1 - k * .55); HIVE.position.y = -k * .3; HIVE.position.x = Math.sin(T * 40) * .08 * (1 - k); } if (Math.random() < .3) addFx({ ty: 'puff', x: -150, y: 224 + rnd(-60, 60), vx: rnd(-30, 30), vy: rnd(-80, -30), col: '#caa', max: .8 }); }, on: () => { sfx('lose'); P.shake = 1.2; } }, { d: 3, a: { p: [0, 2.2, 7], l: [0, 1.2, 2.2], fov: 44 }, b: { p: [2.6, 1.6, 6.5], l: [2.1, 1.1, 3.5], fov: 40 }, who: 'elder', say: pick(LOSE_LINES) }], () => { UI.end(info); }); }
}
