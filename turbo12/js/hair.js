/* Pelo por mechones: miles de cintas finas que nacen del cuero cabelludo, se peinan sobre el cráneo y caen.
   Cada peinado es una regla (hacia dónde va, cuánto mide, cuánto se levanta). */
window.HAIR3D = (() => {
  const T = THREE, sr = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
  /* línea del pelo en coordenadas neutras (iguales para todas las caras). Hay una copia en GLSL: SCALP */
  function scalp(x, y, z, fem) {
    const ax = Math.abs(x), top = y - (7.93 + .10 * sr(.12, .5, ax) * (fem ? .3 : 1) - (fem ? .03 : 0)), low = z > .64 ? 7.3 : z > .16 ? 7.66 : mix(6.62, 7.5, sr(-.12, .2, z)), side = Math.min(.9 + .16 * sr(7.6, 7.85, y) - z, y - low);
    return Math.max(top, side);
  }
  const SCALP = `
float scalp(vec3 r,float fem){float ax=abs(r.x),top=r.y-(7.93+.10*sr(.12,.5,ax)*mix(1.,.3,fem)-.03*fem),low=r.z>.64?7.3:r.z>.16?7.66:mix(6.62,7.5,sr(-.12,.2,r.z));return max(top,min(.9+.16*sr(7.6,7.85,r.y)-r.z,r.y-low));}`;
  // n = mechones, w = ancho, H = volumen; len y dir reciben la posición neutra
  const side = (x, y) => sr(7.95, 7.55, y) * sr(.3, .62, Math.abs(x));
  const S = {
    lado:   { n: 6800, w: .052, H: .24, fade: .5, len: (x, y, z) => mix(1.05 + .15 * sr(.6, 1.3, z), .2, side(x, y)), dir: (x, y, z, k) => x < -.40 || side(x, y) > .5 ? [x < 0 ? -.4 : .4, -1, -.25] : [1, .1, .35 - .5 * k], lift: .55 },
    atras:  { n: 6800, w: .048, H: .22, fade: .5, len: (x, y, z) => mix(1.5, .26, side(x, y) * .95), dir: (x, y, z) => [x * .35, -.15 - sr(.5, -.3, z), -1], lift: .75 },
    crop:   { n: 7000, w: .046, H: .27, fade: .6, len: (x, y, z) => mix(.5, .14, side(x, y)), dir: (x, y, z, k, r) => side(x, y) > .4 ? [0, -1, -.35] : [(r - .5) * 1.5 + x * .5, .2, z > .85 ? -.45 : 1], lift: .35, mess: .5 },
    flequillo: { n: 7000, w: .052, H: .27, fade: .15, len: (x, y, z) => mix(.95 - .3 * sr(1.0, 1.3, z), .5, side(x, y)), dir: (x, y, z, k, r) => side(x, y) > .4 ? [x * .3, -1, .12] : [x * .7 + (r - .5) * .9, .0, z < .15 ? -.8 : 1], lift: .5, mess: .45 },
    rapado: { n: 7000, w: .034, H: .012, fade: 1, len: () => .06, dir: (x, y, z) => [0, -.5, .6], lift: .2, dense: 1 },
    cola:   { n: 5600, w: .048, H: .10, tie: [0, 7.82, -.38], len: () => 2.6, lift: .1, tail: 'cola' },
    mono:   { n: 5600, w: .048, H: .11, tie: [0, 7.75, -.36], len: () => 2.6, lift: .1, tail: 'bun' },
    trenza: { n: 5600, w: .048, H: .12, tie: [0, 6.95, -.24], len: () => 2.8, lift: .12, tail: 'trenza' },
    largo:  { n: 6200, w: .062, H: .20, len: (x, y, z, r) => 3.1 - (8.4 - y) * .75 + r * .25, dir: (x, y, z, k) => [(x < 0 ? -1 : 1) * (k < .15 ? .9 : .35), -1, z > .9 ? -.35 : -.12], lift: .4, fall: true },
    afro:   { n: 7600, w: .058, H: .40, len: (x, y, z) => mix(.95, .5, side(x, y)), curl: .10, dir: null, lift: 1 }
  };
  const MAP = { short02: 'lado', short04: 'atras', short01: 'crop', short03: 'flequillo', ponytail01: 'cola', long01: 'largo', afro01: 'afro', rehmanpolanski_hair_bun_brown: 'mono', elvs_french_braid_variation: 'trenza', braid01: 'trenza' };
  let tex = null, mats = {};
  function strands() {
    if (tex) return tex; const c = document.createElement('canvas'), W = 256, H = 256; c.width = W; c.height = H; const x = c.getContext('2d'); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; x.lineCap = 'round';
    for (let k = 0; k < 4; k++) { x.save(); x.beginPath(); x.rect(k * 64 + 1, 0, 62, H); x.clip(); for (let i = 0; i < 15; i++) { const x0 = k * 64 + 6 + r() * 52, l = H * (.62 + r() * .38), g = 120 + r() * 135 | 0, bx = (r() - .5) * 16; x.strokeStyle = `rgb(${g},${g},${g})`; x.lineWidth = 1.3 + r() * 1.9; x.beginPath(); x.moveTo(x0, H); x.quadraticCurveTo(x0 + bx, H - l * .5, k * 64 + 32 + (x0 + bx * .6 - k * 64 - 32) * .72, H - l); x.stroke(); } x.restore(); }
    const im = x.getImageData(0, 0, W, H), d = im.data; for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 8) d[i] = d[i + 1] = d[i + 2] = 170;
    tex = new T.DataTexture(new Uint8Array(d.buffer), W, H, T.RGBAFormat); tex.flipY = true; tex.magFilter = T.LinearFilter; tex.minFilter = T.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.anisotropy = 8; tex.needsUpdate = true; return tex;
  }
  function material(color, style) {
    const k = color + style; if (mats[k]) return mats[k]; const map = strands(), cu = new T.Color(color).convertSRGBToLinear();
    const m = FX.patch(new T.MeshStandardMaterial({ map, color: cu, roughness: .62, side: T.DoubleSide, alphaTest: .12, alphaToCoverage: true, envMapIntensity: .34 }), {}, {
      key: 'mechon', vh: 'attribute vec3 tg;attribute vec3 hv;varying vec3 vTg,vHv;', vb: 'vTg=normalize(normalMatrix*tg);vHv=hv;', fh: 'varying vec3 vTg,vHv;',
      color: `float hl=texture2D(map,vUv).r;diffuseColor.rgb=diffuse*(.62+.55*hl)*(.86+.28*vHv.x)*mix(.34,1.,vHv.z*(.35+.65*sr(0.,.35,vHv.y)));{float a_=texture2D(map,vUv).a;vec2 du=fwidth(vUv)*vec2(256.);float lod_=max(0.,log2(max(du.x,du.y)));a_*=1.+lod_*.22;diffuseColor.a=clamp((a_-.42)/max(fwidth(a_),.02)+.5,0.,1.);}`,
      normal: 'normal=normalize(vNormal);',
      out: `if(uHair>.5){vec3 V_=normalize(vViewPosition),t_=normalize(vTg);float sh_=(hl-.65)*.35+(vHv.x-.5)*.10;vec3 t1=normalize(t_+normal*(sh_-.10)),t2=normalize(t_+normal*(sh_+.16));float oc=vHv.z*sr(0.,.3,vHv.y);
#if NUM_DIR_LIGHTS > 0
{vec3 L_=directionalLights[0].direction,H_=normalize(L_+V_);float ka=dot(t1,H_),kb=dot(t2,H_),lt=max(0.,dot(normal,L_)*.6+.4)*oc;outgoingLight+=directionalLights[0].color*lt*(pow(sqrt(max(0.,1.-ka*ka)),110.)*vec3(.05)+pow(sqrt(max(0.,1.-kb*kb)),26.)*diffuseColor.rgb*.9);float bk=pow(max(0.,dot(-V_,L_)),4.);outgoingLight+=directionalLights[0].color*diffuseColor.rgb*bk*1.6*oc;}
#endif
{float ka=dot(t2,V_);outgoingLight+=pow(sqrt(max(0.,1.-ka*ka)),16.)*diffuseColor.rgb*.26*oc;}}`, alpha: 'diffuseColor.a' });
    const dm = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map, alphaTest: .4 }); dm.side = T.DoubleSide; m.userData.depth = dm; return mats[k] = m;
  }
  /* geo: malla de la cabeza; J: articulación de la cabeza; escala de detalle q (1, .62, .36) */
  function build(geo, J, style, q, fem) {
    const st = S[style], P = geo.attributes.position, R = geo.attributes.rp, ix = geo.index.array; let sd = 4242; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    // centro del cráneo y mapa de radios, para que ningún mechón entre en la cabeza
    const C = [0, 0, 0]; let nC = 0; for (let i = 0; i < P.count; i++) if (R.getY(i) > 7.3) { C[1] += P.getY(i); C[2] += P.getZ(i); nC++; } C[1] /= nC; C[2] /= nC;
    const NA = 64, NE = 40, G = new Float32Array(NA * NE); const bin = (x, y, z, r) => [(Math.atan2(x, z) / 6.28318 + .5) * NA, (y / r * .5 + .5) * (NE - 1)];
    for (let i = 0; i < P.count; i++) { const ax = Math.abs(R.getX(i)), ry = R.getY(i), rz = R.getZ(i); if (ax > .735 && ry < 7.72 && ry > 6.7 && rz < .72) continue; const x = P.getX(i), y = P.getY(i) - C[1], z = P.getZ(i) - C[2], r = Math.hypot(x, y, z), [a, e] = bin(x, y, z, r), k = (e + .5 | 0) * NA + ((a | 0) % NA); if (r > G[k]) G[k] = r; }
    for (let it = 0; it < 14; it++) { const c = G.slice(); for (let e = 0; e < NE; e++) for (let a = 0; a < NA; a++) if (!c[e * NA + a]) { let s = 0, n = 0; for (const [da, de] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const E = e + de; if (E < 0 || E >= NE) continue; const v = c[E * NA + (a + da + NA) % NA]; if (v) { s += v; n++; } } if (n) G[e * NA + a] = s / n; } }
    { const c = G.slice(); for (let e = 1; e < NE - 1; e++) for (let a = 0; a < NA; a++) { let s = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) s += c[(e + j) * NA + (a + i + NA) % NA]; G[e * NA + a] = Math.max(s / 9, c[e * NA + a] * .985); } }
    const rad = (x, y, z) => { const r = Math.hypot(x, y, z) || 1; let [a, e] = bin(x, y, z, r); a -= .5; const a0 = Math.floor(a), e0 = Math.min(NE - 2, Math.max(0, Math.floor(e))), fa = a - a0, fe = Math.min(1, Math.max(0, e - e0)), g = (i, j) => G[(e0 + j) * NA + ((a0 + i) % NA + NA) % NA]; return mix(mix(g(0, 0), g(1, 0), fa), mix(g(0, 1), g(1, 1), fa), fe); };
    // triángulos del cuero cabelludo, elegidos según su área
    const tri = [], cum = []; let tot = 0; for (let i = 0; i < ix.length; i += 3) { const [a, b, c] = [ix[i], ix[i + 1], ix[i + 2]], m = scalp((R.getX(a) + R.getX(b) + R.getX(c)) / 3, (R.getY(a) + R.getY(b) + R.getY(c)) / 3, (R.getZ(a) + R.getZ(b) + R.getZ(c)) / 3, fem); if (m < -.09) continue; const ux = P.getX(b) - P.getX(a), uy = P.getY(b) - P.getY(a), uz = P.getZ(b) - P.getZ(a), vx = P.getX(c) - P.getX(a), vy = P.getY(c) - P.getY(a), vz = P.getZ(c) - P.getZ(a); tot += Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx); tri.push(i); cum.push(tot); }
    const pos = [], nor = [], uv = [], tg = [], hv = [], id = [], cx = C[0], cy = C[1], cz = C[2];
    const ribbon = (pts, w, rid, layer, roll, ns) => { const n = pts.length, col = (rid * 4 | 0) % 4, b0 = pos.length / 3; for (let i = 0; i < n; i++) { const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2], l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l; const c = ns ? ns(p) : [p[0], p[1], p[2]]; l = Math.hypot(...c) || 1; const nx = c[0] / l, ny = c[1] / l, nz = c[2] / l; let sx = ty * nz - tz * ny, sy = tz * nx - tx * nz, sz = tx * ny - ty * nx; l = Math.hypot(sx, sy, sz) || 1; sx /= l; sy /= l; sz /= l; const s = i / (n - 1), W = w * (.55 + .45 * Math.min(1, s * 4)) * (1 - .45 * s * s) * .5, cr = Math.cos(roll), srr = Math.sin(roll), ex = (sx * cr + nx * srr) * W, ey = (sy * cr + ny * srr) * W, ez = (sz * cr + nz * srr) * W; for (const k of [-1, 1]) { pos.push(p[0] + ex * k + cx - J[0], p[1] + ey * k + cy - J[1], p[2] + ez * k + cz - J[2]); let qx = nx + sx * k * .35, qy = ny + sy * k * .35 , qz = nz + sz * k * .35; l = Math.hypot(qx, qy, qz); nor.push(qx / l, qy / l, qz / l); uv.push((col + .5 + k * .47) / 4, 1 - s * .98); tg.push(tx, ty, tz); hv.push((rid * 7.13) % 1, ns ? .4 + s * .5 : s, layer); } if (i) { const o = b0 + i * 2; id.push(o - 2, o - 1, o, o, o - 1, o + 1); } } };
    const n = st.n * q | 0, wid = st.w / Math.sqrt(q) * (q < 1 ? 1.08 : 1), tie = st.tie; let TP = null;
    if (tie) { let b = 1e9; for (let i = 0; i < P.count; i++) { const d = Math.hypot(R.getX(i) - tie[0], R.getY(i) - tie[1], R.getZ(i) - tie[2]); if (d < b) { b = d; TP = [0, P.getY(i) - cy, P.getZ(i) - cz]; } } const l = Math.hypot(...TP); TP = TP.map(v => v * (l + .1) / l); }
    for (let k = 0; k < n; k++) {
      const v = (k + rnd()) / n * tot; let lo = 0, hi = cum.length - 1; while (lo < hi) { const m = lo + hi >> 1; cum[m] < v ? lo = m + 1 : hi = m; } const i = tri[lo], [a, b, c] = [ix[i], ix[i + 1], ix[i + 2]]; let u1 = rnd(), u2 = rnd(); if (u1 + u2 > 1) { u1 = 1 - u1; u2 = 1 - u2; } const u0 = 1 - u1 - u2, at = (A, f) => A[f](a) * u0 + A[f](b) * u1 + A[f](c) * u2;
      const rx = at(R, 'getX'), ry = at(R, 'getY'), rz = at(R, 'getZ'), m = scalp(rx, ry, rz, fem) + (rnd() - .5) * .07; if (m < 0) continue; const edge = sr(0, .22, m), r1 = rnd(), rid = rnd(), layer = rnd();
      let x = at(P, 'getX'), y = at(P, 'getY') - cy, z = at(P, 'getZ') - cz, nape = sr(7.35, 6.8, ry) * sr(.5, .1, rz), L = (st.fall || tie ? st.len(rx, ry, rz, r1) : mix(st.len(rx, ry, rz, r1), .2, Math.max(nape, sr(.55, .8, rz) * sr(7.75, 7.5, ry)))) * (.82 + .3 * rnd()) * (tie ? 1 : mix(.55, 1, edge)), H = st.H * mix(.25, 1, edge) * (st.fade ? mix(1, .28, side(rx, ry) * Math.min(1, st.fade * 1.6)) : 1) * (1 - .75 * nape);
      const seg = Math.max(3, Math.min(st.fall || tie ? 10 : 7, Math.round(L / .16))), ds = L / seg, pts = [[x, y, z]], mess = (st.mess || .16), jx = (rnd() - .5) * mess, jz = (rnd() - .5) * mess, ph = rnd() * 6.28; let stop = false;
      for (let g = 1; g <= seg && !stop; g++) {
        const s = g / seg, r = Math.hypot(x, y, z), nx = x / r, ny = y / r, nz = z / r; let d;
        if (st.curl) { const q_ = ph + s * 9; d = [nx + Math.cos(q_) * .9 * (.3 + s), ny + Math.sin(q_) * .9 * (.3 + s) + .1, nz + Math.cos(q_ * 1.3 + 1) * .9 * (.3 + s)]; const l = Math.hypot(...d), e = H / seg * (.55 + layer * .75); x += d[0] / l * e * 1.5; y += d[1] / l * e * 1.5; z += d[2] / l * e * 1.5; pts.push([x, y, z]); continue; }
        if (tie) { d = [TP[0] - x, TP[1] - y, TP[2] - z]; const l = Math.hypot(...d); if (l < ds * 1.1) { x = TP[0] + (rnd() - .5) * .09; y = TP[1] + (rnd() - .5) * .09; z = TP[2]; pts.push([x, y, z]); break; } d = d.map(v => v / l); d[1] += .35 * Math.min(1, l) * (z > -.1 ? 1 : 0); } else d = st.dir(rx, ry, rz, s, r1);
        const falling = st.fall && (y < -.12 || s > .5);
        if (falling) { d = [(x < 0 ? -.07 : .07) * (1 - s), -1, -.02]; } else { const dt = d[0] * nx + d[1] * ny + d[2] * nz; d = [d[0] - nx * dt, d[1] - ny * dt, d[2] - nz * dt]; }
        let l = Math.hypot(...d) || 1; x += (d[0] / l + jx) * ds; y += (d[1] / l + (falling ? 0 : (rnd() - .5) * mess * .5)) * ds; z += (d[2] / l + jz) * ds;
        const up = st.lift, prof = tie ? Math.sin(Math.min(1, s * 1.15) * 3.1416) * .8 + .2 : Math.min(1, s / up) * (1 - .35 * sr(.7, 1, s)), h = .012 + H * (.12 + .88 * layer) * prof, R0 = rad(x, y, z) + h, rr = Math.hypot(x, y, z); if (!falling || rr < R0) { const f = R0 / rr; if (falling) { x *= f; z *= f; } else { x *= f; y *= f; z *= f; } }
        if (st.fall && falling && z > .55 && Math.abs(x) < .8) x = (x < 0 ? -1 : 1) * .8; pts.push([x, y, z]);
      }
      if (pts.length > 2) ribbon(pts, wid * (.75 + .5 * rnd()) * (st.fade ? mix(1, .6, side(rx, ry)) : 1), rid, .3 + .7 * layer, (rnd() - .5) * 1.1);
    }
    if (st.tail) {
      const N = (st.tail === 'bun' ? 700 : 900) * Math.max(.5, q) | 0, bz = TP[2] - .06;
      for (let k = 0; k < N; k++) { const a = rnd() * 6.283, rr = Math.sqrt(rnd()), pts = []; let ns;
        if (st.tail === 'bun') { const c = [0, TP[1] + .06, TP[2] - .2], R0 = .3, t = rnd() * 6.28, tilt = (rnd() - .5) * 1.5, lay = .72 + .28 * rnd(); for (let i = 0; i < 7; i++) { const q_ = t + i * .33, o = [Math.cos(q_) * Math.cos(tilt), Math.sin(q_) * Math.cos(tilt), Math.sin(tilt) * .8]; pts.push([c[0] + o[0] * R0 * lay * 1.05, c[1] + o[1] * R0 * lay, c[2] - o[2] * R0 * lay]); } ns = p => [p[0] - c[0], p[1] - c[1], p[2] - c[2]]; ribbon(pts, .07, rnd(), sr(.7, 1, lay), 0, ns); continue; }
        const len = st.tail === 'cola' ? 1.7 : 1.75, sN = st.tail === 'cola' ? 9 : 5, lobe = k % 3, s0 = st.tail === 'cola' ? 0 : rnd() * .82; const c = s => st.tail === 'cola' ? [0, TP[1] + .10 * Math.sin(Math.min(1, s * 4) * 1.57) - Math.max(0, s - .1) * len, bz - .34 * Math.sin(Math.min(1, s * 2.4) * 1.57) + .1 * s] : [0, TP[1] - s * len, bz - .13 - .06 * Math.sin(s * 3)];
        for (let i = 0; i < sN; i++) { const s = Math.min(1, s0 + i / (sN - 1) * (st.tail === 'cola' ? .58 + .42 * rnd() : .2)), q_ = c(s); if (st.tail === 'cola') { const w = (.07 + .15 * Math.sin(Math.min(1, s * 1.6 + .08) * 2.2)) * rr; pts.push([q_[0] + Math.cos(a) * w * 1.15, q_[1], q_[2] + Math.sin(a) * w]); } else { const ph = s * 15 + lobe * 2.094, f = (1 - s * .45), w = .075 * f * (.55 + .45 * rr); pts.push([q_[0] + Math.sin(ph) * .085 * f + Math.cos(a) * w, q_[1], q_[2] + Math.cos(ph * 2) * .045 * f + Math.sin(a) * w]); } }
        ns = p => [p[0], .0, p[2] - bz + .2 + (st.tail === 'cola' ? .1 : 0)]; ribbon(pts, st.tail === 'cola' ? .075 : .05, rnd(), .35 + .65 * rr, (rnd() - .5) * .8, ns); }
      // liga
      for (let k = 0; k < 40 && st.tail === 'cola'; k++) { const a = k / 40 * 6.283, o = [0, 1, 2].map(i => { const b = a + i * .09; return [Math.cos(b) * .10, TP[1] + .04 + Math.sin(b) * .10, bz - .02]; }); ribbon(o, .09, .1, .3, 1.57, p => [p[0], p[1] - TP[1], 0]); }
    }
    const g = new T.BufferGeometry(), f = (nm, a, k) => g.setAttribute(nm, new T.Float32BufferAttribute(a, k)); f('position', pos, 3); f('normal', nor, 3); f('uv', uv, 2); f('tg', tg, 3); f('hv', hv, 3); g.setIndex(id); g.computeBoundingSphere(); return g;
  }
  return { build, material, SCALP, MAP, S };
})();
