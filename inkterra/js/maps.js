// Los tres mapas de la demo (mismas cuadrículas del original) y su utilería 3D.
import { solid, mask, at, box, ball, cyl, loft, ring, slab, spike, aim, glow, gloss, grad, INK, GOLD, DGOLD, STEEL, BONE, WOOD, WHITE, BLACK, h3, leafPts } from './kit.js';
import { house, HST, easel, sign, lamp, pencil, inkpot, book, Bk, U } from './scenery.js';
export const MAPS = {};
export const SOLID = '#~RHLFWSDP';
function mkM(w, h) { const m = []; for (let y = 0; y < h; y++) m.push(new Array(w).fill('.')); return m; }
function RR(m, ch, x, y, w, h) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (m[j] && m[j][i] !== undefined) m[j][i] = ch; }
function PP(m, ch, x, y) { if (m[y] && m[y][x] !== undefined) m[y][x] = ch; }
function srng(s) { return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
function hs(m, x, y, w) { RR(m, 'R', x, y, w, 2); RR(m, 'H', x, y + 2, w, 2); PP(m, 'D', x + Math.floor(w / 2), y + 3); }

/* ---------- utilería ---------- */
function bridge(rig, x0, x1, zc) { // puente de reglas con barandales de lápiz gigante
  const L = (x1 - x0), n = 13, arch = k => .1 + Math.sin(k * Math.PI) * .42; for (let i = 0; i < n; i++) { const k = (i + .5) / n, x = x0 + L * k, y = arch(k), a = Math.cos(k * Math.PI) * .42 * Math.PI / L; rig.add(at(box([0, 0, 0], [L / n * .94, .14, 4.5], .1), [x, y, zc + (h3(i, 1, 2) - .5) * .16], [0, 0, a]), 'root', solid(i % 2 ? '#d9b06c' : '#e6c283', { r: .7 })); for (let t = 0; t < 8; t++) rig.add(at(box([0, .075, -2 + t * .5], [L / n * (t % 2 ? .3 : .55), .02, .035], .01), [x - .08, y, zc], [0, 0, a]), 'root', INK, { jit: 0 }); }
  [-1, 1].forEach((s, i) => { pencil(rig, [x0 - 1.1, .95, zc + s * 2.35], [x1 + 1.5, 1.1, zc + s * 2.35], .2, i ? '#e0523f' : '#3f7fc4'); [0, .33, .66, 1].forEach(k => rig.add(cyl([x0 + L * k, -1.2, zc + s * 2.35], [x0 + L * k, .98 + .1 * k, zc + s * 2.35], .13, 7), 'root', WOOD)); });
}
function paperDoor(rig, x, z) { rig.add(at(slab([[-1.5, 0], [-1.55, 3.1], [0, 4], [1.55, 3.1], [1.5, 0]], .34, { c: [0, 1.7], k: .93 }), [x, -.05, z], [0, 1.5708, 0]), 'root', solid('#f7f0dc', { r: .95 })); rig.add(at(slab([[-1.1, 0], [-1.12, 2.7], [0, 3.35], [1.12, 2.7], [1.1, 0]], .46, { c: [0, 1.5], k: .95 }), [x, .02, z], [0, 1.5708, 0]), 'root', glow('#fff0c0', .5), { jit: 0 }); for (let i = 0; i < 7; i++) rig.add(box([x + .22, .45 + i * .36, z], [.05, .03, 1.7 - Math.max(0, i - 4) * .4], .01), 'root', solid('#7fa8d6'), { jit: 0 }); rig.add(ball([x + .3, 1.35, z + .75], .1, 1), 'root', GOLD); [-1, 1].forEach(s => { pencil(rig, [x, -.1, z + s * 1.75], [x, 4.3, z + s * 1.75], .19, s > 0 ? '#c9503b' : '#e9b23a'); }); }
function stack(rig, x, y, z, n, k = 1, r = .3) { const c = ['#8a4fb0', '#c9503b', '#3f7fc4', '#e9b23a', '#4f9d5a', '#d9694a']; let q = y; for (let i = 0; i < n; i++) { const hh = (.24 + h3(i, x, z) * .16) * k; book(rig, x + (h3(i, z, 1) - .5) * .2 * k, q, z, (1.5 - i * .08) * k, hh, 1.1 * k, c[Math.floor(h3(x, i, z) * 6)], r + (h3(i, x, 7) - .5) * .9); q += hh; } return q; }
function mush(rig, x, y, z, k, c) { rig.add(loft([[x, y - .05, z, .1 * k], [x, y + .3 * k, z, .07 * k]], 6), 'root', BONE); rig.add(loft([[x, y + .22 * k, z, .1 * k], [x, y + .26 * k, z, .26 * k], [x, y + .4 * k, z, .2 * k], [x, y + .48 * k, z, .05 * k]], 8), 'root', solid(c, { r: .4 })); for (let i = 0; i < 4; i++) rig.add(ball([x + Math.cos(i * 1.6) * .17 * k, y + .39 * k, z + Math.sin(i * 1.6) * .17 * k], .035 * k, 0), 'root', WHITE); }
function fence(rig, pts, hgt) { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [c, d] = pts[i + 1], L = Math.hypot(c - a, d - b), n = Math.ceil(L / .62); for (let k = 0; k < n; k++) { const x = a + (c - a) * k / n, z = b + (d - b) * k / n, y = hgt(x / U, z / U); pencil(rig, [x, y - .1, z], [x, y + 1 + h3(k, i, 3) * .18, z], .075, ['#e9b23a', '#e0523f', '#3f7fc4', '#4f9d5a', '#8d63c8'][k % 5]); } const y0 = hgt(a / U, b / U), y1 = hgt(c / U, d / U); [.35, .68].forEach(h => rig.add(cyl([a, y0 + h, b], [c, y1 + h, d], .04, 5), 'root', WOOD)); } }
function bunting(rig, a, b, sag = .9) { const c = ['#e0523f', '#e9b23a', '#4f9d5a', '#3f7fc4', '#8d63c8', '#ef8fb5'], n = Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / .55), P = k => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(k * 3.1416) * sag, a[2] + (b[2] - a[2]) * k], ry = -Math.atan2(b[2] - a[2], b[0] - a[0]), L = []; for (let i = 0; i <= n; i++) L.push([...P(i / n), .018]); rig.add(loft(L, 4), 'root', INK, { jit: 0 }); for (let i = 0; i < n; i++) rig.add(at(slab([[-.2, 0], [0, -.46], [.2, 0]], .03), P((i + .5) / n), [0, ry, 0]), 'root', c[i % 6]); }
function sleepingCat(rig, x, y, z, k, c, ry = 0) { const p = [x, y, z], R = [0, ry, 0], A = (s, col, o) => rig.add(at(s, p, R, k), 'root', col, o), f = solid(c), d = solid('#7a4a2a'); A(ball([0, .32, 0], [.75, .36, .5], 1), mask(f, d, (a, b, e) => Math.sin(a * 6) - .55)); A(ball([.62, .34, .18], [.34, .3, .3], 1), f); [[.48, 1], [.78, 1]].forEach(([q]) => A(spike([q, .52, .16], [q + .02, .82, .14], .12, { seg: 1, sides: 4 }), f)); A(loft([[-.7, .25, .1, .1], [-.85, .16, .4, .1], [-.45, .12, .62, .09], [0, .12, .62, .06]], 6), mask(f, d, (a) => Math.sin(a * 9))); [.53, .73].forEach(q => A(loft([[q - .05, .36, .46, .012], [q, .335, .475, .014], [q + .05, .36, .46, .012]], 4), INK, { jit: 0 })); A(ball([.63, .3, .485], .025, 0), '#ff8fa0'); }
function fountain(rig, x, z) { rig.add(loft([[x, -.1, z, 1.95, .98], [x, .5, z, 1.95, .98], [x, .56, z, 1.75, .85]], 14, { twist: 0 }), 'root', solid('#b8b0a8', { r: .85 })); rig.add(ring([x, .54, z], 1.85, .13, { n: 18, ry: .93 }), 'root', solid('#d8d0c4', { r: .8 })); rig.add(loft([[x, .5, z, 1.72, .82], [x, .52, z, 1.72, .82]], 14), 'root', solid('#142a86', { r: .06, m: .2, g: .25 }), { jit: 0 }); rig.add(loft([[x, .3, z, .3], [x, 1.1, z, .16], [x, 1.3, z, .62], [x, 1.42, z, .66]], 9), 'root', solid('#c9c0b2')); rig.add(cyl([x, 1.4, z], [x, 1.43, z], .58, 9), 'root', solid('#142a86', { r: .06, m: .2, g: .25 }), { jit: 0 }); const y = 1.4; rig.add(at(slab([[0, 0], [-.3, .5], [-.38, .95], [-.2, 1.4], [.2, 1.4], [.38, .95], [.3, .5]], .26, { c: [0, .8] }), [x, y + 1.5, z], [0, 0, 3.1416]), 'root', GOLD, { jit: 0 }); rig.add(cyl([x, y + 1.4, z], [x, y + 2.2, z], .17, 8), 'root', solid('#8a4fb0', { r: .3 })); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; rig.add(loft([0, .25, .5, .75, 1].map(k => [x + Math.cos(a) * (.5 + k * 1.05), 1.42 + Math.sin(k * 2.6) * .35 - k * k * 1.05, z + Math.sin(a) * (.5 + k * .28), .035 + k * .012]), 5), 'root', solid('#2a55d0', { r: .06, g: .45 }), { jit: 0 }); } }
function blotRing(rig, x, z) { const c = ['#d9534f', '#ee8f33', '#f0c53f', '#59ae5e', '#4685d6', '#8d63c8']; for (let i = 0; i < 6; i++) { const a = (-72 + i * 29) * Math.PI / 180, px = x + Math.cos(a) * 3.4 * U, pz = z + Math.sin(a) * 3.5 * U; rig.add(loft([[px, -.12, pz, 1.05], [px, .1, pz, 1.0], [px, .14, pz, .86]], 10), 'root', solid('#efe4c8', { r: .9 })); rig.add(ring([px, .12, pz], .93, .055, { n: 16 }), 'root', glow(c[i], .7), { jit: 0 }); } }

/* --- Camino --- */
(function () {
  const w = 46, h = 15, m = mkM(w, h), r = srng(11);
  for (let i = 0; i < 75; i++) PP(m, '#', Math.floor(r() * w), Math.floor(r() * h));
  RR(m, '#', 0, 0, w, 1); RR(m, '#', 0, h - 1, w, 1); RR(m, '#', w - 1, 0, 1, h); RR(m, '#', 0, 0, 1, h);
  for (let i = 0; i < 90; i++) { const x = Math.floor(r() * w), y = Math.floor(r() * h); if (m[y][x] === '.') m[y][x] = ','; }
  RR(m, '~', 20, 1, 3, h - 2); RR(m, '.', 31, 3, 13, 9);
  for (let i = 0; i < 40; i++) { const x = 31 + Math.floor(r() * 13), y = 3 + Math.floor(r() * 9); if (m[y][x] === '.') m[y][x] = ','; }
  for (let x = 1; x < w - 1; x++) { const y0 = 7 + Math.round(Math.sin(x / 5) * 1.4); for (let k = 0; k < 2; k++) PP(m, (x >= 20 && x <= 22) ? 'b' : '=', x, y0 + k); }
  PP(m, 'P', 0, 7); PP(m, 'P', 0, 8);
  MAPS.camino = { id: 'camino', w, h, m, seed: 11, bleach: 0, music: 'path', gA: '#6b9350', gB: '#8fb35f', gC: '#b9c47a', leaf: ['#7fae4e', '#98bf5a', '#6a9a48', '#b8c866', '#8fb552'], flowers: ['#fff6e6', '#ffd24a', '#ff8fb0', '#a98be8', '#ff9a5a'],
    sky: { top: '#4f9fd4', mid: '#a9d6ee', low: '#f3ead0', sun: [-5, 7.2, 5.5] },
    props(rig, { hgt, tile }) { const zc = (7 + Math.round(Math.sin(21 / 5) * 1.4) + 1) * U; bridge(rig, 39.6, 46.4, zc); paperDoor(rig, .9, 16); blotRing(rig, 38.5 * U, 7.4 * U);
      [[4.5, 3.2, 3], [13.6, 11.7, 2], [28.4, 3, 3], [43.4, 12.3, 4]].forEach(([x, y, n]) => { if (tile(x, y) !== '=') stack(rig, x * U, hgt(x, y) - .05, y * U, n, 1.15, x); });
      for (let i = 0; i < 26; i++) { const x = 1.5 + h3(i, 3, 1) * 42, y = 1.3 + h3(i, 5, 2) * 12; if (tile(x, y) === ',' || tile(x, y) === '.') mush(rig, x * U, hgt(x, y), y * U, .7 + h3(i, 1, 1) * .8, ['#d9534f', '#8d63c8', '#ee8f33', '#4685d6'][i % 4]); }
      inkpot(rig, 26.6 * U, hgt(26.6, 11.4) - .1, 11.4 * U, 2.6, '#8d45d8'); pencil(rig, [27.6 * U, -.3, 11.8 * U], [28.9 * U, 3.1, 11.2 * U], .2, '#e9b23a'); pencil(rig, [9.2 * U, -.2, 3.1 * U], [9.8 * U, 3.6, 2.6 * U], .2, '#4f9d5a'); lamp(rig, 32.4 * U, hgt(32.4, 5) - .02, 5 * U); lamp(rig, 32.4 * U, hgt(32.4, 10.6) - .02, 10.6 * U); lamp(rig, 17.6 * U, 0, 5.1 * U); lamp(rig, 24.2 * U, 0, 9.4 * U);
      sign(rig, 5.4 * U, 6.0 * U, .1); } };
})();
/* --- Pliego --- */
(function () {
  const w = 40, h = 22, m = mkM(w, h), r = srng(5);
  for (let i = 0; i < 50; i++) { const x = Math.floor(r() * w), y = Math.floor(r() * h); PP(m, '#', x, y); }
  RR(m, '#', 0, 0, w, 1); RR(m, '#', 0, h - 1, w, 1); RR(m, '#', w - 1, 0, 1, h); RR(m, '#', 0, 0, 1, h);
  for (let i = 0; i < 70; i++) { const x = Math.floor(r() * w), y = Math.floor(r() * h); if (m[y][x] === '.') m[y][x] = ','; }
  RR(m, '.', 2, 2, 36, 18);
  for (let i = 0; i < 50; i++) { const x = Math.floor(r() * w), y = Math.floor(r() * h); if (m[y][x] === '.' && (x < 3 || x > 36 || y < 3 || y > 18)) m[y][x] = '#'; }
  RR(m, '=', 0, 12, 40, 2); RR(m, '=', 19, 4, 2, 16); RR(m, '=', 14, 9, 12, 6);
  hs(m, 5, 3, 6); hs(m, 24, 3, 6); hs(m, 6, 15, 5); hs(m, 29, 15, 6); hs(m, 31, 8, 4);
  RR(m, '=', 8, 7, 1, 5); RR(m, '=', 27, 7, 1, 5);
  PP(m, 'L', 22, 10); PP(m, 'S', 21, 14); PP(m, 'S', 36, 11); PP(m, 'F', 16, 9); PP(m, 'F', 17, 9);
  for (let i = 0; i < 6; i++) PP(m, ',', 3 + i * 5, 18);
  [[3, 9], [4, 10], [12, 7], [13, 4], [22, 5], [23, 8], [12, 16], [13, 18], [22, 17], [25, 18], [27, 16], [37, 15], [36, 5], [32, 5], [16, 5], [17, 17], [3, 5]].forEach(([x, y]) => { if (m[y][x] === '.') m[y][x] = ','; });
  MAPS.pliego = { id: 'pliego', w, h, m, seed: 5, bleach: 0, music: 'cozy', gA: '#749a55', gB: '#98b968', gC: '#c2c981', leaf: ['#8fb856', '#e6a24a', '#a8c660', '#d98a4a', '#79a84e', '#e8c25a'], flowers: ['#ff8fb0', '#ffd24a', '#fff6e6', '#8fb6ff', '#ff7a5a'],
    sky: { top: '#5aa3d8', mid: '#b9dcef', low: '#fbe6c0', sun: [-6, 6.2, 5], sunC: '#ffe0ae' },
    props(rig, { hgt }) {
      const T1 = house(rig, 5, 3, 6, HST.taller), A = house(rig, 24, 3, 6, HST.a), B = house(rig, 6, 15, 5, HST.b), C = house(rig, 29, 15, 6, HST.c), D = house(rig, 31, 8, 4, HST.d);
      // la Pluma Torcida sobre el Taller
      const px = T1.cx + 1.2, py = T1.top; rig.add(loft([[px, py - .6, T1.cz, .16], [px + .5, py + 1.4, T1.cz, .2], [px + .2, py + 2.8, T1.cz, .2], [px + 1.2, py + 4.2, T1.cz, .1]], 7), 'root', solid('#c9503b', { r: .35 })); rig.add(at(slab([[0, 0], [-.34, .5], [-.4, .95], [-.2, 1.5], [.2, 1.5], [.4, .95], [.34, .5]], .24, { c: [0, .8] }), [px - .3, py - 1.3, T1.cz + 1.15], [.35, 0, -.25]), 'root', GOLD, { jit: 0 }); for (let i = 0; i < 9; i++) { const k = i / 8; [-1, 1].forEach(s => rig.add(aim(slab(leafPts(1.2 - k * .5, .2, 5), .07, { c: [0, .4] }), [px + .3 + Math.sin(k * 3) * .1 + k * .7, py + 1.5 + k * 2.4, T1.cz], [s * 1, .9, 0], .4 * s), 'root', i % 2 ? '#d98a7a' : '#f3d0b8')); }
      // casa-gato: orejas, cara dormida y cola; arriba duerme otro gato
      [-1, 1].forEach(s => { const x = B.cx + s * 2.6; rig.add(at(slab([[-1, 0], [0, 1.9], [1, 0]], .8, { k: .9 }), [x, B.top - .5, B.cz + .7], [-.2, 0, s * -.18]), 'root', solid('#e8923f')); rig.add(at(slab([[-.6, 0], [0, 1.2], [.6, 0]], .3), [x, B.top - .3, B.cz + 1.1], [-.2, 0, s * -.18]), 'root', '#ffb7a0'); }); sleepingCat(rig, B.cx - .3, B.top + .02, B.cz, 1.25, '#f3b56a', .2);
      { const z = B.Z2 + .72, y = B.H + .5; [-1.35, 1.35].forEach(q => { const P = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * 3.14; P.push([B.D + q * 1.9 + Math.cos(a) * .55, y + .55 - Math.sin(a) * .3, z - .25, .06]); } rig.add(loft(P, 5), 'root', INK, { jit: 0 }); }); rig.add(loft([[B.X2 + .2, 1, B.cz - 1, .3], [B.X2 + 1.3, .9, B.cz - .4, .32], [B.X2 + 1.6, 2, B.cz, .3], [B.X2 + 1.1, 3.1, B.cz + .2, .24], [B.X2 + 1.5, 3.7, B.cz + .3, .1]], 8), 'root', mask(solid('#e8923f'), solid('#a85a22'), (x, y2) => Math.sin(y2 * 5) - .4)); }
      // tiendita con toldo rayado
      for (let i = 0; i < 10; i++) { const wd = (D.X2 - D.X) / 10; rig.add(at(box([0, 0, 0], [wd * .98, .08, 1.7]), [D.X + (i + .5) * wd, 2.75, D.Z2 + .75], [.35, 0, 0]), 'root', solid(i % 2 ? '#fbf4e1' : '#d9534f')); } [D.X + .1, D.X2 - .1].forEach(x => rig.add(cyl([x, 0, D.Z2 + 1.45], [x, 2.5, D.Z2 + 1.45], .06, 6), 'root', WOOD));
      fountain(rig, 17 * U, 9.5 * U); easel(rig, 22.5 * U, 10.5 * U); sign(rig, 21.5 * U, 14.5 * U, .15); sign(rig, 36.5 * U, 11.5 * U, -.1);
      [[13.4, 8.6], [26.6, 8.4], [13.4, 15.6], [26.6, 15.6], [4, 11.4], [30, 14.5], [35.5, 14.6]].forEach(([x, y]) => lamp(rig, x * U, 0, y * U)); bunting(rig, [13.4 * U, 3.1, 8.6 * U], [26.6 * U, 3.1, 8.4 * U], 1); bunting(rig, [13.4 * U, 3.1, 15.6 * U], [26.6 * U, 3.1, 15.6 * U], 1); bunting(rig, [13.4 * U, 3.1, 8.6 * U], [13.4 * U, 3.1, 15.6 * U], .8); bunting(rig, [26.6 * U, 3.1, 8.4 * U], [26.6 * U, 3.1, 15.6 * U], .8);
      stack(rig, 12.2 * U, 0, 9.7 * U, 4, 1.1, .4); stack(rig, 24.6 * U, 0, 15.9 * U, 5, 1, 1.2); stack(rig, 4.2 * U, 0, 7.7 * U, 3, 1.1, 2); stack(rig, 30.4 * U, 0, 7.4 * U, 3, .9, .2); inkpot(rig, 11.9 * U, 0, 7.6 * U, 1.5, '#e0523f'); inkpot(rig, 12.5 * U, 0, 8.0 * U, 1, '#e9b23a'); inkpot(rig, 23.4 * U, 0, 7.4 * U, 1.3, '#4fae6a'); inkpot(rig, 35.6 * U, 0, 12.0 * U - 1.2, .9, '#3f7fe0'); [[4.6, 12], [23, 6.8]].forEach(([x, y], i) => pencil(rig, [x * U, -.1, y * U - 1], [x * U + .5, 2.6, y * U - 1.2], .15, i ? '#e0523f' : '#8d63c8'));
      fence(rig, [[4.6 * U, 14.6 * U], [4.6 * U, 19.4 * U], [11.6 * U, 19.4 * U]], hgt); fence(rig, [[36 * U, 15 * U], [36 * U, 19.4 * U], [28.6 * U, 19.4 * U]], hgt);
    } };
})();
/* --- Primavera --- */
(function () {
  const w = 64, h = 24, m = mkM(w, h), r = srng(23);
  for (let i = 0; i < 150; i++) PP(m, '#', Math.floor(r() * w), Math.floor(r() * h));
  RR(m, '#', 0, 0, w, 1); RR(m, '#', 0, h - 1, w, 1); RR(m, '#', 0, 0, 1, h);
  for (let i = 0; i < 260; i++) { const x = Math.floor(r() * w), y = Math.floor(r() * h); if (m[y][x] === '.') m[y][x] = ','; }
  RR(m, '~', 26, 1, 3, h - 2);
  [[12, 5, 6, 4], [15, 15, 6, 5], [33, 4, 6, 5], [37, 15, 7, 4], [45, 8, 4, 5], [20, 9, 3, 3]].forEach(a => RR(m, 'B', a[0], a[1], a[2], a[3]));
  RR(m, '.', 50, 6, 12, 12);
  for (let i = 0; i < 60; i++) { const x = 50 + Math.floor(r() * 12), y = 6 + Math.floor(r() * 12); if (m[y][x] === '.') m[y][x] = ','; }
  for (let x = 1; x < 56; x++) { const y0 = 11 + Math.round(Math.sin(x / 7) * 3); for (let k = 0; k < 2; k++) PP(m, (x >= 26 && x <= 28) ? 'b' : '=', x, y0 + k); }
  RR(m, 'W', 62, 0, 2, h); PP(m, 'L', 5, 9); PP(m, 'S', 3, 13); PP(m, 'S', 48, 9);
  MAPS.primavera = { id: 'primavera', w, h, m, seed: 23, bleach: 1, music: 'spring', gA: '#689f55', gB: '#8fc068', gC: '#bfd07c', leaf: ['#ffb3cc', '#ffc9da', '#8fc25a', '#f79fc0', '#a8cf66', '#ffd9e4', '#7fb552'], flowers: ['#ff8fb8', '#fff6e6', '#ffd24a', '#b79bff', '#ff6f91', '#8fc6ff'],
    sky: { top: '#58a9e0', mid: '#bfe3f2', low: '#ffe9e0', sun: [-6, 7.4, 4.6], sunC: '#fff0d0' },
    props(rig, { hgt, tile }) { const zc = (11 + Math.round(Math.sin(27 / 7) * 3) + 1) * U; bridge(rig, 51.6, 58.4, zc); easel(rig, 5.5 * U, 9.5 * U); sign(rig, 3.5 * U, 13.5 * U, .2); sign(rig, 48.5 * U, 9.5 * U, -.2);
      for (let i = 0; i < 24; i++) { const x = 1.5 + h3(i, 3, 9) * 58, y = 1.3 + h3(i, 5, 8) * 21; if (tile(x, y) === ',' || tile(x, y) === '.') mush(rig, x * U, hgt(x, y), y * U, .8 + h3(i, 1, 1) * .8, ['#ff8fb0', '#8d63c8', '#ffd24a', '#4685d6'][i % 4]); }
      [[9, 5.4, 4], [23.6, 17.5, 3], [31.4, 14.4, 3], [43.4, 5.2, 4]].forEach(([x, y, n]) => { if (!'=~B'.includes(tile(x, y))) stack(rig, x * U, hgt(x, y) - .05, y * U, n, 1.3, x); }); [[19.3, 5.6], [44.2, 13.6], [14, 13.6]].forEach(([x, y], i) => { if (tile(x, y) !== '=') pencil(rig, [x * U, -.2, y * U], [x * U + 1.4, 4, y * U - .5], .24, ['#ef8fb5', '#59ae5e', '#8d63c8'][i]); });
      // la orilla borrada: hojas en blanco gigantes
      for (let i = 0; i < 24; i++) { const z = -8 + i * 2.7, x = 62.4 * U + h3(i, 2, 1) * 2.5, hh = 7 + h3(i, 1, 4) * 7; rig.add(at(slab([[-1.9, -1], [-2, hh * .8], [-1, hh * (.9 + h3(i, 6, 1) * .1)], [.2, hh * .86], [1.1, hh], [2, hh * .84], [1.9, -1]], .16, { k: .97, c: [0, hh * .4] }), [x, 0, z], [0, -1.5708 + (h3(i, 9, 1) - .5) * .6, (h3(i, 4, 4) - .5) * .16]), 'root', glow('#f4f4f2', .12), { jit: 0, vary: .06 }); } } };
})();
// arenas de combate
const arena = (id, base, extra) => { const w = 26, h = 20, m = mkM(w, h), r = srng(base.seed + 3); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = Math.hypot((x + .5 - 13) / 9.5, (y + .5 - 10.5) / 6.6); if (d > 1.18 + r() * .3) m[y][x] = '#'; else if (d > .52 && r() < .4) m[y][x] = ','; } MAPS[id] = Object.assign({}, base, { id, w, h, m, seed: base.seed + 1, props(rig, { hgt }) { const a = [13 * U, 10.5 * U]; extra && extra(rig, hgt, a); } }); };
arena('ar_camino', MAPS.camino, (rig, hgt) => { stack(rig, 19.6 * U, hgt(19.6, 6.4), 6.4 * U, 4, 1.4, .3); pencil(rig, [6.3 * U, -.2, 6 * U], [6.6 * U, 4.5, 5.4 * U], .24, '#e9b23a'); inkpot(rig, 21 * U, hgt(21, 8), 8 * U, 1.8, '#8d45d8'); });
arena('ar_primavera', MAPS.primavera, (rig, hgt) => { stack(rig, 6.6 * U, hgt(6.6, 6.4), 6.4 * U, 3, 1.4, .3); pencil(rig, [20 * U, -.2, 6 * U], [20.8 * U, 4.8, 5.4 * U], .24, '#ef8fb5'); });
export { stack, fence };
