// Render: escenarios (cielo, sol, niebla, reflejos), bloom, revelado de tinta y calidad adaptable.
import * as T from '../vendor/three.module.min.js';
import { EffectComposer } from '../vendor/pp/EffectComposer.js';
import { RenderPass } from '../vendor/pp/RenderPass.js';
import { ShaderPass } from '../vendor/pp/ShaderPass.js';
import { UnrealBloomPass } from '../vendor/pp/UnrealBloomPass.js';
import { G, GL } from './kit.js';
export const isTouch = matchMedia('(pointer:coarse)').matches;
const QP = new URLSearchParams(location.search);
export const Q = { level: QP.get('q') || (isTouch ? 'med' : 'high'), auto: !QP.get('q') };
const TIER = { low: { dpr: 1, sh: 1024, ms: 0, bloom: 0, grass: .4 }, med: { dpr: 1.6, sh: 1536, ms: 4, bloom: 1, grass: .7 }, high: { dpr: 2, sh: 2048, ms: 4, bloom: 1, grass: 1 } };
export const tier = () => TIER[Q.level] || TIER.med;

export const renderer = new T.WebGLRenderer({ canvas: document.getElementById('cv'), antialias: false, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.toneMapping = T.NoToneMapping; renderer.info.autoReset = true;
const FINAL = {
  uniforms: { tDiffuse: { value: null }, uInk: { value: 0 }, uAsp: { value: 1 }, uT: G.uT, uExp: { value: 1 }, uSat: { value: 1.06 }, uVig: { value: .28 }, uGray: { value: 0 }, uFl: { value: 0 } },
  vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse;uniform float uInk,uAsp,uT,uExp,uSat,uVig,uGray,uFl;varying vec2 vU;${GL}
  vec3 neutral(vec3 c){float s=.8-.04,d=.15;float x=min(c.r,min(c.g,c.b));float o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<s)return c;float dd=1.-s;float np=1.-dd*dd/(p+dd-s);c*=np/p;float g=1.-1./(d*(p-np)+1.);return mix(c,vec3(np),g);}
  void main(){vec3 c=texture2D(tDiffuse,vU).rgb*uExp;c=max(c,0.);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,uSat*(1.-uGray));c=mix(c,vec3(l)*vec3(.93,.97,1.06),uGray*.5);
  c=neutral(c);vec2 q=vU-.5;q.x*=mix(1.,uAsp,.35);c*=1.-uVig*smoothstep(.25,.95,length(q)*1.25);c+=uFl;
  c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));
  c+=(hh(gl_FragCoord.xy+fract(uT)*91.)-.5)*.022;
  if(uInk>0.){vec2 p=(vU-.5)*vec2(uAsp,1.);float r=length(p)/length(vec2(uAsp,1.)*.5);float n=fb(p*4.+3.)*.6+fb(p*13.)*.18;float k=uInk*1.9-.1;float e=(1.-r)*.9+n;float a=smoothstep(e-.03,e+.03,k);float rim=smoothstep(e-.16,e-.02,k)*(1.-a);c=mix(c,vec3(.075,.068,.115),a);c=mix(c,c*vec3(.35,.33,.5),rim*.8);}
  gl_FragColor=vec4(c,1.);}` };
let comp, rp, bloom; export let fin;
export const view = { w: 1, h: 1, asp: 1, dpr: 1 };
let k = 1;
function build() {
  const t = tier(); view.dpr = Math.min(devicePixelRatio || 1, t.dpr) * k; renderer.setPixelRatio(view.dpr); renderer.setSize(view.w, view.h, false);
  if (comp) { comp.renderTarget1.dispose(); comp.renderTarget2.dispose(); bloom && bloom.dispose(); }
  const rt = new T.WebGLRenderTarget(view.w * view.dpr, view.h * view.dpr, { type: T.HalfFloatType, samples: t.ms });
  comp = new EffectComposer(renderer, rt); comp.setPixelRatio(view.dpr); comp.setSize(view.w, view.h);
  rp = new RenderPass(null, null); comp.addPass(rp); bloom = null;
  if (t.bloom) { bloom = new UnrealBloomPass(new T.Vector2(view.w / 2, view.h / 2), .42, .55, 1.0); comp.addPass(bloom); }
  const old = fin && fin.uniforms; fin = new ShaderPass(FINAL); fin.uniforms.uT = G.uT; if (old) for (const n of ['uInk', 'uExp', 'uSat', 'uVig', 'uGray', 'uFl']) fin.uniforms[n].value = old[n].value; fin.uniforms.uAsp.value = view.asp; fin.renderToScreen = true; comp.addPass(fin);
}
export function resize() { view.w = innerWidth; view.h = innerHeight; view.asp = view.w / view.h; build(); }
addEventListener('resize', () => { clearTimeout(resize.t); resize.t = setTimeout(resize, 60); }); 
export function setQuality(l) { Q.level = l; Q.auto = false; k = 1; build(); }
let acc = 0, n = 0;
export function render(s, dt) {
  if (!s) return; s.tick && s.tick(dt); const c = s.cam; if (Math.abs(c.aspect - view.asp) > .001) { c.aspect = view.asp; } c.updateProjectionMatrix();
  rp.scene = s.scene; rp.camera = c; comp.render();
  if (Q.auto && dt < .2) { acc += dt; if (++n >= 50) { const a = acc / n; acc = n = 0; if (a > .027 && k > .55) { k = Math.max(.55, k * .84); if (k < .6 && Q.level !== 'low') { Q.level = Q.level === 'high' ? 'med' : 'low'; k = .85; } build(); } } }
}
/* ---------- escenarios ---------- */
const pm = new T.PMREMGenerator(renderer), envC = {};
function env(top, mid, gnd, sunC, dir) {
  const key = [top, mid, gnd, sunC, dir].join(); if (envC[key]) return envC[key];
  const s = new T.Scene(), m = new T.ShaderMaterial({ side: T.BackSide, uniforms: { a: { value: new T.Color(top) }, b: { value: new T.Color(mid) }, c: { value: new T.Color(gnd) }, s: { value: new T.Color(sunC) }, d: { value: new T.Vector3(...dir).normalize() } }, vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 a,b,c,s,d;varying vec3 v;void main(){vec3 n=normalize(v);vec3 k=mix(b,a,smoothstep(0.,.7,n.y));k=mix(k,c,smoothstep(.02,-.25,n.y));k+=s*(pow(max(dot(n,d),0.),40.)*5.+pow(max(dot(n,d),0.),5.)*.35);k+=vec3(1.4)*smoothstep(.93,.96,dot(n,normalize(vec3(.75,.55,.5))));gl_FragColor=vec4(k,1.);}' });
  s.add(new T.Mesh(new T.SphereGeometry(10, 32, 20), m)); return envC[key] = pm.fromScene(s, .02).texture;
}
export const skyMat = o => new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { uT: G.uT, a: { value: new T.Color(o.top) }, b: { value: new T.Color(o.mid) }, c: { value: new T.Color(o.low || o.mid) }, sc: { value: new T.Color(o.sunC) }, d: { value: new T.Vector3(...o.sun).normalize() }, cl: { value: o.clouds ?? 1 }, cc: { value: new T.Color(o.cloudC || '#ffffff') }, st: { value: o.stars || 0 }, wh: { value: 0 } },
  vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}',
  fragmentShader: `uniform vec3 a,b,c,sc,d,cc;uniform float cl,uT,st,wh;varying vec3 v;${GL}
  void main(){vec3 n=normalize(v);float y=n.y;vec3 k=mix(c,b,smoothstep(-.04,.16,y));k=mix(k,a,smoothstep(.1,.75,y));float s=max(dot(n,d),0.);k+=sc*(pow(s,420.)*3.+pow(s,14.)*.16);
  vec2 p=n.xz/(abs(y)+.22)*1.25+uT*.006;float f=fb(p*1.3+fb(p*2.6)*.9);float m=smoothstep(.5,.62,f)*smoothstep(.0,.16,y);float ed=smoothstep(.5,.53,f)*(1.-smoothstep(.53,.6,f));float sh=fb(p*1.3+vec2(.12,-.1)+fb(p*2.6)*.9);
  vec3 cloud=cc*(1.-.22*smoothstep(.55,.8,sh));k=mix(k,cloud,m*.86*cl);k=mix(k,cc*1.04,ed*.35*cl*smoothstep(.0,.2,y));
  if(st>0.){vec2 q=n.xz/(abs(y)+.3)*38.;float h=hh(floor(q));k+=st*step(.975,h)*smoothstep(.35,.0,length(fract(q)-.5))*(.6+.4*sin(uT*2.+h*90.));}
  k=mix(k,vec3(.93,.93,.92),wh*smoothstep(-.2,.9,n.x));
  k*=.985+.03*vn(gl_FragCoord.xy*.5);gl_FragColor=vec4(k,1.);}` });
export const STAGES = [];
export function stage(o = {}) {
  o = Object.assign({ top: '#4f9fd4', mid: '#a9d6ee', low: '#f3ead0', gnd: '#7f8f6a', sun: [-5, 8, 5.5], sunC: '#ffe9c4', sunI: 3.1, hemiI: .55, envI: .62, fog: ['#c9e2ea', 40, 130], fov: 42, sh: 17 }, o);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(o.fov, view.asp, .15, 600);
  if (o.sky !== false) { const m = new T.Mesh(new T.SphereGeometry(300, 40, 24), skyMat(o)); m.frustumCulled = false; m.renderOrder = -10; m.onBeforeRender = (r, s, c) => { m.position.copy(c.position); m.updateMatrixWorld(); }; scene.add(m); scene.userData.sky = m; } else scene.background = new T.Color(o.bg || '#111');
  if (o.fog) scene.fog = new T.Fog(...o.fog);
  scene.environment = env(o.top, o.mid, o.gnd, o.sunC, o.sun); scene.environmentIntensity = o.envI;
  const sun = new T.DirectionalLight(o.sunC, o.sunI); sun.castShadow = true; const q = tier(); sun.shadow.mapSize.set(q.sh, q.sh); Object.assign(sun.shadow.camera, { left: -o.sh, right: o.sh, top: o.sh, bottom: -o.sh, near: 1, far: 90 }); sun.shadow.bias = -.0005; sun.shadow.normalBias = .035; sun.shadow.radius = 3; scene.add(sun, sun.target);
  const hemi = new T.HemisphereLight(o.top, o.gnd, o.hemiI); scene.add(hemi);
  const dir = new T.Vector3(...o.sun).normalize().multiplyScalar(42);
  const s = { scene, cam, sun, hemi, o, look: new T.Vector3(), focus(x, y, z) { const g = 2 * o.sh / sun.shadow.mapSize.x * 8; x = Math.round(x / g) * g; z = Math.round(z / g) * g; sun.target.position.set(x, y, z); sun.position.copy(dir).add(sun.target.position); sun.target.updateMatrixWorld(); } };
  s.focus(0, 0, 0); STAGES.push(s); return s;
}
export function dispose(s) { s.scene.traverse(o => { if (o.geometry && !o.userData.keep) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); }); s.sun.shadow.map && s.sun.shadow.map.dispose(); }
