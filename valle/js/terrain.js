'use strict';
const WORLD = 640;        // lado del mapa en metros
const HALF = WORLD / 2;
const GRID = 320;         // celdas de la rejilla de alturas
const CELL = WORLD / GRID;
const WATER = 0;

// Lugares de las ruinas: el terreno se aplana a su alrededor.
const SITES = [
  { x: 14, z: 118, name: 'La Puerta del Sur' },
  { x: -128, z: 62, name: 'El Círculo del Bosque' },
  { x: 142, z: 34, name: 'El Mirador del Este' },
  { x: -96, z: -118, name: 'Las Piedras Frías' },
  { x: 92, z: -132, name: 'El Santuario Alto' },
  { x: 6, z: -4, name: 'La Isla del Lago' },
  { x: -188, z: -14, name: 'La Última Columna' }
];

function rawHeight(x, z) {
  const r = Math.hypot(x, z);
  let h = 7 + (fbm(x * 0.009 + 11, z * 0.009 + 5, 5) - 0.5) * 34 + (fbm(x * 0.05, z * 0.05, 3) - 0.5) * 2.4;
  // Lago central con una isla.
  h = lerp(-9 + fbm(x * 0.04, z * 0.04) * 3, h, sstep(38, 112, r + (fbm(x * 0.02, z * 0.02) - 0.5) * 55));
  h = lerp(h, 3.4, 1 - sstep(8, 24, Math.hypot(x - 6, z + 4)));
  // Cordillera que cierra el valle.
  const m = sstep(205, 318, r);
  h += m * (38 + Math.pow(1 - Math.abs(fbm(x * 0.016, z * 0.016, 5) * 2 - 1), 2) * 72);
  return h;
}

const heights = new Float32Array((GRID + 1) * (GRID + 1));

function buildHeights() {
  const flat = SITES.map(s => ({ ...s, y: Math.max(rawHeight(s.x, s.z), 2.2) }));
  for (let j = 0; j <= GRID; j++) for (let i = 0; i <= GRID; i++) {
    const x = i * CELL - HALF, z = j * CELL - HALF;
    let h = rawHeight(x, z);
    for (const s of flat) {
      const d = Math.hypot(x - s.x, z - s.z);
      if (d < 22) h = lerp(s.y, h, sstep(9, 22, d));
    }
    heights[j * (GRID + 1) + i] = h;
  }
}

// Misma triangulación que la malla, para que los pies toquen exactamente el suelo.
function heightAt(x, z) {
  const fx = clamp((x + HALF) / CELL, 0, GRID - 1e-4), fz = clamp((z + HALF) / CELL, 0, GRID - 1e-4);
  const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * (GRID + 1) + i;
  const a = heights[k], b = heights[k + 1], c = heights[k + GRID + 1], d = heights[k + GRID + 2];
  return u + v <= 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
}
function slopeAt(x, z) {
  return Math.hypot(heightAt(x + 1.5, z) - heightAt(x - 1.5, z), heightAt(x, z + 1.5) - heightAt(x, z - 1.5)) / 3;
}
function grassMaskAt(x, z) {
  const h = heightAt(x, z);
  let m = sstep(0.5, 1.6, h) * (1 - sstep(30, 44, h)) * (1 - sstep(0.45, 0.75, slopeAt(x, z)));
  for (const s of SITES) m *= sstep(4, 8, Math.hypot(x - s.x, z - s.z));
  return m;
}

// Textura RG (altura, hierba) que leen los shaders del césped y del agua.
function heightTexture() {
  const n = GRID + 1, data = new Uint16Array(n * n * 4);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = i * CELL - HALF, z = j * CELL - HALF, k = (j * n + i) * 4;
    data[k] = THREE.DataUtils.toHalfFloat(heights[j * n + i]);
    data[k + 1] = THREE.DataUtils.toHalfFloat(grassMaskAt(x, z));
  }
  const t = new THREE.DataTexture(data, n, n, THREE.RGBAFormat, THREE.HalfFloatType);
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

function buildTerrain(scene) {
  const geo = new THREE.PlaneGeometry(WORLD, WORLD, GRID, GRID);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  // PlaneGeometry usa la otra diagonal en coordenadas UV pero, tras rotar, coincide con heightAt.
  for (let k = 0; k < pos.count; k++) pos.setY(k, heights[k]);
  geo.computeVertexNormals();

  const tex = {
    tGrass: groundTex([62, 88, 32], [122, 128, 56], 6, 0.55),
    tDirt: groundTex([86, 64, 42], [142, 116, 80], 7, 0.55),
    tRock: groundTex([78, 76, 74], [152, 144, 132], 5, 0.7),
    tSand: groundTex([140, 120, 88], [180, 162, 124], 8, 0.45),
    tSnow: groundTex([212, 222, 236], [248, 250, 255], 4, 0.08)
  };
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0 });
  mat.onBeforeCompile = sh => {
    for (const k in tex) sh.uniforms[k] = { value: tex[k] };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 wPos; varying vec3 wNor;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nwPos = position; wNor = normal;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 wPos; varying vec3 wNor;
        uniform sampler2D tGrass, tDirt, tRock, tSand, tSnow;
        float bumpH;
        vec3 both(sampler2D t, vec2 p, float s){ return texture2D(t, p/s).rgb * .6 + texture2D(t, p/(s*7.3)).rgb * .4; }`)
      .replace('#include <map_fragment>', `
        vec3 n = normalize(wNor);
        float macro = texture2D(tDirt, wPos.xz/190.).r;
        float slope = 1. - n.y;
        vec3 col = both(tGrass, wPos.xz, 3.5);
        col = mix(col, both(tDirt, wPos.xz, 4.), smoothstep(.2, .34, macro) * .7);
        col *= .82 + texture2D(tGrass, wPos.xz/61.).g * 1.1;
        vec3 w = pow(abs(n), vec3(4.)); w /= w.x + w.y + w.z;
        vec3 rock = both(tRock, wPos.zy, 23.)*w.x + both(tRock, wPos.xz, 23.)*w.y + both(tRock, wPos.xy, 23.)*w.z;
        rock *= .75 + texture2D(tRock, wPos.xz/97. + wPos.y/131.).r * .9;
        col = mix(col, both(tSand, wPos.xz, 3.), 1. - smoothstep(.5, 1.7, wPos.y + macro*2.));
        float r = max(smoothstep(.16, .34, slope), smoothstep(34., 52., wPos.y + macro*25.));
        col = mix(col, rock, r);
        col = mix(col, texture2D(tSnow, wPos.xz/9.).rgb, smoothstep(62., 78., wPos.y + macro*30.) * (1. - smoothstep(.35, .6, slope)));
        col *= mix(.55, 1., smoothstep(-.1, .35, wPos.y));
        bumpH = dot(col, vec3(.33)) * mix(.09, .55, r);
        diffuseColor.rgb *= col;`)
      .replace('#include <normal_fragment_maps>', `
        {
          vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition);
          vec3 r1 = cross(sy, normal), r2 = cross(normal, sx);
          float det = dot(sx, r1);
          vec3 grad = sign(det) * (dFdx(bumpH)*r1 + dFdy(bumpH)*r2);
          normal = normalize(abs(det)*normal - grad * (1. - smoothstep(25., 80., length(vViewPosition))));
        }`);
  };
  const m = new THREE.Mesh(geo, mat);
  m.receiveShadow = true;
  scene.add(m);
  return m;
}

function buildWater(scene, hTex) {
  const normals = waterNormalTex();
  normals.repeat.set(52, 52);
  const uTime = { value: 0 };
  const mat = new THREE.MeshStandardMaterial({
    color: 0x0b2f33, roughness: 0.08, metalness: 0.1, transparent: true,
    normalMap: normals, normalScale: new THREE.Vector2(0.35, 0.35), envMapIntensity: 1.6
  });
  mat.onBeforeCompile = sh => {
    sh.uniforms.tH = { value: hTex };
    sh.uniforms.uTime = uTime;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 wPos;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nwPos = (modelMatrix*vec4(position,1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 wPos; uniform sampler2D tH; uniform float uTime;')
      // Dos capas de olas que se cruzan.
      .replace('#include <normal_fragment_maps>', `
        vec3 mapN = texture2D(normalMap, vNormalMapUv + uTime*vec2(.009,.004)).xyz
                  + texture2D(normalMap, vNormalMapUv*.43 - uTime*vec2(.004,.006)).xyz - 1.;
        mapN.xy *= normalScale;
        normal = normalize(tbn * mapN);`)
      .replace('#include <opaque_fragment>', `
        float depth = -texture2D(tH, ((wPos.xz + ${HALF.toFixed(1)}) / ${CELL.toFixed(4)} + .5) / ${(GRID + 1).toFixed(1)}).r;
        float foam = (1. - smoothstep(.0, .45, depth)) * (.5 + .5*sin(depth*18. - uTime*2.));
        outgoingLight = mix(outgoingLight, outgoingLight + diffuseColor.rgb + vec3(.25), foam*.35);
        float fres = pow(1. - abs(dot(normalize(vViewPosition), normal)), 3.);
        diffuseColor.a = clamp(smoothstep(0., 2.6, depth)*.86 + fres*.4 + foam*.2, 0., .97) * smoothstep(-.05, .12, depth);
        #include <opaque_fragment>`);
  };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(WORLD, WORLD).rotateX(-Math.PI / 2), mat);
  m.position.y = WATER;
  m.receiveShadow = true;
  scene.add(m);
  return { mesh: m, update: t => { uTime.value = t; } };
}
