'use strict';
// ===== Estilo "cute redondo": formas circulares, contorno grueso, brillo suave =====
const clamp8 = v => v < 0 ? 0 : v > 255 ? 255 : v | 0;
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
function soften(c) {
  const k = c.k, w = c.width, h = c.height, g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0);
  g.save(); g.globalCompositeOperation = 'source-atop';
  let gr = g.createRadialGradient(w * .36, h * .3, 0, w * .36, h * .3, w * .8); gr.addColorStop(0, 'rgba(255,255,255,.42)'); gr.addColorStop(.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(60,20,90,.3)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  gr = g.createLinearGradient(0, h * .6, 0, h); gr.addColorStop(0, 'rgba(70,20,90,0)'); gr.addColorStop(1, 'rgba(70,20,90,.2)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.restore();
  const o = document.createElement('canvas'); o.width = w; o.height = h; const og = o.getContext('2d'), sil = tintOf(c, '#2b1630'), r = k * .72;
  for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; og.drawImage(sil, Math.cos(a) * r, Math.sin(a) * r); }
  og.drawImage(c, 0, 0); g.clearRect(0, 0, w, h); g.drawImage(o, 0, 0);
}
function spr(w, h, fn, k) {
  k = k || 8; const c = document.createElement('canvas'); c.width = (w + 2) * k; c.height = (h + 2) * k; c.k = k;
  const g = c.getContext('2d'); g.scale(k, k); g.translate(1, 1);
  const H = {
    g,
    e(cx, cy, rx, ry, col) { g.fillStyle = col; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 6.3); g.fill(); },
    r(x, y, ww, hh, col) { g.fillStyle = col; g.beginPath(); g.roundRect(x, y, ww, hh, Math.min(ww, hh) * .45); g.fill(); },
    p(x, y, col) { g.fillStyle = col; g.beginPath(); g.arc(x + .5, y + .5, .62, 0, 6.3); g.fill(); },
    line(x0, y0, x1, y1, col) { g.strokeStyle = col; g.lineWidth = 1.15; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0 + .5, y0 + .5); g.lineTo(x1 + .5, y1 + .5); g.stroke(); },
    clip(cx, cy, rx, ry, f) { g.save(); g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 6.3); g.clip(); f(); g.restore(); }
  };
  fn(H); soften(c); return c;
}

// ---------- ABEJA BASE (mira a la derecha) ----------
function beeBody(H, o) {
  const body = o.body || '#ffcf2e', st = o.st || '#4a2a12';
  H.e(6.5, 10.6, 5, 4, body);
  H.clip(6.5, 10.6, 5, 4, () => { H.r(3.6, 5, 1.5, 12, st); H.r(7.4, 5, 1.5, 12, st); });
  H.e(1.6, 11, 1.3, .8, '#2a1a0a');
  H.e(11, 9.6, 4.3, 4.1, body);
  H.e(12.3, 8.9, 1.55, 1.8, '#fff'); H.e(12.7, 9, .98, 1.2, o.eye || '#1b1020'); H.e(13, 8.4, .42, .42, '#fff');
  H.e(10.2, 11.2, .95, .6, '#ff8fb0'); H.line(12, 11.6, 13, 11.6, '#7a2a1a');
  H.line(10, 6, 9, 3.6, '#4a2a12'); H.e(9, 3.3, .85, .85, '#4a2a12'); H.line(12.2, 5.8, 13.6, 3.6, '#4a2a12'); H.e(13.8, 3.3, .85, .85, '#4a2a12');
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
const ELDER_DEF = H => {
  H.e(6.5, 10.5, 4.8, 3.8, '#e9d9a8'); H.clip(6.5, 10.5, 4.8, 3.8, () => { H.r(4, 5, 1, 12, '#8a7a5a'); H.r(7, 5, 1, 12, '#8a7a5a'); });
  H.e(11.5, 9.3, 3, 2.9, '#f3e6bc'); H.e(12.4, 12.4, 2.7, 2.9, '#dcdce8'); H.e(11.4, 14, 1.7, 1.5, '#dcdce8');
  H.p(12, 7.3, '#e6e6f0'); H.p(13, 7.2, '#e6e6f0'); H.p(14, 7.5, '#e6e6f0');
  H.e(13.2, 9, 1, 1.15, '#111'); H.p(13, 8, '#fff');
  [[12, 8], [14, 8], [12, 10], [14, 10], [13, 10], [13, 8]].forEach(a => H.p(a[0], a[1], '#9a5a1a'));
  H.p(11, 9, '#9a5a1a'); H.p(15, 9, '#9a5a1a');
  H.e(11.5, 5.6, 3, 1.5, '#3a8a5a'); H.r(9, 5, 6, 1, '#2a6a44'); H.p(11, 3, '#ffd23a');
  H.line(2, 15, 3, 4, '#8a5a2a'); H.e(3, 3.5, 1.4, 1.4, '#7fffe0');
  H.r(1, 10, 2, 1, '#2a1a0a'); H.p(6, 13, '#2a1a0a'); H.p(9, 13, '#2a1a0a');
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
  SP.elder = spr(16, 16, ELDER_DEF); SP.hive = propHive();
}


// ================= COLMENA =================
function propHive() {
  return spr(48, 64, H => {
    H.r(23, 0, 2, 8, '#6a4a2a');
    H.e(24, 56, 21, 7, '#b87a1a'); H.e(24, 46, 20, 11, '#e0a020'); H.e(24, 34, 17, 10, '#f0b52a'); H.e(24, 23, 13, 8, '#ffc93a'); H.e(24, 14, 8, 6, '#ffd75a');
    [[24, 44, 20], [24, 32, 16], [24, 22, 12]].forEach(a => { H.g.strokeStyle = 'rgba(150,80,10,.45)'; H.g.lineWidth = .9; H.g.beginPath(); H.g.ellipse(a[0], a[1] + 3, a[2] * .98, 3.2, 0, 0, 3.1416); H.g.stroke(); });
    H.e(24, 50, 6.5, 5.5, '#2a1408'); H.e(24, 51.5, 4.6, 3.4, '#120804');
    [[10, 44], [38, 41], [14, 31], [34, 29]].forEach(a => H.e(a[0], a[1], 1.3, 2.4, '#ffb81f'));
  }, 3);
}

// ================= FONDOS VERTICALES (vectoriales, redondos) =================
function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const WCFG = [
  { sky: ['#3f9fee', '#8fd8ff', '#eefbff'], ground: ['#74cf5c', '#5cbc4a'], lane: ['#ecc891', '#e0b87c'], edge: '#8a5a2a', ol: '#2f5a2a', far: '#9be0a8', plaza: ['#ddb77d', '#c59d64'], tuft: ['#8ee06e', '#4aa83c'] },
  { sky: ['#5aa0cc', '#a6d6e6', '#e8f8f2'], ground: ['#6a9f52', '#548a40'], lane: ['#7fa764', '#6e9656'], edge: '#3a5a2a', ol: '#274a38', far: '#7fb09a', plaza: ['#9a7a46', '#7a5a2e'], tuft: ['#8cc66a', '#47773a'] },
  { sky: ['#ff8a40', '#ffb866', '#fff0c8'], ground: ['#ebc078', '#dcac64'], lane: ['#f5d9a2', '#ecc98a'], edge: '#a8782e', ol: '#6a3a1a', far: '#e49a4c', plaza: ['#d2a45e', '#b48844'], tuft: ['#f8dca0', '#c99346'] },
  { sky: ['#04061c', '#0d1546', '#1d3270'], ground: ['#1b3b46', '#142e38'], lane: ['#2b4b57', '#233f4a'], edge: '#0a1a22', ol: '#050c14', far: '#10243a', plaza: ['#2f5560', '#223f4a'], tuft: ['#2f6a70', '#0e2a32'] }
];
function cvs(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function ob(f, x, y, rx, ry, fill, ol, hi) {
  f.fillStyle = fill; f.strokeStyle = ol; f.lineWidth = 3; f.beginPath(); f.ellipse(x, y, rx, ry, 0, 0, 6.3); f.fill(); f.stroke();
  if (hi !== false) { f.fillStyle = 'rgba(255,255,255,.26)'; f.beginPath(); f.ellipse(x - rx * .3, y - ry * .35, rx * .45, ry * .33, -.4, 0, 6.3); f.fill(); }
}
function rrect(f, x, y, w, h, r, fill, ol) { f.beginPath(); f.roundRect(x, y, w, h, r); if (fill) { f.fillStyle = fill; f.fill(); } if (ol) { f.strokeStyle = ol; f.lineWidth = 3; f.stroke(); } }
function shadowE(f, x, y, rx, ry) { f.fillStyle = 'rgba(0,0,0,.18)'; f.beginPath(); f.ellipse(x, y, rx, ry, 0, 0, 6.3); f.fill(); }
function treeV(f, x, y, s, pal, trunk, ol) {
  shadowE(f, x, y + 4, s * .55, s * .16); rrect(f, x - s * .09, y - s * .5, s * .18, s * .52, s * .06, trunk, ol);
  [[0, -.85, .42], [-.3, -.65, .32], [.3, -.65, .32], [0, -.55, .36]].forEach((a, i) => ob(f, x + a[0] * s, y + a[1] * s, a[2] * s, a[2] * s * .92, pal[i % pal.length], ol));
}
function pineV(f, x, y, s, c1, c2, ol) {
  shadowE(f, x, y + 4, s * .4, s * .12); rrect(f, x - s * .06, y - s * .3, s * .12, s * .32, s * .04, '#4a2e1a', ol);
  [[-.2, .42], [-.52, .34], [-.82, .24]].forEach((a, i) => ob(f, x, y + a[0] * s * 1.25, s * a[1] + 2, s * .22, i % 2 ? c1 : c2, ol));
}
function cactusV(f, x, y, s, ol) { shadowE(f, x, y + 3, s * .4, s * .1); rrect(f, x - s * .14, y - s * 1.1, s * .28, s * 1.12, s * .14, '#4fb25a', ol); rrect(f, x - s * .46, y - s * .75, s * .22, s * .5, s * .1, '#4fb25a', ol); rrect(f, x + s * .24, y - s * .9, s * .22, s * .55, s * .1, '#4fb25a', ol); f.fillStyle = '#ff7bb5'; f.beginPath(); f.arc(x, y - s * 1.12, s * .09, 0, 6.3); f.fill(); }
function mushV(f, x, y, s, col) { f.save(); f.globalCompositeOperation = 'lighter'; const g = f.createRadialGradient(x, y - s * .4, 0, x, y - s * .4, s * 1.6); g.addColorStop(0, col + '88'); g.addColorStop(1, col + '00'); f.fillStyle = g; f.fillRect(x - s * 2, y - s * 2, s * 4, s * 4); f.restore(); rrect(f, x - s * .12, y - s * .5, s * .24, s * .5, s * .1, '#efe4d0', '#050c14'); ob(f, x, y - s * .55, s * .5, s * .36, col, '#050c14'); }
function flowerV(f, x, y, s, col) { f.fillStyle = col; for (let i = 0; i < 5; i++) { const a = i * 1.2566; f.beginPath(); f.arc(x + Math.cos(a) * s * .7, y + Math.sin(a) * s * .7, s * .55, 0, 6.3); f.fill(); } f.fillStyle = '#ffe14a'; f.beginPath(); f.arc(x, y, s * .45, 0, 6.3); f.fill(); }
function sideProp(f, w, x, y, i, C, rd) {
  if (w === 0) treeV(f, x, y, 62 + (i % 3) * 8, ['#34a050', '#46bd62', '#5fd678'], '#7a4a28', C.ol);
  else if (w === 1) { if (i % 3 === 2) { for (let k = -1; k <= 1; k++) { f.strokeStyle = '#4a6a2a'; f.lineWidth = 3; f.beginPath(); f.moveTo(x + k * 7, y); f.lineTo(x + k * 7 + k * 2, y - 34); f.stroke(); ob(f, x + k * 7 + k * 2, y - 38, 4, 9, '#8a5a30', C.ol, false); } } else treeV(f, x, y, 58, ['#3f9a74', '#52b58a', '#6acea0'], '#5a4a30', C.ol); }
  else if (w === 2) { if (i % 2) cactusV(f, x, y, 40 + (i % 3) * 8, C.ol); else { shadowE(f, x, y + 2, 26, 7); ob(f, x, y - 8, 22, 15, '#c9a57a', C.ol); ob(f, x + 12, y - 4, 13, 9, '#d8b68c', C.ol); } }
  else { if (i % 2) pineV(f, x, y, 58, '#0f4a48', '#0b3a3c', C.ol); else mushV(f, x, y, 26, ['#40e0d0', '#ff7ad0', '#7affb0'][i % 3]); }
}
function makeBG(w) {
  const C = WCFG[w], rd = rng(w * 131 + 7), S2 = 2;
  // --- cielo ---
  const sk = cvs(VW, VH), s = sk.getContext('2d'); let g = s.createLinearGradient(0, 0, 0, 330); C.sky.forEach((c, i) => g.addColorStop(i / 2, c)); s.fillStyle = g; s.fillRect(0, 0, VW, VH);
  const orb = (x, y, r, c1, c2) => { const q = s.createRadialGradient(x, y, 0, x, y, r * 2.6); q.addColorStop(0, c1); q.addColorStop(.4, c2); q.addColorStop(1, 'rgba(255,255,255,0)'); s.fillStyle = q; s.fillRect(x - r * 3, y - r * 3, r * 6, r * 6); s.fillStyle = c1; s.beginPath(); s.arc(x, y, r, 0, 6.3); s.fill(); };
  if (w === 0) orb(430, 70, 30, '#fffbd0', 'rgba(255,240,140,.5)'); if (w === 1) orb(110, 70, 26, '#ffffff', 'rgba(255,255,255,.4)'); if (w === 2) orb(410, 78, 48, '#fff6cc', 'rgba(255,190,90,.6)');
  if (w === 3) { for (let i = 0; i < 70; i++) { s.fillStyle = rd() > .7 ? '#fff' : '#9fb4ff'; s.beginPath(); s.arc(rd() * VW, rd() * 300, rd() * 1.8 + .6, 0, 6.3); s.fill(); } orb(426, 76, 28, '#fffbe0', 'rgba(190,210,255,.45)'); s.fillStyle = '#e0dcb0'; [[418, 68, 5], [436, 84, 7], [440, 64, 3]].forEach(a => { s.beginPath(); s.arc(a[0], a[1], a[2], 0, 6.3); s.fill(); }); }
  // --- primer plano ---
  const fr = cvs(VW * S2, VH * S2), f = fr.getContext('2d'); f.scale(S2, S2); f.lineJoin = 'round';
  f.fillStyle = C.far; for (let i = 0; i < 6; i++) { f.beginPath(); f.ellipse(i * 100 - 10, 100, 120, 46 + (i % 2) * 14, 0, 0, 6.3); f.fill(); }
  g = f.createLinearGradient(0, 90, 0, VH); g.addColorStop(0, C.ground[0]); g.addColorStop(1, C.ground[1]); f.fillStyle = g; f.beginPath(); f.moveTo(0, 104); for (let x = 0; x <= VW; x += 20) f.lineTo(x, 92 + Math.sin(x * .03 + w) * 9); f.lineTo(VW, VH); f.lineTo(0, VH); f.closePath(); f.fill();
  for (let i = 0; i < 520; i++) { const x = rd() * VW, y = 100 + rd() * 760; f.strokeStyle = rd() > .5 ? C.tuft[0] : C.tuft[1]; f.lineWidth = 2; f.lineCap = 'round'; f.beginPath(); f.moveTo(x - 4, y); f.quadraticCurveTo(x - 2, y - 7, x - 3, y - 9); f.moveTo(x, y); f.lineTo(x, y - 10); f.moveTo(x + 4, y); f.quadraticCurveTo(x + 2, y - 7, x + 3, y - 9); f.stroke(); }
  // --- carril ---
  shadowE(f, 270, 410, 262, 330);
  rrect(f, 38, 92, 464, 616, 26, C.edge); rrect(f, 44, 98, 452, 604, 22, C.lane[0]);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) if ((r + c) % 2) { f.fillStyle = 'rgba(0,0,0,.055)'; f.fillRect(46 + r * 112, 114 + (7 - c) * 72, 112, 72); }
  f.strokeStyle = 'rgba(0,0,0,.07)'; f.lineWidth = 2; f.setLineDash([2, 10]); f.lineCap = 'round'; for (let r = 1; r < 4; r++) { f.beginPath(); f.moveTo(46 + r * 112, 100); f.lineTo(46 + r * 112, 700); f.stroke(); } f.setLineDash([]);
  for (let i = 0; i < 70; i++) { f.fillStyle = rd() > .5 ? 'rgba(255,255,255,.28)' : 'rgba(0,0,0,.1)'; f.beginPath(); f.ellipse(56 + rd() * 428, 110 + rd() * 585, 3 + rd() * 4, 2 + rd() * 2.5, 0, 0, 6.3); f.fill(); }
  if (w === 1) {
    const x0 = 158, x1 = 382; g = f.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, '#2f86c4'); g.addColorStop(.5, '#4cb0e6'); g.addColorStop(1, '#2f86c4'); rrect(f, x0 - 5, 98, x1 - x0 + 10, 604, 16, '#d8f2e0'); rrect(f, x0, 98, x1 - x0, 604, 12, g);
    f.strokeStyle = 'rgba(255,255,255,.5)'; f.lineWidth = 2.5; f.lineCap = 'round'; for (let i = 0; i < 70; i++) { const x = x0 + 14 + rd() * 196, y = 110 + rd() * 580; f.beginPath(); f.arc(x, y, 7 + rd() * 4, 3.5, 5.9); f.stroke(); }
  }
  // --- puerta de insectos y plaza ---
  ob(f, 270, 98, 170, 24, w === 3 ? '#050c12' : '#2a1608', C.ol, false); ob(f, 270, 102, 132, 15, '#0a0402', C.ol, false);
  f.fillStyle = 'rgba(0,0,0,.18)'; f.beginPath(); f.ellipse(270, 790, 268, 92, 0, 0, 6.3); f.fill();
  ob(f, 270, 780, 262, 86, C.plaza[0], C.edge, false); ob(f, 270, 782, 236, 70, C.plaza[1], C.edge, false);
  for (let i = 0; i < 26; i++) { f.fillStyle = 'rgba(255,255,255,.22)'; f.beginPath(); f.ellipse(60 + rd() * 420, 745 + rd() * 70, 3 + rd() * 5, 2 + rd() * 2, 0, 0, 6.3); f.fill(); }
  // --- lados ---
  const sides = []; for (let i = 0; i < 9; i++) { sides.push([14 + rd() * 14, 150 + i * 62 + rd() * 14, i]); sides.push([VW - 14 - rd() * 14, 170 + i * 62 + rd() * 14, i + 4]); }
  sides.sort((a, b) => a[1] - b[1]).forEach(a => sideProp(f, w, a[0], a[1], a[2], C, rd));
  if (w < 2) for (let i = 0; i < 46; i++) { const x = rd() > .5 ? 8 + rd() * 28 : VW - 8 - rd() * 28, y = 130 + rd() * 600; flowerV(f, x, y, 3.2, ['#fff', '#ffe14a', '#ff9ac8', '#c59aff'][i % 4]); }
  if (w === 3) { const lg = f.createRadialGradient(0, 0, 0, 0, 0, 1); }
  for (let i = 0; i < 9; i++) { const x = 20 + i * 62 + rd() * 14, y = 862 + rd() * 6; ob(f, x, y, 34, 22, w === 3 ? '#1d4a52' : w === 2 ? '#d9a85a' : '#3aa84a', C.ol); }
  return { sky: sk, front: fr };
}
function makeCloud(seed) {
  const rd = rng(seed), c = cvs(240, 90), g = c.getContext('2d'); c.k = 4;
  g.fillStyle = 'rgba(255,255,255,.96)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(44 + i * 30 + rd() * 10, 48 + Math.sin(i * 1.7) * 9, 26 + rd() * 12, 22 + rd() * 8, 0, 0, 6.3); g.fill(); }
  g.beginPath(); g.ellipse(120, 62, 100, 18, 0, 0, 6.3); g.fill(); g.fillStyle = 'rgba(150,190,230,.25)'; g.beginPath(); g.ellipse(120, 68, 96, 10, 0, 0, 6.3); g.fill(); return c;
}
const CLOUDS = [];
const BG = [];
