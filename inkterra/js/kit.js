// Kit de modelado: sólidos facetados + esqueleto rígido + material "figura coleccionable".
import * as T from '../vendor/three.module.min.js';

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (a, b, v) => { const k = clamp((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
export const srng = s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
export const h3 = (x, y, z) => { const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return n - Math.floor(n); };

/* ---------- sólidos (sopa de triángulos: arreglo plano de posiciones) ---------- */
const V = (a, b) => [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
const X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const NZ = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const tri = (o, a, b, c) => { o.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); };

// Modo redondeado: las mismas piezas, con más lados, esquinas limadas, puntas romas y normales suaves (criaturas y gente).
let SOFT = false; export const soft = (f, m = 1) => { const p = SOFT; SOFT = m; try { return f(); } finally { SOFT = p; } }; // m=2: las cajas siguen rectas
const sm = a => { if (SOFT) a.sm = 1; return a; };
const chaikin = (P, closed) => { const o = [], n = P.length, mixp = (a, b, k) => a.map((v, i) => lerp(v, b[i], k)); if (!closed) o.push(P[0]); for (let i = 0; i < (closed ? n : n - 1); i++) { const a = P[i], b = P[(i + 1) % n]; if (closed || i) o.push(mixp(a, b, .25)); if (closed || i < n - 2) o.push(mixp(a, b, .75)); } if (!closed) o.push(P[n - 1]); return o; };
function softRings(rings, open) {
  let P = rings.map(c => [c[0], c[1], c[2], c[3], c[4] ?? c[3], c[5] || 2]); if (P.length > 2) { P = chaikin(P); if (P.length < 12) P = chaikin(P); }
  if (open) return P; let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(...V(P[i - 1], P[i])); const cap = (e, i) => { const t = NZ(V(i, e)), r = Math.min(e[3], e[4], L * .55); return r < .012 ? [] : [[.26, .92], [.48, .7], [.6, .38]].map(([h, k]) => [e[0] + t[0] * r * h, e[1] + t[1] * r * h, e[2] + t[2] * r * h, e[3] * k, e[4] * k, 2]); };
  const n = P.length; return [...cap(P[0], P[1]).reverse(), ...P, ...cap(P[n - 1], P[n - 2])];
}
// rings: [x,y,z, rx, ry?, exponente?]
export function loft(rings, sides = 8, o = {}) {
  if (SOFT) { rings = softRings(rings, o.open); sides = Math.min(18, Math.round(sides * (rings.some(r => r[3] > .14) ? 1.9 : 1.4))); o = { ...o, twist: 0 }; }
  const out = [], n = rings.length, R = []; let right = null;
  for (let i = 0; i < n; i++) {
    const c = rings[i], p = rings[Math.max(0, i - 1)], q = rings[Math.min(n - 1, i + 1)];
    const t = NZ(V(p, q));
    if (!right) right = o.right || (Math.abs(t[0]) > .9 ? [0, 0, 1] : [1, 0, 0]);
    const d = dot(right, t); right = NZ([right[0] - t[0] * d, right[1] - t[1] * d, right[2] - t[2] * d]);
    const up = X(t, right), rx = c[3], ry = c[4] ?? rx, pw = 2 / (c[5] || 2), a0 = (o.a0 || 0) + (o.twist !== 0 && i % 2 ? .5 : 0);
    const ring = [];
    for (let j = 0; j < sides; j++) {
      const a = (j + a0) / sides * 6.28318, ca = Math.cos(a), sa = Math.sin(a);
      const u = Math.sign(ca) * Math.pow(Math.abs(ca), pw) * rx, v = Math.sign(sa) * Math.pow(Math.abs(sa), pw) * ry;
      ring.push([c[0] + right[0] * u + up[0] * v, c[1] + right[1] * u + up[1] * v, c[2] + right[2] * u + up[2] * v]);
    }
    R.push(ring);
  }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < sides; j++) {
    const k = (j + 1) % sides, a = R[i][j], b = R[i][k], c = R[i + 1][k], d = R[i + 1][j];
    if (o.twist === 0) { tri(out, a, b, c); tri(out, a, c, d); }
    else if (i % 2 === 0) { tri(out, a, b, d); tri(out, b, c, d); } else { tri(out, a, b, c); tri(out, a, c, d); }
  }
  if (!o.open) for (let j = 0; j < sides; j++) { const k = (j + 1) % sides; tri(out, R[0][k], R[0][j], rings[0]); tri(out, R[n - 1][j], R[n - 1][k], rings[n - 1]); }
  return sm(out);
}
// cuerno / púa curvada
export function spike(a, b, r, o = {}) {
  const bend = o.bend || [0, 0, 0], n = SOFT ? 5 : o.seg || 4, rings = [], fl = o.flat || 1; if (SOFT) b = a.map((v, i) => lerp(v, b[i], .9));
  for (let i = 0; i <= n; i++) { const k = i / n, b2 = 4 * k * (1 - k); const s = SOFT ? r * 1.06 * Math.pow(Math.max(0, 1 - Math.pow(k, 1.9)), .62) + r * .05 : Math.pow(1 - k, o.pow || .8) * r + .002; rings.push([lerp(a[0], b[0], k) + bend[0] * b2, lerp(a[1], b[1], k) + bend[1] * b2, lerp(a[2], b[2], k) + bend[2] * b2, s, s * fl]); }
  return loft(rings, o.sides || 5, o);
}
const PHI = (1 + Math.sqrt(5)) / 2;
const icoV = [[-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0], [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI], [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1]].map(NZ);
const icoF = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
const icoC = {};
export function ball(c, r, det = 1) {
  if (SOFT) { const m = typeof r === 'number' ? r : Math.max(...r); det = m < .035 ? 1 : 2; }
  if (!icoC[det]) { let f = icoF.map(t => t.map(i => icoV[i])); for (let k = 0; k < det; k++) { const g = []; for (const [a, b, d] of f) { const m = (p, q) => NZ([p[0] + q[0], p[1] + q[1], p[2] + q[2]]); const ab = m(a, b), bd = m(b, d), da = m(d, a); g.push([a, ab, da], [ab, b, bd], [da, bd, d], [ab, bd, da]); } f = g; } icoC[det] = f; }
  const R = typeof r === 'number' ? [r, r, r] : r, out = [];
  for (const f of icoC[det]) for (const p of f) out.push(c[0] + p[0] * R[0], c[1] + p[1] * R[1], c[2] + p[2] * R[2]);
  return sm(out);
}
// contorno 2D con volumen biselado (orejas, plumas, alas, pétalos). Centrado en XY, grosor en Z
export function slab(pts, th = .05, o = {}) {
  const out = [], n = pts.length; let ar = 0; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; ar += a[0] * b[1] - b[0] * a[1]; } if (ar < 0) pts = pts.slice().reverse();
  const p0 = pts; if (SOFT) pts = chaikin(chaikin(pts, 1), 1);
  const c = o.c || [p0.reduce((s, p) => s + p[0], 0) / n, p0.reduce((s, p) => s + p[1], 0) / n], k = o.k ?? .72, cv = o.curve || 0;
  const z = (x, y) => cv * (x * x + y * y);
  if (SOFT) { // cojín: borde redondo y centro abombado
    const m = pts.length, lv = [[1.0, 0], [.975, .42], [.9, .72], [.72, .93], [.4, 1.06]], pt = (i, [k, h], s) => { const p = pts[i % m], x = lerp(c[0], p[0], k), y = lerp(c[1], p[1], k); return [x, y, z(x, y) + s * th * .5 * h * 1.1]; };
    for (const s of [1, -1]) { for (let l = 0; l < lv.length - 1; l++) for (let i = 0; i < m; i++) { const A = pt(i, lv[l], s), B = pt(i + 1, lv[l], s), D = pt(i, lv[l + 1], s), E = pt(i + 1, lv[l + 1], s); if (s > 0) { tri(out, A, B, E); tri(out, A, E, D); } else { tri(out, B, A, E); tri(out, A, D, E); } } const C = [c[0], c[1], z(...c) + s * th * .5 * 1.18 * Math.min(1.3, o.puff || 1)]; for (let i = 0; i < m; i++) { const A = pt(i, lv[4], s), B = pt(i + 1, lv[4], s); s > 0 ? tri(out, A, B, C) : tri(out, B, A, C); } } return sm(out);
  }
  for (const s of [1, -1]) for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n], A = [a[0], a[1], z(a[0], a[1])], B = [b[0], b[1], z(b[0], b[1])];
    const ia = [lerp(c[0], a[0], k), lerp(c[1], a[1], k)], ib = [lerp(c[0], b[0], k), lerp(c[1], b[1], k)];
    const IA = [ia[0], ia[1], z(...ia) + s * th / 2], IB = [ib[0], ib[1], z(...ib) + s * th / 2], C = [c[0], c[1], z(...c) + s * th / 2 * (o.puff || 1)];
    if (s > 0) { tri(out, A, B, IB); tri(out, A, IB, IA); tri(out, IA, IB, C); } else { tri(out, B, A, IB); tri(out, A, IA, IB); tri(out, IB, IA, C); }
  }
  return out;
}
export function box(c, s, bv = .12) {
  if (SOFT === 1) { const [w, h, d] = s.map(v => v / 2), out = [], n = 5, e = Math.min(w, h, d) * .62, f = (u, v, ax, q) => { const p = [0, 0, 0]; p[ax] = q; p[(ax + 1) % 3] = u; p[(ax + 2) % 3] = v; const H = [w, h, d], k = p.map((x, i) => x * H[i]), i = k.map((x, i) => clamp(x, -H[i] + e, H[i] - e)), g = NZ(V(i, k)); return [c[0] + i[0] + g[0] * e, c[1] + i[1] + g[1] * e, c[2] + i[2] + g[2] * e]; }; const g = [-1, -.86, -.45, .45, .86, 1]; for (let ax = 0; ax < 3; ax++) for (const q of [1, -1]) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const A = f(g[i], g[j], ax, q), B = f(g[i + 1], g[j], ax, q), C = f(g[i + 1], g[j + 1], ax, q), D = f(g[i], g[j + 1], ax, q); if (q > 0) { tri(out, A, B, C); tri(out, A, C, D); } else { tri(out, B, A, C); tri(out, A, D, C); } } return out; }
  const [w, h, d] = s.map(v => v / 2), b = Math.min(w, h, d) * bv * 2;
  const pr = [[-w + b, -h], [w - b, -h], [w, -h + b], [w, h - b], [w - b, h], [-w + b, h], [-w, h - b], [-w, -h + b]];
  const ring = (z, k) => pr.map(p => [c[0] + p[0] - Math.sign(p[0]) * k * b, c[1] + p[1] - Math.sign(p[1]) * k * b, c[2] + z]);
  const R = [ring(-d, 1), ring(-d + b, 0), ring(d - b, 0), ring(d, 1)], out = [];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 8; j++) { const k = (j + 1) % 8; tri(out, R[i][j], R[i][k], R[i + 1][k]); tri(out, R[i][j], R[i + 1][k], R[i + 1][j]); }
  for (let j = 1; j < 7; j++) { tri(out, R[0][0], R[0][j + 1], R[0][j]); tri(out, R[3][0], R[3][j], R[3][j + 1]); }
  return out;
}
export function ring(c, R, r, o = {}) {
  const n = SOFT ? Math.max(20, o.n || 12) : o.n || 12, m = SOFT ? 7 : o.m || 5, ax = o.axis || 'y', out = [], P = []; const ry = o.ry || R;
  for (let i = 0; i < n; i++) { const a = i / n * 6.28318, q = []; for (let j = 0; j < m; j++) { const b = j / m * 6.28318, rr = 1 + Math.cos(b) * r / R; const u = Math.cos(a) * R * rr, v = Math.sin(a) * ry * rr, w = Math.sin(b) * r * (o.h || 1); q.push(ax === 'y' ? [c[0] + u, c[1] + w, c[2] - v] : ax === 'z' ? [c[0] + u, c[1] + v, c[2] + w] : [c[0] + w, c[1] + u, c[2] + v]); } P.push(q); }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = P[i][j], b = P[(i + 1) % n][j], d = P[i][(j + 1) % m], e = P[(i + 1) % n][(j + 1) % m]; tri(out, a, b, e); tri(out, a, e, d); }
  return sm(out);
}
export const cyl = (a, b, r, sides = 8, r2 = r) => loft([[...a, r], [...b, r2]], sides, { twist: 0 });
export const leafPts = (l, w, n = 5, tip = .6) => { const L = [], R = []; for (let i = 1; i < n; i++) { const k = i / n, ww = Math.sin(Math.pow(k, tip) * 3.1416) * w; L.push([-ww, k * l]); R.unshift([ww, k * l]); } return [[0, 0], ...L, [0, l], ...R]; };

const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _p = new T.Vector3(), _s = new T.Vector3(), _v = new T.Vector3();
// mueve / rota / escala una sopa
export function at(s, p = [0, 0, 0], r = [0, 0, 0], k = 1, order = 'YXZ') {
  _e.set(r[0], r[1], r[2], order); _q.setFromEuler(_e); _s.set(...(typeof k === 'number' ? [k, k, k] : k)); _p.set(...p); _m.compose(_p, _q, _s);
  const o = new Array(s.length), flip = _s.x * _s.y * _s.z < 0;
  for (let i = 0; i < s.length; i += 3) { _v.set(s[i], s[i + 1], s[i + 2]).applyMatrix4(_m); let j = i; if (flip) { const m = (i / 3) % 3; j = i + (m === 1 ? 3 : m === 2 ? -3 : 0); } o[j] = _v.x; o[j + 1] = _v.y; o[j + 2] = _v.z; }
  o.sm = s.sm; return o;
}
export const mirX = s => at(s, [0, 0, 0], [0, 0, 0], [-1, 1, 1]);
// orienta el eje +Y local hacia dir
export function aim(s, p, dir, roll = 0, k = 1) {
  const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(...dir).normalize()); if (roll) q.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), roll));
  const m = new T.Matrix4().compose(new T.Vector3(...p), q, new T.Vector3(k, k, k)), o = []; o.sm = s.sm;
  for (let i = 0; i < s.length; i += 3) { _v.set(s[i], s[i + 1], s[i + 2]).applyMatrix4(m); o.push(_v.x, _v.y, _v.z); } return o;
}

/* ---------- pinturas: fn(x,y,z,nx,ny,nz) -> [r,g,b, rugosidad, metal, brillo] ---------- */
const CC = {}; const col = h => CC[h] || (CC[h] = (c => [c.r, c.g, c.b])(new T.Color(h)));
const mk = (c, m) => [c[0], c[1], c[2], m.r ?? .58, m.m ?? 0, m.g ?? 0];
export const solid = (h, m = {}) => { const v = mk(col(h), m); return () => v; };
export const grad = (h1, h2, y0, y1, m = {}, ax = 1) => { const a = col(h1), b = col(h2); return (x, y, z) => { const k = smooth(y0, y1, ax === 1 ? y : ax === 2 ? z : x); return mk([lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)], m); }; };
// b donde test(x,y,z,n)>0
export const mask = (a, b, test) => (x, y, z, nx, ny, nz) => (test(x, y, z, nx, ny, nz) > 0 ? b : a)(x, y, z, nx, ny, nz);
export const dip = (a, y0, ink = INK) => mask(a, ink, (x, y, z) => y0 + Math.sin(x * 23 + z * 17) * .025 - y);
export const INK = solid('#15131f', { r: .16, m: .1 }), GOLD = solid('#e6ac38', { r: .28, m: .85 }), DGOLD = solid('#a9762a', { r: .4, m: .8 }), STEEL = solid('#cfd6e2', { r: .25, m: .9 }), BONE = solid('#f1e6cd', { r: .6 }), WOOD = solid('#9b683e', { r: .75 }), WHITE = solid('#fbf8ef', { r: .5 }), BLACK = solid('#1b1922', { r: .5 });
export const glow = (h, g = 2.2) => solid(h, { r: .3, g });
export const gloss = (h, r = .18) => solid(h, { r });

/* ---------- rig ---------- */
export class Rig {
  constructor() { this.bones = []; this.map = {}; this.pos = []; this.nor = []; this.col = []; this.mat = []; this.bi = []; this.bone('root', null, 0, 0, 0); }
  bone(name, parent, x, y, z) { const i = this.bones.length; this.map[name] = i; this.bones.push({ name, parent: parent == null ? -1 : this.map[parent], w: [x, y, z] }); return name; }
  add(s, bone, paint, o = {}) {
    if (SOFT === 1 || SOFT && s.sm) return this.addSoft(s, bone, paint);
    const j = o.jit ?? .012, b = this.map[bone]; if (b === undefined) throw Error('bone ' + bone);
    if (typeof paint === 'string') paint = solid(paint);
    const q = s.slice(); if (j) for (let i = 0; i < q.length; i += 3) { const x = Math.round(s[i] * 200), y = Math.round(s[i + 1] * 200), z = Math.round(s[i + 2] * 200); q[i] += (h3(x, y, z) - .5) * j; q[i + 1] += (h3(y, z, x) - .5) * j; q[i + 2] += (h3(z, x, y) - .5) * j; }
    let sm = null; if (o.smooth) { sm = {}; }
    const N = [];
    for (let i = 0; i < q.length; i += 9) {
      const a = [q[i], q[i + 1], q[i + 2]], bb = [q[i + 3], q[i + 4], q[i + 5]], c = [q[i + 6], q[i + 7], q[i + 8]], cr = X(V(a, bb), V(a, c)), n = NZ(cr); N.push(n);
      if (sm) for (let v = 0; v < 3; v++) { const k = Math.round(s[i + v * 3] * 400) + ',' + Math.round(s[i + v * 3 + 1] * 400) + ',' + Math.round(s[i + v * 3 + 2] * 400); const e = sm[k] || (sm[k] = [0, 0, 0]); e[0] += cr[0]; e[1] += cr[1]; e[2] += cr[2]; }
      const area = Math.hypot(...cr); if (area < 1e-9) { N[N.length - 1] = null; }
    }
    for (let i = 0; i < q.length; i += 9) {
      const n = N[i / 9]; if (!n) continue;
      const cx = (s[i] + s[i + 3] + s[i + 6]) / 3, cy = (s[i + 1] + s[i + 4] + s[i + 7]) / 3, cz = (s[i + 2] + s[i + 5] + s[i + 8]) / 3, c = paint(cx, cy, cz, n[0], n[1], n[2]), l = c[5] > 0 ? 1 : 1 + (h3(cx * 9, cy * 9, cz * 9) - .5) * (o.vary ?? .16);
      for (let v = 0; v < 3; v++) {
        this.pos.push(q[i + v * 3], q[i + v * 3 + 1], q[i + v * 3 + 2]);
        if (sm) { const e = NZ(sm[Math.round(s[i + v * 3] * 400) + ',' + Math.round(s[i + v * 3 + 1] * 400) + ',' + Math.round(s[i + v * 3 + 2] * 400)]); this.nor.push(...e); } else this.nor.push(...n);
        this.col.push(c[0] * l, c[1] * l, c[2] * l); this.mat.push(c[3], c[4], c[5]); this.bi.push(b);
      }
    }
    return this;
  }
  addSoft(s, bone, paint) { // normales suaves y color por vértice
    const b = this.map[bone]; if (b === undefined) throw Error('bone ' + bone); if (typeof paint === 'string') paint = solid(paint);
    const m = new Map(), key = i => Math.round(s[i] * 900) * 73856093 ^ Math.round(s[i + 1] * 900) * 19349663 ^ Math.round(s[i + 2] * 900) * 83492791, K = new Int32Array(s.length / 3), ok = [];
    for (let i = 0; i < s.length; i += 9) { const ux = s[i + 3] - s[i], uy = s[i + 4] - s[i + 1], uz = s[i + 5] - s[i + 2], vx = s[i + 6] - s[i], vy = s[i + 7] - s[i + 1], vz = s[i + 8] - s[i + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, live = Math.hypot(x, y, z) > 1e-9; ok.push(live); for (let v = 0; v < 3; v++) { const k = K[i / 3 + v] = key(i + v * 3); if (!live) continue; let e = m.get(k); if (!e) m.set(k, e = [0, 0, 0, null]); e[0] += x; e[1] += y; e[2] += z; } }
    for (let i = 0; i < s.length; i += 9) { if (!ok[i / 9]) continue; for (let v = 0; v < 3; v++) { const q = i + v * 3, e = m.get(K[q / 3]); if (!e[3]) { const n = NZ(e); e[3] = [n, paint(s[q], s[q + 1], s[q + 2], n[0], n[1], n[2])]; } const [n, c] = e[3]; this.pos.push(s[q], s[q + 1], s[q + 2]); this.nor.push(n[0], n[1], n[2]); this.col.push(c[0], c[1], c[2]); this.mat.push(c[3], c[4], c[5]); this.bi.push(b); } }
    return this;
  }
  geo(skinned) {
    const g = new T.BufferGeometry(), n = this.pos.length / 3;
    g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.col, 3)); g.setAttribute('aM', new T.Float32BufferAttribute(this.mat, 3));
    if (skinned) { const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); for (let i = 0; i < n; i++) { si[i * 4] = this.bi[i]; sw[i * 4] = 1; } g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); }
    g.computeBoundingBox(); g.computeBoundingSphere(); return g;
  }
  build() { const g = this.geo(true); return { geo: g, bones: this.bones, h: g.boundingBox.max.y, box: g.boundingBox }; }
}
// instancia un modelo (geometría compartida, huesos propios)
export function spawn(model, scale = 1) {
  const mat = uber({ skin: true }), mesh = new T.SkinnedMesh(model.geo, mat), B = {}, list = [];
  model.bones.forEach((b, i) => { const o = new T.Bone(); o.name = b.name; const p = b.parent >= 0 ? model.bones[b.parent].w : [0, 0, 0]; o.position.set(b.w[0] - p[0], b.w[1] - p[1], b.w[2] - p[2]); o.userData.rest = o.position.clone(); if (b.parent >= 0) list[b.parent].add(o); else mesh.add(o); list.push(o); B[b.name] = o; });
  mesh.updateMatrixWorld(true); mesh.bind(new T.Skeleton(list)); mesh.castShadow = true; mesh.receiveShadow = true;
  mesh.boundingSphere = model.geo.boundingSphere.clone(); mesh.boundingSphere.radius *= 1.6; mesh.boundingBox = model.geo.boundingBox;
  mat.userData.u.uH.value = model.h;
  const g = new T.Group(); g.add(mesh); g.scale.setScalar(scale); g.userData = { mesh, B, u: mat.userData.u, h: model.h * scale, model };
  return g;
}

/* ---------- material ---------- */
export const G = { uT: { value: 0 }, uBl: { value: new T.Vector3(1e6, 1e6 + 1, 0) }, uRim: { value: new T.Color('#cfe4ff') }, uP: { value: new T.Vector4(0, 0, -1, 0) }, uPush: { value: new T.Vector3() }, uWind: { value: 1 } };
// GLSL compartido: ruido, colores del pasto, blanqueo de Impoluto y recorte suave de lo que tapa al personaje
export const GL = `float hh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.3+vn(p*4.3+3.)*.15;}`;
export const GB = `uniform vec3 uBl;uniform vec4 uP;
vec3 bleach(vec3 c,vec3 w){float k=smoothstep(uBl.x,uBl.y,w.x+(fb(w.xz*.35)-.5)*14.)*uBl.z;float L=dot(c,vec3(.3,.6,.1));return mix(c,vec3(.9,.89,.87)*(.62+.5*sqrt(L)),k*.96);}
void peek(vec3 v){if(uP.w>0.&&-v.z<4.&&hh(floor(gl_FragCoord.xy))>smoothstep(1.8,4.,-v.z))discard;if(uP.w>0.&&-v.z< -uP.z-1.2){float d=length(v.xy/-v.z-uP.xy/-uP.z)*-uP.z;if(d<uP.w&&hh(floor(gl_FragCoord.xy))<.97*(1.-smoothstep(uP.w*.6,uP.w,d)))discard;}}`;
export function uber(o = {}) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1 });
  const u = m.userData.u = { uFlash: { value: 0 }, uRev: { value: 9 }, uWhite: { value: 0 }, uGrey: { value: 0 }, uH: { value: 1 }, uFade: { value: 1 }, uT: G.uT, uBl: G.uBl, uP: G.uP, uRim: G.uRim, uWorld: { value: o.world ? 1 : 0 } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aM;varying vec3 vM;varying vec3 vLP;varying vec3 vWP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM=aM;vLP=position;').replace('#include <project_vertex>', `#include <project_vertex>
      {vec4 w=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      w=instanceMatrix*w;
      #endif
      vWP=(modelMatrix*w).xyz;}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vM;varying vec3 vLP;varying vec3 vWP;uniform float uFlash,uRev,uWhite,uGrey,uH,uFade,uT,uWorld;uniform vec3 uRim;
      ${GL}${GB}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      if(uFade<1.&&hh(floor(gl_FragCoord.xy))>uFade)discard; if(uWorld>.5)peek(-vViewPosition);
      float glw=vM.z;
      float sk=0.;
      { float edge=uRev+.04*sin(vLP.x*19.+uT*3.)+.03*sin(vLP.z*27.-uT*2.); sk=smoothstep(edge-.004,edge+.004,vLP.y/uH);
        float L=dot(diffuseColor.rgb,vec3(.3,.6,.1));
        float ha=sin((vLP.x+vLP.y*1.3+vLP.z*.8)*95.)*.5+.5; float hb=sin((vLP.x*1.1-vLP.y+vLP.z)*95.)*.5+.5;
        vec3 pap=vec3(.93,.89,.78); pap=mix(pap,vec3(.2,.18,.26),step(.82,ha)*step(L,.42)*.75); pap=mix(pap,vec3(.2,.18,.26),step(.86,hb)*step(L,.12)*.8);
        diffuseColor.rgb=mix(diffuseColor.rgb,pap,sk); glw*=1.-sk;
        float ln=smoothstep(.05,.0,abs(vLP.y/uH-edge))*step(uRev,1.2)*step(-.05,uRev); glw+=ln*2.5; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.85,.5),ln*.7);
        float wy=smoothstep(uWhite*1.3-.25,uWhite*1.3-.2,vLP.y/uH+.06*sin(vLP.x*13.)+.05*sin(vLP.z*17.));
        float wh=1.-wy; wh*=step(.001,uWhite); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.87,.9)*(.72+.42*sqrt(L)),wh); glw=mix(glw,glw>.0?1.6:0.,wh);
        float g1=dot(diffuseColor.rgb,vec3(.3,.6,.1)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(g1)*vec3(.95,.97,1.05),uGrey);
        if(uWorld>.5)diffuseColor.rgb=bleach(diffuseColor.rgb,vWP);
        diffuseColor.rgb*=.975+.05*hh(floor(vLP.xy*90.)+floor(vLP.z*90.)); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(vM.x,.95,sk);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vM.y*(1.-sk)*(1.-step(.5,uWhite)*.6);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { float f=1.-saturate(dot(normal,normalize(vViewPosition))); totalEmissiveRadiance+=diffuseColor.rgb*glw+uRim*pow(f,3.)*.16*(1.-uWorld)*(1.-uGrey*.6);
        totalEmissiveRadiance+=vec3(1.)*uFlash; }`);
  };
  m.customProgramCacheKey = () => 'uber' + (o.skin ? 's' : '');
  return m;
}
export const boneless = r => { const g = r.geo(false), m = new T.Mesh(g, uber({ world: true })); m.castShadow = m.receiveShadow = true; return m; };
