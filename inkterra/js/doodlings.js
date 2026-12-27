// Los Doodlings: 17 criaturas modeladas a mano con el kit, cada una con su "disfraz" de material de arte.
import { soft, Rig, spawn, loft, spike, ball, slab, box, ring, cyl, leafPts, at, aim, mirX, solid, grad, mask, dip, glow, gloss, INK, GOLD, DGOLD, STEEL, BONE, WOOD, WHITE, BLACK, h3, lerp } from './kit.js';

const S2 = [1, -1];
const both = fn => S2.forEach(s => fn(s, s > 0 ? 'L' : 'R'));
// ojos: gema almendrada + iris + pupila + destello + ceja afilada
function eyes(b, o) {
  const { out = .03, r = .11, iris = '#ffb52e', yaw = .35, pitch = 0, tall = 1.15, brow = '#1b1922', slant = .32, white = '#fffaf0', slit = false, par = 'head', by = .95 } = o, x = o.x + Math.sin(yaw) * out, y = o.y, z = o.z + Math.cos(yaw) * out;
  both((s, S) => {
    const bn = b.bone('eye' + S, par, s * x, y, z), R = [pitch, s * yaw, 0], put = (q) => at(q, [s * x, y, z], R);
    b.add(put(ball([0, 0, -r * .12], [r * 1.16, r * tall * 1.14, r * .42], 2)), bn, INK, { jit: 0, smooth: 1 });
    b.add(put(ball([0, 0, 0], [r, r * tall, r * .5], 2)), bn, solid(white, { r: .12, g: .12 }), { jit: 0, smooth: 1, vary: 0 });
    b.add(put(ball([-s * r * .2, -r * .04, r * .2], [r * .72, r * tall * .76, r * .4], 2)), bn, solid(iris, { r: .1, g: .55 }), { jit: 0, smooth: 1, vary: 0 });
    b.add(put(ball([-s * r * .24, -r * .02, r * .36], [r * (slit ? .2 : .42), r * tall * (slit ? .62 : .5), r * .3], 2)), bn, solid('#120f1a', { r: .08 }), { jit: 0, smooth: 1, vary: 0 });
    b.add(put(ball([s * r * .24, r * tall * .34, r * .56], [r * .22, r * .22, r * .1], 1)), bn, glow('#ffffff', .8), { jit: 0, smooth: 1, vary: 0 });
    b.add(put(ball([-s * r * .36, -r * tall * .32, r * .52], [r * .1, r * .1, r * .06], 1)), bn, glow('#ffffff', .6), { jit: 0, smooth: 1, vary: 0 });
    if (brow) b.add(at(at(loft([[-r * 1.25, 0, 0, .01, .01], [-r * .5, r * .1, r * .22, r * .3, r * .2], [r * .5, r * .12, r * .22, r * .3, r * .2], [r * 1.45, r * .12, -r * .1, .01, .01]], 5), [0, r * tall * by, r * .1], [0, 0, s * slant]), [s * x, y, z], R), par, brow, { jit: 0 });
  });
}
function legs(b, o) { // patas de cuadrúpedo gorditas con garras de tinta
  const { x = .24, zf = .26, zb = -.34, top = .46, r = .13, foot = .17, paint, claw = INK, fz = .05, toes = 3 } = o, cs = foot / .16;
  [['F', zf], ['B', zb]].forEach(([f, z], fi) => both((s, S) => {
    const bn = b.bone('leg' + f + S, 'body', s * x, top, z), k = fi ? 1.12 : 1;
    b.add(loft([[s * (x - .03), top + .08, z, r * .9 * k, r * 1.1 * k], [s * x, top * .62, z + .01, r * 1.05 * k, r * 1.15 * k], [s * (x + .02), top * .3, z + (fi ? -.04 : .02), r * .72, r * .76], [s * (x + .02), .09, z + .02, foot * .86, foot], [s * (x + .02), .0, z + fz, foot * 1.1, foot * 1.26]], 8), bn, paint);
    for (let i = 0; i < toes; i++) { const u = (i - (toes - 1) / 2) * .108 * cs; b.add(spike([s * (x + .02) + u, .07 * cs, z + fz + foot * .78], [s * (x + .02) + u * 1.3, .012, z + fz + foot * 1.85], .058 * cs, { sides: 5, seg: 2 }), bn, claw, { jit: 0 }); }
  }));
}
function mouth(b, o) { // sonrisa con dientecitos triangulares
  const { y, z, w = .16, n = 4, par = 'head', tooth = .04, curve = .05, dz = .06, lip = '#2a1220' } = o;
  const P = []; for (let i = 0; i <= 8; i++) { const k = i / 8 * 2 - 1; P.push([k * w, y + k * k * curve, z - k * k * dz, .012 + .012 * (1 - k * k)]); }
  b.add(loft(P, 5), par, lip, { jit: 0 });
  for (let i = 0; i < n; i++) { const k = (i + .5) / n * 2 - 1; b.add(spike([k * w * .85, y + k * k * curve + .004, z - k * k * dz + .008], [k * w * .85, y + k * k * curve - tooth, z - k * k * dz + .018], .02, { sides: 4, seg: 1 }), par, WHITE, { jit: 0 }); }
}
// plumín dorado (la marca de Inkterra)
const nib = (k = 1) => [[at(slab([[0, -.02], [-.07, .1], [-.085, .22], [-.05, .34], [.05, .34], [.085, .22], [.07, .1]], .05, { c: [0, .2] }), [0, 0, 0], [0, 0, 3.1416], k), GOLD], [at(box([0, -.13 * k, .024 * k], [.012 * k, .16 * k, .02 * k]), [0, 0, 0]), INK], [at(ball([0, -.22 * k, .026 * k], .022 * k, 1)), INK]];
const addNib = (b, bn, p, dir, k = 1, roll = 0) => nib(k).forEach(([s, c]) => b.add(aim(at(s, [0, 0, 0], [3.1416, 0, 0]), p, dir, roll), bn, c, { jit: 0 }));
// pluma de ave / hoja facetada orientada
const feather = (l, w, p, dir, roll = 0, th = .05, cv = 0) => aim(slab(leafPts(l, w, 5, .75), th, { curve: cv, c: [0, l * .45] }), p, dir, roll);
const drip = (b, bn, x, y, z, l, r = .03, c = INK) => { b.add(loft([[x, y + .03, z, r * .7], [x, y - l * .4, z, r * .45], [x, y - l * .8, z, r], [x, y - l, z, r * .5]], 6), bn, c, { jit: 0 }); };
function bow(b, bn, p, c, k = 1) { both(s => b.add(at(slab([[0, -.03], [.17, -.12], [.2, .02], [.16, .13], [0, .04]], .08), p, [0, s > 0 ? 0 : 3.1416, .1], k), bn, c)); b.add(ball(p, .05 * k, 1), bn, c); }

const MODELS = {};
/* ========== 1 FOXQUILL: zorro con cola de pluma de escribir ========== */
MODELS.foxquill = b => {
  const red = grad('#a92a22', '#f2553a', .2, 1.0), cream = solid('#fbe9cf'), fur = mask(red, cream, (x, y, z, nx, ny, nz) => nz * .8 - ny * .6 - .62);
  b.bone('body', 'root', 0, .5, 0);
  b.add(loft([[0, .5, -.48, .06, .08], [0, .52, -.4, .2, .2], [0, .52, -.15, .25, .25], [0, .56, .12, .26, .28], [0, .62, .32, .2, .24], [0, .7, .42, .1, .14]], 9), 'body', mask(red, cream, (x, y, z, nx, ny, nz) => .44 - y + (z > .1 ? .1 : 0) - Math.abs(x) * .3));
  for (let i = 0; i < 7; i++) { const a = (i - 3) * .42; b.add(feather(.26, .085, [Math.sin(a) * .15, .62, .3 + Math.cos(a) * .07], [Math.sin(a) * .7, -.75, Math.cos(a) * .55], 0, .06), 'body', cream); }
  legs(b, { paint: dip(red, .25) });
  b.bone('head', 'body', 0, .74, .34);
  b.add(loft([[0, .98, .12, .2, .17], [0, .98, .22, .36, .3], [0, .97, .42, .4, .31], [0, .92, .56, .31, .24], [0, .86, .68, .17, .14], [0, .83, .84, .085, .075], [0, .83, .88, .04, .04]], 10), 'head', mask(red, cream, (x, y, z) => (z > .45 ? .9 - y + Math.abs(x) * .45 - .02 : -1)));
  both(s => { for (let i = 0; i < 3; i++) b.add(feather(.26 - i * .03, .07, [s * .33, .93 - i * .08, .38], [s * .9, -.1 - i * .35, -.25], s * .5, .07), 'head', i ? cream : red); });
  b.add(ball([0, .87, .885], [.05, .04, .04], 1), 'head', INK, { jit: 0 });
  mouth(b, { y: .775, z: .77, w: .1, n: 3, tooth: .035, curve: .03, dz: .09 });
  eyes(b, { out: .06, x: .2, y: 1.0, z: .575, r: .11, iris: '#ffc23d', yaw: .42, slant: .38 });
  both((s, S) => { const e = b.bone('ear' + S, 'head', s * .24, 1.2, .3); b.add(at(slab([[-.15, 0], [-.13, .22], [0, .55], [.11, .24], [.13, 0]], .16, { c: [0, .18] }), [s * .25, 1.16, .3], [-.15, s * .35, -s * .3]), e, dip2(red)); b.add(at(slab([[-.08, 0], [-.07, .17], [0, .36], [.06, .17], [.07, 0]], .06, { c: [0, .13] }), [s * .26, 1.2, .385], [-.15, s * .35, -s * .3]), e, solid('#ffd2b0')); });
  b.add(feather(.3, .07, [0, 1.24, .36], [.1, 1, -.55], .3, .06), 'head', '#ff8d4a'); b.add(feather(.24, .06, [.05, 1.22, .42], [.45, 1, -.3], .3, .06), 'head', red); b.add(feather(.24, .06, [-.05, 1.22, .42], [-.4, 1, -.4], .3, .06), 'head', red);
  // cola = gran pluma de ave con punta de plumín
  b.bone('tail0', 'body', 0, .58, -.44); b.bone('tail1', 'tail0', 0, .82, -.82); b.bone('tail2', 'tail1', 0, 1.28, -.98);
  const spine = [[0, .58, -.42], [0, .68, -.66], [0, .92, -.88], [0, 1.24, -.98], [0, 1.6, -.92], [0, 1.88, -.74]];
  b.add(loft(spine.slice(0, 3).map((p, i) => [...p, [.08, .1, .07][i]]), 7), 'tail0', red); b.add(loft(spine.slice(2).map((p, i) => [...p, [.05, .04, .03, .015][i]]), 6), 'tail1', BONE);
  for (let i = 0; i < 11; i++) { const k = i / 10, j = Math.min(4, Math.floor(k * 4.99)), f = k * 4.99 - j, p = [0, lerp(spine[j][1], spine[j + 1][1], f), lerp(spine[j][2], spine[j + 1][2], f)]; const l = .3 + Math.sin(k * 3) * .26; both(s => b.add(feather(l, .1, p, [s * (1 - k * .55), .55 + k * .7, -.35 + k * .35], s * .5, .07), k < .25 ? 'tail0' : k < .62 ? 'tail1' : 'tail2', k > .8 ? INK : k > .62 ? solid('#7c1720') : i % 2 ? red : solid('#ff7a45'))); }
  // collar: tintero de oro
  b.add(ring([0, .73, .33], .2, .035, { n: 12, ry: .16 }), 'body', INK, { jit: 0 }); b.add(loft([[0, .62, .56, .05], [0, .6, .56, .085], [0, .5, .56, .09], [0, .47, .56, .06]], 8), 'body', glow('#ff5a2e', 1.6), { jit: 0 }); b.add(cyl([0, .62, .56], [0, .67, .56], .055), 'body', GOLD, { jit: 0 });
};
const dip2 = p => (x, y, z, ...n) => (y > 1.47 ? INK : p)(x, y, z, ...n);

/* ========== 2 BRUSHOG: erizo con púas-pincel ========== */
MODELS.brushog = b => {
  const or = grad('#8a4a1f', '#e98a3a', .15, .95), cream = solid('#ffe9c4');
  b.bone('body', 'root', 0, .5, 0);
  b.add(loft([[0, .5, -.52, .08, .1], [0, .54, -.42, .3, .3], [0, .56, -.12, .4, .38], [0, .54, .18, .37, .34], [0, .52, .36, .25, .24]], 10), 'body', mask(or, cream, (x, y, z, nx, ny) => .34 - y));
  legs(b, { x: .26, top: .36, r: .11, foot: .14, paint: solid('#a95a28') });
  b.bone('head', 'body', 0, .56, .3);
  b.add(loft([[0, .66, .2, .3, .26], [0, .66, .36, .36, .3], [0, .63, .52, .28, .24], [0, .58, .68, .15, .13], [0, .57, .82, .07, .065]], 10), 'head', cream);
  b.add(ball([0, .6, .87], [.065, .055, .055], 1), 'head', INK, { jit: 0 });
  mouth(b, { y: .49, z: .7, w: .12, n: 2, dz: .1, tooth: .03 });
  eyes(b, { x: .18, y: .72, z: .56, r: .1, iris: '#7a3d12', yaw: .4, slant: .2, brow: '#5b2f14' });
  both((s, S) => { const e = b.bone('ear' + S, 'head', s * .28, .9, .3); b.add(at(slab([[-.11, 0], [-.12, .12], [0, .23], [.12, .12], [.11, 0]], .12, {}), [s * .29, .86, .33], [-.1, s * .3, -s * .5]), e, or); b.add(at(slab([[-.06, 0], [-.06, .08], [0, .14], [.06, .08], [.06, 0]], .05, {}), [s * .3, .88, .4], [-.1, s * .3, -s * .5]), e, '#ffb48a'); });
  const cols = ['#e8453c', '#f7c52f', '#3fa7e0', '#5dbb58', '#a068d6', '#ff7fb0', '#ffffff'];
  b.bone('back', 'body', 0, .7, -.1); let n = 0;
  for (let r = 0; r < 5; r++) { const m = [5, 7, 8, 7, 5][r], z = .26 - r * .19; for (let i = 0; i < m; i++) { const a = ((i + .5) / m - .5) * 2.7, len = .46 + h3(r, i, 1) * .16 - Math.abs(a) * .06, d = [Math.sin(a), Math.cos(a) * 1.0, -.28 - r * .2 + .1], q = [Math.sin(a) * .33, .56 + Math.cos(a) * .3, z], ln = Math.hypot(...d), u = d.map(v => v / ln), P = k => [q[0] + u[0] * k, q[1] + u[1] * k, q[2] + u[2] * k]; const c = cols[n++ * 3 % 7];
    b.add(loft([[...P(0), .035], [...P(len * .5), .042], [...P(len * .62), .032]], 6), 'back', n % 3 ? WOOD : solid('#7d3b2a')); b.add(cyl(P(len * .6), P(len * .76), .042, 6), 'back', n % 2 ? GOLD : STEEL, { jit: 0 }); b.add(loft([[...P(len * .75), .044], [...P(len * .92), .07], [...P(len * 1.12), .045], [...P(len * 1.28), .006]], 6), 'back', mask(solid(c, { r: .25 }), solid('#4a3326'), (x, y, z) => len * .9 - Math.hypot(x - q[0], y - q[1], z - q[2]))); } }
  // boina de pintor
  b.add(loft([[.05, .93, .32, .2], [.07, .98, .31, .28], [.1, 1.05, .29, .25], [.12, 1.09, .28, .08]], 9), 'head', solid('#c23a34')); b.add(cyl([.12, 1.08, .28], [.13, 1.15, .27], .02, 5), 'head', INK);
  drip(b, 'head', .28, .96, .38, .14, .03, gloss('#f7c52f'));
};

/* ========== 3 CHALKOALA: koala con gis gigante ========== */
MODELS.chalkoala = b => {
  const ye = grad('#d9992b', '#ffd95a', .1, 1.2), cr = solid('#fff6da');
  b.bone('body', 'root', 0, .42, 0);
  b.add(loft([[0, .1, -.02, .22, .2], [0, .2, 0, .34, .3], [0, .42, 0, .36, .33], [0, .62, 0, .28, .26], [0, .76, .02, .2, .18]], 10), 'body', mask(ye, cr, (x, y, z, nx, ny, nz) => z - .12 - Math.abs(x) * .5));
  both((s, S) => { const l = b.bone('leg' + S, 'body', s * .2, .24, .08); b.add(loft([[s * .18, .24, .04, .14], [s * .23, .15, .2, .13], [s * .24, .13, .34, .13, .12], [s * .24, .14, .42, .1, .11]], 8), l, ye); b.add(at(slab([[-.09, -.09], [-.1, .06], [0, .11], [.1, .06], [.09, -.09]], .05), [s * .24, .14, .43], [0, 0, 0]), l, '#4a3326'); });
  b.bone('head', 'body', 0, .74, .04);
  b.add(loft([[0, .76, .04, .26, .22], [0, .84, .05, .42, .33], [0, 1.02, .05, .46, .37], [0, 1.2, .03, .38, .31], [0, 1.31, .02, .18, .15]], 11), 'head', mask(ye, cr, (x, y, z) => z - .22 + (.95 - y) * .8 - Math.abs(x) * .25));
  both((s, S) => { const e = b.bone('ear' + S, 'head', s * .4, 1.2, 0); for (let i = 0; i < 9; i++) { const a = -1.1 + i * .36; b.add(feather(.26 + (i % 2) * .05, .1, [s * .52, 1.24, 0], [s * Math.cos(a), Math.sin(a) + .15, .05 * (i % 3)], s * .2, .1), e, i % 2 ? cr : ye); } b.add(ball([s * .53, 1.25, .02], [.2, .21, .13], 1), e, ye); b.add(ball([s * .54, 1.25, .1], [.13, .14, .08], 1), e, '#ffb27a'); });
  b.add(loft([[0, 1.14, .38, .07, .05], [0, 1.06, .43, .12, .09], [0, .95, .44, .115, .09], [0, .9, .42, .06, .05]], 8), 'head', solid('#2a2430', { r: .25 }));
  mouth(b, { y: .85, z: .38, w: .11, n: 0, dz: .05 });
  eyes(b, { x: .225, y: 1.06, z: .37, r: .088, iris: '#8a5a1c', yaw: .3, slant: -.1, brow: '#a26c1c', by: 1.5 });
  both(s => { for (let i = 0; i < 3; i++) b.add(ball([s * (.3 + i * .035), .93 + (i % 2) * .035, .33 - i * .03], [.03, .03, .015], 1), 'head', solid(['#ff9aa8', '#8fd6ff', '#fff'][i], { r: .9 }), { jit: 0 }); });
  // brazos y gis
  both((s, S) => { const a = b.bone('arm' + S, 'body', s * .28, .62, .04); b.add(loft([[s * .24, .62, .02, .1], [s * .38, .5, .12, .115], [s * .32, .4, .3, .1], [s * .24, .42, .38, .09]], 8), a, ye); for (let i = 0; i < 3; i++) b.add(spike([s * (.2 + i * .05), .43, .44], [s * (.18 + i * .05), .4, .54], .03, { seg: 2 }), a, INK, { jit: 0 }); });
  b.add(cyl([-.42, .32, .44], [.5, .68, .4], .085, 9), 'armR', mask(solid('#fdfdf8', { r: .95 }), solid('#ffb3c7', { r: .95 }), x => x + .12)); b.add(loft([[.5, .68, .4, .085], [.58, .712, .396, .05]], 9), 'armR', solid('#ffb3c7', { r: .95 }));
  b.add(cyl([-.16, .42, .43], [.02, .49, .42], .092, 9), 'armR', solid('#3f7fc4'), { jit: 0 });
  // bandolera con gises
  b.add(at(ring([0, 0, 0], .36, .035, { n: 14, ry: .31, h: 1.6 }), [0, .5, 0], [0, 0, .62]), 'body', solid('#5a3a26')); ['#ff8a8a', '#8fd6ff', '#b6f09c', '#d6b0ff'].forEach((c, i) => { const x = -.2 + i * .13, y = .36 + i * .095; b.add(aim(cyl([0, -.08, 0], [0, .1, 0], .034, 6), [x, y, .345 - Math.abs(x) * .3], [-.55, .85, .1]), 'body', solid(c, { r: .95 })); });
  b.add(ball([0, 1.36, .04], [.09, .06, .09], 1), 'head', solid('#fff', { r: 1 }));
};

/* ========== 4 PALETTLE: tortuga con caparazón-paleta ========== */
MODELS.palettle = b => {
  const gr = grad('#2f7a48', '#79cf6b', .1, .9), belly = solid('#f4eab8');
  b.bone('body', 'root', 0, .42, 0);
  b.add(loft([[0, .34, -.52, .1, .06], [0, .34, -.4, .36, .15], [0, .33, 0, .44, .17], [0, .34, .34, .33, .15], [0, .36, .46, .12, .08]], 10), 'body', belly);
  legs(b, { x: .34, zf: .3, zb: -.34, top: .34, r: .14, foot: .16, paint: dip(gr, .06), claw: BONE });
  b.bone('shell', 'body', 0, .5, -.05);
  b.add(loft([[0, .37, -.05, .5, .54], [0, .42, -.05, .56, .6], [0, .48, -.05, .52, .56]], 12, { twist: 0 }), 'shell', GOLD, { jit: 0 });
  b.add(loft([[0, .46, -.05, .52, .56], [0, .62, -.05, .47, .5], [0, .78, -.05, .32, .35], [0, .86, -.05, .1, .12]], 12), 'shell', solid('#b97a45', { r: .4 }));
  b.add(at(ring([0, 0, 0], .1, .035, { n: 10 }), [0, .865, -.05], [0, 0, 0]), 'shell', GOLD, { jit: 0 }); b.add(cyl([0, .84, -.05], [0, .872, -.05], .09), 'shell', INK, { jit: 0 });
  ['#ee3e3e', '#ff9a2e', '#ffe04a', '#4fd06a', '#3aa0ff', '#a35cf0'].forEach((c, i) => { const a = i / 6 * 6.283 + .5, x = Math.cos(a) * .37, z = Math.sin(a) * .4 - .05; b.add(loft([[x * .98, .6, z, .13], [x, .69, z, .13], [x * .98, .75, z, .08], [x * 1.02, .8, z + .01, .015]], 8), 'shell', gloss(c, .1), { smooth: 0, jit: .02 }); });
  // pincel clavado en la paleta
  b.add(loft([[0, .82, -.05, .03], [.12, 1.18, -.18, .042], [.17, 1.34, -.24, .03]], 6), 'shell', WOOD); b.add(cyl([.165, 1.32, -.235], [.2, 1.44, -.275], .045), 'shell', GOLD); b.add(loft([[.2, 1.43, -.275, .046], [.24, 1.55, -.31, .075], [.28, 1.68, -.34, .008]], 7), 'shell', gloss('#4fd06a'));
  b.bone('head', 'body', 0, .5, .38);
  b.add(loft([[0, .46, .34, .13], [0, .54, .48, .13]], 8), 'body', gr);
  b.add(loft([[0, .7, .32, .2, .17], [0, .72, .44, .33, .28], [0, .71, .62, .34, .28], [0, .66, .78, .26, .2], [0, .63, .87, .12, .1]], 10), 'head', mask(gr, belly, (x, y, z) => .6 - y));
  mouth(b, { y: .58, z: .85, w: .17, n: 2, curve: .06, dz: .14 });
  eyes(b, { out: .055, x: .21, y: .79, z: .7, r: .115, iris: '#ff9d2b', yaw: .42, slant: .22, brow: '#23583a' });
  both(s => { b.add(ball([s * .05, .7, .88], [.014, .014, .01], 0), 'head', INK, { jit: 0 }); });
  for (let i = 0; i < 3; i++) b.add(spike([0, .97 - i * .02, .56 - i * .14], [0, 1.13 - i * .03, .44 - i * .15], .06, { seg: 2 }), 'head', '#c6ec8a');
  b.bone('tail0', 'body', 0, .38, -.5); b.add(spike([0, .38, -.48], [0, .46, -.82], .1, { bend: [0, -.08, 0] }), 'tail0', gr);
};

/* ========== 5 PENGUILL: pingüino con cresta de plumas y pico-plumín ========== */
MODELS.penguill = b => {
  const bl = grad('#17356f', '#3f86dc', .1, 1.2), wh = solid('#f3f8ff');
  b.bone('body', 'root', 0, .45, 0);
  b.add(loft([[0, .08, -.02, .26, .24], [0, .2, 0, .36, .32], [0, .42, .01, .37, .34], [0, .66, 0, .3, .28], [0, .8, 0, .22, .2]], 11), 'body', mask(bl, wh, (x, y, z, nx, ny, nz) => z - .1 - Math.abs(x) * .55));
  both((s, S) => { const l = b.bone('leg' + S, 'body', s * .17, .14, .06); b.add(at(slab([[-.12, -.05], [-.17, .24], [-.06, .19], [0, .3], [.06, .19], [.17, .24], [.12, -.05]], .1, { c: [0, .08] }), [s * .18, .05, .08], [1.5708, 0, 0]), l, solid('#ffb12e', { r: .4 })); });
  b.bone('head', 'body', 0, .8, .02);
  b.add(loft([[0, .78, 0, .22, .2], [0, .88, .02, .35, .32], [0, 1.05, .03, .38, .35], [0, 1.2, .01, .31, .29], [0, 1.29, 0, .14, .13]], 11), 'head', mask(bl, wh, (x, y, z) => z - .18 - Math.max(0, .1 - Math.abs(Math.abs(x) - .17)) * -1.2 - (y > 1.1 ? (y - 1.1) * 2 : 0) + (y < .97 ? .1 : 0)));
  addNib(b, 'head', [0, 1.0, .3], [0, -.18, 1], .95, 0);
  b.add(loft([[0, .93, .28, .09, .05], [0, .91, .4, .06, .035], [0, .9, .5, .01, .01]], 7), 'head', DGOLD, { jit: 0 });
  eyes(b, { x: .19, y: 1.08, z: .33, r: .095, iris: '#38b6ff', yaw: .38, slant: .34, brow: '#0f2450' });
  both((s, S) => { const w = b.bone('wing' + S, 'body', s * .32, .68, 0); for (let i = 0; i < 4; i++) b.add(feather(.5 - i * .06, .13, [s * .32, .7 - i * .03, .04 - i * .07], [s * .75, -.85 - i * .06, -.12 * i], s * 1.2, .08), w, [bl, solid('#2a62b8'), solid('#7cc4ff'), INK][i]); });
  // cresta
  const f = [[0, .5, .02, '#7fd0ff'], [.35, .42, -.05, '#3f86dc'], [-.35, .42, -.05, '#3f86dc'], [.7, .34, -.1, '#f3f8ff'], [-.7, .34, -.1, '#f3f8ff']]; b.bone('crest', 'head', 0, 1.24, 0);
  f.forEach(([a, l, z, c]) => b.add(feather(l, .085, [Math.sin(a) * .08, 1.24, z], [Math.sin(a), 1, -.6], .4 * a, .06), 'crest', mask(solid(c), INK, (x, y) => y - 1.24 - l * .68)));
  // bufanda + frasco
  b.add(ring([0, .8, .01], .25, .07, { n: 12, ry: .23 }), 'body', solid('#d9354a')); b.bone('scarf', 'body', .15, .78, -.18); b.add(at(slab([[-.08, 0], [-.11, -.42], [0, -.36], [.1, -.46], [.08, 0]], .05, { c: [0, -.2] }), [.14, .8, -.25], [.45, 3.3, .1]), 'scarf', solid('#d9354a')); b.add(at(slab([[-.06, 0], [-.08, -.32], [0, -.27], [.09, -.34], [.06, 0]], .05, { c: [0, -.15] }), [.0, .8, -.27], [.6, 3.0, -.2]), 'scarf', solid('#f0b63c'));
  b.add(loft([[0, .62, .37, .04], [0, .6, .38, .075], [0, .52, .385, .08], [0, .49, .38, .05]], 8), 'body', glow('#2fa4ff', 1.8), { jit: 0 }); b.add(cyl([0, .61, .372], [0, .66, .36], .045), 'body', GOLD, { jit: 0 });
};

/* ========== 6 INKOON: mapache con tintero-mochila ========== */
MODELS.inkoon = b => {
  const vi = grad('#4a2f86', '#9a72dd', .1, 1.05), li = solid('#e7dcff'), dk = solid('#231a3a', { r: .35 });
  b.bone('body', 'root', 0, .5, 0);
  b.add(loft([[0, .48, -.46, .08, .1], [0, .5, -.38, .23, .22], [0, .51, -.1, .29, .27], [0, .54, .16, .27, .26], [0, .6, .32, .17, .18]], 10), 'body', mask(vi, li, (x, y) => .38 - y));
  legs(b, { x: .23, paint: dip(vi, .24), r: .12, foot: .15 });
  b.bone('head', 'body', 0, .66, .32);
  b.add(loft([[0, .9, .12, .2, .17], [0, .9, .22, .38, .29], [0, .89, .42, .42, .3], [0, .85, .56, .3, .22], [0, .8, .68, .15, .12], [0, .79, .77, .06, .05]], 11), 'head', mask(mask(vi, li, (x, y, z) => z > .3 ? .83 - y + Math.abs(x) * .1 : (Math.abs(x) - .37)), dk, (x, y, z) => z > .3 && y > .84 && y < 1.0 ? .4 - Math.abs(x) : -1));
  both(s => { for (let i = 0; i < 3; i++) b.add(feather(.24, .07, [s * .36, .92 - i * .08, .36], [s, .15 - i * .4, -.3], s * .4, .06), 'head', i === 1 ? dk : li); b.add(at(slab(leafPts(.22, .05, 4), .04, { c: [0, .1] }), [s * .1, 1.03, .5], [-.5, 0, -s * .9]), 'head', li); });
  b.add(ball([0, .82, .78], [.05, .042, .04], 1), 'head', INK, { jit: 0 }); mouth(b, { y: .735, z: .69, w: .1, n: 3, dz: .08, tooth: .035 });
  eyes(b, { out: .075, x: .19, y: .93, z: .57, r: .108, iris: '#c47bff', yaw: .42, slant: .36, white: '#fff6d8', brow: '#120c22' });
  both((s, S) => { const e = b.bone('ear' + S, 'head', s * .27, 1.1, .26); b.add(at(slab([[-.13, 0], [-.13, .18], [0, .32], [.12, .18], [.12, 0]], .13, {}), [s * .28, 1.08, .28], [-.1, s * .3, -s * .35]), e, vi); b.add(at(slab([[-.07, 0], [-.07, .12], [0, .21], [.07, .12], [.07, 0]], .05, {}), [s * .285, 1.11, .355], [-.1, s * .3, -s * .35]), e, dk); });
  // cola anillada
  b.bone('tail0', 'body', 0, .54, -.42); b.bone('tail1', 'tail0', 0, .74, -.76); b.bone('tail2', 'tail1', 0, 1.06, -.94); const R = [[.52, -.42, .09], [.6, -.6, .16], [.74, -.78, .21], [.94, -.92, .22], [1.16, -.97, .19], [1.34, -.92, .12], [1.45, -.84, .02]];
  for (let i = 0; i < 6; i++) b.add(loft([[0, R[i][0], R[i][1], R[i][2]], [0, (R[i][0] + R[i + 1][0]) / 2, (R[i][1] + R[i + 1][1]) / 2, (R[i][2] + R[i + 1][2]) / 2 + .03], [0, R[i + 1][0], R[i + 1][1], R[i + 1][2]]], 9), 'tail' + Math.min(2, i >> 1), i % 2 ? dk : vi);
  // tintero a la espalda
  b.bone('pot', 'body', 0, .8, -.12); b.add(loft([[0, .7, -.12, .15], [0, .74, -.12, .23], [0, .92, -.12, .24], [0, 1.0, -.12, .14]], 8), 'pot', glow('#8d45ff', .9), { jit: 0 }); b.add(cyl([0, .98, -.12], [0, 1.08, -.12], .13, 8), 'pot', GOLD, { jit: 0 }); b.add(cyl([0, 1.08, -.12], [0, 1.17, -.12], .09, 8), 'pot', WOOD); [.74, .9].forEach(y => b.add(ring([0, y, -.12], .235, .018, { n: 8 }), 'pot', GOLD, { jit: 0 }));
  b.add(at(slab([[-.08, -.08], [-.1, .04], [0, .11], [.1, .04], [.08, -.08]], .03), [0, .83, .11], [0, 0, 0]), 'pot', BONE); both(s => b.add(ring([s * .12, .62, -.08], .2, .025, { axis: 'x', n: 10 }), 'body', solid('#5a3a26')));
  drip(b, 'pot', .14, 1.0, -.03, .24, .035, gloss('#6a2fd0')); drip(b, 'pot', -.12, 1.0, 0, .16, .03, gloss('#6a2fd0'));
};

/* ========== 7 LADYBLOT: mariquita-mancha ========== */
MODELS.ladyblot = b => {
  const red = grad('#a3151f', '#f03b3b', .2, .85, { r: .16 });
  b.bone('body', 'root', 0, .4, 0); b.add(loft([[0, .3, -.5, .1, .08], [0, .3, -.36, .34, .14], [0, .3, 0, .42, .16], [0, .32, .32, .3, .14]], 10), 'body', BLACK);
  both((s, S) => { const w = b.bone('wing' + S, 'body', s * .04, .62, .3); const sh = []; [[-.56, .02, .06], [-.42, .3, .3], [-.14, .42, .4], [.14, .4, .38], [.34, .2, .2], [.4, .04, .05]].forEach(([z, w2, h]) => sh.push([s * w2 * .5, .36 + h * .42, z, w2 * .54, h * .62])); b.add(loft(sh, 9, { a0: .5 }), w, red); });
  for (const [x, z, r] of [[.21, -.16, .1], [.33, .12, .075], [.13, .17, .06], [.22, -.38, .06]]) both(s => { const y = .36 + .26 * Math.sqrt(Math.max(.1, 1 - (x - .2) * (x - .2) * 12)) * Math.sqrt(Math.max(.2, 1 - z * z * 2.2)) + .17; b.add(ball([s * x, y - .03, z], [r, .05, r], 1), 'wing' + (s > 0 ? 'L' : 'R'), INK, { jit: .03 }); });
  b.bone('head', 'body', 0, .44, .36);
  b.add(loft([[0, .5, .28, .2, .19], [0, .52, .4, .32, .29], [0, .51, .56, .31, .27], [0, .48, .68, .18, .17]], 10), 'head', solid('#262230', { r: .3 }));
  both(s => b.add(ball([s * .22, .38, .6], [.06, .04, .03], 1), 'head', '#ff8a8a')); eyes(b, { out: .06, x: .16, y: .57, z: .61, r: .13, iris: '#ff4a4a', yaw: .34, slant: .16, brow: '#f03b3b', by: 1.05 }); mouth(b, { y: .37, z: .66, w: .09, n: 2, lip: '#ff8a8a' });
  both((s, S) => { const e = b.bone('ear' + S, 'head', s * .12, .76, .46); b.add(loft([[s * .12, .74, .46, .022], [s * .2, .95, .5, .018], [s * .3, 1.06, .6, .016]], 5), e, INK); b.add(ball([s * .31, 1.08, .62], .06, 1), e, glow('#ff5a4a', 1.4), { jit: 0 }); });
  [['F', .24], ['M', -.02], ['B', -.28]].forEach(([f, z]) => both((s, S) => { const l = b.bone('leg' + f + S, 'body', s * .34, .3, z); b.add(loft([[s * .3, .3, z, .05], [s * .5, .27, z, .055], [s * .56, .1, z, .04], [s * .6, .0, z + .03, .05]], 6), l, INK); }));
  b.add(ring([0, .5, .3], .27, .035, { axis: 'z', n: 12, ry: .24 }), 'body', GOLD, { jit: 0 }); bow(b, 'head', [0, .84, .4], solid('#ffcf4a'), .75);
};

/* ========== 8 MARMALIZARD: lagarto de mermelada ========== */
MODELS.marmalizard = b => {
  const or = grad('#b8450f', '#ff9a30', .1, .95), be = solid('#ffe2a0');
  b.bone('body', 'root', 0, .46, 0);
  b.add(loft([[0, .44, -.52, .13, .13], [0, .46, -.32, .24, .22], [0, .48, 0, .29, .27], [0, .52, .24, .26, .25], [0, .58, .4, .17, .18]], 9), 'body', mask(or, be, (x, y, z) => .38 - y + (z > .2 ? .08 : 0)));
  legs(b, { x: .29, zf: .26, zb: -.32, top: .4, r: .125, foot: .16, paint: dip(or, .07), claw: BONE });
  b.bone('head', 'body', 0, .66, .36);
  b.add(loft([[0, .86, .2, .18, .17], [0, .88, .32, .3, .26], [0, .87, .5, .32, .25], [0, .83, .68, .25, .18], [0, .8, .86, .18, .12], [0, .79, .93, .08, .06]], 9), 'head', or);
  b.bone('jaw', 'head', 0, .74, .4); b.add(loft([[0, .68, .3, .17, .09], [0, .65, .5, .28, .1], [0, .64, .72, .24, .085], [0, .66, .93, .13, .05]], 8), 'jaw', mask(or, be, (x, y) => .66 - y)); b.add(loft([[0, .74, .34, .15, .02], [0, .735, .52, .23, .02], [0, .72, .74, .19, .02], [0, .71, .88, .09, .015]], 8), 'jaw', solid('#5a1220'), { jit: 0 }); b.add(loft([[0, .75, .42, .09, .03], [0, .76, .62, .1, .03], [0, .74, .8, .06, .02]], 7), 'jaw', solid('#e8506a', { r: .3 }));
  for (let i = 0; i < 5; i++) both(s => { const z = .5 + i * .098, x = [.285, .265, .232, .185, .11][i], h = [.09, .13, .12, .15, .13][i]; b.add(spike([s * x, .79, z], [s * x * .97, .79 - h, z + .02], .045, { seg: 1, sides: 4 }), 'head', WHITE, { jit: 0 }); if (i) b.add(spike([s * x * .92, .7, z - .03], [s * x * .92, .7 + h * .85, z - .02], .04, { seg: 1, sides: 4 }), 'jaw', WHITE, { jit: 0 }); });
  both((s, S) => { b.add(ring([s * .31, .17, .27], .135, .035, { n: 9 }), 'legF' + S, GOLD, { jit: 0 }); b.add(ring([s * .31, .17, -.32], .14, .035, { n: 9 }), 'legB' + S, GOLD, { jit: 0 }); });
  eyes(b, { x: .235, y: .96, z: .56, r: .1, iris: '#ffe03a', yaw: .62, slant: .4, slit: true, brow: '#7a2a0a', tall: 1 });
  both(s => b.add(ball([s * .06, .87, .9], [.015, .015, .015], 0), 'head', INK, { jit: 0 }));
  // golilla = rodaja de naranja
  b.bone('frill', 'head', 0, .84, .22); const N = 11; for (let i = 0; i < N; i++) { const a = -.35 + i / (N - 1) * 3.84, p = [Math.cos(a), Math.sin(a)]; b.add(at(slab([[.12, -.04], [.44, -.11], [.5, 0], [.44, .11], [.12, .04]], .07, { c: [.32, 0], k: .8 }), [0, .84, .2], [.18, 0, a]), 'frill', solid('#ffb93a', { r: .15, g: .3 })); } 
  for (let i = 0; i <= 24; i++) { const a = -.5 + i / 24 * 4.14; b.add(ball([Math.cos(a) * .51, .84 + Math.sin(a) * .5, .2 + Math.sin(a) * .09], [.062, .062, .05], 0), 'frill', '#f26a1b'); }
  // púas de caramelo
  for (let i = 0; i < 6; i++) { const z = .2 - i * .14, y = .74 - Math.abs(i - 1.5) * .025, h = .26 - Math.abs(i - 2) * .035; b.add(spike([0, y - .04, z], [0, y + h, z - .1], .085, { seg: 2, sides: 5, flat: 1.2 }), 'body', solid('#ff7a14', { r: .08, g: .75 })); }
  b.bone('tail0', 'body', 0, .46, -.48); b.bone('tail1', 'tail0', .02, .3, -.82); b.bone('tail2', 'tail1', .1, .26, -1.12);
  b.add(loft([[0, .46, -.46, .15], [0, .38, -.66, .135], [.02, .3, -.84, .11]], 8), 'tail0', or); b.add(loft([[.02, .3, -.82, .11], [.06, .27, -.98, .09], [.1, .27, -1.14, .07]], 8), 'tail1', or); b.add(loft([[.1, .27, -1.12, .07], [.17, .34, -1.28, .05], [.2, .46, -1.36, .045]], 7), 'tail2', INK); b.add(loft([[.2, .44, -1.35, .05], [.21, .54, -1.38, .11], [.2, .66, -1.37, .08], [.2, .74, -1.35, .01]], 7), 'tail2', glow('#ff8a1e', 1.3), { jit: 0 });
  for (let i = 0; i < 4; i++) b.add(spike([0, .46 - i * .045, -.58 - i * .14], [0, .62 - i * .05, -.68 - i * .14], .05, { seg: 2 }), i < 2 ? 'tail0' : 'tail1', solid('#ff7a14', { r: .08, g: .75 }));
  // tapa de frasco como gorro
  b.add(cyl([.04, 1.1, .44], [.05, 1.2, .42], .17, 10), 'head', solid('#c93a3a', { r: .3, m: .4 }), { jit: 0 }); b.add(ring([.04, 1.11, .44], .175, .02, { n: 10 }), 'head', GOLD, { jit: 0 }); drip(b, 'head', .19, 1.12, .52, .16, .03, solid('#ffa21e', { r: .05, g: .5 })); drip(b, 'head', -.1, 1.12, .54, .1, .028, solid('#ffa21e', { r: .05, g: .5 }));
};

/* ========== 9 SUNFLOWRITE: girasol-lápiz ========== */
MODELS.sunflowrite = b => {
  const yel = solid('#ffcf33', { r: .4 }), gr = grad('#2f7d3c', '#7fd35d', .1, .9);
  b.bone('body', 'root', 0, .4, 0);
  b.add(loft([[0, .2, 0, .02], [0, .3, 0, .13]], 6, { twist: 0 }), 'body', mask(solid('#f0d2a0'), solid('#2a2430'), (x, y) => .235 - y)); b.add(cyl([0, .3, 0], [0, .72, 0], .15, 6), 'body', grad('#f0a21f', '#ffc53a', .3, .7, { r: .35 })); b.add(cyl([0, .72, 0], [0, .8, 0], .155, 8), 'body', STEEL, { jit: 0 });
  both((s, S) => { const l = b.bone('leg' + S, 'body', s * .1, .3, 0); b.add(loft([[s * .08, .32, 0, .05], [s * .2, .2, .02, .05], [s * .2, .07, .04, .055], [s * .21, .03, .1, .1, .05]], 7), l, gr); b.add(at(slab(leafPts(.26, .09, 4), .07), [s * .21, .04, .04], [1.45, s * .2, 0]), l, gr); });
  both((s, S) => { const a = b.bone('arm' + S, 'body', s * .14, .62, 0); b.add(loft([[s * .12, .62, 0, .035], [s * .28, .58, .04, .03], [s * .38, .66, .08, .03]], 6), a, gr); b.add(feather(.4, .13, [s * .34, .62, .06], [s, .75, .25], s * .6, .06), a, gr); b.add(feather(.26, .09, [s * .3, .6, .06], [s, -.2, .3], s * .6, .06), a, '#a8e36a'); });
  b.bone('head', 'body', 0, .84, .02); b.bone('petals', 'head', 0, 1.14, .02);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 14; i++) { const a = (i + r * .5) / 14 * 6.283, l = r ? .3 : .38; b.add(at(slab(leafPts(l, .095, 5, .8), .06, { c: [0, l * .45] }), [Math.cos(a) * .3, 1.14 + Math.sin(a) * .3, .02 + r * .05], [0, 0, a - 1.5708]), 'petals', r ? yel : solid('#ff9a1f', { r: .4 })); }
  b.add(ball([0, 1.14, .02], [.36, .36, .19], 2), 'head', grad('#6b3a1c', '#9c5c2b', .85, 1.4)); b.add(ring([0, 1.14, .1], .33, .035, { axis: 'z', n: 18 }), 'head', solid('#4a2614')); 
  for (let i = 0; i < 20; i++) { const a = i * 2.4, r = .29 - (i % 3) * .015; b.add(ball([Math.cos(a) * r, 1.14 + Math.sin(a) * r, .13], [.022, .022, .02], 0), 'head', '#ffcf6a'); }
  eyes(b, { x: .13, y: 1.18, z: .195, r: .088, iris: '#3f9a3a', yaw: .16, slant: .12, brow: '#3a1e10' }); mouth(b, { y: 1.02, z: .2, w: .11, n: 3, curve: .05, dz: .02, tooth: .03 }); both(s => b.add(ball([s * .22, 1.06, .175], [.045, .03, .02], 1), 'head', '#ff8d6a'));
  // lápices detrás, como gafete
  b.add(at(slab([[-.05, -.06], [-.05, .06], [.05, .06], [.05, -.06]], .03), [0, .6, .15], [0, 0, .1]), 'body', WHITE);
};

/* ========== 10 LEAFROG: rana con capa de hoja ========== */
MODELS.leafrog = b => {
  const gr = grad('#2c8a45', '#86dd62', .1, .8), be = solid('#f7f3c2');
  b.bone('body', 'root', 0, .36, 0);
  b.add(loft([[0, .22, -.36, .12, .12], [0, .3, -.24, .3, .25], [0, .38, 0, .36, .3], [0, .42, .2, .32, .27]], 10), 'body', mask(gr, be, (x, y, z) => .3 - y + (z > .1 ? .06 : 0)));
  b.bone('head', 'body', 0, .52, .16);
  b.add(loft([[0, .56, -.06, .26, .16], [0, .6, .1, .42, .25], [0, .58, .3, .43, .24], [0, .54, .44, .32, .18], [0, .52, .52, .16, .1]], 11), 'head', mask(gr, be, (x, y, z) => .5 - y));
  { const P = []; for (let i = 0; i <= 10; i++) { const k = i / 5 - 1; P.push([k * .36, .5 + k * k * .1, .545 - k * k * .24, .016]); } b.add(loft(P, 5), 'head', '#1f4a2a', { jit: 0 }); }
  both(s => { b.add(ball([s * .24, .8, .22], [.17, .17, .15], 1), 'head', gr); b.add(ball([s * .3, .52, .43], [.05, .035, .02], 1), 'head', '#ff9a8a'); });
  eyes(b, { x: .245, y: .83, z: .325, r: .122, iris: '#ffc42e', yaw: .28, slant: -.12, brow: '#1f6a35', tall: 1.05, by: 1.1 });
  both((s, S) => { const l = b.bone('legB' + S, 'body', s * .28, .3, -.16); b.add(loft([[s * .24, .3, -.2, .14, .16], [s * .42, .26, -.08, .14, .17], [s * .46, .16, .06, .09, .1]], 8), l, gr); b.add(loft([[s * .46, .14, .08, .08], [s * .46, .06, -.1, .06], [s * .46, .04, .06, .08, .05]], 7), l, gr); for (let i = 0; i < 3; i++) { const x = s * .46 + (i - 1) * .1; b.add(loft([[s * .46, .035, .04, .045, .03], [x, .03, .22, .03, .025], [x * 1.02, .035, .27, .05, .035]], 6), l, i === 1 ? gr : solid('#ffb03a', { r: .3 })); } const f = b.bone('legF' + S, 'body', s * .26, .34, .2); b.add(loft([[s * .22, .36, .2, .08], [s * .32, .2, .26, .06], [s * .32, .05, .32, .06]], 7), f, gr); for (let i = 0; i < 3; i++) b.add(ball([s * .32 + (i - 1) * .065, .03, .38], [.035, .03, .045], 0), f, solid('#ffb03a', { r: .3 })); });
  // capa y sombrero de hoja con tinta
  b.bone('cape', 'body', 0, .62, -.1); b.add(at(slab(leafPts(.95, .4, 6, .8), .06, { c: [0, .4], curve: -.5 }), [0, .74, .0], [-2.25, 0, 0]), 'cape', mask(solid('#4fb84a'), solid('#2b7a34'), (x) => Math.abs(((Math.abs(x) * 9) % 1) - .5) - .32)); b.add(loft([[0, .73, -.02, .02], [0, .5, -.42, .025], [0, .2, -.7, .012]], 5), 'cape', '#c9f08a');
  b.bone('hat', 'head', 0, .84, .02); b.add(loft([[0, .82, .02, .26, .24], [0, .84, .02, .3, .28], [.02, .95, -.01, .17], [.05, 1.12, -.05, .08], [.12, 1.24, -.1, .01]], 9), 'hat', grad('#2b7a34', '#5fc552', .8, 1.2)); b.add(ring([0, .87, .02], .23, .03, { n: 10 }), 'hat', solid('#8b5a2b')); addNib(b, 'hat', [.17, .87, .18], [.5, 1, .2], .7, .6);
};

/* ========== 11 BLUEBERRAT ========== */
MODELS.blueberrat = b => {
  const bl = grad('#25367f', '#6b8df0', .1, .95), li = solid('#d9e2ff');
  b.bone('body', 'root', 0, .4, 0);
  b.add(ball([0, .44, -.06], [.4, .37, .42], 2), 'body', mask(bl, li, (x, y, z) => .3 - y + (z > 0 ? .1 * z : -.05)), { jit: .03 });
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; b.add(aim(slab([[-.06, 0], [-.07, .1], [0, .24], [.07, .1], [.06, 0]], .06), [Math.cos(a) * .1, .78 - .02, -.1 + Math.sin(a) * .1], [Math.cos(a), .75, Math.sin(a)], 1.57 - a), 'body', '#1b2558'); } b.add(ball([0, .78, -.1], [.1, .03, .1], 1), 'body', INK, { jit: 0 });
  b.bone('head', 'body', 0, .52, .24);
  b.add(loft([[0, .62, .1, .2, .18], [0, .63, .2, .31, .26], [0, .61, .38, .3, .24], [0, .55, .54, .18, .15], [0, .52, .7, .08, .07]], 10), 'head', mask(bl, li, (x, y, z) => .54 - y + (z > .4 ? .02 : 0)));
  b.add(ball([0, .54, .74], [.06, .05, .05], 1), 'head', '#ff8fb0', { jit: 0 }); both(s => { b.add(box([s * .022, .42, .62], [.04, .09, .02]), 'head', WHITE, { jit: 0 }); for (let i = 0; i < 3; i++) b.add(loft([[s * .1, .52, .62, .007], [s * .34, .56 - i * .06, .66, .003]], 3), 'head', INK, { jit: 0 }); });
  eyes(b, { out: .06, x: .165, y: .7, z: .43, r: .11, iris: '#ff6fa8', yaw: .4, slant: .28, brow: '#1b2558' });
  both((s, S) => { const e = b.bone('ear' + S, 'head', s * .22, .84, .18); b.add(at(slab([[-.07, -.04], [-.2, .1], [-.17, .3], [0, .38], [.17, .3], [.2, .1], [.07, -.04]], .09), [s * .26, .82, .18], [-.1, s * .35, -s * .5]), e, bl); b.add(at(slab([[-.04, 0], [-.13, .1], [-.11, .24], [0, .29], [.11, .24], [.13, .1], [.04, 0]], .05), [s * .27, .83, .235], [-.1, s * .35, -s * .5]), e, '#ff9fbf'); });
  legs(b, { x: .2, zf: .2, zb: -.22, top: .22, r: .08, foot: .1, paint: solid('#ffa8c0'), claw: INK, fz: .04 });
  b.bone('tail0', 'body', 0, .3, -.42); b.bone('tail1', 'tail0', 0, .34, -.8); b.add(loft([[0, .28, -.4, .05], [.04, .22, -.6, .042], [.0, .34, -.82, .035]], 6), 'tail0', '#ff9fbf'); b.add(loft([[0, .34, -.8, .036], [-.08, .56, -.94, .03], [-.02, .76, -.9, .026]], 6), 'tail1', '#ff9fbf'); b.add(ball([-.02, .84, -.89], .11, 1), 'tail1', gloss('#3c56c8', .12)); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; b.add(aim(slab([[-.03, 0], [0, .09], [.03, 0]], .03), [-.02 + Math.cos(a) * .03, .93, -.89 + Math.sin(a) * .03], [Math.cos(a), .9, Math.sin(a)], 1.57 - a), 'tail1', '#1b2558'); }
  // antifaz de ladrona y morralito
  b.add(ring([0, .52, .2], .25, .045, { axis: 'z', n: 12, ry: .22 }), 'body', solid('#d9354a')); bow(b, 'body', [0, .33, .3], solid('#d9354a'), .7);
};

/* ========== 12 SCRIBBAT: murciélago garabato ========== */
MODELS.scribbat = b => {
  const vi = grad('#35205f', '#8f62d6', .5, 1.4), sk = solid('#c69bff'), Y = .35;
  b.bone('body', 'root', 0, .7 + Y, 0);
  const u = s => at(s, [0, Y, 0]);
  b.add(u(loft([[0, .34, -.02, .08, .07], [0, .42, 0, .19, .17], [0, .58, .02, .23, .2], [0, .74, .02, .17, .16]], 9)), 'body', mask(vi, sk, (x, y, z) => z - .08 - Math.abs(x) * .5));
  for (let i = 0; i < 7; i++) { const a = (i - 3) * .45; b.add(u(feather(.2, .075, [Math.sin(a) * .13, .76, .06 + Math.cos(a) * .08], [Math.sin(a), -.7, Math.cos(a)], 0, .06)), 'body', '#e7d2ff'); }
  b.bone('head', 'body', 0, .78 + Y, .04);
  b.add(u(loft([[0, .74, .02, .2, .17], [0, .84, .04, .34, .29], [0, 1.0, .05, .37, .32], [0, 1.13, .03, .28, .25], [0, 1.2, .02, .12, .1]], 10)), 'head', mask(vi, sk, (x, y, z) => z - .2 + (.9 - y) * .7 - Math.abs(x) * .2));
  both((s, S) => { const e = b.bone('ear' + S, 'head', s * .2, 1.1 + Y, 0); b.add(u(at(slab([[-.12, 0], [-.17, .24], [-.02, .62], [.11, .27], [.12, 0]], .1, { c: [-.02, .2] }), [s * .22, 1.04, .02], [-.05, s * .25, -s * .38])), e, vi); b.add(u(at(slab([[-.06, 0], [-.1, .18], [-.02, .42], [.06, .19], [.06, 0]], .04, { c: [-.02, .15] }), [s * .23, 1.08, .085], [-.05, s * .25, -s * .38])), e, '#ff9fd0'); });
  eyes(b, { x: .165, y: 1.0 + Y, z: .33, r: .115, iris: '#ffe04a', yaw: .3, slant: .36, slit: true, brow: '#1d1038' });
  b.add(u(at(slab([[-.05, -.03], [-.03, .05], [0, .1], [.03, .05], [.05, -.03]], .06), [0, .87, .37], [0, 0, 0])), 'head', '#ff8fc0'); { const P = []; for (let i = 0; i <= 8; i++) { const k = i / 4 - 1; P.push([k * .15, .8 + Y + k * k * .05, .345 - k * k * .05, .014]); } b.add(loft(P, 5), 'head', INK, { jit: 0 }); } both(s => b.add(u(spike([s * .08, .81, .35], [s * .08, .7, .36], .03, { seg: 1 })), 'head', WHITE, { jit: 0 }));
  both((s, S) => {
    const w0 = b.bone('wing' + S, 'body', s * .18, .72 + Y, -.02), w1 = b.bone('wingt' + S, w0, s * .68, .98 + Y, -.06), F = (pts, th) => u(at(slab(pts.map(p => [p[0] * s, p[1]]), th, { k: .9 }), [0, 0, -.04]));
    b.add(F([[.16, .5], [.16, .76], [.42, .98], [.7, 1.04], [.68, .44], [.52, .58], [.4, .36], [.28, .5]], .03), w0, solid('#5b35a8', { r: .45 })); b.add(F([[.68, .44], [.7, 1.04], [1.0, 1.1], [1.34, .86], [1.24, .4], [1.1, .6], [.96, .3], [.82, .52]], .03), w1, solid('#5b35a8', { r: .45 }));
    b.add(u(loft([[s * .16, .74, 0, .045], [s * .42, .98, 0, .04], [s * .7, 1.05, 0, .045]], 6)), w0, INK); b.add(u(loft([[s * .7, 1.05, 0, .045], [s * 1.0, 1.1, 0, .032], [s * 1.36, .84, 0, .012]], 6)), w1, INK); b.add(u(loft([[s * .7, 1.05, 0, .03], [s * .68, .46, 0, .012]], 5)), w0, INK); b.add(u(loft([[s * .72, 1.05, 0, .03], [s * .96, .32, 0, .01]], 5)), w1, INK); b.add(u(loft([[s * .86, 1.08, 0, .025], [s * 1.24, .42, 0, .01]], 5)), w1, INK); b.add(u(spike([s * .7, 1.03, 0], [s * .72, 1.22, .05], .035, { seg: 2 })), w0, GOLD);
    // garabatos luminosos
    const sq = (cx, cy, r, n, bn) => { const P = []; for (let i = 0; i <= n; i++) { const a = i * .9; P.push([s * (cx + Math.cos(a) * r * (i / n)), cy + Y + Math.sin(a) * r * (i / n), .0, .013]); } b.add(loft(P, 4), bn, glow('#ff7ae0', 2), { jit: 0 }); }; sq(.44, .74, .14, 15, w0); sq(.92, .82, .13, 14, w1);
  });
  both((s, S) => { const l = b.bone('leg' + S, 'body', s * .08, .38 + Y, 0); b.add(u(loft([[s * .08, .4, 0, .04], [s * .09, .26, .04, .03]], 5)), l, vi); for (let i = 0; i < 3; i++) b.add(u(spike([s * .09 + (i - 1) * .03, .26, .05], [s * .09 + (i - 1) * .05, .17, .1], .022, { seg: 1 })), l, INK, { jit: 0 }); });
  // lápiz en la oreja
  b.add(u(cyl([-.4, 1.02, .2], [-.24, 1.2, -.22], .035, 6)), 'head', '#ffc53a'); b.add(u(loft([[-.4, 1.02, .2, .035], [-.43, .985, .28, .004]], 6)), 'head', BONE);
};

/* ---------- aves ---------- */
function bird(b, o) {
  const { main, light, dark, k = 1, Y = 0 } = o, u = (s) => at(s, [0, Y, 0], [0, 0, 0], k), q = (x, y, z) => [x * k, y * k + Y, z * k];
  b.bone('body', 'root', ...q(0, .5, 0));
  b.add(u(loft([[0, .52, -.42, .09, .08], [0, .5, -.28, .21, .19], [0, .47, -.02, .29, .29], [0, .55, .18, .26, .29], [0, .7, .26, .17, .2]], 10)), 'body', mask(main, light, (x, y, z) => z - .02 + (.5 - y) * .8 - Math.abs(x) * .3));
  b.bone('head', 'body', ...q(0, .76, .22));
  b.bone('tail0', 'body', ...q(0, .52, -.38)); for (let i = 0; i < 5; i++) { const a = (i - 2) * .24; b.add(u(feather(.5, .1, [a * .16, .52, -.34], [a, -.05 - Math.abs(a) * .1, -1], 1.57, .05)), 'tail0', mask(i % 2 ? dark : main, INK, (x, y, z) => -.72 * k - z)); }
  both((s, S) => {
    const w0 = b.bone('wing' + S, 'body', ...q(s * .24, .66, .1)), w1 = b.bone('wingt' + S, w0, ...q(s * .62, .74, .04)), n = o.fe || 5;
    b.add(u(loft([[s * .2, .66, .1, .1, .09], [s * .42, .73, .1, .09, .07], [s * .64, .74, .05, .07, .055]], 7)), w0, main); b.add(u(loft([[s * .62, .74, .05, .07, .055], [s * .86, .74, -.02, .05, .04], [s * 1.02, .72, -.1, .015, .015]], 7)), w1, main);
    for (let i = 0; i < n; i++) { const f = i / (n - 1); b.add(u(feather(.42 + f * .08, .095, [s * (.26 + f * .34), .7, .05], [s * .12, -.06, -1], 1.57, .045)), w0, mask(i % 2 ? dark : main, INK, (x, y, z) => -.33 * k - z)); b.add(u(feather(.24, .09, [s * (.26 + f * .34), .735, .06], [s * .1, 0, -1], 1.57, .05)), w0, light); b.add(u(feather(.52 + f * .12, .09, [s * (.64 + f * .36), .72, .02 - f * .1], [s * (.2 + f * .85), -.04, -1 + f * .35], 1.57, .045)), w1, mask(i % 2 ? main : dark, INK, (x, y, z) => .3 * k - Math.hypot(x - s * (.64 + f * .36) * k, z - (.02 - f * .1) * k) < 0 ? 1 : -1)); }
  });
  both((s, S) => { const l = b.bone('leg' + S, 'body', ...q(s * .13, .3, 0)); b.add(u(loft([[s * .12, .34, -.02, .09, .1], [s * .13, .2, 0, .05], [s * .13, .05, .0, .035]], 7)), l, mask(solid('#f0a33a', { r: .4 }), main, (x, y) => y - Y - .2 * k)); for (let i = 0; i < 4; i++) { const a = i === 3 ? 3.14 : (i - 1) * .5; b.add(u(loft([[s * .13, .035, 0, .035], [s * .13 + Math.sin(a) * .11, .03, Math.cos(a) * .11, .03], [s * .13 + Math.sin(a) * .17, .012, Math.cos(a) * .17, .006]], 5)), l, mask(solid('#f0a33a', { r: .4 }), INK, (x, y, z) => Math.hypot(x - s * .13 * k, z) - .1 * k)); } });
  return { u, q, k, Y };
}
/* ========== 13 SMUDGEON: paloma mensajera torpe ========== */
MODELS.smudgeon = b => {
  const main = grad('#54709f', '#9fbbe0', .2, 1), { u, q } = bird(b, { main, light: solid('#e6eef8'), dark: solid('#3c5684') });
  b.add(u(loft([[0, .74, .2, .16, .16], [0, .86, .24, .27, .27], [0, 1.02, .25, .29, .28], [0, 1.16, .22, .2, .2], [0, 1.22, .21, .07, .07]], 10)), 'head', mask(main, solid('#66c7b0', { r: .2 }), (x, y) => .84 - y));
  b.add(loft([[0, 1.0, .46, .075, .06], [0, .98, .6, .055, .045], [0, .94, .68, .015, .015]], 7), 'head', solid('#f0a33a', { r: .35 })); b.add(ball([0, 1.035, .5], [.06, .035, .05], 1), 'head', WHITE);
  eyes(b, { x: .17, y: 1.05, z: .43, r: .1, iris: '#ff8a3a', yaw: .5, slant: -.25, brow: '#3c5684', by: 1.3 });
  // gafas de aviador, chichón con curita, morral de cartas
  b.add(ring([0, 1.14, .24], .235, .03, { n: 12 }), 'head', solid('#6b4326')); both(s => { b.add(at(ring([0, 0, 0], .085, .025, { axis: 'z', n: 10 }), [s * .1, 1.2, .42], [-.5, s * .2, 0]), 'head', GOLD, { jit: 0 }); b.add(at(ball([0, 0, 0], [.08, .08, .03], 1), [s * .1, 1.2, .415], [-.5, s * .2, 0]), 'head', solid('#8fe0ff', { r: .05, g: .35 }), { jit: 0 }); });
  b.add(ball([.07, 1.27, .16], [.07, .08, .07], 1), 'head', '#ff9f9f'); [.7, -.7].forEach(a => b.add(at(box([0, 0, 0], [.13, .035, .02]), [.075, 1.33, .2], [-.6, 0, a]), 'head', '#ffe0b0', { jit: 0 }));
  b.add(at(ring([0, 0, 0], .3, .022, { n: 14, ry: .28 }), [0, .56, .04], [0, 0, .75]), 'body', solid('#6b4326')); b.add(box([-.29, .38, .08], [.12, .24, .3]), 'body', solid('#9b5f34')); b.add(box([-.36, .44, .08], [.03, .14, .31]), 'body', solid('#7a4526')); b.add(ball([-.385, .4, .08], [.015, .03, .03], 1), 'body', GOLD, { jit: 0 }); b.add(at(box([0, 0, 0], [.02, .16, .22]), [-.29, .54, .06], [.2, 0, .1]), 'body', WHITE); b.add(at(box([0, 0, 0], [.02, .14, .2]), [-.27, .55, .12], [-.2, 0, -.1]), 'body', '#ffe9b0');
  // manchas de tinta
  [[.16, .5, .28, .06], [-.1, .62, .36, .04], [.22, .92, .36, .05]].forEach(([x, y, z, r], i) => b.add(ball([x, y, z], [r, r, .03], 1), i > 1 ? 'head' : 'body', INK, { jit: .02 })); b.add(feather(.2, .04, q(0, 1.2, .2), [.3, 1, -.5], 0, .04), 'head', '#3c5684'); b.add(feather(.17, .04, q(0, 1.2, .2), [-.4, 1, -.2], 0, .04), 'head', main);
};
/* ========== 14 SMUDGEAGLE: águila real de las cartas ========== */
MODELS.smudgeagle = b => {
  const main = grad('#1d3f86', '#4c8be0', .2, 1.3), { u, q } = bird(b, { main, light: solid('#eef4ff'), dark: solid('#132a5e'), k: 1.28, fe: 6 });
  b.add(u(loft([[0, .74, .2, .15, .16], [0, .86, .24, .23, .23], [0, 1.0, .26, .25, .25], [0, 1.12, .22, .18, .18], [0, 1.17, .18, .06, .06]], 10)), 'head', solid('#f4f8ff'));
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; b.add(u(feather(.24, .08, [Math.sin(a) * .13, .84, .22 + Math.cos(a) * .13], [Math.sin(a) * .8, -.9, Math.cos(a) * .8], 0, .06)), 'head', i % 2 ? '#f4f8ff' : '#cfe0ff'); }
  for (let i = 0; i < 5; i++) b.add(u(feather(.3 - Math.abs(i - 2) * .03, .055, [(i - 2) * .05, 1.1, .14], [(i - 2) * .3, .7, -1], .2, .05)), 'head', mask(solid('#f4f8ff'), INK, (x, y, z) => -.06 - z));
  b.add(u(loft([[0, 1.0, .46, .085, .085], [0, 1.0, .6, .07, .07], [0, .94, .69, .045, .05], [0, .84, .7, .008, .01]], 8)), 'head', GOLD, { jit: 0 });
  eyes(b, { x: .19, y: 1.34, z: .56, r: .1, iris: '#ffc72e', yaw: .55, slant: .5, slit: true, brow: '#132a5e', tall: .95 });
  // peto dorado, sello, garras de plumín
  b.add(u(at(slab([[-.2, .16], [-.24, -.04], [0, -.26], [.24, -.04], [.2, .16], [0, .22]], .1, { c: [0, 0] }), [0, .54, .47], [-.12, 0, 0])), 'body', GOLD, { jit: 0 }); b.add(u(ball([0, .55, .53], [.085, .085, .035], 1)), 'body', gloss('#d9354a', .15)); b.add(u(ring([0, .55, .53], .09, .015, { axis: 'z' })), 'body', GOLD, { jit: 0 });
  both((s, S) => { b.add(u(at(slab([[-.13, 0], [-.15, .13], [0, .26], [.15, .13], [.13, 0]], .09), [s * .26, .74, .1], [-.5, 0, -s * 1.1])), 'wing' + S, GOLD, { jit: 0 }); for (let i = 0; i < 3; i++) b.add(u(spike([s * .13 + (i - 1) * .09, .035, .12], [s * .13 + (i - 1) * .13, .005, .24], .032, { seg: 2 })), 'leg' + S, GOLD, { jit: 0 }); });
};

/* ---------- polillas ---------- */
function moth(b, o) {
  const Y = .4, { body, fuzz, wingP, tip, big } = o, u = s => at(s, [0, Y, 0]);
  b.bone('body', 'root', 0, .6 + Y, 0);
  b.add(u(loft([[0, .22, -.12, .03, .03], [0, .34, -.08, .11, .1], [0, .5, -.02, .15, .14], [0, .66, .02, .15, .14]], 9)), 'body', mask(body, fuzz, (x, y) => ((y * 11) % 1) - .5));
  for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + r * .3; b.add(u(feather(.2, .075, [Math.sin(a) * .09, .74 - r * .05, .02 + Math.cos(a) * .09], [Math.sin(a), -.35 - r * .4, Math.cos(a)], 0, .06)), 'body', r ? fuzz : solid(o.col2)); }
  b.bone('head', 'body', 0, .76 + Y, .04); b.add(u(loft([[0, .74, .03, .16, .14], [0, .82, .05, .27, .23], [0, .95, .06, .29, .25], [0, 1.06, .04, .2, .18], [0, 1.12, .03, .07, .06]], 10)), 'head', body);
  eyes(b, { x: .145, y: .93 + Y, z: .255, r: .115, iris: o.iris, yaw: .42, slant: big ? .4 : -.05, brow: big ? '#3a1408' : null });
  { const P = []; for (let i = 0; i <= 6; i++) { const k = i / 3 - 1; P.push([k * .06, .79 + Y + k * k * .03, .275, .01]); } b.add(loft(P, 4), 'head', INK, { jit: 0 }); }
  both((s, S) => { const e = b.bone('ear' + S, 'head', s * .1, 1.06 + Y, .06); b.add(u(loft([[s * .08, 1.05, .06, .016], [s * .18, 1.28, .1, .013], [s * .34, 1.4, .16, .008]], 5)), e, INK); for (let i = 0; i < 6; i++) both(t => b.add(u(feather(.11 - i * .01, .02, [s * (.11 + i * .04), 1.14 + i * .045, .075 + i * .015], [s * .4 * t + s * .3, t > 0 ? .3 : .8, .1], 0, .015)), e, solid(o.col2))); });
  const w = o.wings; both((s, S) => {
    const w0 = b.bone('wing' + S, 'body', s * .08, .62 + Y, -.04);
    w.forEach(([pts, z, c, kk]) => b.add(u(at(slab(pts.map(p => [p[0] * s, p[1]]), .035, { k: kk || .86 }), [0, 0, z])), w0, c)); o.deco && o.deco(b, w0, s, u);
  });
  both((s, S) => { const l = b.bone('leg' + S, 'body', s * .07, .42 + Y, .06); b.add(u(loft([[s * .07, .44, .08, .03], [s * .13, .34, .16, .022], [s * .1, .26, .16, .02]], 5)), l, INK); });
}
MODELS.pigmoth = b => moth(b, {
  body: grad('#c76a24', '#ffb562', .4, 1.4), fuzz: solid('#fff0d0'), col2: '#ffd9a0', iris: '#5a2a10',
  wings: [[[[.06, .6], [.18, .92], [.52, 1.18], [.86, 1.1], [.9, .86], [.72, .62], [.4, .5]], -.05, solid('#f58b34')], [[[.06, .56], [.4, .52], [.66, .4], [.64, .16], [.44, .06], [.2, .24]], -.09, solid('#d9661e')], [[[.2, .74], [.36, .92], [.62, 1.04], [.76, .98], [.74, .82], [.5, .68]], -.02, solid('#ffd28a'), .8]],
  deco: (b, w, s, u) => { b.add(u(ball([s * .62, .9, -.0], [.09, .09, .02], 1)), w, INK); b.add(u(ball([s * .62, .9, .015], [.05, .05, .02], 1)), w, glow('#ffe27a', 1.2)); b.add(u(ball([s * .48, .28, -.06], [.06, .06, .02], 1)), w, INK);[['#e8453c', .8, 1.13], ['#3fa7e0', .9, .95], ['#5dbb58', .56, 1.17]].forEach(([c, x, y]) => b.add(u(ball([s * x, y, -.05], [.05, .05, .035], 1)), w, solid(c, { r: .9 }))); },
});
/* ========== 16 PIGMONARCH: monarca con vitrales ========== */
MODELS.pigmonarch = b => {
  const cel = (c, g = .9) => solid(c, { r: .08, g });
  moth(b, {
    big: true, body: grad('#30131c', '#6b2230', .4, 1.4), fuzz: solid('#fff4e0'), col2: '#ffffff', iris: '#ff9a1e',
    wings: [[[[.05, .62], [.2, 1.1], [.62, 1.6], [1.16, 1.62], [1.28, 1.24], [1.06, .82], [.5, .54]], -.05, INK, .93], [[[.05, .56], [.52, .52], [1.0, .58], [1.06, .22], [.86, -.12], [.58, -.18], [.24, .14]], -.09, INK, .93]],
    deco: (b, w, s, u) => {
      const P = (pts, c, z = -.03) => b.add(u(at(slab(pts.map(p => [p[0] * s, p[1]]), .055, { k: .8 }), [0, 0, z])), w, cel(c), { jit: 0 });
      P([[.18, .72], [.28, 1.04], [.5, 1.3], [.54, .96], [.4, .7]], '#ff8a1e'); P([[.56, 1.36], [.66, 1.5], [1.0, 1.52], [.86, 1.18], [.6, 1.02]], '#ffb52e'); P([[1.06, 1.5], [1.18, 1.26], [1.02, 1.0], [.9, 1.14]], '#ff5a2e'); P([[.62, .94], [.84, 1.08], [.96, .92], [.72, .72], [.48, .66]], '#ff6a1e');
      P([[.14, .5], [.44, .48], [.5, .3], [.26, .22]], '#ff9a2e', -.07); P([[.52, .46], [.92, .5], [.96, .26], [.58, .24]], '#ff6a1e', -.07); P([[.3, .16], [.52, .22], [.64, -.08], [.54, -.12]], '#ffc83a', -.07); P([[.6, .16], [.94, .18], [.82, -.04], [.7, -.08]], '#ff4a3a', -.07);
      for (let i = 0; i < 6; i++) b.add(u(ball([s * (1.22 - i * .035 + (i > 2 ? -.03 : 0)), 1.5 - i * .13, -.03], [.028, .028, .03], 0)), w, WHITE, { jit: 0 });
      b.add(u(spike([s * .62, 1.58, -.05], [s * .7, 1.8, -.08], .035)), w, GOLD); b.add(u(spike([s * 1.14, 1.6, -.05], [s * 1.32, 1.76, -.08], .035)), w, GOLD); b.add(u(spike([s * .7, -.14, -.09], [s * .82, -.42, -.12], .05)), w, INK);
    },
  });
  const Y = .4; b.add(ring([0, 1.1 + Y, .04], .15, .03, { n: 10 }), 'head', GOLD, { jit: 0 }); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + 1.57; b.add(spike([Math.cos(a) * .15, 1.1 + Y, .04 + Math.sin(a) * .15], [Math.cos(a) * .19, 1.29 + Y, .04 + Math.sin(a) * .19], .04, { seg: 1, sides: 4 }), 'head', GOLD, { jit: 0 }); b.add(ball([Math.cos(a) * .19, 1.3 + Y, .04 + Math.sin(a) * .19], .022, 0), 'head', glow('#ff4a5a', 1.4), { jit: 0 }); }
};

/* ---------- caché e instancias ---------- */
const CACHE = {}, KIND = { chalkoala: 'bi', penguill: 'bi', sunflowrite: 'bi', leafrog: 'hop', scribbat: 'fly', smudgeon: 'bird', smudgeagle: 'bird', pigmoth: 'fly', pigmonarch: 'fly' };
export const SIZE = { smudgeagle: 1.0, pigmonarch: 1, marmawhite: 1.9, blueberrat: .95, sunflowrite: .95, leafrog: 1 };
export function model(id) {
  const k = id === 'marmawhite' ? 'marmalizard' : id; if (!MODELS[k]) return null;
  if (!CACHE[k]) { const r = new Rig(); soft(() => MODELS[k](r)); CACHE[k] = r.build(); } return CACHE[k];
}
export function doodling(id, scale = 1) {
  const g = spawn(model(id), scale * (SIZE[id] || 1)); g.userData.id = id; g.userData.kind = KIND[id === 'marmawhite' ? 'marmalizard' : id] || 'quad'; g.userData.st = { walk: 0, sleep: 0, atk: 0, hurt: 0, faint: 0, cheer: 0, ph: Math.random() * 9, bl: 1 + Math.random() * 3 };
  if (id === 'marmawhite') g.userData.u.uWhite.value = 1; return g;
}
export const HAS = id => !!MODELS[id === 'marmawhite' ? 'marmalizard' : id];

/* ---------- animación procedural ---------- */
export function animate(g, t, dt) {
  const { B, st, kind } = g.userData, p = t + st.ph, W = st.walk, Z = st.sleep, w = p * (kind === 'hop' ? 7 : 10), sn = Math.sin, R = (n, x = 0, y = 0, z = 0) => { const o = B[n]; if (o) o.rotation.set(x, y, z); };
  const body = B.body, r = body.userData.rest, br = sn(p * (Z > .5 ? 1.4 : 2.4)); let by = r.y, bx = 0, lean = 0;
  const ex = 1 + br * .018 * (1 + Z); body.scale.set(1 + br * .01, ex, 1 + br * .012);
  if (kind === 'quad') {
    const am = .75 * W; R('legFL', sn(w) * am); R('legBR', sn(w) * am); R('legFR', -sn(w) * am); R('legBL', -sn(w) * am); R('legML', -sn(w) * am * .8); R('legMR', sn(w) * am * .8);
    by += Math.abs(sn(w)) * .05 * W - Z * .16 * r.y / .5; lean = sn(w * 2) * .03 * W;
  } else if (kind === 'bi') { R('legL', sn(w) * .7 * W); R('legR', -sn(w) * .7 * W); by += Math.abs(sn(w)) * .06 * W; body.rotation.z = sn(w) * .09 * W; R('armL', -sn(w) * .5 * W, 0, sn(p * 2) * .04); R('armR', sn(w) * .25 * W + sn(p * 2) * .03); }
  else if (kind === 'hop') { const h = Math.max(0, sn(w * .8)); by += h * .32 * W; const k = h * W; R('legBL', -k * 1.1); R('legBR', -k * 1.1); R('legFL', k * .8); R('legFR', k * .8); lean = -k * .25; by -= Z * .06; }
  else if (kind === 'fly') { const f = Z > .5 ? 0 : sn(p * (11 - (g.userData.id === 'pigmonarch' ? 5 : 0)) * (1 + W * .4)); by += (sn(p * 2.2) * .07) * (1 - Z) - Z * .34; const a = f * .62 + .12 - Z * .9; R('wingL', 0, 0, a); R('wingR', 0, 0, -a); if (g.userData.id.startsWith('pig')) { R('wingL', 0, a * 1.1 + .1, 0); R('wingR', 0, -a * 1.1 - .1, 0); } R('wingtL', 0, 0, sn(p * 11 - .9) * .5 * (1 - Z)); R('wingtR', 0, 0, -sn(p * 11 - .9) * .5 * (1 - Z)); R('legL', sn(p * 3) * .2); R('legR', -sn(p * 3) * .2); lean = W * .2; }
  else if (kind === 'bird') { const fl = st.fly || 0, f = sn(p * 9) * .7 * fl; R('wingL', 0, lerp(.55, 0, fl), lerp(-1.18 + sn(p * 2.4) * .03, f, fl)); R('wingR', 0, -lerp(.55, 0, fl), -lerp(-1.18 + sn(p * 2.4) * .03, f, fl)); R('wingtL', 0, lerp(.9, 0, fl), lerp(-.25, sn(p * 9 - .8) * .5 * fl, fl)); R('wingtR', 0, -lerp(.9, 0, fl), -lerp(-.25, sn(p * 9 - .8) * .5 * fl, fl)); R('legL', sn(w) * .7 * W + fl * .9); R('legR', -sn(w) * .7 * W + fl * .9); by += Math.abs(sn(w)) * .04 * W + fl * (.8 + sn(p * 9 + 1.6) * .08); }
  // capas comunes
  const A = st.atk, H = st.hurt, F = st.faint, C = st.cheer; by += Math.abs(sn(p * 9)) * .22 * C; 
  body.position.set(r.x + bx + (H > .01 ? sn(t * 70) * .05 * H : 0), by - F * r.y * .45, r.z + A * .1);
  body.rotation.x = lean + A * .35 - H * .3; if (kind !== 'bi') body.rotation.z = 0; body.rotation.z += F * 1.35;
  const lk = st.look || 0; R('head', -A * .5 + sn(p * 1.3) * .035 + Z * .38 - C * .15 + H * .3, sn(p * .7) * .12 * (1 - Z) + lk, sn(p * .9) * .04 + sn(w) * .03 * W);
  R('jaw', (g.userData.id && g.userData.id.startsWith('marma') && !(Z > .5) ? .3 + br * .04 : 0) + A * .55 + (Z ? 0 : Math.max(0, sn(p * 1.1) - .8) * .5) + C * .2); const ea = sn(p * 5.3) > .93 ? .18 : 0; R('earL', sn(w * 2) * .1 * W + Z * .3, 0, -ea - Z * .2); R('earR', sn(w * 2 + .5) * .1 * W + Z * .3, 0, ea + Z * .2);
  const tw = sn(p * 2.6) * (.16 + .2 * C + .08 * W) * (1 - Z * .7); R('tail0', A * .3, tw, 0); R('tail1', sn(p * 2.6 - .6) * .06, tw * 1.2, 0); R('tail2', sn(p * 2.6 - 1.2) * .08, tw * 1.3, 0);
  R('back', -A * .35 + sn(p * 2.4) * .02); R('crest', sn(p * 3) * .06 - A * .4); R('petals', 0, 0, sn(p * .8) * .12); R('cape', sn(p * 2) * .06 - W * .25); R('scarf', -W * .5 + sn(p * 3) * .08); R('hat', sn(p * 2) * .02, 0, sn(p * 1.5) * .04); R('pot', 0, 0, sn(w) * .06 * W); if (B.frill) B.frill.scale.setScalar(1 + A * .25 + sn(p * 1.5) * .02);
  st.bl -= dt; let e = 1; if (st.bl < .16) { e = Math.abs(st.bl - .08) / .08; if (st.bl < 0) st.bl = 1.5 + Math.random() * 4; } e = Math.max(.07, Math.min(e, 1 - Z, 1 - F, 1 - H * .7)); if (B.eyeL) B.eyeL.scale.y = B.eyeR.scale.y = e;
}
