'use strict';
// ====== Pixel art procedural: se dibuja en un lienzo diminuto, se cuantiza y se añade contorno ======
function spr(w, h, fn) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  const H = {
    g,
    e(cx, cy, rx, ry, col) { g.fillStyle = col; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 6.3); g.fill(); },
    r(x, y, ww, hh, col) { g.fillStyle = col; g.fillRect(x, y, ww, hh); },
    p(x, y, col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); },
    line(x0, y0, x1, y1, col) {
      x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
      const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
      let er = dx + dy;
      for (let i = 0; i < 200; i++) {
        H.p(x0, y0, col); if (x0 === x1 && y0 === y1) break;
        const e2 = 2 * er; if (e2 >= dy) { er += dy; x0 += sx; } if (e2 <= dx) { er += dx; y0 += sy; }
      }
    },
    clip(cx, cy, rx, ry, f) { g.save(); g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 6.3); g.clip(); f(); g.restore(); }
  };
  fn(H);
  const id = g.getImageData(0, 0, w, h), d = id.data;
  for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 100 ? 255 : 0;
  const o = new Uint8ClampedArray(d);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4 + 3; if (d[i]) continue;
    if ((x > 0 && d[i - 4]) || (x < w - 1 && d[i + 4]) || (y > 0 && d[i - w * 4]) || (y < h - 1 && d[i + w * 4])) { o[i - 3] = 27; o[i - 2] = 16; o[i - 1] = 32; o[i] = 255; }
  }
  id.data.set(o); g.putImageData(id, 0, 0);
  return c;
}
function flipX(c) {
  const n = document.createElement('canvas'); n.width = c.width; n.height = c.height;
  const g = n.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); return n;
}
const _tints = new Map();
function tintOf(c, col) { // silueta de color (para destellos / hielo)
  const k = col + c.width + (c._id || (c._id = Math.random()));
  if (_tints.has(k)) return _tints.get(k);
  const n = document.createElement('canvas'); n.width = c.width; n.height = c.height;
  const g = n.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, n.width, n.height);
  _tints.set(k, n); return n;
}

// ---------- ABEJA BASE (mira a la derecha) ----------
function beeBody(H, o) {
  H.e(6, 5.5, 2.6, 3, '#cfe9ff'); H.e(9.5, 5, 2.6, 3, '#eaf7ff');
  H.e(7.5, 10, 5, 3.5, o.body || '#ffcc1f');
  H.clip(7.5, 10, 5, 3.5, () => { H.r(4, 5, 1, 12, o.st || '#3a2410'); H.r(7, 5, 1, 12, o.st || '#3a2410'); });
  H.e(12, 9.5, 2.8, 2.8, o.body || '#ffcc1f');
  H.p(13, 9, o.eye || '#111'); H.p(13, 8, '#fff'); H.p(14, 11, '#111');
  H.r(1, 10, 2, 1, '#2a1a0a');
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
// ---------- FONDOS ----------
const BG = {};
function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function drawHive(g, cx, cy) {
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
  const rows = [[9, 12], [11, 16], [12, 20], [12, 22], [11, 20], [9, 16], [6, 10]];
  rows.forEach((r, i) => { const w = r[1]; R(cx - w / 2, cy - 12 + i * 4, w, 4, i % 2 ? '#e8a817' : '#f5c030'); R(cx - w / 2, cy - 12 + i * 4 + 3, w, 1, '#b8780a'); });
  R(cx - 3, cy + 1, 6, 5, '#3a2008'); R(cx - 2, cy + 2, 4, 4, '#1b1020');
  R(cx + 6, cy + 8, 2, 5, '#ffb81f'); R(cx - 9, cy + 6, 2, 4, '#ffb81f');
}
function makeBG(w) {
  const c = document.createElement('canvas'); c.width = 240; c.height = 135; const g = c.getContext('2d');
  const R = (x, y, ww, hh, col) => { g.fillStyle = col; g.fillRect(x | 0, y | 0, ww | 0, hh | 0); };
  const E = (cx, cy, rx, ry, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 6.3); g.fill(); };
  const rd = rng(w * 977 + 13);
  if (w === 0) {
    ['#8fd6ff', '#9fdcff', '#b0e3ff', '#c4eaff'].forEach((col, i) => R(0, i * 34, 240, 34, col));
    E(210, 18, 9, 9, '#fff3a0'); E(210, 18, 7, 7, '#ffe14a');
    for (let i = 0; i < 5; i++) E(40 + i * 48, 120, 40, 14, i % 2 ? '#7bc96a' : '#6bbd5a');
    R(0, 0, 24, 135, '#7a4a22'); for (let y = 0; y < 135; y += 6) R(2 + (y % 12 ? 3 : 7), y, 2, 5, '#5a3414'); R(21, 0, 3, 135, '#5a3414');
    for (let i = 0; i < 14; i++) E(rd() * 240, 4 + rd() * 8, 14 + rd() * 12, 8 + rd() * 5, i % 2 ? '#2f8f3f' : '#3da64a');
    R(0, 100, 24, 3, '#4a2a0e');
    drawHive(g, 12, 56);
  } else if (w === 1) {
    ['#5ab0e8', '#4ea4dc', '#4298d0', '#368cc4'].forEach((col, i) => R(0, i * 34, 240, 34, col));
    for (let i = 0; i < 40; i++) R(rd() * 240, rd() * 135, 6 + rd() * 6, 1, '#8ed0ff');
    R(0, 0, 240, 16, '#58b8e8'); for (let i = 0; i < 12; i++) E(rd() * 240, 4 + rd() * 6, 18, 6, '#e8f6ff');
    R(0, 96, 24, 8, '#8a5a2a'); R(0, 96, 24, 2, '#a8743a'); for (let i = 0; i < 4; i++) R(2 + i * 6, 98, 1, 6, '#6a4218'); // tronco
    R(-2, 92, 26, 4, '#7a4a22'); R(0, 104, 26, 3, '#5a3414');
    for (let i = 0; i < 6; i++) { R(2 + i * 4, 76 + rd() * 6, 1, 18, '#3f9a4a'); R(1 + i * 4, 74 + rd() * 4, 3, 4, '#8a5a2a'); }
    drawHive(g, 12, 76);
  } else if (w === 2) {
    ['#ffd98a', '#ffcf78', '#f8c46a', '#f0ba5c'].forEach((col, i) => R(0, i * 34, 240, 34, col));
    E(36, 18, 14, 14, '#fff0b0'); E(36, 18, 11, 11, '#fff7d0'); E(36, 18, 9, 9, '#ffffff');
    for (let i = 0; i < 6; i++) E(30 + i * 48, 128, 44, 22, i % 2 ? '#e8b458' : '#dcaa4c');
    R(0, 110, 24, 25, '#9a6a2a'); R(0, 108, 24, 3, '#b8843a'); for (let i = 0; i < 6; i++) R(i * 4, 110 + (i % 2) * 6, 1, 14, '#6a4418');
    R(190, 4, 8, 3, '#6a5a3a'); R(189, 5, 10, 1, '#6a5a3a'); // buitre lejano
    E(12, 92, 12, 3, '#9a6a2a');
    drawHive(g, 12, 80);
  } else {
    for (let i = 0; i < 9; i++) R(0, i * 15, 240, 15, ['#050818', '#070b20', '#0a102a', '#0d1634', '#101c3e', '#14244a', '#182c52', '#1c345a', '#203c62'][i]);
    for (let i = 0; i < 90; i++) { const x = rd() * 240, y = rd() * 90; R(x, y, 1, 1, rd() > .7 ? '#ffffff' : '#9fb4ff'); }
    E(204, 20, 12, 12, '#fffbe0'); E(209, 17, 11, 11, '#0a102a'); E(204, 20, 12, 12, 'rgba(255,251,224,0)');
    g.fillStyle = '#fffbe0'; g.beginPath(); g.arc(204, 20, 11, 0, 6.3); g.fill(); g.fillStyle = '#0a102a'; g.beginPath(); g.arc(209, 17, 10, 0, 6.3); g.fill();
    for (let i = 0; i < 12; i++) { const x = i * 22 + rd() * 8; for (let j = 0; j < 5; j++) R(x + 6 - j * 1.5 - 0, 18 - j * 3 + 90 - 18 + 14 + j * 0, 0, 0, '#000'); g.fillStyle = '#06101a'; g.beginPath(); g.moveTo(x, 122); g.lineTo(x + 8, 92 - rd() * 12); g.lineTo(x + 16, 122); g.fill(); }
    R(0, 100, 24, 35, '#2a1a10'); R(0, 98, 24, 3, '#3a2616'); for (let i = 0; i < 5; i++) R(i * 5, 100, 1, 12, '#160c06');
    drawHive(g, 12, 76);
  }
  const big = document.createElement('canvas'); big.width = VW; big.height = VH; const bg = big.getContext('2d');
  bg.imageSmoothingEnabled = false; bg.drawImage(c, 0, 0, VW, VH);
  return big;
}
// ---------- BALDOSAS (24x20 -> 96x80) ----------
function makeTile(w, kind, variant) {
  const c = document.createElement('canvas'); c.width = 24; c.height = 20; const g = c.getContext('2d');
  const R = (x, y, ww, hh, col) => { g.fillStyle = col; g.fillRect(x | 0, y | 0, ww | 0, hh | 0); };
  const rd = rng(w * 100 + variant * 7 + (kind === 'water' ? 55 : 1));
  const A = variant % 2;
  if (kind === 'water') {
    R(0, 0, 24, 20, A ? '#3b95d0' : '#4aa3dc'); for (let i = 0; i < 5; i++) R(rd() * 20, rd() * 18, 3 + rd() * 3, 1, '#7cc2f0');
  } else if (w === 0 || w === 1) {
    R(0, 0, 24, 20, A ? '#5db84a' : '#68c254');
    for (let i = 0; i < 9; i++) { const x = rd() * 22 | 0, y = 3 + rd() * 15 | 0; R(x, y, 1, 2, '#3f8f35'); R(x + 1, y + 1, 1, 1, '#4aa03d'); }
    if (rd() > .55) { const x = 3 + rd() * 17 | 0, y = 3 + rd() * 14 | 0; R(x, y, 1, 1, ['#fff', '#ffd84a', '#ff9ac8'][rd() * 3 | 0]); }
    if (w === 1 && rd() > .6) { const x = 2 + rd() * 18 | 0; R(x, 4, 1, 6, '#3f8f35'); R(x - 1, 3, 3, 3, '#8a5a2a'); }
  } else if (w === 2) {
    R(0, 0, 24, 20, A ? '#e8c777' : '#efd085');
    for (let i = 0; i < 12; i++) R(rd() * 23, rd() * 19, 1, 1, '#c9a34e');
    for (let i = 0; i < 2; i++) { const x = rd() * 14 | 0, y = rd() * 14 | 0; R(x, y, 4, 1, '#d9b562'); R(x + 3, y + 1, 3, 1, '#d9b562'); }
    if (rd() > .7) { const x = 4 + rd() * 14 | 0, y = 5 + rd() * 10 | 0; R(x, y, 2, 2, '#a88a5a'); R(x, y, 1, 1, '#c8aa7a'); }
    if (rd() > .85) { const x = 4 + rd() * 14 | 0; R(x, 9, 1, 4, '#4a9a3a'); R(x - 1, 10, 1, 1, '#4a9a3a'); }
  } else {
    R(0, 0, 24, 20, A ? '#2f5d6a' : '#356874');
    for (let i = 0; i < 8; i++) { const x = rd() * 22 | 0, y = 3 + rd() * 15 | 0; R(x, y, 1, 2, '#1f4350'); }
    if (rd() > .7) { const x = 3 + rd() * 17 | 0, y = 4 + rd() * 12 | 0; R(x, y, 2, 1, '#9ffff0'); R(x, y + 1, 1, 1, '#4fd6c8'); }
  }
  const big = document.createElement('canvas'); big.width = CW; big.height = CH; const bg = big.getContext('2d');
  bg.imageSmoothingEnabled = false; bg.drawImage(c, 0, 0, CW, CH);
  return big;
}
