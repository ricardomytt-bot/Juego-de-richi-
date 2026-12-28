/* Personas: malla de una sola pieza con esqueleto, expresiones y piel, ojos, pelo y tela con materiales propios.
   Los datos vienen de MakeHuman (CC0) y se prepararon con las herramientas descritas en README.md. */
window.PEOPLE = (() => {
  const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z), S = 1.075, SC = .1 * S;
  let base = null, ready = null; const who = {}, geos = {}, mats = {}, tex = {}, loader = new T.TextureLoader();
  const u8 = b => { const s = atob(b), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer; };
  const get = n => fetch('people/' + n + '.json').then(r => { if (!r.ok) throw Error(n); return r.json(); }).then(j => { j.buf = u8(j.b); delete j.b; return j; });
  const img = (n, lin) => tex[n] || (tex[n] = new Promise(ok => { const t = loader.load('people/' + n, () => ok(t), undefined, () => ok(null)); if (!lin) t.encoding = T.sRGBEncoding; t.anisotropy = 8; }));
  const HAIR = ['lado', 'cola', 'crop', 'rapado', 'largo', 'afro'], FACES = ['m1', 'm2', 'f1', 'f2'];
  const CAST = ['diego', 'camila', 'haruto', 'giulia', 'oliver', 'max', 'lucia', 'marcus'];

  /* ---------- materiales ---------- */
  const N3 = `
float hs3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hs3(i),hs3(i+vec3(1,0,0)),f.x),mix(hs3(i+vec3(0,1,0)),hs3(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs3(i+vec3(0,0,1)),hs3(i+vec3(1,0,1)),f.x),mix(hs3(i+vec3(0,1,1)),hs3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.55+n3(p*2.1)*.3+n3(p*4.3)*.15;}
varying vec3 vRp;`, RPV = { vh: 'attribute vec3 rp;varying vec3 vRp;', vb: 'vRp=rp;' };
  // luz que atraviesa: envuelve la sombra y la tiñe de rojo, como la sangre bajo la piel
  const SSS = `
#if NUM_DIR_LIGHTS > 0
{vec3 L_=directionalLights[0].direction;float d_=dot(normal,L_),w_=max(0.,(d_+.42)/1.42)-max(0.,d_);vec3 V_=normalize(vViewPosition);float b_=pow(max(0.,dot(V_,-normalize(L_+normal*.35))),3.)*thin_;
outgoingLight+=uSkin*directionalLights[0].color*diffuseColor.rgb*(w_*vec3(.34,.10,.06)+b_*vec3(.7,.16,.09)+pow(1.-max(0.,dot(normal,V_)),3.)*vec3(.10,.07,.06));}
#endif
`;
  const mk = (o, p) => FX.patch(new T.MeshStandardMaterial(Object.assign({ skinning: true, envMapIntensity: .95 }, o)), {}, p);
  function skinMat(map, tint, beard, hair, old, head, style, fem) {
    const u = { uBeard: { value: beard }, uHc: { value: new T.Color(hair).convertSRGBToLinear() }, uOld: { value: old }, uFem: { value: fem ? 1 : 0 }, uFade: { value: (HAIR3D.S[style] || {}).fade || 0 } };
    return mk({ map, color: new T.Color(...tint), roughness: .56, morphTargets: head }, Object.assign({}, RPV, { key: 'piel' + head, uni: u, fh: 'uniform float uBeard,uOld,uFem,uFade;uniform vec3 uHc;' + N3 + HAIR3D.SCALP,
      color: `float thin_=0.,sk_=0.;` + (head ? `
vec3 r_=vRp;thin_=sr(.72,.86,abs(r_.x))*step(6.6,r_.y)*(1.-step(7.6,r_.y))+sr(.16,.0,abs(r_.x))*sr(1.45,1.62,r_.z)*.35;
float lip=sr(.35,.27,length((r_-vec3(0.,6.65,1.5))*vec3(1.15,3.,.25)));
float jaw=sr(6.86,6.58,r_.y+abs(r_.x)*-.32+n3(r_*9.)*.12)*sr(6.0,6.2,r_.y-abs(r_.x)*.35)*sr(.1,.5,r_.z)*(1.-sr(.36,.3,length((r_-vec3(0.,6.65,1.5))*vec3(1.1,2.7,.25))));
float mus=sr(.1,.03,abs(r_.y-6.815+abs(r_.x)*.36))*sr(.4,.24,abs(r_.x))*.9*step(1.,r_.z);
float str_=mix(n3(vec3(r_.x*70.,r_.y*17.,r_.z*70.)),.62,sr(.004,.014,length(fwidth(r_)))),bd_=uBeard*clamp(max(jaw,mus),0.,1.);
float bs_=uBeard>.9?1.:.45;vec3 q0=diffuseColor.rgb;float fl=fb(r_*2.3)-.5;diffuseColor.rgb*=1.+uSkin*vec3(.05,-.12,-.12)*fl;
diffuseColor.rgb=mix(diffuseColor.rgb,q0*vec3(1.16,.86,.84),uSkin*(.55*sr(.42,.1,length((abs(r_.x)-.55)*vec2(1.,0.)+vec2(0.,r_.y-6.95)))*step(.6,r_.z)+.5*sr(.2,.05,length(r_.xy-vec2(0.,6.95)))*step(1.4,r_.z)));
diffuseColor.rgb=mix(diffuseColor.rgb,uHc*(.35+.9*str_),bs_*bd_*sr(.12,.55,str_*1.1+bd_*.25-.1));
/* raíz del pelo pintada en el cuero cabelludo: el borde sale suave, sin línea de corte */
{float sc_=scalp(r_,uFem)+(n3(r_*vec3(26.,14.,26.))-.5)*.09,k_=sr(-.03,.16,sc_);sk_=k_*uHair;float ro_=mix(n3(vec3(r_.x*85.,r_.y*34.,r_.z*85.)),.6,sr(.004,.014,length(fwidth(r_))));diffuseColor.rgb=mix(diffuseColor.rgb,uHc*(.4+.5*ro_),uHair*k_*mix(.5+.45*ro_,.86,k_*k_));}
/* labios y cuenca de los ojos con más color */
diffuseColor.rgb=mix(diffuseColor.rgb,q0*mix(vec3(1.,.72,.70),vec3(1.02,.60,.60),uFem),lip*.55*uSkin);diffuseColor.rgb*=mix(vec3(1.),vec3(.80,.72,.72),uSkin*sr(.22,.08,length(vec2((abs(r_.x)-.31)*.75,r_.y-7.23)))*step(1.,r_.z)*.6);` : `diffuseColor.rgb*=1.+uSkin*vec3(.06,-.1,-.1)*(fb(vRp*3.)-.5);`),
      rough: head ? `float oil=sr(.45,.1,abs(vRp.x))*step(1.,vRp.z)*sr(6.95,7.25,vRp.y);roughnessFactor=mix(.6,mix(.62,.50,oil)-lip*.2+(n3(vRp*46.)-.5)*.08+bd_*.25,uSkin);` : `roughnessFactor=mix(.6,.5+(n3(vRp*30.)-.5)*.16,uSkin);`,
      normal: `if(uSkin>.5){float ds=length(vViewPosition);float po=(n3(vRp*62.)*.6+n3(vRp*31.)*.4)*.42*${head ? '(1.-lip*.6)' : '1.'}*.0011*sr(4.5,.8,ds);${head ? 'po+=n3(vec3(vRp.x*7.,vRp.y*42.,vRp.z*7.))*lip*.0016*sr(3.,.7,ds);po+=bd_*str_*.0024*sr(4.,.8,ds);po-=uOld*.0036*(sr(.55,.9,n3(vec3(vRp.x*1.6,vRp.y*17.,2.)))*sr(7.62,7.75,vRp.y)*sr(8.1,7.9,vRp.y)*step(.9,vRp.z)+sr(.5,.85,n3(vec3(vRp.x*6.,vRp.y*22.+abs(vRp.x)*9.,5.)))*sr(.62,.72,abs(vRp.x))*sr(.95,.85,abs(vRp.x))*sr(.3,.1,abs(vRp.y-7.27)));' : ''}normal=bumpH(-vViewPosition,normal,po);}`,
      out: SSS + 'outgoingLight*=1.-.62*sk_;' }));
  }
  const suitMat = (a, b, old) => mk({ color: new T.Color(a).convertSRGBToLinear(), roughness: .78 }, Object.assign({}, RPV, { key: 'mono', uni: { uB: { value: new T.Color(b).convertSRGBToLinear() } }, fh: 'uniform vec3 uB;' + N3 + `
float seam(float d){float w=fwidth(d);return sr(.035+w,.012,abs(d))*min(1.,.03/max(w,.03));}
float fold(vec3 q,vec4 m){float al=(abs(q.x)-1.9)*.72+(5.2-q.y)*.69;vec3 a=vec3(q.x*.8,q.y*2.6+q.z*.9,q.z*.8)+n3(q*.7)*1.2,b=vec3(al*3.4,q.z*.9,q.y*.4)+3.;float w1=n3(a)*.66+n3(a*2.1)*.34,w2=n3(b)*.7+n3(b*2.1)*.3;return ((1.-abs(w1*2.-1.))*m.x+(1.-abs(w2*2.-1.))*m.y+n3(q*vec3(2.2,.7,2.2)+7.)*m.z)*.75;}
vec3 bumpD(vec3 P,vec3 n,float hx,float hy){vec3 a=dFdx(P),b=dFdy(P),x=cross(b,n),y=cross(n,a);float d=dot(a,x);return normalize(abs(d)*n-sign(d)*(hx*x+hy*y));}`,
    color: `vec3 r_=vRp;float ax=abs(r_.x),arm=sr(1.55,1.7,ax)*step(1.5,r_.y),leg=1.-sr(-.35,-.2,r_.y),tor=(1.-arm)*(1.-leg),fr=step(0.,r_.z-.05);
float wv=sr(.0,.02,ax*.0+1.);vec3 dk=vec3(.012,.013,.017);
float along=(ax-1.9)*.72+(5.2-r_.y)*.69;
float st1=tor*sr(.02,.0,abs(abs(r_.y-4.62-ax*.18)-.30)-.16),st2=arm*sr(.02,0.,abs(along-1.1)-.24),sd=tor*sr(.02,0.,abs(ax-1.42+(r_.y-2.)*-.03)-.12)*step(.95,r_.y)*(1.-st1),lg=leg*sr(.02,0.,.16-abs(r_.z-.12))*0.;
float lgS=leg*sr(.0,.03,.17-abs(r_.z-.10+r_.y*.012))*sr(1.3,1.36,ax);
float blt=sr(.02,0.,abs(r_.y-1.06)-.17)*(1.-arm),shy=sr(.02,0.,abs(ax-.98)-.27)*step(5.05,r_.y)*(1.-arm),col=step(5.62,r_.y-ax*.12)*step(ax,1.),cuf=sr(4.02,4.06,ax),ank=1.-step(-6.95,r_.y);
vec3 cc=diffuseColor.rgb;cc=mix(cc,uB,clamp(st1+st2+sd+lgS,0.,1.));cc=mix(cc,dk,clamp(blt+shy*.0,0.,1.));cc=mix(cc,mix(uB,dk,.0),shy);cc=mix(cc,dk,clamp(col+cuf*.85+ank,0.,1.));
float zip=fr*tor*sr(.035,.02,ax);cc=mix(cc,dk,zip*.8);
/* parches de patrocinador */
float pt=0.;vec3 pc=vec3(.86);
vec2 p1=vec2(r_.x-.62,r_.y-5.35)/vec2(.34,.15),p2=vec2(r_.x+.62,r_.y-5.35)/vec2(.34,.15),p3=vec2(r_.x,r_.y-1.06)/vec2(.62,.1);
vec2 pp=r_.x>0.?p1:p2;float in1=fr*tor*step(max(abs(pp.x),abs(pp.y)),1.);float bars=step(.25,fract(pp.x*2.6+pp.y*.35))*step(abs(pp.y),.55)*step(abs(pp.x),.82);
cc=mix(cc,mix(vec3(.82),dk,bars),in1);float in3=fr*step(abs(p3.x),1.)*step(abs(p3.y),.7)*step(.3,fract(p3.x*4.+.1));cc=mix(cc,vec3(.75),in3*(1.-arm));
float sm=max(max(seam(ax-1.62+(r_.y-5.4)*.12)*step(2.8,r_.y)*(1.-arm),fr*tor*seam(ax-.07)),max(seam(r_.y-1.25)*(1.-arm),seam(r_.y-.88)*(1.-arm)));sm=max(sm,seam(r_.y-4.12-ax*.18)*tor);
diffuseColor.rgb=cc*mix(1.,(.82+.3*fb(r_*1.7))*(1.-.45*sm),uCloth);`,
    rough: `roughnessFactor=mix(.65,.72+.16*n3(vRp*9.),uCloth);`,
    normal: `if(uCloth>.5){vec3 q=vRp;float ds=length(vViewPosition);
/* pliegues: estirados alrededor de codos, rodillas y cintura */
float el=sr(1.1,.0,abs(along-1.75))*arm,kn=sr(1.5,.1,abs(q.y+3.1))*leg,wa=sr(1.,.1,abs(q.y-1.45))*(1.-arm)*(1.-leg),cr=sr(1.1,.1,abs(q.y+.2)),an=sr(1.5,.2,abs(q.y+6.6)),sh=sr(.9,.1,abs(ax-1.75))*step(4.,q.y);
vec4 mk_=vec4(kn*.030+wa*.024+cr*.022+an*.036,el*.03+sh*.018,.012,0.);vec3 qx=dFdx(q),qy=dFdy(q);float px_=max(length(qx),length(qy));mk_*=sr(.16,.03,px_);
float h0=fold(q,mk_),hx=fold(q+qx,mk_)-h0,hy=fold(q+qy,mk_)-h0;
normal=bumpD(-vViewPosition,normal,hx,hy);}`,
    out: `outgoingLight+=uCloth*diffuseColor.rgb*pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.5)*.22;` }));
  const plain = (o, x) => mk(Object.assign({ roughness: .6 }, o), Object.assign({ key: 'ropa' }, x || {}));
  const eyeMat = map => { const m = new T.MeshPhysicalMaterial({ map, skinning: true, envMapIntensity: .8, roughness: .35, clearcoat: 1, clearcoatRoughness: .02 }); return FX.patch(m, {}, { key: 'ojo', color: `diffuseColor.rgb=mix(diffuseColor.rgb,pow(diffuseColor.rgb,vec3(.92))*vec3(1.02,.97,.95),uEye);`, rough: `roughnessFactor=mix(.6,.22,uEye);`,
    out: `if(uEye>.5){vec3 V_=normalize(vViewPosition);vec3 up_=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);outgoingLight*=mix(1.,.62,sr(.12,.75,dot(normal,up_)));vec3 rr=reflect(-V_,normal),k1=normalize(up_*.55+vec3(.35,0.,.75));outgoingLight+=vec3(1.7)*sr(.972,.985,dot(rr,k1));}` }); };
  const cut = (map, c, a) => mk({ map, color: new T.Color(c).convertSRGBToLinear(), transparent: true, depthWrite: false, side: T.DoubleSide, morphTargets: true, roughness: .8, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -2500 }, { key: 'pest', alpha: 'diffuseColor.a', color: `diffuseColor.a=sr(.05,.95,diffuseColor.a)*.9;` });

  /* ---------- mallas ---------- */
  function geom(id, part) {
    const k = id + '/' + part; if (geos[k]) return geos[k]; const p = who[id], d = p.h.g[part]; if (!d) return null; const t = base.t[d.t], B = base.buf, P = p.buf, ps = base.ps, g = new T.BufferGeometry();
    const f3 = (b, [o, n], s) => { const a = new Int16Array(b, o, n), r = new Float32Array(n); for (let i = 0; i < n; i++) r[i] = a[i] / s; return r; };
    g.setAttribute('position', new T.BufferAttribute(f3(P, d.p, ps), 3)); const nr = new Int8Array(P, d.n[0], d.n[1]), nf = new Float32Array(nr.length); for (let i = 0; i < nr.length; i++) nf[i] = nr[i] / 127; g.setAttribute('normal', new T.BufferAttribute(nf, 3));
    const uv = new Uint16Array(B, t.uv[0], t.uv[1]), uf = new Float32Array(uv.length); for (let i = 0; i < uv.length; i++) uf[i] = uv[i] / 65535; g.setAttribute('uv', new T.BufferAttribute(uf, 2));
    g.setAttribute('skinIndex', new T.BufferAttribute(new Uint8Array(B, t.si[0], t.si[1]), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(new Uint8Array(B, t.sw[0], t.sw[1]), 4, true)); g.setIndex(new T.BufferAttribute(new Uint16Array(B, t.i[0], t.i[1]), 1));
    if (d.rp) g.setAttribute('rp', new T.BufferAttribute(f3(P, d.rp, ps), 3)); else if (t.rp) g.setAttribute('rp', new T.BufferAttribute(f3(B, t.rp, ps), 3));
    if (d.m) { const n = t.n, l = []; g.userData.mk = []; for (const m of ['blink', 'open', 'smile', 'oo', 'brow', 'sad']) { const a = new Float32Array(n * 3); if (d.m[m]) { const ix = new Uint16Array(P, ...d.m[m][0]), v = new Int16Array(P, ...d.m[m][1]); for (let i = 0; i < ix.length; i++) for (let c = 0; c < 3; c++) a[ix[i] * 3 + c] = v[i * 3 + c] / (ps * 4); } g.userData.mk.push(m); l.push(new T.BufferAttribute(a, 3)); } g.morphAttributes.position = l; g.morphTargetsRelative = true; }
    g.computeBoundingSphere(); g.boundingSphere.radius = 14; return geos[k] = g;
  }
  // cuello del traje: banda lisa que rodea la garganta
  function collarGeo(g, J) {
    const P = g.attributes.position, R = g.attributes.rp, N = 48, lo = [], hi = [], pos = [], id = []; let yl = 0, yh = 0, nl = 0, nh = 0, cz = 0, n = 0;
    for (let i = 0; i < P.count; i++) { const y = R.getY(i); if (y < 5.75) { yl += P.getY(i); nl++; } if (y > 5.95 && y < 6.1 && R.getZ(i) < .95) { yh += P.getY(i); nh++; } if (y < 6.05) { cz += P.getZ(i); n++; } } yl = yl / nl - .10; yh = yh / nh - .02; cz /= n;
    const ring = (a, b) => { const r = new Float32Array(N); for (let i = 0; i < P.count; i++) { const y = P.getY(i); if (y < a || y > b) continue; const x = P.getX(i), z = P.getZ(i) - cz, d = Math.hypot(x, z); if (d > .95) continue; const k = (Math.atan2(x, z) / 6.28318 + 1) % 1 * N | 0; for (const j of [k - 1, k, k + 1]) r[(j + N) % N] = Math.max(r[(j + N) % N], d); } let m = 0, c = 0; for (const v of r) if (v) { m += v; c++; } m /= c || 1; for (let i = 0; i < N; i++) if (!r[i]) r[i] = m; for (let t = 0; t < 3; t++) { const q = r.slice(); for (let i = 0; i < N; i++) r[i] = Math.max(q[i], (q[(i + N - 1) % N] + q[i] + q[(i + 1) % N]) / 3); } return r; };
    const A = ring(yl, yl + .28), B = ring(yh - .22, yh + .06), prof = [[-.05, .10], [.25, .075], [.55, .06], [.9, .06], [1, .045], [.98, .0], [.7, -.02]];
    prof.forEach(([t, o]) => { for (let i = 0; i <= N; i++) { const a = (i + .5) / N * 6.28318, k = i % N, front = Math.max(0, Math.cos(a)), r = A[k] + (B[k] - A[k]) * Math.max(0, Math.min(1, t)) + o; pos.push(Math.sin(a) * r - J[0], yl + (yh - yl) * t - front * .10 * t - J[1], Math.cos(a) * r + cz - J[2]); } });
    for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; id.push(a, a + 1, b, b, a + 1, b + 1); }
    const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); o.setIndex(id); o.computeVertexNormals(); return o;
  }
  const memo = (k, f) => mats[k] || (mats[k] = f());
  // c = [nombre, país, bandera, traje, franja, piel, pelo, peinado, ojos, barba]
  function make(id, c, opt = {}) {
    const p = who[id]; if (!base || !p) return null; const h = p.h, g = new T.Group(), rig = new T.Group(), bones = base.bones.map(n => { const b = new T.Bone(); b.name = n; return b; }), J = h.j, me = FACES.includes(id);
    base.par.forEach((q, i) => { bones[i].position.set(J[i][0] - (q < 0 ? 0 : J[q][0]), J[i][1] - (q < 0 ? 0 : J[q][1]), J[i][2] - (q < 0 ? 0 : J[q][2])); if (q >= 0) bones[q].add(bones[i]); });
    bones[0].updateMatrixWorld(true); const sk = new T.Skeleton(bones), parts = []; rig.add(bones[0]); rig.scale.setScalar(SC); rig.position.y = -h.y * SC; g.add(rig);
    const X = p.x, beard = c[9] ? 1 : id === 'diego' || id === 'max' ? .42 : 0, hc = c[6];
    const hue = me ? tintFor(c[5], h.skin) : h.tint, tk = hue.join(), put = (part, m) => { const ge = geom(id, part); if (!ge || !m) return; const o = new T.SkinnedMesh(ge, m); o.frustumCulled = false; o.bind(sk, new T.Matrix4()); if (ge.morphAttributes.position) { o.morphTargetInfluences = [0, 0, 0, 0, 0, 0]; o.userData.mf = true; } o.castShadow = part !== 'lash' && part !== 'brow' && part !== 'eyes'; o.receiveShadow = part !== 'eyes'; rig.add(o); parts.push(o); return o; };
    const style = styleOf(id, c, h), fem = h.sex === 'female';
    put('head', memo('sk' + id + tk + beard + hc + style, () => skinMat(X.skin, hue, beard, hc, h.old, true, style, fem))); put('limb', memo('li' + id + tk, () => skinMat(X.limb, hue, 0, hc, 0, false)));
    put('suit', memo('su' + c[3] + c[4], () => suitMat(c[3], c[4]))); put('collar', mats['su' + c[3] + c[4]]); put('shoes', memo('sh' + h.shoes, () => plain({ map: X.shoes, roughness: .5, color: 0xffffff })));
    const crew = opt.crew; if (!crew) { put('eyes', memo('ey' + X.eyeOf(c), () => eyeMat(X.eye[X.eyeOf(c)]))); put('teeth', memo('te', () => plain({ map: X.teeth, roughness: .28, color: 0xe9e2d6, morphTargets: true, side: T.DoubleSide }, { key: 'diente' })));
    put('brow', memo('br' + h.brow + hc, () => cut(X.brow, dark(hc)))); put('lash', memo('la' + h.lash, () => cut(X.lash, 0x0a0706))); }
    if (crew) helmet(geom(id, 'head'), J[4], bones[4], c); else { const q = FX.level === 'high' ? 1 : FX.level === 'med' ? .62 : .4, k = id + '/pelo/' + style + q, ge = geos[k] || (geos[k] = HAIR3D.build(geom(id, 'head'), J[4], style, q, fem)), m = HAIR3D.material(light(hc), style), o = new T.Mesh(ge, m); o.customDepthMaterial = m.userData.depth; o.castShadow = o.receiveShadow = true; o.frustumCulled = false; bones[4].add(o); }
    if (h.g.suit) { const k = id + '/cuello', ge = geos[k] || (geos[k] = collarGeo(geom(id, 'head'), J[3])), o = new T.Mesh(ge, memo('cuello', () => FX.patch(new T.MeshStandardMaterial({ color: 0x020203, roughness: .82, side: T.DoubleSide }), {}, { key: 'cuello' }))); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; bones[3].add(o); }
    for (const n in h.g) if (n.startsWith('fit_')) put(n, memo(n, () => plain({ map: X.fit[n], normalMap: X.fitN[n] || null, roughness: .85, color: 0xffffff, side: T.DoubleSide }, { key: 'ropa' + !!X.fitN[n] })));
    const H = {}; base.bones.forEach((n, i) => { H[n] = bones[i]; }); g.human = driver(g, H, J, parts, h, id); g.arms = []; g.head = H.head; g.human.act(0, Math.random() * 9, {}); return g;
  }
  // casco de mecánico: cáscara, visera oscura y franja, a la medida de cada cabeza
  function helmet(ge, j, bone, c) {
    const P = ge.attributes.position; let top = -99, x = 0, z0 = 9, z1 = -9; for (let i = 0; i < P.count; i++) top = Math.max(top, P.getY(i)); for (let i = 0; i < P.count; i++) if (P.getY(i) > top - 1.3) { x = Math.max(x, Math.abs(P.getX(i))); z0 = Math.min(z0, P.getZ(i)); z1 = Math.max(z1, P.getZ(i)); }
    const r = [x * 1.26, 1.42, (z1 - z0) / 2 * 1.22], M = (k, m, y0, y1, a, w, o) => { const g = geos[k] || (geos[k] = new T.SphereGeometry(1, 32, 20, a, w, y0, y1 - y0)), q = new T.Mesh(g, m); q.scale.set(r[0] * o, r[1] * o, r[2] * o); q.position.set(-j[0], top - 1.2 - j[1], (z0 + z1) / 2 - j[2]); q.castShadow = true; q.frustumCulled = false; bone.add(q); };
    const mt = (k, col, ro, me = 0) => memo(k + col, () => FX.patch(new T.MeshStandardMaterial({ color: new T.Color(col).convertSRGBToLinear(), roughness: ro, metalness: me, side: T.DoubleSide }), {}, { key: 'casco' }));
    M('cas', mt('ca', c[4], .28), 0, 2.62, 0, 6.2832, 1); M('vis', mt('vi', 0x05080d, .08, .3), 1.16, 1.86, .28, 2.58, 1.022); M('fra', mt('fr', 0xe9edf2, .4), .55, .72, 0, 6.2832, 1.008); M('bor', mt('bo', 0x101114, .7), 2.5, 2.66, 0, 6.2832, 1.02);
  }
  const dark = c => '#' + new T.Color(c).lerp(new T.Color(0x0c0806), .45).getHexString(), light = c => { const k = new T.Color(c), l_ = (k.r + k.g + k.b) / 3; k.lerp(new T.Color(l_, l_, l_), .22).multiplyScalar(1.3); const mx = Math.max(k.r, k.g, k.b); if (mx > .62) k.multiplyScalar(.62 / mx); k.r = Math.min(1, k.r + .04); k.g = Math.min(1, k.g + .035); k.b = Math.min(1, k.b + .03); return '#' + k.getHexString(); };
  const styleOf = (id, c, h) => FACES.includes(id) ? HAIR[c[7]] || 'lado' : id === 'marcus' ? 'rapado' : HAIR3D.MAP[h.hair] || 'lado';
  const AVG = {}; function tintFor(c, sk) { const t = new T.Color(c).convertSRGBToLinear(), a = AVG[sk] || [.62, .36, .24]; return [t.r / a[0], t.g / a[1], t.b / a[2]].map(v => Math.max(.05, Math.min(2.4, v))); }
  function average(t, k) { try { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), i = t.image; x.drawImage(i, i.width * .55, i.height * .4, i.width * .1, i.height * .06, 0, 0, 32, 32); const d = x.getImageData(0, 0, 32, 32).data, s = [0, 0, 0]; for (let q = 0; q < d.length; q += 4) for (let j = 0; j < 3; j++) s[j] += d[q + j]; AVG[k] = s.map(v => Math.pow(v / 1024 / 255, 2.2)); } catch (e) { } }

  /* ---------- esqueleto: se le dice a cada hueso hacia dónde apuntar ---------- */
  const q1 = new T.Quaternion(), q2 = new T.Quaternion(), e1 = new T.Euler(), v1 = V(0, 0, 0), YAX = V(0, 1, 0);
  function driver(g, H, J, parts, info, id) {
    const ix = n => base.bones.indexOf(n), dir = (a, b) => V(J[ix(b)][0] - J[ix(a)][0], J[ix(b)][1] - J[ix(a)][1], J[ix(b)][2] - J[ix(a)][2]).normalize(), R = {}, W = {}, seed = id.length * 1.7 + id.charCodeAt(0), fem = info.sex === 'female';
    for (const s of ['L', 'R']) { R['arm' + s] = dir('arm' + s, 'fore' + s); R['fore' + s] = dir('fore' + s, 'hand' + s); R['leg' + s] = dir('leg' + s, 'shin' + s); R['shin' + s] = dir('shin' + s, 'foot' + s); }
    const cur = {}, mf = { blink: 0, open: 0, smile: 0, oo: 0, brow: 0, sad: 0 }; let nextBlink = 1 + Math.random() * 3, bl = 0, look = [0, 0], nl = 0;
    const world = (n, q) => { W[n] = q.clone(); const p = base.par[ix(n)], pn = p < 0 ? null : base.bones[p]; H[n].quaternion.copy(pn && W[pn] ? q1.copy(W[pn]).invert().multiply(q) : q); };
    const eul = (x, y, z) => new T.Quaternion().setFromEuler(e1.set(x, y, z));
    const smooth = (k, v, r) => { const o = cur[k] || (cur[k] = v.slice()); for (let i = 0; i < v.length; i++) o[i] += (v[i] - o[i]) * r; return o; };
    const aim = (n, d, body, twist) => { v1.set(d[0], d[1], d[2]).normalize(); const q = new T.Quaternion().setFromUnitVectors(R[n], v1); if (twist) q.premultiply(q2.setFromAxisAngle(v1, twist)); return body ? body.clone().multiply(q) : q; };
    return { mf, H, W, act(dt, t, o) {
      const r = dt ? 1 - Math.exp(-dt * 7) : 1, live = FX.on.face, T_ = live ? t + seed : seed, br = Math.sin(T_ * 1.5) * (live ? 1 : 0), sway = Math.sin(T_ * .55) * (live ? 1 : 0), talk = o.talk && live, sp = o.speak, party = o.party, sad = o.sad;
      const wk = o.work, wl = wk ? smooth('wk', [wk.crouch, wk.lean], dt ? Math.min(1, dt * 9) : 1) : null, th = wl ? wl[0] * 1.25 : 0; const hipY = sway * (wk ? .01 : .05), lean = (wk ? wl[1] * .55 : 0) + (sad ? .10 : .015) + (sp ? .02 : 0);
      const hip = eul(0, hipY, sway * .025), sp1 = eul(lean + br * .006, hipY * .4, -sway * .02), ch = eul(lean * 1.4 - br * .012, -hipY * .3 + (sp ? Math.sin(T_ * 1.1) * .06 : 0), -sway * .03);
      world('hips', hip); world('spine', sp1); world('chest', ch); H.hips.position.set(J[0][0] + sway * .14, J[0][1] + (party ? Math.abs(Math.sin(t * 5)) * .25 : 0) - (wk ? (J[0][1] - J[ix('footL')][1]) * (1 - Math.cos(th)) : 0), J[0][2]);
      if ((nl -= dt) < 0) { nl = 1.2 + Math.random() * 2.6; look = [(Math.random() - .5) * .16, (Math.random() - .5) * .07]; }
      const hd = smooth('hd', [sad ? .34 : party ? -.16 : .02 + look[1] + (talk ? Math.sin(T_ * 5.3) * .035 : 0), look[0] + (o.turn || 0), Math.sin(T_ * .7) * .02 + (talk ? Math.sin(T_ * 2.3) * .04 : 0)], live ? r * .6 : 1);
      world('neck', eul(hd[0] * .45, hd[1] * .4, hd[2] * .4)); world('head', eul(hd[0], hd[1], hd[2])); world('jaw', W.head);
      for (const s of ['L', 'R']) {
        const k = s === 'L' ? 1 : -1, w = Math.sin(T_ * 2.1 + k) * .08, w2 = Math.sin(T_ * 3.3 + k * 1.3) * .1; let u = [.20 * k, -1, -.05 + br * .01], f = [.08 * k, -1, .26 + br * .02], hx = 0, cu = .32, tw = 0;
        if (wk) { [u, f] = wk['arm' + s]; cu = 1.05; } else if (party) { u = [.42 * k, .9, .18 + w * .4]; f = [.12 * k + w * .5, 1, .1]; cu = o.cup ? .75 : 1.25; } else if (sp) { if (k === (o.hand || 1) || o.both) { u = [.24 * k, -1, .2 + w]; f = [(.12 + w2) * k, .28 + w * 2., 1]; cu = .28 + w2; hx = -.15; tw = k * .5; } else { u = [.2 * k, -1, .02]; f = [.02 * k, -.75, .55 + w * .5]; } } else if (sad) { u = [.13 * k, -1, .06]; f = [.04 * k, -1, .22]; cu = .5; } else if (o.pose === 'cross') { u = [.18 * k, -1, .28]; f = [-.95 * k, .12 + .08 * k, .55]; cu = .4; } else if (o.pose === 'hips') { u = [.62 * k, -.85, -.18]; f = [-.72 * k, -.55, .42]; cu = .7; }
        const U_ = smooth('u' + s, u, r), F = smooth('f' + s, f, r), Z = smooth('z' + s, [hx, cu, tw, party ? .22 : 0], r);
        world('clav' + s, ch.clone().multiply(eul(0, 0, k * Z[3])));
        world('arm' + s, aim('arm' + s, U_, ch)); const fq = aim('fore' + s, F, ch, Z[2]); world('fore' + s, fq); world('hand' + s, fq.clone().multiply(eul(Z[0], 0, 0)));
        const ax = v1.set(J[ix('fing' + s)][0] - J[ix('hand' + s)][0], J[ix('fing' + s)][1] - J[ix('hand' + s)][1], J[ix('fing' + s)][2] - J[ix('hand' + s)][2]).normalize().clone().cross(V(k * .75, .62, .2)).normalize();
        H['fing' + s].quaternion.setFromAxisAngle(ax, -Z[1] * .8 * 1); H['tip' + s].quaternion.setFromAxisAngle(ax, -Z[1] * 1.0); H['thum' + s].quaternion.setFromAxisAngle(ax, -Z[1] * .35);
        const kn = party ? Math.abs(Math.sin(t * 5)) * .08 : 0; const lx = (fem ? .045 : .075) * k - sway * .03; if (wk) { const sd = k * .45 * Math.sin(th); world('leg' + s, aim('leg' + s, [lx + sd, -Math.cos(th), Math.sin(th)])); world('shin' + s, aim('shin' + s, [lx * .6 - sd * .4, -Math.cos(th), -Math.sin(th)])); } else { world('leg' + s, aim('leg' + s, [lx, -1, .03 + kn])); world('shin' + s, aim('shin' + s, [lx * .6, -1, -.03 - kn])); } world('foot' + s, eul(0, k * .22, 0));
      }
      if (live) { nextBlink -= dt; if (nextBlink < 0) { bl = .16; nextBlink = 1.6 + Math.random() * 3.6; } bl = Math.max(0, bl - dt); const b = bl > 0 ? Math.sin((.16 - bl) / .16 * Math.PI) : 0; const sy = talk ? Math.max(0, Math.sin(T_ * 17) * .5 + Math.sin(T_ * 11.3) * .35 + .25) : 0, oo = talk ? Math.max(0, Math.sin(T_ * 7.1)) * .6 : 0, L = (n, v, k) => { mf[n] += (v - mf[n]) * (dt ? 1 - Math.exp(-dt * k) : 1); };
        mf.blink = Math.max(b, sad ? .18 : 0); L('open', party ? .75 : sy * .62 * (1 - oo * .5), 26); L('oo', oo, 14); L('smile', party ? 1 : sad ? 0 : o.smile !== undefined ? o.smile : talk ? .22 : .16, 5); L('brow', party ? .7 : talk ? Math.max(0, Math.sin(T_ * 1.9)) * .6 : .05, 6); L('sad', sad ? .95 : 0, 4); } else for (const n in mf) mf[n] = 0;
      const a = [mf.blink, mf.open, mf.smile, mf.oo, mf.brow, mf.sad]; for (const m of parts) if (m.userData.mf) for (let i = 0; i < 6; i++) m.morphTargetInfluences[i] = a[i];
    } };
  }

  /* ---------- carga ---------- */
  const EYES = { [0x2a1a10]: 'darkbrown', [0x2f6fb8]: 'blue', [0x3f8a4a]: 'green', [0x6a7078]: 'grey' }, OWN = { oliver: 'blue', max: 'blue', giulia: 'green' };
  function need(id, c) {
    if (!base) ready = ready || get('base').then(b => { base = b; }); 
    return (ready || Promise.resolve()).then(() => who[id] || (who[id + '?'] = who[id + '?'] || get(id).then(j => (who[id + '!'] = j)))).then(async () => {
      const j = who[id] || who[id + '!'], h = j.h, X = j.x || (j.x = { hair: {}, eye: {}, fit: {}, fitN: {}, eyeOf: c => OWN[id] || EYES[c[8]] || 'darkbrown' }), e = X.eyeOf(c || []), L = [];
      const w = (n, f, lin) => L.push(img(n, lin).then(f)); w('sk_' + h.skin + '.jpg', t => { X.skin = t; t && !AVG[h.skin] && average(t, h.skin); }); w('li_' + h.skin + '.jpg', t => X.limb = t); w('of_' + h.shoes + '.jpg', t => X.shoes = t); w('teeth.webp', t => X.teeth = t); w('br_' + h.brow + '.webp', t => X.brow = t); w('la_' + h.lash + '.webp', t => X.lash = t); w('ey_' + e + '.jpg', t => X.eye[e] = t);
      for (const n in h.g) if (n.startsWith('fit_')) { w('of_' + n.slice(4) + '.jpg', t => X.fit[n] = t); if (n.includes('double')) w('of_' + n.slice(4) + '_n.jpg', t => X.fitN[n] = t, true); }
      await Promise.all(L); who[id] = j;
    });
  }
  const has = (id, c) => { const w = who[id]; if (!base || !w) return false; return FACES.includes(id) ? w.x.eyeOf(c) in w.x.eye : true; };
  return { make, need, has, height: id => { const h = who[id].h; return (h.j[4][1] - h.y + 2) * SC; }, CAST, FACES, get base() { return base; } };
})();
