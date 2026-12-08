'use strict';
// ===== Pixel art procedural de alta calidad =====
// Cada criatura se dibuja con formas planas a 2x de resolución y un "shader de pixel art"
// añade luz (arriba-izquierda), 5 tonos con matiz (luces cálidas / sombras azuladas), dithering,
// oclusión ambiental y contorno de color seleccionado.
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const bayer = (x, y) => BAYER[y & 3][x & 3] / 16;
const clamp8 = v => v < 0 ? 0 : v > 255 ? 255 : v | 0;
function lighten(c, a) { return [clamp8((c[0] + (255 - c[0]) * a) * (1 + a * .06)), clamp8(c[1] + (255 - c[1]) * a), clamp8((c[2] + (255 - c[2]) * a) * (1 - a * .12))]; }
function darken(c, a) { return [clamp8(c[0] * (1 - a * 1.05)), clamp8(c[1] * (1 - a * .98)), clamp8(c[2] * (1 - a * .78) + a * 34)]; }
function shade(c) {
  const w = c.width, h = c.height, g = c.getContext('2d'), id = g.getImageData(0, 0, w, h), d = id.data, N = w * h;
  const A = new Uint8Array(N); for (let i = 0; i < N; i++) A[i] = d[i * 4 + 3] > 100 ? 1 : 0;
  const D = new Float32Array(N); for (let i = 0; i < N; i++) D[i] = A[i] ? 999 : 0;
  const at = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : D[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!A[i]) continue; D[i] = Math.min(D[i], at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + 1.4, at(x + 1, y - 1) + 1.4); }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) { const i = y * w + x; if (!A[i]) continue; D[i] = Math.min(D[i], at(x + 1, y) + 1, at(x, y + 1) + 1, at(x + 1, y + 1) + 1.4, at(x - 1, y + 1) + 1.4); }
  const R = Math.max(4, Math.min(w, h) / 4.5), Hh = new Float32Array(N);
  for (let i = 0; i < N; i++) { const t = Math.min(1, D[i] / R); Hh[i] = Math.sqrt(1 - (1 - t) * (1 - t)); }
  const hz = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : Hh[y * w + x];
  const out = new Array(N).fill(null);
  const LX = -.5, LY = -.7, LZ = .55, LL = Math.hypot(LX, LY, LZ);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (!A[i]) continue;
    const r = d[i * 4], gg = d[i * 4 + 1], b = d[i * 4 + 2];
    if ((r >= 240 && gg >= 240 && b >= 240) || (r <= 30 && gg <= 30 && b <= 30) || (r > 210 && gg < 80 && b < 80)) { out[i] = [r, gg, b]; continue; }
    const gx = hz(x + 1, y) - hz(x - 1, y), gy = hz(x, y + 1) - hz(x, y - 1);
    const nx = -gx * 2.4, ny = -gy * 2.4, nl = Math.hypot(nx, ny, 1), lum = (nx * LX + ny * LY + LZ) / (nl * LL);
    let t = (lum - .53) * 2.5 + (bayer(x, y) - .5) * .22;
    if (y + 1 < h && !A[i + w] ) t -= .5; else if (y + 2 < h && !A[i + 2 * w]) t -= .18;
    let col = [r, gg, b];
    if (t > .62) col = lighten(col, .38); else if (t > .22) col = lighten(col, .16); else if (t > -.28) { } else if (t > -.62) col = darken(col, .2); else col = darken(col, .4);
    out[i] = col;
  }
  const O = new Uint8ClampedArray(d.length);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, o = i * 4;
    if (out[i]) { O[o] = out[i][0]; O[o + 1] = out[i][1]; O[o + 2] = out[i][2]; O[o + 3] = 255; continue; }
    let best = null, bl = 999;
    [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(n => { const xx = x + n[0], yy = y + n[1]; if (xx < 0 || yy < 0 || xx >= w || yy >= h) return; const q = out[yy * w + xx]; if (q) { const l = q[0] + q[1] + q[2]; if (l < bl) { bl = l; best = q; } } });
    if (best) { const dk = darken(best, .62); O[o] = dk[0] * .8; O[o + 1] = dk[1] * .72; O[o + 2] = dk[2] * .9 + 14; O[o + 3] = 255; }
  }
  id.data.set(O); g.putImageData(id, 0, 0);
}
function spr(w, h, fn, k) {
  k = k || 2; const c = document.createElement('canvas'); c.width = w * k; c.height = h * k; c.k = k;
  const g = c.getContext('2d'); g.scale(k, k);
  const H = {
    g,
    e(cx, cy, rx, ry, col) { g.fillStyle = col; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 6.3); g.fill(); },
    r(x, y, ww, hh, col) { g.fillStyle = col; g.fillRect(x, y, ww, hh); },
    p(x, y, col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); },
    line(x0, y0, x1, y1, col) {
      x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
      const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let er = dx + dy;
      for (let i = 0; i < 200; i++) { H.p(x0, y0, col); if (x0 === x1 && y0 === y1) break; const e2 = 2 * er; if (e2 >= dy) { er += dy; x0 += sx; } if (e2 <= dx) { er += dx; y0 += sy; } }
    },
    clip(cx, cy, rx, ry, f) { g.save(); g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 6.3); g.clip(); f(); g.restore(); }
  };
  fn(H); shade(c); return c;
}
function flipX(c) {
  const n = document.createElement('canvas'); n.width = c.width; n.height = c.height; n.k = c.k;
  const g = n.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); return n;
}
const _tints = new Map();
function tintOf(c, col) {
  const k = col + c.width + (c._id || (c._id = Math.random()));
  if (_tints.has(k)) return _tints.get(k);
  const n = document.createElement('canvas'); n.width = c.width; n.height = c.height; n.k = c.k;
  const g = n.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, n.width, n.height);
  _tints.set(k, n); return n;
}

// ---------- ABEJA BASE (mira a la derecha) ----------
function beeBody(H, o) {
  const body = o.body || '#ffcc1f', st = o.st || '#3a2410';
  H.e(7.5, 10, 5, 3.5, body);
  H.clip(7.5, 10, 5, 3.5, () => { H.r(4, 5, 1, 12, st); H.r(7, 5, 1, 12, st); });
  if (!o.body) H.e(10.2, 9.6, 1.6, 2.4, '#fff0a8');
  H.e(12, 9.5, 2.9, 2.8, body);
  H.e(13.3, 9, 1.15, 1.35, o.eye || '#111'); H.p(13, 8, '#fff');
  H.line(12, 7, 13, 5, '#3a2410'); H.p(14, 4, '#3a2410'); H.line(11, 7, 10, 5, '#3a2410');
  H.p(14, 11, '#111'); H.p(12, 11, '#ff9ab0');
  H.r(1, 10, 2, 1, '#2a1a0a'); H.p(6, 13, '#2a1a0a'); H.p(8, 13, '#2a1a0a'); H.p(10, 13, '#2a1a0a');
}
function skinHat(H, skin) {
  if (skin === 'pirata') { H.r(9, 6, 7, 2, '#d63030'); H.p(8, 7, '#d63030'); H.r(12, 8, 3, 2, '#111'); }
  else if (skin === 'ninja') { H.r(9, 7, 7, 1, '#222'); H.p(8, 8, '#222'); H.p(7, 9, '#222'); H.r(9, 10, 1, 1, '#222'); }
  else if (skin === 'astro') { H.e(12, 6.5, 3.6, 2, '#f4f8ff'); H.p(12, 3, '#f55'); H.r(12, 4, 1, 1, '#ddd'); }
  else if (skin === 'navidad') { H.e(12, 5.5, 3, 2, '#e03030'); H.r(9, 7, 7, 1, '#fff'); H.p(9, 4, '#fff'); H.p(8, 5, '#fff'); }
}
const BEE_DEF = {
  obrera: H => { beeBody(H, {}); H.e(12, 6, 1.6, 1.6, '#ff7bb5'); H.p(12, 6, '#ffe14a'); },
  guerrera: H => { beeBody(H, { body: '#ff9a1f' }); H.r(10, 5, 5, 2, '#b8bcc6'); H.p(9, 6, '#b8bcc6'); H.r(14, 9, 1, 5, '#e8eef8'); H.r(13, 13, 3, 1, '#8a5a2a'); },
  arquera: H => { beeBody(H, { body: '#9be34a' }); H.e(12, 6.5, 3, 1.6, '#2f9e4f'); for (let y = 6; y <= 13; y++) H.p(15, y, '#8a5a2a'); H.p(14, 5, '#8a5a2a'); H.p(14, 14, '#8a5a2a'); H.line(14, 6, 14, 13, '#eee'); },
  escudo: H => { beeBody(H, { body: '#c9a24a' }); H.e(14, 10, 2.2, 4.2, '#9aa3b5'); H.r(14, 8, 1, 5, '#e5e9f2'); H.p(13, 6, '#fff'); },
  kamikaze: H => { beeBody(H, { body: '#ff5a4a' }); H.e(5, 12.5, 2.6, 2.6, '#2a2a35'); H.p(5, 9, '#ffb020'); H.p(6, 8, '#ff4020'); H.r(10, 6, 5, 1, '#fff'); },
  hechicera: H => { beeBody(H, { body: '#c79bff', st: '#3b1d6e' }); H.p(12, 2, '#7a3fd1'); H.r(11, 3, 3, 1, '#7a3fd1'); H.r(10, 4, 5, 1, '#7a3fd1'); H.r(9, 5, 7, 1, '#9a5fe8'); H.p(12, 3, '#ffe14a'); H.r(14, 11, 1, 4, '#c9a36a'); H.p(14, 10, '#7fffe0'); },
  sanadora: H => { beeBody(H, { body: '#ffd6e8', st: '#c04a7a' }); H.r(10, 5, 5, 2, '#fff'); H.r(12, 5, 1, 2, '#e03a5a'); H.p(11, 5, '#fff'); },
  rayo: H => { beeBody(H, { body: '#5ab8ff', st: '#1a3a7a' }); H.p(12, 1, '#ffe14a'); H.p(11, 2, '#ffe14a'); H.p(12, 3, '#ffe14a'); H.p(11, 4, '#ffe14a'); H.p(12, 5, '#ffe14a'); },
  florista: H => { beeBody(H, { body: '#ffe680' }); H.p(10, 6, '#ff6fb0'); H.p(12, 5, '#fff'); H.p(14, 6, '#b36bff'); H.p(11, 5, '#ff6fb0'); H.p(13, 5, '#ffcf3a'); },
  real: H => { H.e(5, 11, 4.2, 3.6, '#7a2fd1'); beeBody(H, { body: '#ffd84a', st: '#5a1a8a' }); H.r(10, 4, 5, 2, '#ffd23a'); H.p(10, 3, '#ffd23a'); H.p(12, 3, '#ffd23a'); H.p(14, 3, '#ffd23a'); H.p(12, 5, '#e03030'); }
};
const PLANT_DEF = {
  cactus: H => { H.e(8, 10, 3.6, 5.2, '#3fae4a'); H.e(3.5, 9, 1.5, 2.5, '#3fae4a'); H.e(12.5, 7, 1.5, 2.5, '#3fae4a'); H.r(4, 10, 3, 1, '#3fae4a'); H.r(10, 8, 3, 1, '#3fae4a'); [[8, 7], [6, 10], [10, 12], [8, 13], [3, 7], [12, 5]].forEach(a => H.p(a[0], a[1], '#f4ffd0')); H.p(8, 4, '#ff7bb5'); H.p(7, 4, '#ff7bb5'); H.p(9, 4, '#ff7bb5'); },
  hongo: H => { H.e(8, 8, 5.4, 3.6, '#e04a4a'); H.r(6, 9, 4, 5, '#f2e6c9'); [[5, 6], [9, 5], [11, 8], [7, 8]].forEach(a => H.p(a[0], a[1], '#fff')); H.r(4, 10, 8, 1, '#c63a3a'); },
  hongoSeed: H => { H.e(8, 12, 4, 2, '#8a6a3a'); H.p(6, 10, '#a8854a'); H.p(10, 10, '#a8854a'); H.p(8, 9, '#e04a4a'); },
  telarana: H => { const c = '#f1f5ff'; H.line(8, 2, 8, 14, c); H.line(2, 8, 14, 8, c); H.line(3, 3, 13, 13, c); H.line(13, 3, 3, 13, c); H.line(5, 5, 11, 5, c); H.line(11, 5, 11, 11, c); H.line(11, 11, 5, 11, c); H.line(5, 11, 5, 5, c); H.line(6, 3, 10, 3, c); H.line(12, 6, 12, 10, c); H.line(6, 13, 10, 13, c); H.line(3, 6, 3, 10, c); },
  nenufar: H => { H.e(8, 11, 7, 3, '#3fb86b'); H.e(8, 10.5, 5.5, 2, '#58d484'); H.r(8, 9, 1, 2, '#3fb86b'); H.p(11, 9, '#ff9ac8'); H.p(10, 9, '#ffd0e6'); H.p(12, 9, '#ff9ac8'); }
};
// ---------- ENEMIGOS 16x16 (miran a la izquierda) ----------
const EN_DEF = {
  hormiga: H => { H.e(11.5, 9.5, 3.3, 2.8, '#7a3418'); H.e(7.5, 9.5, 1.8, 1.8, '#8a4020'); H.e(4, 9, 2.5, 2.4, '#7a3418'); H.p(2, 8, '#fff'); H.p(2, 6, '#4a1a08'); H.p(1, 5, '#4a1a08'); H.p(4, 6, '#4a1a08'); [6, 8, 10, 12].forEach(x => H.p(x, 12, '#4a1a08')); H.p(5, 13, '#4a1a08'); H.p(9, 13, '#4a1a08'); H.p(13, 13, '#4a1a08'); },
  oruga: H => { for (let i = 0; i < 5; i++) H.e(13 - i * 2.6, 10.5 - (i % 2) * .7, 2.5, 2.5, i % 2 ? '#7ed957' : '#52b83a'); H.e(2.8, 9.5, 2.8, 2.8, '#e2503a'); H.p(2, 9, '#fff'); H.p(1, 6, '#222'); H.p(4, 6, '#222'); for (let i = 0; i < 5; i++) H.p(12 - i * 2.6 | 0, 13, '#2a6a20'); },
  mosquito: H => { H.e(8, 9, 3.3, 1.8, '#6a6a78'); H.e(8, 5, 3.6, 2.2, '#cfe6ff'); H.e(11, 5.5, 2.5, 1.8, '#eaf4ff'); H.e(4, 9, 1.8, 1.8, '#555'); H.r(0, 10, 3, 1, '#222'); H.p(3, 8, '#e33'); H.p(6, 11, '#333'); H.p(8, 12, '#333'); H.p(10, 11, '#333'); H.p(7, 13, '#333'); },
  escarabajo: H => { H.e(9, 9, 5.6, 4.6, '#4b3a8a'); H.r(9, 5, 1, 8, '#2a2060'); H.p(7, 6, '#8a78d0'); H.p(12, 7, '#8a78d0'); H.e(3.5, 10, 2.4, 2.2, '#222'); H.r(1, 7, 2, 1, '#222'); H.p(1, 6, '#222'); H.p(3, 9, '#fff'); H.p(6, 13, '#222'); H.p(9, 14, '#222'); H.p(12, 13, '#222'); },
  arana: H => { H.e(10, 9, 3.6, 3.2, '#3a2a45'); H.e(5, 9.5, 2.4, 2.2, '#4a3558'); H.p(10, 8, '#e33'); H.p(10, 9, '#e33'); H.p(3, 8, '#fff'); H.p(4, 8, '#fff'); const c = '#2a1a30'; H.line(7, 10, 3, 14, c); H.line(8, 11, 6, 14, c); H.line(11, 11, 13, 14, c); H.line(12, 10, 15, 13, c); H.line(7, 8, 3, 4, c); H.line(9, 7, 8, 3, c); H.line(12, 8, 14, 5, c); H.line(10, 7, 12, 3, c); },
  escorpion: H => { H.e(7, 11, 4.3, 2.6, '#c26a1a'); H.e(2.5, 9, 2, 1.6, '#e08a2a'); H.e(2.5, 13, 2, 1.4, '#e08a2a'); H.line(11, 10, 13, 8, '#c26a1a'); H.line(13, 8, 14, 5, '#c26a1a'); H.line(14, 5, 12, 3, '#c26a1a'); H.p(11, 3, '#e33'); H.p(10, 3, '#e33'); H.p(5, 10, '#fff'); H.p(6, 14, '#7a3a0a'); H.p(9, 14, '#7a3a0a'); },
  mariquita: H => { H.e(8.5, 9.5, 4.7, 4.1, '#e53030'); H.r(8, 5, 1, 9, '#1b1020'); [[6, 8], [11, 8], [6, 11], [11, 11]].forEach(a => H.p(a[0], a[1], '#1b1020')); H.e(3.5, 9.5, 2.3, 2.3, '#1b1020'); H.p(3, 8, '#fff'); },
  saltamontes: H => { H.e(8, 9, 5, 2.2, '#7bc043'); H.e(3, 8.5, 2.3, 2.3, '#8ed24f'); H.line(9, 10, 12, 5, '#5a9a2a'); H.line(12, 5, 14, 12, '#5a9a2a'); H.p(2, 8, '#222'); H.p(2, 5, '#4a7a1a'); H.p(1, 4, '#4a7a1a'); H.p(5, 12, '#5a9a2a'); H.p(7, 12, '#5a9a2a'); },
  zombi: H => { /* hecho aparte */ },
  momia: H => { H.e(11.5, 9.5, 3.3, 2.8, '#e8dcc0'); H.e(7.5, 9.5, 1.8, 1.8, '#f0e8d0'); H.e(4, 9, 2.5, 2.4, '#e8dcc0'); H.r(10, 8, 4, 1, '#a89a78'); H.r(10, 11, 4, 1, '#a89a78'); H.r(3, 8, 3, 1, '#a89a78'); H.p(3, 9, '#e33'); H.p(2, 6, '#8a7a5a'); H.p(1, 5, '#8a7a5a'); [6, 8, 10, 12].forEach(x => H.p(x, 12, '#8a7a5a')); },
  escarabajoA: H => { H.e(8, 10, 4.6, 3.6, '#d9a53a'); H.r(8, 7, 1, 6, '#9a7418'); H.e(3, 10.5, 2, 1.8, '#7a5a1a'); H.p(2, 10, '#fff'); H.p(1, 8, '#7a5a1a'); H.p(5, 14, '#7a5a1a'); H.p(8, 14, '#7a5a1a'); H.p(11, 14, '#7a5a1a'); },
  renacuajo: H => { H.e(6, 9.5, 4, 3.2, '#2f8f86'); H.r(9, 9, 5, 1, '#2f8f86'); H.p(14, 8, '#2f8f86'); H.p(14, 10, '#2f8f86'); H.p(4, 8, '#fff'); H.p(3, 8, '#111'); H.p(5, 12, '#1f6f66'); },
  pirana: H => { H.e(8, 9.5, 5.6, 3.9, '#4f86d6'); H.e(8, 11, 4, 1.6, '#9ac4ff'); H.line(13, 9, 15, 6, '#4f86d6'); H.line(13, 10, 15, 13, '#4f86d6'); H.r(15, 7, 1, 5, '#4f86d6'); H.r(2, 10, 3, 1, '#fff'); H.p(3, 11, '#fff'); H.p(4, 8, '#fff'); H.p(4, 8, '#e33'); H.r(8, 5, 3, 1, '#3a6ab6'); },
  libelula: H => { H.r(3, 9, 10, 2, '#2ac0b0'); H.e(3, 9.5, 2.3, 2.3, '#2ac0b0'); H.p(2, 8, '#e33'); H.e(6, 6, 3.3, 1.5, '#cfeeff'); H.e(10, 6, 3.3, 1.5, '#eaf8ff'); H.e(6, 13, 3.3, 1.4, '#cfeeff'); H.e(10, 13, 3.3, 1.4, '#eaf8ff'); },
  murcielago: H => { H.e(4.5, 7, 4, 3, '#5a3a8a'); H.e(11.5, 7, 4, 3, '#5a3a8a'); H.e(8, 9.5, 2.3, 3.2, '#3a2a5a'); H.p(7, 5, '#3a2a5a'); H.p(9, 5, '#3a2a5a'); H.p(7, 8, '#ffec4a'); H.p(9, 8, '#ffec4a'); H.p(1, 9, '#5a3a8a'); H.p(14, 9, '#5a3a8a'); },
  polilla: H => { H.e(8, 9, 1.8, 3.2, '#b09a7a'); H.e(4.5, 8, 3.8, 4.2, '#d8c8a8'); H.e(11.5, 8, 3.8, 4.2, '#d8c8a8'); H.p(4, 7, '#6a4a2a'); H.p(12, 7, '#6a4a2a'); H.p(7, 4, '#6a4a2a'); H.p(9, 4, '#6a4a2a'); H.p(6, 3, '#6a4a2a'); H.p(10, 3, '#6a4a2a'); }
};
// ---------- JEFES 24x24 (miran a la izquierda) ----------
const BOSS_DEF = {
  b_oruga: H => { for (let i = 0; i < 6; i++) H.e(20 - i * 3.3, 16 - (i % 2) * 1.2, 3.8, 3.8, i % 2 ? '#7ed957' : '#52b83a'); H.e(4.5, 13, 4.6, 4.6, '#d94a30'); H.p(3, 12, '#fff'); H.p(3, 13, '#111'); H.p(6, 12, '#fff'); H.p(2, 8, '#222'); H.p(1, 7, '#222'); H.p(7, 8, '#222'); H.p(8, 7, '#222'); H.r(3, 16, 3, 1, '#7a1a10'); H.r(2, 6, 5, 1, '#ffd23a'); H.p(2, 5, '#ffd23a'); H.p(4, 5, '#ffd23a'); H.p(6, 5, '#ffd23a'); for (let i = 0; i < 6; i++) H.p((19 - i * 3.3) | 0, 20, '#2a6a20'); },
  b_arana: H => { H.e(15, 13, 6.5, 5.8, '#2a1f35'); H.e(7, 14, 4.2, 3.8, '#3a2a48'); H.r(14, 10, 2, 3, '#e33'); H.r(13, 13, 4, 2, '#e33'); [[5, 12], [7, 12], [4, 14], [8, 14]].forEach(a => H.p(a[0], a[1], '#ff5050')); const c = '#1a1020'; [[9, 16, 2, 22], [11, 17, 7, 23], [17, 17, 20, 23], [19, 15, 23, 20], [9, 11, 3, 5], [11, 9, 8, 2], [16, 8, 19, 3], [19, 10, 23, 6]].forEach(a => { H.line(a[0], a[1], a[2], a[3], c); H.line(a[0] + 1, a[1], a[2] + 1, a[3], c); }); H.r(5, 8, 5, 1, '#ffd23a'); H.p(5, 7, '#ffd23a'); H.p(7, 7, '#ffd23a'); H.p(9, 7, '#ffd23a'); },
  b_cangrejo: H => { H.e(12, 15, 8.4, 5, '#e0502d'); H.e(4, 8, 4.2, 3.6, '#f06a3a'); H.e(20, 8, 4.2, 3.6, '#f06a3a'); H.r(3, 6, 2, 3, '#1b1020'); H.r(19, 6, 2, 3, '#1b1020'); H.line(6, 11, 8, 14, '#c63a1a'); H.line(18, 11, 16, 14, '#c63a1a'); H.p(9, 9, '#fff'); H.p(9, 8, '#111'); H.p(14, 9, '#fff'); H.p(14, 8, '#111'); H.line(9, 8, 9, 6, '#e0502d'); H.line(14, 8, 14, 6, '#e0502d'); [[4, 20], [7, 21], [17, 21], [20, 20]].forEach(a => H.p(a[0], a[1], '#c63a1a')); H.r(9, 4, 6, 1, '#ffd23a'); H.p(9, 3, '#ffd23a'); H.p(12, 3, '#ffd23a'); H.p(14, 3, '#ffd23a'); },
  b_sapo: H => { H.e(14, 15, 9, 6, '#4aa83a'); H.e(14, 17, 6.5, 3.5, '#9ae08a'); H.e(7, 11, 6, 4.6, '#58bb48'); H.e(4, 6, 2.6, 2.6, '#fff'); H.e(10, 6, 2.6, 2.6, '#fff'); H.p(4, 6, '#111'); H.p(10, 6, '#111'); H.r(1, 13, 8, 1, '#2a6a20'); H.r(3, 14, 4, 1, '#e86a8a'); H.e(20, 20, 3, 2, '#3a8a2a'); H.e(5, 21, 3, 1.8, '#3a8a2a'); H.p(14, 12, '#2a6a20'); H.p(18, 13, '#2a6a20'); H.r(3, 1, 8, 1, '#ffd23a'); H.p(3, 0, '#ffd23a'); H.p(7, 0, '#ffd23a'); H.p(10, 0, '#ffd23a'); },
  b_escorpion: H => { H.e(9, 17, 7.4, 4.2, '#b8581a'); H.e(3, 12, 2.8, 2.2, '#e08a2a'); H.e(3, 20, 2.8, 2, '#e08a2a'); H.e(17, 14, 2.6, 2.6, '#c26a1a'); H.e(19, 10, 2.4, 2.4, '#c26a1a'); H.e(18, 6, 2.4, 2.4, '#c26a1a'); H.e(15, 3.5, 2.2, 2, '#c26a1a'); H.p(12, 5, '#f33'); H.p(11, 5, '#f33'); H.r(2, 16, 1, 1, '#fff'); H.p(5, 15, '#fff'); H.r(5, 11, 5, 1, '#ffd23a'); H.p(5, 10, '#ffd23a'); H.p(7, 10, '#ffd23a'); H.p(9, 10, '#ffd23a'); [[5, 22], [9, 22], [13, 22]].forEach(a => H.p(a[0], a[1], '#7a3a0a')); },
  b_faraon: H => { H.e(14, 14, 8.6, 7, '#2a6bd6'); H.r(14, 8, 1, 12, '#103a8a'); H.e(14, 14, 5, 4, '#3a8aff'); H.e(5.5, 15, 3.6, 3.2, '#e0b020'); H.r(1, 10, 8, 2, '#e0b020'); H.r(1, 12, 2, 5, '#2a6bd6'); H.r(8, 12, 2, 5, '#2a6bd6'); H.p(4, 14, '#fff'); H.p(4, 15, '#111'); H.p(6, 14, '#fff'); H.r(3, 7, 4, 3, '#e0b020'); H.p(5, 6, '#e0b020'); [[8, 21], [13, 22], [18, 21]].forEach(a => H.p(a[0], a[1], '#8a6a10')); },
  b_murcielago: H => { H.e(5.5, 9, 5.4, 4.6, '#5a3a8a'); H.e(18.5, 9, 5.4, 4.6, '#5a3a8a'); H.e(12, 13, 4.2, 6.2, '#3a2a5a'); H.p(9, 6, '#3a2a5a'); H.p(10, 5, '#3a2a5a'); H.p(14, 6, '#3a2a5a'); H.p(13, 5, '#3a2a5a'); H.e(10, 12, 1.2, 1.2, '#ff3030'); H.e(14, 12, 1.2, 1.2, '#ff3030'); H.r(10, 16, 1, 2, '#fff'); H.r(14, 16, 1, 2, '#fff'); H.r(9, 2, 6, 1, '#ffd23a'); H.p(9, 1, '#ffd23a'); H.p(12, 1, '#ffd23a'); H.p(14, 1, '#ffd23a'); H.line(2, 13, 6, 12, '#3a2a5a'); H.line(22, 13, 18, 12, '#3a2a5a'); },
  b_reina: H => { H.e(17, 8, 4, 4.4, '#d7d2e8'); H.e(14, 6, 3.4, 4, '#eee9fb'); H.e(14, 14, 7.6, 5.4, '#4a1a6a'); H.clip(14, 14, 7.6, 5.4, () => { H.r(10, 8, 2, 14, '#ffd23a'); H.r(15, 8, 2, 14, '#ffd23a'); H.r(20, 8, 2, 14, '#ffd23a'); }); H.e(6, 12, 4.4, 4.2, '#4a1a6a'); H.p(4, 11, '#ff3030'); H.p(4, 12, '#ff3030'); H.p(7, 11, '#ff3030'); H.r(5, 14, 4, 1, '#fff'); H.r(0, 17, 3, 1, '#2a1a0a'); H.r(2, 5, 8, 2, '#ffd23a'); H.p(2, 4, '#ffd23a'); H.p(4, 3, '#ffd23a'); H.p(6, 2, '#ffd23a'); H.p(8, 3, '#ffd23a'); H.p(10, 4, '#ffd23a'); H.p(6, 4, '#e03030'); H.r(1, 19, 1, 4, '#c9a36a'); H.p(1, 18, '#7fffe0'); }
};
// ---------- ICONOS ----------
const ICON_DEF = {
  drop: H => { H.e(8, 10, 4.2, 4.6, '#ffb81f'); H.p(8, 4, '#ffb81f'); H.p(8, 5, '#ffb81f'); H.p(7, 5, '#ffb81f'); H.p(9, 5, '#ffb81f'); H.p(6, 9, '#fff0a0'); H.p(6, 8, '#fff0a0'); },
  firefly: H => { H.e(8, 10, 2.6, 3, '#222'); H.e(8, 12, 2.2, 2.4, '#d8ff4a'); H.e(5, 7, 2.2, 1.6, '#cfe9ff'); H.e(11, 7, 2.2, 1.6, '#cfe9ff'); },
  egg: H => { H.e(8, 9, 4, 5.4, '#ffd84a'); H.p(6, 6, '#fff7b0'); H.p(6, 7, '#fff7b0'); H.p(10, 10, '#d9a000'); H.p(8, 12, '#d9a000'); },
  flower: H => { [[8, 4], [4, 8], [12, 8], [8, 12]].forEach(a => H.e(a[0], a[1], 2.6, 2.6, '#ff7bb5')); H.e(8, 8, 2.4, 2.4, '#ffe14a'); },
  larva: H => { for (let i = 0; i < 4; i++) H.e(11 - i * 2.8, 10, 2.6, 2.6, i % 2 ? '#fff3c4' : '#ffe9a0'); H.p(12, 9, '#111'); H.p(13, 12, '#fff'); },
  star: H => { H.e(8, 8, 5, 5, '#ffd84a'); H.p(8, 1, '#ffd84a'); H.p(1, 6, '#ffd84a'); H.p(14, 6, '#ffd84a'); H.p(4, 14, '#ffd84a'); H.p(12, 14, '#ffd84a'); H.p(8, 4, '#fff7b0'); }
};
const SP = { bee: {}, plant: {}, en: {}, boss: {}, icon: {}, built: '' };
function buildSprites(skin) {
  skin = skin || 'default';
  if (SP.built === skin) return;
  SP.built = skin;
  for (const k in BEE_DEF) SP.bee[k] = spr(16, 16, H => { BEE_DEF[k](H); if (skin !== 'default' && k !== 'real') skinHat(H, skin); });
  for (const k in PLANT_DEF) SP.plant[k] = spr(16, 16, PLANT_DEF[k]);
  for (const k in EN_DEF) if (k !== 'zombi') SP.en[k] = spr(16, 16, EN_DEF[k]);
  SP.en.avispa = flipX(spr(16, 16, H => beeBody(H, { body: '#f2b800', st: '#111', eye: '#f33' })));
  SP.en.zombi = flipX(spr(16, 16, H => { beeBody(H, { body: '#8fbf6a', st: '#4b6b3a', eye: '#f33' }); H.r(10, 6, 3, 1, '#c9d9a0'); H.p(6, 4, '#8fbf6a'); }));
  for (const k in BOSS_DEF) SP.boss[k] = spr(24, 24, BOSS_DEF[k]);
  for (const k in ICON_DEF) SP.icon[k] = spr(16, 16, ICON_DEF[k]);
}
// ================= FONDOS POR CAPAS (320x180 -> x3) =================
const LW = 320, LH = 180, LY0 = 87, LY1 = 152;
function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function lowC() { const c = document.createElement('canvas'); c.width = LW; c.height = LH; return c; }
function PXL(c) {
  const g = c.getContext('2d');
  const o = {
    g, r(x, y, w, h, col) { g.fillStyle = col; g.fillRect(x | 0, y | 0, w | 0, h | 0); }, p(x, y, col) { g.fillStyle = col; g.fillRect(x | 0, y | 0, 1, 1); },
    pe(cx, cy, rx, ry, col) { g.fillStyle = col; for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const a = (x + .5 - cx) / rx, b = (y + .5 - cy) / ry; if (a * a + b * b <= 1) g.fillRect(x, y, 1, 1); } },
    grad(y0, y1, stops) { for (let y = y0; y < y1; y++) { const t = (y - y0) / (y1 - y0 - 1 || 1); let i = 0; while (i < stops.length - 2 && t > stops[i + 1][0]) i++; const a = stops[i], b = stops[i + 1], f = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0]))); for (let x = 0; x < LW; x++) { g.fillStyle = f > bayer(x, y) ? b[1] : a[1]; g.fillRect(x, y, 1, 1); } } },
    put(c, x, y) { g.drawImage(c, x | 0, y | 0); }
  };
  return o;
}
function up(c) { const big = document.createElement('canvas'); big.width = VW; big.height = VH; const g = big.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, VW, VH); return big; }
// ---- props con el mismo shader ----
function propHive() {
  return spr(48, 64, H => {
    H.r(23, 0, 2, 8, '#5a3a1a');
    H.e(24, 36, 20, 26, '#a8680f'); H.e(24, 35, 19, 25, '#e0a020');
    for (let r = 0; r < 12; r++) for (let c = 0; c < 8; c++) { const x = 8 + c * 5 + (r % 2 ? 2.5 : 0), y = 14 + r * 4.4; const dx = (x - 24) / 19, dy = (y - 35) / 25; if (dx * dx + dy * dy < .82) { H.e(x, y, 2.1, 1.9, (r + c) % 3 ? '#f7c13a' : '#ffd95a'); H.e(x, y, 1.1, .9, '#c97d12'); } }
    H.e(24, 52, 7, 5.5, '#2a1408'); H.e(24, 53, 5, 3.5, '#120804'); H.r(15, 55, 18, 3, '#7a4a1a');
    [[12, 50], [36, 48], [30, 58]].forEach(a => { H.e(a[0], a[1], 1.4, 2.6, '#ffb81f'); });
  }, 1);
}
function propTree(sz, pal, trunk, seed) {
  const rd = rng(seed);
  return spr(sz, Math.round(sz * 1.25), H => {
    const b = Math.round(sz * 1.25);
    H.r(sz / 2 - 2, b * .45, 4, b * .55, trunk); H.r(sz / 2 - 4, b - 4, 8, 4, trunk);
    for (let i = 0; i < 7; i++) { const a = rd() * 6.28, rr = rd() * sz * .22; H.e(sz / 2 + Math.cos(a) * rr, b * .36 + Math.sin(a) * rr * .8, sz * (.2 + rd() * .1), sz * (.17 + rd() * .08), pal[i % pal.length]); }
  }, 1);
}
function propPine(sz, col, col2) {
  return spr(sz, sz * 1.5, H => {
    const h = sz * 1.5; H.r(sz / 2 - 1, h - 6, 3, 6, '#3a2414');
    for (let i = 0; i < 5; i++) { const y = 2 + i * (h - 12) / 5, wdt = 4 + i * sz * .16; for (let yy = 0; yy < (h - 12) / 3.2; yy++) { const ww = wdt * (yy / ((h - 12) / 3.2)) + 1; H.r(sz / 2 - ww / 2, y + yy, ww, 1, i % 2 ? col : col2); } }
  }, 1);
}
function propCactus(h) { return spr(20, h, H => { H.r(8, 4, 5, h - 4, '#3f9a4a'); H.e(10.5, 5, 2.5, 3, '#3f9a4a'); H.r(3, h * .45, 3, 8, '#3f9a4a'); H.r(3, h * .45 + 6, 6, 3, '#3f9a4a'); H.r(15, h * .3, 3, 9, '#3f9a4a'); H.r(12, h * .3 + 7, 5, 3, '#3f9a4a'); H.p(10, 3, '#ff7bb5'); H.p(11, 3, '#ff7bb5'); }, 1); }
function propStump(night) { return spr(44, 70, H => { H.r(10, 20, 24, 50, night ? '#3a2616' : '#7a5a34'); H.e(22, 20, 12, 4, night ? '#4a321e' : '#9a7a4c'); H.r(2, 62, 12, 8, night ? '#3a2616' : '#7a5a34'); H.r(30, 62, 12, 8, night ? '#3a2616' : '#7a5a34'); for (let i = 0; i < 5; i++) H.r(13 + i * 5, 26, 1, 40, night ? '#2a1a0e' : '#5a3e20'); }, 1); }
function propOak() {
  return spr(70, 160, H => {
    H.r(8, 30, 34, 130, '#7a4a24'); H.r(0, 140, 50, 20, '#7a4a24'); H.r(40, 60, 30, 8, '#7a4a24'); H.r(40, 90, 26, 6, '#7a4a24');
    for (let i = 0; i < 9; i++) H.r(11 + i * 3.5, 36, 1, 120, '#5a3414');
    [[20, 22, 26, 20, '#2f8f3f'], [48, 24, 24, 18, '#3da64a'], [8, 30, 18, 16, '#2a7a38'], [34, 14, 22, 16, '#4cb85a'], [60, 70, 12, 9, '#3da64a'], [58, 96, 10, 8, '#2f8f3f']].forEach(a => H.e(a[0], a[1], a[2], a[3], a[4]));
  }, 1);
}
function propRaft() { return spr(60, 34, H => { for (let i = 0; i < 4; i++) H.e(30, 8 + i * 7, 29, 4.2, i % 2 ? '#8a5a2a' : '#a8743a'); for (let i = 0; i < 4; i++) H.e(2 + (i % 2) * 56, 8 + i * 7, 1.6, 3.6, '#c9a36a'); }, 1); }
function propRock(w, h, c) { return spr(w, h, H => { H.e(w / 2, h * .62, w * .48, h * .38, c); H.e(w * .4, h * .45, w * .3, h * .3, c); }, 1); }
function propMush(c) { return spr(12, 12, H => { H.r(5, 6, 3, 5, '#e8dcc0'); H.e(6.5, 5, 5, 3.5, c); H.p(4, 4, '#fff'); H.p(8, 5, '#fff'); }, 1); }
function propLantern() { return spr(10, 16, H => { H.r(4, 0, 2, 3, '#3a2a1a'); H.r(1, 3, 8, 10, '#ffcf4a'); H.r(2, 5, 6, 6, '#fff4a0'); H.r(0, 13, 10, 2, '#3a2a1a'); }, 1); }

function laneBase(b, c1, c2, c3, edge, hi, rd) {
  for (let y = LY0; y < LY1; y++) for (let x = 0; x < LW; x++) { const n = rd(); b.p(x, y, n < .12 ? c2 : n > .93 ? c3 : c1); }
  b.r(0, LY0 - 1, LW, 1, edge); b.r(0, LY0, LW, 1, hi); b.r(0, LY1, LW, 1, edge); b.r(0, LY1 - 1, LW, 1, 'rgba(0,0,0,.25)');
  for (let i = 0; i < 40; i++) b.pe(30 + rd() * 290, LY0 + 4 + rd() * (LY1 - LY0 - 8), 1.5 + rd() * 1.5, 1 + rd(), c3);
}
const SCENE = {
  0(a, b, rd) {
    a.grad(0, 115, [[0, '#3d9cec'], [.5, '#8ed2ff'], [1, '#e8f9ff']]); a.pe(262, 36, 14, 14, '#fff6b0'); a.pe(262, 36, 11, 11, '#ffe84a');
    b.pe(60, 100, 120, 40, '#8cc7a8'); b.pe(220, 104, 140, 44, '#79bb95'); b.pe(20, 108, 80, 26, '#5aa66c'); b.pe(170, 114, 120, 30, '#4e9a60'); b.pe(300, 110, 90, 28, '#5aa66c');
    const trees = [propTree(40, ['#2c7a3a', '#3fa24c', '#4cb85a'], '#6b4423', 1), propTree(30, ['#2a8a46', '#3fb85a', '#5ad06a'], '#6b4423', 2), propTree(52, ['#2f8f3f', '#3da64a', '#58c564'], '#6b4423', 3)];
    for (let i = 0; i < 13; i++) { const t = trees[i % 3]; b.put(t, 56 + i * 20 + rd() * 6 - t.width / 2, 92 - t.height + (i % 2) * 2); }
    b.r(0, 80, LW, 8, '#5cb848'); for (let x = 0; x < LW; x += 2) b.p(x + (rd() * 2 | 0), 78 + (rd() * 4 | 0), rd() > .5 ? '#7fd05a' : '#4a9c3a');
    laneBase(b, '#c4935a', '#b8854d', '#d9ab72', '#6a4426', '#e6bf85', rd);
    b.r(0, LY1 + 1, LW, 40, '#4aa83c'); for (let x = 0; x < LW; x++) b.p(x, LY1 + 1 + (rd() * 3 | 0), rd() > .5 ? '#6ac84a' : '#3a8a30');
    for (let i = 0; i < 26; i++) { const x = 52 + rd() * 266, y = 78 + rd() * 8; b.p(x, y, ['#fff', '#ffe14a', '#ff9ac8', '#b58aff'][rd() * 4 | 0]); b.p(x, y + 1, '#3a8a30'); }
    b.put(propOak(), -2, 19); b.put(propHive(), 4, 44);
  },
  1(a, b, rd) {
    a.grad(0, 100, [[0, '#6aa8cc'], [.5, '#a8d4e4'], [1, '#e6f6f0']]); a.pe(80, 40, 12, 12, '#fffbe0');
    b.pe(70, 92, 120, 30, '#7aa89a'); b.pe(240, 96, 130, 32, '#6a9a8a');
    for (let i = 0; i < 11; i++) b.put(propTree(36 + (i % 3) * 8, ['#3a8a66', '#4aa07a', '#5ab890'], '#5a4a30', 20 + i), 50 + i * 26 - 10, 66 - (i % 2) * 3);
    for (let y = 62; y < LY0; y++) for (let x = 0; x < LW; x++) { const n = rd(); b.p(x, y, n < .08 ? '#7fcde8' : (y % 5 === 0 ? '#4a9fc4' : '#3f94bc')); }
    for (let i = 0; i < 22; i++) { const x = 52 + rd() * 266; b.r(x, 70 + rd() * 10, 1, 16, '#5a7a3a'); b.pe(x, 68 + rd() * 8, 1.4, 3.2, '#7a4a24'); }
    const rowH = (LY1 - LY0) / 3;
    laneBase(b, '#72915a', '#5f7f48', '#8aaa6a', '#3a4a28', '#9ac07a', rd);
    for (let y = Math.round(LY0 + rowH); y < Math.round(LY0 + 2 * rowH); y++) for (let x = 0; x < LW; x++) { const n = rd(); b.p(x, y, n < .1 ? '#8fdcf4' : (n > .9 ? '#2a7ab0' : '#3a9ad0')); }
    b.r(0, Math.round(LY0 + rowH) - 1, LW, 2, '#c8e8d0'); b.r(0, Math.round(LY0 + 2 * rowH) - 1, LW, 2, '#c8e8d0');
    b.r(0, LY1 + 1, LW, 40, '#58783e');
    b.put(propRaft(), 0, 128); b.put(propHive(), 6, 52);
    b.put(propOak(), -30, 30);
  },
  2(a, b, rd) {
    a.grad(0, 115, [[0, '#ff8f45'], [.35, '#ffb764'], [.7, '#ffdc98'], [1, '#fff0c4']]); a.pe(250, 40, 22, 22, '#ffe8a0'); a.pe(250, 40, 18, 18, '#fff6cc'); a.pe(250, 40, 14, 14, '#ffffff');
    for (let i = 0; i < 6; i++) { const x = 20 + i * 60 + rd() * 20, w = 24 + rd() * 20, h = 18 + rd() * 22; b.r(x, 92 - h, w, h, '#c4703c'); for (let y = 0; y < h; y += 4) b.r(x, 92 - h + y, w, 1, '#a85a30'); b.r(x, 92 - h, w, 2, '#dc8a50'); }
    b.pe(60, 106, 120, 30, '#e8aa60'); b.pe(230, 108, 130, 34, '#dc9a50'); b.pe(300, 100, 60, 20, '#e8aa60');
    b.pe(120, 120, 150, 30, '#d08a40');
    for (let i = 0; i < 6; i++) b.put(propCactus(26 + (i % 3) * 8), 70 + i * 44 + rd() * 10, 84 - (i % 3) * 3);
    b.r(0, 80, LW, 8, '#e4b872');
    laneBase(b, '#ecc684', '#e0b672', '#f6dca0', '#a8783a', '#f8e0a8', rd);
    for (let k = 0; k < 14; k++) { let x = 60 + rd() * 250, y = LY0 + 5 + rd() * 50; for (let s = 0; s < 8; s++) { b.p(x, y, '#b88a4a'); x += rd() > .5 ? 1 : -1; y += 1; } }
    b.r(0, LY1 + 1, LW, 40, '#dcae64');
    b.put(propStump(false), 2, 58); b.put(propHive(), 4, 40);
    for (let i = 0; i < 5; i++) b.put(propRock(14, 10, '#a8886a'), 60 + rd() * 250, 76 + rd() * 6);
  },
  3(a, b, rd) {
    a.grad(0, 130, [[0, '#04061a'], [.5, '#0b1240'], [1, '#1a2c6a']]);
    for (let i = 0; i < 130; i++) { const x = rd() * LW, y = rd() * 90; a.p(x, y, rd() > .8 ? '#ffffff' : '#9fb4ff'); if (rd() > .93) { a.p(x + 1, y, '#9fb4ff'); a.p(x, y + 1, '#9fb4ff'); } }
    a.pe(258, 36, 16, 16, '#fffbe0'); a.pe(254, 32, 3, 3, '#e6dfb0'); a.pe(263, 40, 4, 4, '#e6dfb0'); a.pe(262, 28, 2, 2, '#e6dfb0');
    b.pe(80, 104, 130, 30, '#0c1c30'); b.pe(250, 106, 130, 32, '#0a1828');
    for (let i = 0; i < 16; i++) b.put(propPine(20 + (i % 3) * 6, '#0a2a2c', '#0e3a3a'), 44 + i * 18 + rd() * 6, 66 + (i % 2) * 6);
    b.r(0, 82, LW, 6, '#12303a'); for (let x = 0; x < LW; x += 3) b.p(x, 80 + (rd() * 3 | 0), '#1a4450');
    laneBase(b, '#27444e', '#1d3640', '#36606a', '#0a1a22', '#4a7a82', rd);
    b.r(0, LY1 + 1, LW, 40, '#16303a');
    for (let i = 0; i < 12; i++) b.put(propMush(['#40e0d0', '#ff7ad0', '#7affb0'][i % 3]), 56 + rd() * 262, 74 + rd() * 8);
    b.put(propStump(true), 2, 58); b.put(propHive(), 4, 40); b.put(propLantern(), 40, 98);
  }
};
const BG = [];
function makeBG(w) {
  const A = lowC(), B = lowC(), a = PXL(A), b = PXL(B), rd = rng(w * 131 + 7);
  SCENE[w](a, b, rd);
  return { sky: up(A), front: up(B) };
}
function makeCloud(seed, pal) { const rd = rng(seed); return spr(60, 22, H => { for (let i = 0; i < 6; i++) H.e(10 + i * 8 + rd() * 4, 12 + Math.sin(i) * 3, 8 + rd() * 4, 6 + rd() * 3, '#ffffff'); H.e(30, 15, 28, 5, '#ffffff'); }, 1); }
const CLOUDS = [];
