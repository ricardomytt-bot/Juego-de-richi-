'use strict';
const colliders = new Map(); // rejilla de círculos sólidos (troncos, rocas, columnas)
function addCollider(x, z, r, top = 1e9) {
  const k = (Math.floor(x / 8)) + ',' + (Math.floor(z / 8));
  if (!colliders.has(k)) colliders.set(k, []);
  colliders.get(k).push({ x, z, r, top });
}
const wind = { value: 0 };

// Une geometrías transformadas en una sola.
function mergeGeos(list) {
  const pos = [], nor = [], uv = [];
  for (const g0 of list) {
    const g = g0.index ? g0.toNonIndexed() : g0;
    pos.push(...g.attributes.position.array);
    nor.push(...g.attributes.normal.array);
    uv.push(...g.attributes.uv.array);
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  out.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return out;
}

// Tarjeta de follaje cuyas normales miran hacia fuera de la copa (iluminación suave).
function card(w, h, pos, rot, center) {
  const g = new THREE.PlaneGeometry(w, h);
  g.applyMatrix4(new THREE.Matrix4().compose(pos, new THREE.Quaternion().setFromEuler(rot), new THREE.Vector3(1, 1, 1)));
  const p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).sub(center).normalize();
    v.y += 0.45; v.normalize();
    n.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}

function pineGeo() {
  const rnd = mulberry32(3), leaves = [];
  for (let i = 0; i < 11; i++) {
    const y = 3.1 + i * 0.74, size = 3.9 * (1 - i / 13.5), n = 7;
    for (let k = 0; k < n; k++) {
      const a = k / n * Math.PI * 2 + i * 0.9 + rnd() * 0.4;
      const c = card(size * 0.85, size * 1.1, new THREE.Vector3(Math.sin(a) * size * 0.4, y, Math.cos(a) * size * 0.4),
        new THREE.Euler(-1.02, a, 0, 'YXZ'), new THREE.Vector3(0, y - 1, 0));
      leaves.push(c);
    }
  }
  for (let k = 0; k < 3; k++) leaves.push(card(1.2, 2.2, new THREE.Vector3(0, 10.9, 0), new THREE.Euler(0, k * 1.05, 0), new THREE.Vector3(0, 10, 0)));
  const trunk = new THREE.CylinderGeometry(0.08, 0.36, 11, 7).translate(0, 5.2, 0);
  return { trunk, leaves: mergeGeos(leaves), radius: 0.55 };
}

function oakGeo() {
  const rnd = mulberry32(9), leaves = [], wood = [new THREE.CylinderGeometry(0.22, 0.45, 4.6, 8).translate(0, 2.1, 0)];
  for (let k = 0; k < 5; k++) {
    const a = k * 1.256, b = new THREE.CylinderGeometry(0.05, 0.18, 2.8, 5).translate(0, 1.4, 0);
    b.rotateZ(0.75); b.rotateY(a); b.translate(0, 3.2 + k * 0.25, 0);
    wood.push(b);
  }
  const center = new THREE.Vector3(0, 6, 0);
  for (let i = 0; i < 78; i++) {
    const u = rnd() * 2 - 1, a = rnd() * 6.283, r = 0.55 + Math.cbrt(rnd()) * 0.45, q = Math.sqrt(1 - u * u);
    const p = new THREE.Vector3(Math.cos(a) * q * 3.1 * r, 6 + u * 2.3 * r, Math.sin(a) * q * 3.1 * r);
    leaves.push(card(1.9, 1.9, p, new THREE.Euler(rnd() - 0.5, rnd() * 6.283, rnd() * 6.283), center));
  }
  return { trunk: mergeGeos(wood), leaves: mergeGeos(leaves), radius: 0.5 };
}

function leafMaterial(tex) {
  const m = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.38, side: THREE.DoubleSide, roughness: 0.85, envMapIntensity: 0.6 });
  m.onBeforeCompile = sh => {
    sh.uniforms.uWind = wind;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uWind;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        float ph = instanceMatrix[3][0]*.13 + instanceMatrix[3][2]*.17;
        float amp = smoothstep(1.5, 10., position.y);
        transformed.x += (sin(uWind*1.3 + ph) * .16 + sin(uWind*3.7 + position.y*2. + position.x*3.) * .04) * amp;
        transformed.z += cos(uWind*1.1 + ph) * .1 * amp;`);
    // Sin invertir la normal en la cara trasera: evita copas negras.
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>',
      '#include <normal_fragment_begin>\nnormal = normalize(vNormal);\nif (length(vViewPosition) < 1.6) discard;');
  };
  return m;
}

// Instancias agrupadas por parcelas para descartar lo que no se ve.
function instanceChunks(scene, geo, mat, items, shadow, list) {
  const chunks = new Map();
  for (const it of items) {
    const k = Math.floor(it.x / 80) + ',' + Math.floor(it.z / 80);
    if (!chunks.has(k)) chunks.set(k, []);
    chunks.get(k).push(it);
  }
  const o = new THREE.Object3D(), col = new THREE.Color();
  for (const arr of chunks.values()) {
    const im = new THREE.InstancedMesh(geo, mat, arr.length);
    arr.forEach((it, i) => {
      o.position.set(it.x, it.y, it.z);
      o.rotation.set(it.rx || 0, it.ry, 0);
      o.scale.set(it.s, it.s * (it.sy || 1), it.s);
      o.updateMatrix();
      im.setMatrixAt(i, o.matrix);
      im.setColorAt(i, col.setScalar(it.tint));
    });
    im.computeBoundingSphere();
    im.castShadow = im.receiveShadow = shadow;
    scene.add(im);
    if (list) list.push(im);
  }
}

function scatter(rnd, count, accept) {
  const out = [];
  for (let tries = 0; out.length < count && tries < count * 30; tries++) {
    const x = (rnd() - 0.5) * 560, z = (rnd() - 0.5) * 560;
    if (SITES.some(s => Math.hypot(x - s.x, z - s.z) < 11)) continue;
    const h = heightAt(x, z);
    if (accept(x, z, h)) out.push({ x, y: h, z, ry: rnd() * 6.283, s: 1, tint: 0.75 + rnd() * 0.4 });
  }
  return out;
}

function buildForest(scene, density) {
  const rnd = mulberry32(42);
  const bark = new THREE.MeshStandardMaterial({ map: barkTex(), roughness: 1 });
  const kinds = [
    { g: pineGeo(), mat: leafMaterial(foliageTex('pine')), n: 1900, ok: (x, z, h) => h > 2.5 && h < 52 && fbm(x * 0.018 + 3, z * 0.018) > (h > 18 ? 0.45 : 0.55) },
    { g: oakGeo(), mat: leafMaterial(foliageTex('oak')), n: 650, ok: (x, z, h) => h > 1.4 && h < 17 && fbm(x * 0.022 + 40, z * 0.022 + 8) > 0.55 }
  ];
  for (const k of kinds) {
    const items = scatter(rnd, Math.round(k.n * density), (x, z, h) => slopeAt(x, z) < 0.7 && k.ok(x, z, h));
    for (const it of items) {
      it.s = 0.7 + rnd() * 0.75; it.y -= 0.2;
      addCollider(it.x, it.z, k.g.radius * it.s);
    }
    instanceChunks(scene, k.g.trunk, bark, items, true);
    instanceChunks(scene, k.g.leaves, k.mat, items, true);
  }
}

function rockGeometry(seed, detail = 3) {
  const g = new THREE.IcosahedronGeometry(1, detail), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const d = 0.62 + fbm(v.x * 1.7 + seed, v.y * 1.7 + v.z * 1.3, 4) * 0.8;
    p.setXYZ(i, v.x * d, v.y * d * 0.72, v.z * d);
  }
  g.computeVertexNormals();
  return g;
}

function stoneMaterial() {
  return new THREE.MeshStandardMaterial({ map: groundTex([92, 90, 84], [164, 156, 140], 5, 0.7), roughness: 0.92, flatShading: true });
}

function buildRocks(scene, density) {
  const rnd = mulberry32(77), mat = stoneMaterial();
  for (let v = 0; v < 3; v++) {
    const items = scatter(rnd, Math.round(260 * density), (x, z, h) => h > -1.5 && h < 60);
    for (const it of items) {
      it.s = 0.25 + Math.pow(rnd(), 3) * 2.4; it.rx = (rnd() - 0.5) * 0.4; it.y += it.s * 0.1;
      if (it.s > 0.7) addCollider(it.x, it.z, it.s * 0.8, it.y + it.s * 0.6);
    }
    instanceChunks(scene, rockGeometry(v * 9), mat, items, true);
  }
}

// Césped: un parche que sigue al jugador y se reubica en la GPU.
function buildGrass(scene, hTex, count, range) {
  const rnd = mulberry32(5), pos = [], nor = [], col = [];
  for (let b = 0; b < 7; b++) {
    const a = rnd() * 6.283, r = rnd() * 0.42, ox = Math.cos(a) * r, oz = Math.sin(a) * r;
    const dir = rnd() * 6.283, sx = Math.cos(dir) * 0.022, sz = Math.sin(dir) * 0.022;
    const H = 0.24 + rnd() * 0.36, lx = (rnd() - 0.5) * 0.28, lz = (rnd() - 0.5) * 0.28;
    const P = t => [ox + lx * t * t, H * t, oz + lz * t * t, 1 - t * 0.92];
    for (let s = 0; s < 3; s++) {
      const p = P(s / 3), q = P((s + 1) / 3);
      const v = (c, side) => {
        pos.push(c[0] + sx * side * c[3], c[1], c[2] + sz * side * c[3]);
        nor.push(0, 1, 0);
        const k = c[1] / H;
        col.push(lerp(0.035, 0.27, k), lerp(0.07, 0.38, k), lerp(0.015, 0.07, k));
      };
      v(p, -1); v(p, 1); v(q, 1); v(p, -1); v(q, 1); v(q, -1);
    }
  }
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const off = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) off.set([rnd() * range * 2, rnd() * range * 2, rnd() * 6.283, 0.7 + rnd() * 0.8], i * 4);
  geo.setAttribute('offset', new THREE.InstancedBufferAttribute(off, 4));
  geo.instanceCount = count;

  const uCam = { value: new THREE.Vector3() };
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.9, envMapIntensity: 0.5 });
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uCam, uWind: wind, tH: { value: hTex } });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 offset; uniform vec3 uCam; uniform float uWind; uniform sampler2D tH;')
      .replace('#include <begin_vertex>', `
        vec2 cell = mod(offset.xy - uCam.xz, ${(range * 2).toFixed(1)}) - ${range.toFixed(1)} + uCam.xz;
        vec4 g = texture2D(tH, ((cell + ${HALF.toFixed(1)}) / ${CELL.toFixed(4)} + .5) / ${(GRID + 1).toFixed(1)});
        float fade = (1. - smoothstep(${(range * 0.6).toFixed(1)}, ${range.toFixed(1)}, distance(cell, uCam.xz))) * g.g;
        float c = cos(offset.z), s = sin(offset.z);
        vec3 p = position * offset.w * fade;
        vec3 transformed = vec3(p.x*c - p.z*s, p.y, p.x*s + p.z*c);
        float bend = position.y * position.y * fade;
        transformed.x += (sin(uWind*1.7 + cell.x*.22 + cell.y*.13) * .55 + sin(uWind*4.1 + cell.x*1.3) * .12) * bend;
        transformed.z += cos(uWind*1.4 + cell.y*.19) * .3 * bend;
        transformed += vec3(cell.x, g.r - .02, cell.y);
        if (fade < .02) transformed = vec3(0., -999., 0.);`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>',
      '#include <normal_fragment_begin>\nnormal = normalize(vNormal);');
  };
  const m = new THREE.Mesh(geo, mat);
  m.frustumCulled = false;
  m.receiveShadow = true;
  scene.add(m);
  return cam => uCam.value.copy(cam);
}
