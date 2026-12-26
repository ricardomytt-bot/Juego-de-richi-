'use strict';
// Todas las texturas se generan en el navegador: no hay imágenes que descargar.
function canvasTex(c, srgb = true, repeat = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}
function makeCanvas(w, h = w) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

// Suelo sin costuras: mezcla dos colores con ruido periódico y grano fino.
function groundTex(c1, c2, freq, grain, stretch = 1, size = 256) {
  const c = makeCanvas(size), g = c.getContext('2d'), img = g.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = x / size, v = y / size;
    const n = sstep(0.3, 0.7, fbm(u * freq, v * freq * stretch, 5, freq));
    const s = (fbm(u * 64, v * 64, 2, 64) - 0.5) * grain + (hash2(x, y) - 0.5) * grain * 0.5;
    const i = (y * size + x) * 4;
    for (let k = 0; k < 3; k++) img.data[i + k] = lerp(c1[k], c2[k], n) * (1 + s);
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return canvasTex(c);
}

function barkTex() { return groundTex([46, 33, 24], [112, 88, 66], 8, 0.7, 0.25, 128); }

// Hojas / agujas sobre fondo transparente.
function foliageTex(kind) {
  const c = makeCanvas(256), g = c.getContext('2d'), rnd = mulberry32(kind === 'pine' ? 7 : 11);
  if (kind === 'pine') {
    for (let b = 0; b < 34; b++) {
      const y = 20 + b * 6.6, side = b % 2 ? 1 : -1, len = (40 + b * 2.3) * (0.75 + rnd() * 0.3);
      const ex = 128 + side * len, ey = y + 16 + rnd() * 12;
      g.strokeStyle = '#3b2c1c'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(128, y); g.lineTo(ex, ey); g.stroke();
      for (let i = 0; i < 60; i++) {
        const t = rnd(), x = lerp(128, ex, t), yy = lerp(y, ey, t), a = rnd() * 6.283, l = 7 + rnd() * 9;
        g.strokeStyle = `hsl(${95 + rnd() * 40},${30 + rnd() * 25}%,${14 + rnd() * 20}%)`; g.lineWidth = 2.2;
        g.beginPath(); g.moveTo(x, yy); g.lineTo(x + Math.cos(a) * l, yy + Math.abs(Math.sin(a)) * l); g.stroke();
      }
    }
  } else {
    for (let i = 0; i < 420; i++) {
      const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 108;
      g.save(); g.translate(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); g.rotate(rnd() * 6.283);
      g.fillStyle = `hsl(${70 + rnd() * 45},${35 + rnd() * 30}%,${18 + rnd() * 24}%)`;
      g.beginPath(); g.ellipse(0, 0, 12, 6, 0, 0, 6.283); g.fill();
      g.strokeStyle = '#ffffff30'; g.lineWidth = 1; g.beginPath(); g.moveTo(-11, 0); g.lineTo(11, 0); g.stroke();
      g.restore();
    }
  }
  return canvasTex(c, true, false);
}

// Mapa de normales repetible para las olas.
function waterNormalTex(size = 256) {
  const c = makeCanvas(size), g = c.getContext('2d'), img = g.createImageData(size, size);
  const h = (x, y) => fbm(((x + size) % size) / size * 8, ((y + size) % size) / size * 8, 4, 8);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const n = new THREE.Vector3((h(x - 1, y) - h(x + 1, y)) * 9, (h(x, y - 1) - h(x, y + 1)) * 9, 1).normalize();
    img.data.set([(n.x * .5 + .5) * 255, (n.y * .5 + .5) * 255, (n.z * .5 + .5) * 255, 255], (y * size + x) * 4);
  }
  g.putImageData(img, 0, 0);
  return canvasTex(c, false);
}
