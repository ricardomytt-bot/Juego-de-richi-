'use strict';
// ================= MODELOS 3D (Three.js) estilo "cute" con contorno =================
const toonGrad = (() => { const t = new THREE.DataTexture(new Uint8Array([120, 175, 225, 255]), 4, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const OLM = new THREE.MeshBasicMaterial({ color: 0x2b1630, side: THREE.BackSide });
const G = { sph: new THREE.SphereGeometry(1, 20, 14), cyl: new THREE.CylinderGeometry(1, 1, 1, 16), cone: new THREE.ConeGeometry(1, 1, 16), box: new THREE.BoxGeometry(1, 1, 1), tor: new THREE.TorusGeometry(1, .15, 8, 24), hemi: new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2) };
const toon = (c, o) => new THREE.MeshToonMaterial(Object.assign({ color: c, gradientMap: toonGrad }, o || {}));
function mk(g, col, x, y, z, sx, sy, sz, ol, o) {
  const m = new THREE.Mesh(G[g], toon(col, o)); m.position.set(x, y, z); m.scale.set(sx, sy == null ? sx : sy, sz == null ? sx : sz); m.castShadow = true;
  if (ol) { const b = new THREE.Mesh(G[g], OLM); b.scale.setScalar(1.075); m.add(b); }
  return m;
}
const wingMat = () => new THREE.MeshBasicMaterial({ color: 0xdff2ff, transparent: true, opacity: .78, side: THREE.DoubleSide });
function addWings(g, x, y, s, col) {
  g.userData.wings = [];
  [-1, 1].forEach(sd => { const p = new THREE.Group(); p.position.set(x, y, sd * .2 * s); const w = new THREE.Mesh(G.sph, col ? new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .8, side: THREE.DoubleSide }) : wingMat()); w.scale.set(.34 * s, .03, .2 * s); w.position.set(-.05, 0, sd * .17 * s); p.add(w); p.userData.sd = sd; g.add(p); g.userData.wings.push(p); });
}
function eyes(g, x, y, z, r, angry) {
  [-1, 1].forEach(sd => {
    g.add(mk('sph', 0xffffff, x, y, sd * z, r, r * 1.15, r));
    g.add(mk('sph', 0x1b1020, x + r * .55, y - r * .05, sd * z, r * .62, r * .75, r * .62));
    g.add(mk('sph', 0xffffff, x + r * .85, y + r * .35, sd * (z - r * .15), r * .2, r * .2, r * .2));
    if (angry) { const b = mk('box', 0x2b1630, x + r * .3, y + r * 1.25, sd * z, r * .3, r * .3, r * 1.3); b.rotation.x = -sd * .55; g.add(b); }
  });
}
function antennae(g, x, y, len, col) {
  [-1, 1].forEach(sd => { const c = mk('cyl', col, x, y + len * .5, sd * .12, .03, len, .03); c.rotation.x = sd * .45; c.position.z = sd * (.12 + len * .22); g.add(c); g.add(mk('sph', col, x, y + len * .95, sd * (.12 + len * .45), .07)); });
}
function legs(g, n, x0, dx, y, len, col, zs) {
  for (let i = 0; i < n; i++) [-1, 1].forEach(sd => { const l = mk('cyl', col, x0 + i * dx, y, sd * (zs || .3), .035, len, .035); l.rotation.x = sd * .6; g.add(l); });
}
function crown(g, x, y, s) {
  g.add(mk('cyl', 0xffc83a, x, y, 0, .22 * s, .1 * s, .22 * s, 1));
  for (let i = 0; i < 5; i++) { const a = i * 1.2566; g.add(mk('cone', 0xffd84a, x + Math.cos(a) * .2 * s, y + .14 * s, Math.sin(a) * .2 * s, .07 * s, .2 * s, .07 * s)); }
}
function skinHat(g, skin, x, y) {
  if (skin === 'pirata') g.add(mk('hemi', 0xd63030, x, y, 0, .38, .22, .38, 1));
  else if (skin === 'ninja') g.add(mk('tor', 0x222222, x, y - .15, 0, .36, .36, .6));
  else if (skin === 'astro') { g.add(mk('sph', 0xf4f8ff, x, y - .02, 0, .44, .44, .44, 1, { transparent: true, opacity: .45 })); }
  else if (skin === 'navidad') { g.add(mk('cone', 0xe03030, x - .02, y + .2, 0, .24, .5, .24, 1)); g.add(mk('sph', 0xffffff, x - .02, y + .48, 0, .08)); }
}
function beeModel(o) {
  o = o || {}; const g = new THREE.Group(), body = o.body || 0xffcf2e, st = o.st || 0x3a2412;
  g.add(mk('sph', body, -.3, .5, 0, .52, .43, .43, 1));
  [-.44, -.16].forEach(x => { const t = mk('tor', st, x, .5, 0, .41, .41, .5); t.rotation.y = Math.PI / 2; g.add(t); });
  const sting = mk('cone', 0x2a1a0a, -.86, .5, 0, .09, .26, .09); sting.rotation.z = Math.PI / 2; g.add(sting);
  g.add(mk('sph', body, .32, .62, 0, .38, .37, .37, 1));
  eyes(g, .56, .7, .17, .13, o.angry);
  [-1, 1].forEach(sd => g.add(mk('sph', 0xff8fb0, .55, .52, sd * .27, .07, .06, .05)));
  antennae(g, .38, .92, .3, st);
  addWings(g, -.1, .95, 1, o.wing);
  g.userData.top = [.32, .98]; return g;
}
const BEE3 = {
  obrera: g => { g.add(mk('sph', 0xff7bb5, .3, 1.02, 0, .12, .12, .12)); g.add(mk('sph', 0xffe14a, .3, 1.02, 0, .06, .06, .06)); },
  guerrera: g => { g.add(mk('hemi', 0xb8bcc6, .32, .7, 0, .42, .3, .42, 1)); g.add(mk('box', 0xe8eef8, .78, .55, .42, .5, .07, .05)); g.add(mk('box', 0x8a5a2a, .52, .55, .42, .06, .06, .18)); },
  arquera: g => { g.add(mk('cone', 0x2f9e4f, .3, 1.08, 0, .3, .36, .3, 1)); const b = mk('tor', 0x8a5a2a, .62, .55, .45, .34, .34, .2); b.rotation.y = Math.PI / 2; g.add(b); },
  escudo: g => { const s = mk('cyl', 0x9aa3b5, .62, .58, .46, .38, .08, .38, 1); s.rotation.x = Math.PI / 2; s.rotation.z = .3; g.add(s); const c = mk('sph', 0xe5e9f2, .66, .58, .52, .1); g.add(c); },
  kamikaze: g => { g.add(mk('sph', 0x2a2a35, -.3, .98, 0, .22, .22, .22, 1)); g.add(mk('cyl', 0xffb020, -.3, 1.22, 0, .03, .18, .03)); g.add(mk('sph', 0xff4020, -.3, 1.33, 0, .06)); },
  hechicera: g => { g.add(mk('cone', 0x7a3fd1, .3, 1.15, 0, .3, .6, .3, 1)); g.add(mk('cyl', 0x5a2aa1, .3, .93, 0, .42, .04, .42)); g.add(mk('sph', 0xffe14a, .3, 1.46, 0, .07)); const s = mk('cyl', 0xc9a36a, .65, .5, .45, .03, .7, .03); g.add(s); g.add(mk('sph', 0x7fffe0, .65, .9, .45, .09)); },
  sanadora: g => { g.add(mk('box', 0xffffff, .3, 1.02, 0, .26, .08, .07)); g.add(mk('box', 0xe03a5a, .3, 1.02, 0, .08, .26, .07)); },
  rayo: g => { for (let i = 0; i < 3; i++) g.add(mk('cone', 0xffe14a, .28 + i * .02, 1.0 + i * .12, 0, .1 - i * .02, .24, .1 - i * .02)); },
  florista: g => { for (let i = 0; i < 5; i++) { const a = i * 1.2566; g.add(mk('sph', i % 2 ? 0xff6fb0 : 0xb36bff, .32 + Math.cos(a) * .12, 1.04 + Math.sin(a) * .06, Math.sin(a) * .12, .09)); } g.add(mk('sph', 0xffe14a, .32, 1.06, 0, .07)); },
  real: g => { crown(g, .32, 1.0, 1.2); g.add(mk('sph', 0x7a2fd1, -.52, .46, 0, .22, .45, .5)); g.scale.setScalar(1.3); }
};
const BEE_COL = { obrera: {}, guerrera: { body: 0xff9a1f }, arquera: { body: 0x9be34a }, escudo: { body: 0xc9a24a }, kamikaze: { body: 0xff5a4a }, hechicera: { body: 0xc79bff, st: 0x3b1d6e }, sanadora: { body: 0xffd6e8, st: 0xc04a7a }, rayo: { body: 0x5ab8ff, st: 0x1a3a7a }, florista: { body: 0xffe680 }, real: { body: 0xffd84a, st: 0x5a1a8a } };
function mkBee(id, skin) { const g = beeModel(BEE_COL[id] || {}); (BEE3[id] || (() => { }))(g); if (skin && skin !== 'default' && id !== 'real') skinHat(g, skin, .32, .75); return g; }
const PLANT3 = {
  cactus: () => { const g = new THREE.Group(); g.add(mk('cyl', 0x3fae4a, 0, .55, 0, .3, 1.0, .3, 1)); g.add(mk('sph', 0x3fae4a, 0, 1.05, 0, .3, .3, .3, 1)); [-1, 1].forEach(sd => { g.add(mk('cyl', 0x3fae4a, sd * .38, .62, 0, .12, .45, .12, 1)); g.add(mk('sph', 0x3fae4a, sd * .38, .86, 0, .12, .12, .12)); }); g.add(mk('sph', 0xff7bb5, 0, 1.32, 0, .1)); eyes(g, .27, .75, .1, .07); return g; },
  hongo: () => { const g = new THREE.Group(); g.add(mk('cyl', 0xf2e6c9, 0, .3, 0, .2, .6, .2, 1)); g.add(mk('hemi', 0xe04a4a, 0, .55, 0, .52, .42, .52, 1)); [[.2, .88, .15], [-.2, .84, .22], [.05, .95, -.25], [-.3, .72, -.2]].forEach(a => g.add(mk('sph', 0xffffff, a[0], a[1], a[2], .08, .05, .08))); eyes(g, .19, .32, .09, .05); return g; },
  hongoSeed: () => { const g = new THREE.Group(); g.add(mk('hemi', 0x8a6a3a, 0, 0, 0, .35, .18, .35, 1)); g.add(mk('sph', 0xe04a4a, 0, .2, 0, .08)); return g; },
  telarana: () => { const g = new THREE.Group(); [.2, .38, .56].forEach(r => { const t = mk('tor', 0xf1f5ff, 0, .06, 0, r, r, .3); t.rotation.x = Math.PI / 2; g.add(t); }); return g; },
  nenufar: () => { const g = new THREE.Group(); g.add(mk('cyl', 0x3fb86b, 0, .05, 0, .62, .1, .62, 1)); g.add(mk('sph', 0xff9ac8, .1, .16, .05, .14, .1, .14)); g.add(mk('sph', 0xffd0e6, .1, .22, .05, .08)); return g; }
};
function critter(f) { const g = new THREE.Group(); f(g); return g; }
const EN3 = {
  hormiga: g => { g.add(mk('sph', 0x7a3418, -.45, .45, 0, .38, .32, .32, 1)); g.add(mk('sph', 0x8a4020, -.05, .42, 0, .22, .2, .2, 1)); g.add(mk('sph', 0x7a3418, .36, .5, 0, .33, .31, .31, 1)); eyes(g, .6, .6, .14, .1, 1); antennae(g, .4, .75, .35, 0x4a1a08); legs(g, 3, -.3, .3, .2, .4, 0x4a1a08); },
  oruga: g => { for (let i = 0; i < 5; i++) g.add(mk('sph', i % 2 ? 0x7ed957 : 0x52b83a, -.9 + i * .38, .38 + Math.abs(Math.sin(i)) * .03, 0, .3, .3, .3, 1)); g.add(mk('sph', 0xe2503a, .72, .5, 0, .38, .36, .36, 1)); eyes(g, .98, .6, .16, .1, 1); antennae(g, .75, .82, .25, 0x222222); },
  mosquito: g => { g.add(mk('sph', 0x6a6a78, -.1, .55, 0, .45, .2, .2, 1)); g.add(mk('sph', 0x555566, .4, .55, 0, .22, .2, .2, 1)); const p = mk('cone', 0x222222, .85, .52, 0, .04, .45, .04); p.rotation.z = -Math.PI / 2; g.add(p); eyes(g, .5, .62, .13, .08, 1); addWings(g, 0, .75, 1.2, 0xcfe6ff); legs(g, 3, -.2, .2, .25, .5, 0x333333, .1); },
  escarabajo: g => { g.add(mk('sph', 0x4b3a8a, -.1, .5, 0, .62, .46, .5, 1)); g.add(mk('box', 0x2a2060, -.1, .96, 0, .03, .03, .5)); g.add(mk('sph', 0x222233, .55, .42, 0, .28, .26, .28, 1)); const h = mk('cone', 0x222233, .8, .62, 0, .1, .32, .1); h.rotation.z = -.9; g.add(h); eyes(g, .72, .5, .13, .08, 1); legs(g, 3, -.3, .3, .15, .4, 0x222233); },
  arana: g => { g.add(mk('sph', 0x3a2a45, -.25, .6, 0, .5, .42, .42, 1)); g.add(mk('sph', 0x4a3558, .3, .55, 0, .3, .28, .28, 1)); [-1, 1].forEach(sd => [.1, .22].forEach((z, i) => g.add(mk('sph', 0xff3030, .52, .62 + i * .1, sd * z, .06)))); for (let i = 0; i < 4; i++) [-1, 1].forEach(sd => { const l = mk('cyl', 0x2a1a30, .15 - i * .2, .35, sd * .45, .035, .75, .035); l.rotation.x = sd * 1.0; l.rotation.z = (i - 1.5) * .15; g.add(l); }); },
  escorpion: g => { g.add(mk('sph', 0xc26a1a, -.1, .38, 0, .5, .3, .35, 1)); [-1, 1].forEach(sd => { g.add(mk('sph', 0xe08a2a, .55, .4, sd * .38, .2, .15, .15, 1)); }); for (let i = 0; i < 4; i++) g.add(mk('sph', 0xc26a1a, -.65 - i * .0, .5 + i * .28, 0, .17 - i * .015, .17, .17, 1)); g.add(mk('cone', 0xe33, -.62, 1.62, 0, .08, .22, .08)); eyes(g, .4, .52, .12, .07, 1); legs(g, 3, -.2, .25, .15, .4, 0x7a3a0a); },
  mariquita: g => { g.add(mk('sph', 0xe53030, -.05, .45, 0, .52, .42, .48, 1)); g.add(mk('box', 0x1b1020, -.05, .9, 0, .03, .02, .48)); [[-.2, .82, .22], [.1, .8, .2], [-.2, .82, -.22], [.1, .8, -.2]].forEach(a => g.add(mk('sph', 0x1b1020, a[0], a[1], a[2], .1, .05, .1))); g.add(mk('sph', 0x1b1020, .5, .4, 0, .26, .24, .26, 1)); eyes(g, .66, .46, .12, .07, 1); legs(g, 3, -.2, .25, .15, .35, 0x1b1020); },
  saltamontes: g => { g.add(mk('sph', 0x7bc043, -.15, .55, 0, .7, .22, .2, 1)); g.add(mk('sph', 0x8ed24f, .5, .6, 0, .24, .26, .24, 1)); eyes(g, .66, .7, .13, .08, 1); [-1, 1].forEach(sd => { const l = mk('cyl', 0x5a9a2a, -.3, .5, sd * .25, .06, .7, .06); l.rotation.z = .8; g.add(l); }); antennae(g, .6, .85, .3, 0x4a7a1a); },
  momia: g => { EN3.hormiga(g); [-.5, -.1, .3].forEach(x => { const t = mk('tor', 0xe8dcc0, x, .45, 0, .36, .36, .5); t.rotation.y = Math.PI / 2; g.add(t); }); },
  escarabajoA: g => { g.add(mk('sph', 0xd9a53a, 0, .45, 0, .55, .38, .45, 1)); g.add(mk('box', 0x9a7418, 0, .82, 0, .03, .03, .45)); g.add(mk('sph', 0x7a5a1a, .5, .4, 0, .24, .22, .24, 1)); eyes(g, .65, .48, .12, .07, 1); legs(g, 3, -.2, .25, .15, .35, 0x7a5a1a); },
  renacuajo: g => { g.add(mk('sph', 0x2f8f86, 0, .45, 0, .5, .4, .4, 1)); g.add(mk('cone', 0x2f8f86, -.7, .45, 0, .14, .5, .06)); g.children[g.children.length - 1].rotation.z = Math.PI / 2; eyes(g, .35, .6, .17, .11, 1); },
  pirana: g => { g.add(mk('sph', 0x4f86d6, 0, .45, 0, .6, .42, .3, 1)); g.add(mk('sph', 0x9ac4ff, .05, .32, 0, .5, .22, .28)); const t = mk('cone', 0x4f86d6, -.7, .45, 0, .26, .4, .05); t.rotation.z = Math.PI / 2; g.add(t); const f = mk('cone', 0x3a6ab6, 0, .88, 0, .2, .3, .05); g.add(f); eyes(g, .4, .56, .16, .1, 1); for (let i = 0; i < 4; i++) g.add(mk('cone', 0xffffff, .55, .34, -.1 + i * .07, .025, .1, .025)); },
  libelula: g => { g.add(mk('cyl', 0x2ac0b0, 0, .5, 0, .09, 1.5, .09, 1)); g.children[0].rotation.z = Math.PI / 2; g.add(mk('sph', 0x2ac0b0, .75, .52, 0, .22, 1, 1)); g.children[1].scale.set(.24, .24, .24); eyes(g, .85, .6, .13, .09, 1); g.add(mk('sph', 0xff3030, .75, .52, 0, .01)); addWings(g, .3, .62, 1.3, 0xbfeeff); addWings(g, -.1, .62, 1.3, 0xbfeeff); },
  murcielago: g => { g.add(mk('sph', 0x3a2a5a, 0, .5, 0, .3, .4, .3, 1)); [-1, 1].forEach(sd => { const w = mk('sph', 0x5a3a8a, 0, .6, sd * .55, .5, .05, .42, 1); w.rotation.x = sd * .3; g.add(w); g.add(mk('cone', 0x3a2a5a, .05, .95, sd * .14, .08, .22, .06)); }); eyes(g, .25, .62, .11, .07, 1); },
  polilla: g => { g.add(mk('sph', 0xb09a7a, 0, .5, 0, .18, .35, .18, 1)); [-1, 1].forEach(sd => { const w = mk('sph', 0xd8c8a8, -.05, .62, sd * .38, .36, .05, .34, 1); w.rotation.x = sd * .2; g.add(w); }); eyes(g, .2, .68, .08, .06, 1); antennae(g, .15, .85, .3, 0x6a4a2a); },
  avispa: g => { const b = beeModel({ body: 0xf2b800, st: 0x111111, angry: 1 }); while (b.children.length) g.add(b.children[0]); g.userData.wings = b.userData.wings; },
  zombi: g => { const b = beeModel({ body: 0x8fbf6a, st: 0x4b6b3a, angry: 1 }); while (b.children.length) g.add(b.children[0]); g.userData.wings = b.userData.wings; }
};
const BOSS3 = {
  b_oruga: g => { EN3.oruga(g); g.scale.setScalar(2); crown(g, .75, .95, .8); },
  b_arana: g => { EN3.arana(g); g.scale.setScalar(2.2); crown(g, -.25, 1.05, .8); },
  b_cangrejo: g => { g.add(mk('sph', 0xe0502d, 0, .55, 0, .8, .45, .6, 1)); [-1, 1].forEach(sd => { g.add(mk('sph', 0xf06a3a, .35, .55, sd * .9, .35, .3, .3, 1)); g.add(mk('cone', 0xf06a3a, .6, .55, sd * .9, .14, .4, .14)); [-1, 1].forEach(s2 => g.add(mk('sph', 0xffffff, .5, .95, sd * (.18 + s2 * 0), .0001))); }); eyes(g, .65, .95, .22, .13, 1); legs(g, 3, -.3, .3, .2, .5, 0xc63a1a, .6); g.scale.setScalar(1.8); crown(g, 0, 1.1, .9); },
  b_sapo: g => { g.add(mk('sph', 0x4aa83a, 0, .6, 0, .8, .6, .7, 1)); g.add(mk('sph', 0x9ae08a, .1, .4, 0, .65, .35, .6)); g.add(mk('sph', 0x58bb48, .55, .8, 0, .4, .32, .5, 1)); eyes(g, .72, 1.12, .25, .16, 1); g.add(mk('box', 0xe86a8a, .9, .72, 0, .15, .05, .3)); g.scale.setScalar(1.8); crown(g, .4, 1.3, .9); },
  b_escorpion: g => { EN3.escorpion(g); g.scale.setScalar(2.2); crown(g, .3, .8, .8); },
  b_faraon: g => { g.add(mk('sph', 0x2a6bd6, 0, .7, 0, .85, .62, .7, 1)); g.add(mk('box', 0x103a8a, 0, 1.3, 0, .05, .05, .7)); g.add(mk('sph', 0xe0b020, .75, .6, 0, .38, .4, .4, 1)); g.add(mk('box', 0xe0b020, .72, .98, 0, .42, .1, .5)); eyes(g, .98, .7, .16, .1, 1); legs(g, 3, -.4, .4, .2, .5, 0x8a6a10, .5); g.scale.setScalar(1.9); crown(g, .6, 1.1, .9); },
  b_murcielago: g => { EN3.murcielago(g); g.scale.setScalar(2.6); crown(g, 0, .95, .7); },
  b_reina: g => { const b = beeModel({ body: 0x4a1a6a, st: 0xffd23a, angry: 1, wing: 0xd7d2e8 }); while (b.children.length) g.add(b.children[0]); g.userData.wings = b.userData.wings; crown(g, .32, 1.0, 1.3); g.scale.setScalar(2.6); }
};
function elderModel() {
  const g = beeModel({ body: 0xf3e6bc, st: 0x8a7a5a }); g.add(mk('sph', 0xdcdce8, .6, .38, 0, .2, .3, .22, 1)); g.add(mk('sph', 0xe6e6f0, .55, .86, .0, .06, .05, .25));
  g.add(mk('hemi', 0x3a8a5a, .3, .8, 0, .4, .28, .4, 1)); g.add(mk('sph', 0xffd23a, .3, 1.1, 0, .06));
  const s = mk('cyl', 0x8a5a2a, .55, .55, .55, .04, 1.2, .04); g.add(s); g.add(mk('sph', 0x7fffe0, .55, 1.2, .55, .12)); g.userData.noOutlineEyes = 1; return g;
}
function mkEnemy(id, o) {
  o = o || {}; const g = new THREE.Group();
  if (ED[id].boss) (BOSS3[id] || EN3.hormiga)(g); else (EN3[id] || EN3.hormiga)(g);
  if (o.elite) crown(g, 0, 1.2, 1);
  return g;
}
function mkModel(kind, id, skin) {
  if (kind === 'bee') return mkBee(id, skin); if (kind === 'plant') return PLANT3[id](); if (kind === 'en' || kind === 'boss') return mkEnemy(id); if (kind === 'elder') return elderModel(); return null;
}
// ---------- miniaturas 3D -> SP (para cartas, menús y diálogos) ----------
const SP = { bee: {}, plant: {}, en: {}, boss: {}, icon: {}, built: '' };
let THR = null, THS = null, THC = null, THK = null;
function thumb(g, size) {
  if (!THR) {
    const c = document.createElement('canvas'); c.width = c.height = 192; THK = c; THR = new THREE.WebGLRenderer({ canvas: c, alpha: true, antialias: true, preserveDrawingBuffer: true }); THR.setSize(192, 192, false); THR.setClearColor(0, 0);
    THS = new THREE.Scene(); THS.add(new THREE.HemisphereLight(0xffffff, 0xb9a4d8, 1.0)); const d = new THREE.DirectionalLight(0xffffff, .9); d.position.set(3, 5, 4); THS.add(d); THC = new THREE.PerspectiveCamera(32, 1, .1, 50);
  }
  THS.add(g); g.rotation.y = 0; g.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(g), c = bb.getCenter(new THREE.Vector3()), r = bb.getSize(new THREE.Vector3()).length() / 2;
  THC.position.set(c.x + r * 1.7, c.y + r * .9, c.z + r * 2.5); THC.lookAt(c); THR.render(THS, THC);
  const o = document.createElement('canvas'); o.width = o.height = 192; o.getContext('2d').drawImage(THK, 0, 0); o.k = 192 / 18; THS.remove(g); return o;
}
function buildSprites(skin) {
  skin = skin || 'default'; if (SP.built === skin) return; SP.built = skin;
  for (const k in BEE_COL) SP.bee[k] = thumb(mkBee(k, skin));
  for (const k in PLANT3) SP.plant[k] = thumb(PLANT3[k]());
  for (const k in EN3) SP.en[k] = thumb(mkEnemy(k));
  for (const k in BOSS3) SP.boss[k] = thumb(mkEnemy(k));
  SP.elder = thumb(elderModel());
  const ic = (col, r) => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = col; g.strokeStyle = '#2b1630'; g.lineWidth = 4; g.beginPath(); g.arc(32, 36, r, 0, 6.3); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(25, 28, r * .3, 0, 6.3); g.fill(); c.k = 64 / 18; return c; };
  SP.icon.drop = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#ffb81f'; g.strokeStyle = '#2b1630'; g.lineWidth = 4; g.beginPath(); g.moveTo(32, 6); g.bezierCurveTo(52, 30, 54, 40, 42, 52); g.bezierCurveTo(32, 60, 20, 56, 14, 46); g.bezierCurveTo(8, 36, 18, 28, 32, 6); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(24, 38, 4, 7, .4, 0, 6.3); g.fill(); c.k = 64 / 18; return c; })();
  SP.icon.firefly = ic('#d8ff4a', 10); SP.icon.egg = ic('#ffd84a', 14); SP.icon.flower = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.strokeStyle = '#2b1630'; g.lineWidth = 3; for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57; g.fillStyle = '#ff7bb5'; g.beginPath(); g.arc(32 + Math.cos(a) * 15, 32 + Math.sin(a) * 15, 12, 0, 6.3); g.fill(); g.stroke(); } g.fillStyle = '#ffe14a'; g.beginPath(); g.arc(32, 32, 10, 0, 6.3); g.fill(); g.stroke(); c.k = 64 / 18; return c; })(); SP.icon.larva = ic('#fff3c4', 12); SP.icon.star = ic('#ffd84a', 14);
}
