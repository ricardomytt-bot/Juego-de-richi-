/* Gradas de estadio y público. Cada persona del público es una de 16 personas reales del juego, fotografiada en 4 poses. */
window.STANDS = (() => {
  const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z), lin = h => new T.Color(h).convertSRGBToLinear();
  const ROWS = 11, D = .82, UP = .52, X0 = -4.1, Y0 = 1.75, LEN = 23, U = { uEx: { value: 0 }, uT: { value: 0 }, uLit: { value: 1 }, uCam: { value: V(0, 0, 0) } };
  let map = null, okT; const got = new Promise(r => { okT = r; }), tex = () => map || (map = new T.TextureLoader().load('people/publico.webp', okT, undefined, okT), map.encoding = T.sRGBEncoding, map.anisotropy = 8, map);
  const M = {}, mat = (k, o) => M[k] || (M[k] = new T.MeshStandardMaterial(o));
  const conc = () => M.conc || (M.conc = FX.patch(new T.MeshStandardMaterial({ color: lin('#9a9da3'), roughness: .9 }), {}, { key: 'concreto', color: `{vec3 a_=abs(normalize(cross(dFdx(vWP),dFdy(vWP))));vec2 c_=a_.y>.6?vWP.xz:vec2(vWP.x+vWP.z,vWP.y);float n_=texture2D(uNoise,c_*.09).r,f_=texture2D(uNoise,c_*.9).g,dr=texture2D(uNoise,vec2(c_.x*.7,c_.y*.04)).a;diffuseColor.rgb*=mix(1.,(.6+.55*n_)*(.82+.3*f_)*(1.-.35*sr(.55,.8,dr)*step(a_.y,.6)),uN);}`, normal: `if(uM>.5){vec2 c_=vWP.xz+vWP.y;normal=bumpH(-vViewPosition,normal,texture2D(uNoise,c_*1.3).g*.02*sr(60.,8.,length(vViewPosition)));}` }));
  const sheet = c => FX.patch(new T.MeshStandardMaterial({ color: lin(c), roughness: .42, metalness: .55, side: T.DoubleSide, envMapIntensity: .7 }), {}, { key: 'lamina', vh: '', color: `{float n_=texture2D(uNoise,vWP.xz*.05).r;diffuseColor.rgb*=mix(1.,.72+.45*n_,uN);}`, normal: `if(uM>.5){vec3 w_=(vec4(1.,0.,0.,0.)*viewMatrix).xyz;normal=normalize(normal+0.*w_);}`, out: `if(cameraPosition.y<vWP.y)outgoingLight-=reflectedLight.directDiffuse+reflectedLight.directSpecular;` });
  function merge(list, m) { // [geo, matriz]
    let n = 0, k = 0; list = list.map(([g, mx]) => { const q = g.index ? g.toNonIndexed() : g.clone(); mx && q.applyMatrix4(mx); n += q.attributes.position.count; return q; }); const p = new Float32Array(n * 3), r = new Float32Array(n * 3);
    for (const g of list) { p.set(g.attributes.position.array, k * 3); r.set(g.attributes.normal.array, k * 3); k += g.attributes.position.count; g.dispose(); } const o = new T.BufferGeometry(); o.setAttribute('position', new T.BufferAttribute(p, 3)); o.setAttribute('normal', new T.BufferAttribute(r, 3)); const mesh = new T.Mesh(o, m); mesh.castShadow = mesh.receiveShadow = true; return mesh;
  }
  const mx = (x, y, z, rx = 0, ry = 0, rz = 0) => new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz)).setPosition(x, y, z);
  const box = (w, h, d, x, y, z, rx, ry, rz) => [new T.BoxGeometry(w, h, d), mx(x, y, z, rx, ry, rz)];
  function rod(a, b, r, n = 5) { const A = V(...a), B = V(...b), d = B.clone().sub(A), l = d.length(); return [new T.CylinderGeometry(r, r, l, n, 1, true), new T.Matrix4().compose(A.add(B).multiplyScalar(.5), new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1))]; }
  const slope = i => [X0 + i * D, Y0 + i * UP], aisle = z => Math.abs(z) < .62 || Math.abs(Math.abs(z) - 7.6) < .55;
  // una tribuna en coordenadas locales: -x mira a la pista
  function model() {
    const c = [], s = [], w = [], y = [], g = [], l = [], b = [], xb = X0 + ROWS * D, yb = Y0 + ROWS * UP, H = 10.6;
    c.push(box(.35, Y0 + .9, LEN, X0 - 1.35, (Y0 + .9) / 2, 0), box(1.2, .25, LEN, X0 - .75, Y0 - .12, 0));
    for (let i = 0; i < ROWS; i++) { const [x, h] = slope(i); c.push(box(D, UP + .12, LEN, x + D / 2 - .2, h - UP / 2 + .06, 0)); for (const z of [-7.6, 0, 7.6]) { c.push(box(.3, UP / 2, 1.05, x - .32, h - UP * .75 + .13, z)); y.push(box(.05, .02, 1.05, x - .2, h + .125, z)); } }
    for (const z of [-LEN / 2, LEN / 2]) { const sh = new T.Shape(); sh.moveTo(X0 - 1.5, 0); sh.lineTo(X0 - 1.5, Y0 + .5); sh.lineTo(xb, yb + .5); sh.lineTo(xb, 0); g.push(); c.push([new T.ExtrudeGeometry(sh, { depth: .18, bevelEnabled: false }), mx(0, 0, z - .09)]); s.push(rod([X0 - 1.4, Y0 + 1.5, z], [xb, yb + 1.5, z], .045)); for (let k = 0; k <= 7; k++) { const u = k / 7, xx = X0 - 1.4 + (xb - X0 + 1.4) * u, yy = Y0 + .5 + (yb - Y0) * u; s.push(rod([xx, yy, z], [xx, yy + 1, z], .03, 4)); } }
    c.push(box(.3, yb + 1.1, LEN, xb + .1, (yb + 1.1) / 2, 0));
    for (let z = -LEN / 2 + .1; z <= LEN / 2; z += 1.9) s.push(rod([X0 - 1.35, Y0 + .9, z], [X0 - 1.35, Y0 + 1.45, z], .03, 4)); s.push(rod([X0 - 1.35, Y0 + 1.45, -LEN / 2], [X0 - 1.35, Y0 + 1.45, LEN / 2], .04), rod([X0 - 1.35, Y0 + 1.18, -LEN / 2], [X0 - 1.35, Y0 + 1.18, LEN / 2], .025, 4));
    // armaduras del techo
    const xf = X0 - 2.2, xr = xb + 1.1, top = x => H + (x - xr) * -.075, N = 5; for (let k = 0; k < N; k++) {
      const z = (k / (N - 1) - .5) * (LEN - .8); s.push(rod([xr, 0, z], [xr, H, z], .17, 8), rod([xr, H - 1.5, z], [xf, top(xf) - .25, z], .075, 6), rod([xr, H - .12, z], [xf, top(xf) - .12, z], .075, 6), rod([xb - .3, yb + .4, z], [xb - 2.7, top(xb - 2.7) - .55, z], .09, 6)); for (let j = 0; j < 7; j++) { const x1 = xr + (xf - xr) * j / 7, x2 = xr + (xf - xr) * (j + 1) / 7, low = x => H - 1.5 + (top(xf) - .25 - H + 1.5) * (x - xr) / (xf - xr); s.push(rod([x1, top(x1) - .12, z], [x2, low(x2), z], .035, 4)); }
    }
    for (const x of [xf + .3, (xf + xr) / 2, xr - .4]) s.push(rod([x, top(x) - .1, -LEN / 2], [x, top(x) - .1, LEN / 2], .07, 6));
    const cor = new T.PlaneGeometry(LEN + 1, xr - xf + .5, 96, 1), a = cor.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, (i % 97) % 2 ? .07 : -.03); cor.rotateX(-Math.PI / 2); cor.rotateY(Math.PI / 2); cor.computeVertexNormals(); w.push([cor, mx((xf + xr) / 2, top((xf + xr) / 2) + .08, 0, 0, 0, Math.atan(-.075))]);
    b.push(box(.12, .62, LEN + 1, xf - .06, top(xf) - .1, 0));
    for (let z = -9; z <= 9; z += 3) l.push(box(.5, .1, .9, xf + 1.3, top(xf + 1.3) - .3, z, 0, 0, .35));
    return { c, s, w, y, l, b, H, xf, top };
  }
  let mdl = null;
  const people = () => M.pp || (M.pp = (() => {
    const m = new T.MeshLambertMaterial({ map: tex(), alphaTest: .45, side: T.DoubleSide }); m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec4 inf;attribute vec3 tin;uniform float uEx,uT;uniform vec3 uCam;varying vec3 vTin;varying float vSh;float hh(float p){return fract(sin(p*127.1)*43758.5);}`).replace('#include <uv_vertex>', `
float sl=floor(uT*(.55+inf.y*.5)+inf.y*17.),r1_=hh(sl+inf.y*91.),ex=clamp(uEx+(inf.y-.5)*.5,0.,1.),up_=step(r1_,ex*.95+.06),fr=up_>.5?(hh(sl*3.1+inf.y*7.)<.62?2.:3.):(hh(sl*1.7+inf.y*5.)<.35+ex*.4?1.:0.);
/* alterna aplauso: manos juntas y separadas */
if(up_>.5&&fr<2.5&&fract(uT*2.3+inf.y*5.)<.18)fr=3.;
vec2 cell=vec2(1./16.,.25);vUv=vec2((inf.x+mix(uv.x,1.-uv.x,step(.5,inf.z)))*cell.x,1.-(fr+1.-uv.y)*cell.y);vTin=tin;vSh=inf.w;`).replace('#include <begin_vertex>', `
vec3 ip=instanceMatrix[3].xyz;vec2 dc=normalize(uCam.xz-ip.xz);float seat=(1.-up_)*(1.-step(.8,inf.y+ex*.3));
vec3 transformed=vec3(dc.y*position.x,position.y-seat*.36+up_*abs(sin(uT*(5.+inf.y*3.)+inf.y*20.))*.13*ex,-dc.x*position.x);transformed.xz+=vec2(dc.y,-dc.x)*sin(uT*1.3+inf.y*30.)*.02*position.y;`).replace('#include <beginnormal_vertex>', 'vec3 objectNormal=vec3(0.,.8,0.)+vec3(normalize(uCam.xz-instanceMatrix[3].xz),0.).xzy*.6;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTin;varying float vSh;uniform float uLit;').replace('#include <map_fragment>', `#include <map_fragment>
{vec3 c=diffuseColor.rgb;float mx_=max(c.r,max(c.g,c.b)),mn_=min(c.r,min(c.g,c.b)),sa=(mx_-mn_)/max(mx_,1e-3),blu=smoothstep(.72,.86,sa)*step(c.r,c.b)*step(c.g,c.b);diffuseColor.rgb=mix(c,vTin*(c.b*2.4),blu);float wh=smoothstep(.5,.75,mn_)*(1.-smoothstep(.05,.2,sa));diffuseColor.rgb=mix(diffuseColor.rgb,vTin*mx_*1.1,wh*.65);diffuseColor.rgb*=vSh;}`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*uLit;');
    }; m.customProgramCacheKey = () => 'publico'; return m;
  })());
  const SH = ['#a01c1c', '#b89a3a', '#2a4a86', '#d9d7d0', '#3d6b4c', '#b4632c', '#4e3f66', '#22242a', '#8d8f94', '#6d86a0', '#c9b79a', '#33373f'].map(lin);
  function crowd(list, center) { // list: [{p, sh}]
    const g = new T.PlaneGeometry(1.2, 2.4); g.translate(0, 1.16, 0); const m = new T.InstancedMesh(g, people(), list.length), o = new T.Object3D(), inf = new Float32Array(list.length * 4), tin = new Float32Array(list.length * 3);
    list.forEach((e, i) => { o.position.copy(e.p); o.updateMatrix(); m.setMatrixAt(i, o.matrix); inf.set([Math.random() * 16 | 0, Math.random(), Math.random(), e.sh], i * 4); const c = SH[Math.random() < .28 ? 0 : Math.random() * SH.length | 0]; tin.set([c.r, c.g, c.b], i * 3); });
    g.setAttribute('inf', new T.InstancedBufferAttribute(inf, 4)); g.setAttribute('tin', new T.InstancedBufferAttribute(tin, 3)); m.frustumCulled = !!center; if (center) g.boundingSphere = new T.Sphere(center.clone().setY(5), 17); m.onBeforeRender = (r, s, c) => U.uCam.value.setFromMatrixPosition(c.matrixWorld); return m;
  }
  // cada tribuna es un bloque: comparte la malla con las demás y solo se dibuja si está a la vista
  let blocks = [], geos = null;
  function build(list, K, fill) {
    mdl = mdl || model(); const G = new T.Group(), CG = new T.Group(), ppl = [], q = V(0, 0, 0), seat = [], c1 = lin(K.sea), c2 = lin('#e9edf2');
    if (!geos) { geos = {}; for (const k of ['c', 's', 'w', 'y', 'l', 'b']) { geos[k] = merge(mdl[k].map(([g, x]) => [g, x]), null).geometry; } const sp = [[new T.PlaneGeometry(.4, .46).rotateX(-Math.PI / 2), mx(0, .44, 0)], [new T.PlaneGeometry(.46, .44).rotateY(-Math.PI / 2), mx(.2, .64, 0, 0, 0, -.14)]]; for (let i = 0; i < ROWS; i++) { const [x, h] = slope(i); for (let z = -LEN / 2 + .55; z < LEN / 2 - .3; z += .56) if (!aisle(z)) for (const [g, m] of sp) seat.push([g, mx(x + .14, h + .12, z).multiply(m)]); } geos.seat = merge(seat, null).geometry; for (const k in geos) { geos[k].userData.keep = true; geos[k].boundingSphere = new T.Sphere(V(0, 5, 0), 17); } }
    { const n = geos.seat.attributes.position.count, C = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const c = ((i / 12 | 0) * 7 % 41 < 3) ? c2 : c1; C.set([c.r, c.g, c.b], i * 3); } geos.seat.setAttribute('color', new T.BufferAttribute(C, 3)); }
    const steel = mat('steel', { color: lin('#c9ced6'), roughness: .38, metalness: .8, envMapIntensity: .9 }), yel = mat('yel', { color: lin('#f2c400'), roughness: .7 }), roof = sheet(K.night ? '#5a4fa0' : '#dfe4ec'), lite = new T.MeshBasicMaterial({ color: new T.Color(0xfff3d0).multiplyScalar(K.night ? 3 : 1) }), ban = mat('ban' + K.night, K.night ? { color: 0x000000, emissive: lin('#ff2fa8'), emissiveIntensity: 1.6 } : { color: lin('#c00000'), roughness: .45 }), sm = mat('seats', { color: 0xffffff, vertexColors: true, roughness: .45, side: T.DoubleSide }), own = [];
    for (const st of list) {
      const B = new T.Group(); B.position.set(st.p.x, 0, st.p.z); B.rotation.y = st.ry; B.updateMatrixWorld(); const far = [];
      for (const [k, m, fr] of [['c', conc(), 0], ['w', roof, 0], ['b', ban, 0], ['s', steel, 1], ['seat', sm, 1], ['y', yel, 2], ['l', lite, 2]]) { const o = new T.Mesh(geos[k], m); o.castShadow = 'cws'.includes(k); o.receiveShadow = true; B.add(o); if (fr) far.push([o, fr === 1 ? 300 : 110]); } G.add(B);
      const mine = []; for (let i = 0; i < ROWS; i++) { const [x, h] = slope(i); for (let z = -LEN / 2 + .55; z < LEN / 2 - .3; z += .56) { if (aisle(z) || Math.random() >= fill) continue; mine.push({ p: V(x - .06 + Math.random() * .1, h + .12, z + (Math.random() - .5) * .14).applyMatrix4(B.matrixWorld), sh: .62 + .38 * (1 - i / ROWS) }); } }
      mine.sort(() => Math.random() - .5); ppl.push(...mine); const cr = crowd(mine, B.position); CG.add(cr); own.push({ p: B.position, far, cr, n: mine.length });
    } if (!K.solo) blocks = own; return { group: G, people: CG, ppl };
  }
  function lod(v) { for (const b of blocks) { const d = b.p.distanceTo(v); for (const [o, r] of b.far) o.visible = d < r; b.cr.count = d < 160 ? b.n : d < 420 ? b.n * .6 | 0 : b.n * .3 | 0; } }
  return { build, crowd, lod, preload: () => (tex(), got), U, get tex() { return map; } };
})();
