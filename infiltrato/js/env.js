// Cielo, sol, noche, mar, reflejos y posprocesado.
import {THREE,T,U,Q,clamp,lerp,ss,canvasTex} from './core.js';
import {EffectComposer} from '../vendor/addons/postprocessing/EffectComposer.js';
import {RenderPass} from '../vendor/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from '../vendor/addons/postprocessing/UnrealBloomPass.js';
import {GTAOPass} from '../vendor/addons/postprocessing/GTAOPass.js';
import {ShaderPass} from '../vendor/addons/postprocessing/ShaderPass.js';
import {M,lamps} from './world.js';
export const env={hour:18.1,sun:new THREE.Vector3(),night:0};
let sky,skyMat,envScene,pmrem,rt,lastH=-99,sunL,hemi,pool=[],glow,sea,scene,renderer,composer,gtao,bloom,grade,rp;
const SKY=`varying vec3 vD;uniform vec3 uS;uniform float uN,uT,uEnv,uDusk;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n2(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
void main(){vec3 d=normalize(vD);float y=max(d.y,0.),mu=clamp(dot(d,uS),1e-4,1.);
 vec3 zen=mix(vec3(.10,.24,.56),vec3(.13,.19,.40),uDusk),hor=mix(vec3(.56,.70,.86),vec3(1.05,.60,.34),uDusk);
 float sd=clamp(.5+.5*dot(normalize(d.xz+1e-4),normalize(uS.xz+1e-4)),1e-4,1.);
 hor=mix(hor,mix(vec3(.50,.44,.55),vec3(1.35,.68,.30),pow(sd,2.2)),uDusk);
 vec3 c=mix(hor,zen,pow(max(smoothstep(0.,.75,y),1e-4),.55));
 c+=vec3(1.,.55,.25)*pow(mu,8.)*.35*mix(.35,1.,uDusk)+vec3(1.,.75,.5)*pow(mu,64.)*.7;
 vec2 p=d.xz/(max(d.y,0.)+.16)*1.25+uT*.004;float f=fb(p+fb(p*1.7)*.5),cl=smoothstep(.50,.80,f)*smoothstep(.02,.22,d.y);
 float lit=fb(p+uS.xz*.18);vec3 cc=mix(mix(vec3(.62,.66,.74),vec3(.42,.32,.40),uDusk),mix(vec3(1.15),vec3(1.7,.82,.46),uDusk),clamp(1.4-(lit+f)*1.05+pow(mu,3.)*.55,0.,1.));
 c=mix(c,cc,cl*.82);
 vec3 nc=mix(vec3(.022,.032,.062),vec3(.005,.009,.024),smoothstep(0.,.6,y));nc=mix(nc,vec3(.028,.032,.045),cl*.7);
 vec2 g=d.xz/(max(d.y,0.)+.3)*90.;float st=step(.9955,h2(floor(g)))*smoothstep(.16,.02,length(fract(g)-.5));nc+=st*(1.-cl)*.7*smoothstep(.05,.3,d.y);
 vec3 mo=normalize(vec3(.45,.55,.5));float md=dot(d,mo);nc+=smoothstep(.99955,.9997,md)*vec3(1.5,1.45,1.3)*(.8+.3*n2(d.xy*90.))+vec3(.10,.12,.17)*pow(clamp(md,1e-4,1.),90.);
 c=mix(c,nc,uN);
 if(uEnv<.5)c+=smoothstep(.99965,.9999,dot(d,uS))*vec3(26.,16.,8.)*(1.-uN)*(1.-cl*.9);
 if(d.y<0.)c=mix(c,mix(vec3(.21,.18,.15)*mix(1.,.6,uDusk),vec3(.012,.012,.014),uN),smoothstep(0.,uEnv>.5?-.05:-.5,d.y));
 gl_FragColor=vec4(clamp(c,0.,30.),1.);}`;
// Quita valores inválidos (NaN/inf): uno solo, al difuminarse, deja la pantalla negra.
const CLEAN={uniforms:{tDiffuse:{value:null}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 vUv;uniform sampler2D tDiffuse;
 vec3 ok(vec3 c){return any(equal(floatBitsToUint(c)&uvec3(0x7f800000u),uvec3(0x7f800000u)))?vec3(0.):clamp(c,0.,60.);}
 void main(){gl_FragColor=vec4(ok(texture2D(tDiffuse,vUv).rgb),1.);}`};
export function initEnv(sc,ren){scene=sc;renderer=ren;
  skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,toneMapped:false,uniforms:{uS:{value:env.sun},uN:{value:0},uT:U.time,uEnv:{value:0},uDusk:{value:1}},vertexShader:'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',fragmentShader:SKY+''});
  sky=new THREE.Mesh(new THREE.SphereGeometry(10,48,24),skyMat);sky.frustumCulled=false;sky.renderOrder=-1;scene.add(sky);
  envScene=new THREE.Scene();const em=skyMat.clone();em.uniforms.uS.value=env.sun;em.uniforms.uEnv.value=1;em.vertexShader='varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';env.em=em;envScene.add(new THREE.Mesh(new THREE.SphereGeometry(50,48,24),em));
  // siluetas para reflejos urbanos
  env.sil=new THREE.MeshBasicMaterial({color:0x5a4636});for(let k=0;k<22;k++){const a=k/22*6.283,h=3+((k*7)%5)*1.1;const b=new THREE.Mesh(new THREE.BoxGeometry(6,h,2),env.sil);b.position.set(Math.sin(a)*24,h/2-1,Math.cos(a)*24);b.lookAt(0,h/2-1,0);if(k%5!=0)envScene.add(b)}
  pmrem=new THREE.PMREMGenerator(ren);
  sunL=new THREE.DirectionalLight(0xffffff,3);sunL.castShadow=true;sunL.shadow.mapSize.setScalar(Q.shadow);const s=sunL.shadow.camera,r=Q.level>1?62:Q.level?52:40;s.left=s.bottom=-r;s.right=s.top=r;s.near=1;s.far=260;env.r=r;sunL.shadow.bias=-.0004;sunL.shadow.normalBias=.045;sunL.shadow.radius=2.2;scene.add(sunL,sunL.target);
  hemi=new THREE.HemisphereLight(0xffffff,0x806a55,.3);scene.add(hemi);
  for(let i=0;i<(Q.level>1?7:Q.level?5:3);i++){const l=new THREE.PointLight(0xffb469,0,19,1.7);pool.push(l);scene.add(l)}
  const gt=canvasTex(128,128,c=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,190,110,.75)');g.addColorStop(.35,'rgba(255,170,85,.28)');g.addColorStop(1,'rgba(255,150,60,0)');c.fillStyle=g;c.fillRect(0,0,128,128)});
  glow=new THREE.InstancedMesh(new THREE.PlaneGeometry(11,11).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:gt,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),lamps.length);const m=new THREE.Matrix4();lamps.forEach((l,i)=>glow.setMatrixAt(i,m.makeTranslation(l.x,l.y<5?.17:-50,l.z)));glow.frustumCulled=false;scene.add(glow);
  const hg=new THREE.InstancedMesh(new THREE.PlaneGeometry(1.7,1.7),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:{value:gt},n:U.night},vertexShader:'varying vec2 u;void main(){u=uv;vec4 c=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);c.xy+=position.xy;gl_Position=projectionMatrix*c;}',fragmentShader:'varying vec2 u;uniform sampler2D t;uniform float n;void main(){vec4 c=texture2D(t,u);gl_FragColor=vec4(c.rgb*c.a*n*1.1,1.);}'}),lamps.length);lamps.forEach((l,i)=>hg.setMatrixAt(i,m.makeTranslation(l.x,l.y,l.z)));hg.frustumCulled=false;scene.add(hg);env.hg=hg;
  // mar
  const wm=new THREE.MeshStandardMaterial({color:0x0a3440,roughness:.12,metalness:.0,normalMap:T.water,envMapIntensity:1.5});wm.onBeforeCompile=s=>{s.uniforms.uT=U.time;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>','#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;uniform float uT;').replace('#include <normal_fragment_maps>',`vec2 w=vWp.xz;float ds=length(vViewPosition);vec3 a=texture2D(normalMap,w*.045+uT*vec2(.010,.014)).xyz+texture2D(normalMap,w*.11-uT*vec2(.021,.009)).xyz+texture2D(normalMap,w*.013+uT*vec2(-.004,.006)).xyz-1.5;float k=mix(.62,.20,smoothstep(20.,320.,ds));vec3 wn=normalize(vec3(a.x*k,1.,a.y*k));normal=normalize((viewMatrix*vec4(wn,0.)).xyz);`)
    .replace('#include <color_fragment>','#include <color_fragment>\n float sh=smoothstep(200.,150.,vWp.z)*step(vWp.x,-206.)+smoothstep(200.,150.,vWp.z)*step(214.,vWp.x);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.42,.42),sh*.8);')};
  sea=new THREE.Mesh(new THREE.PlaneGeometry(3000,1600).rotateX(-Math.PI/2),wm);sea.position.set(0,-1.75,940);scene.add(sea);
  scene.fog=new THREE.FogExp2(0xffffff,.0016);setHour(env.hour,true)}
// ¿El mapa de reflejos salió con valores inválidos? Entonces se juega sin reflejos.
function badEnv(){try{const h=THREE.DataUtils.fromHalfFloat,a=new Uint16Array(rt.width*4);for(let k=0;k<8;k++){renderer.readRenderTargetPixels(rt,0,rt.height*(k+.5)/8|0,rt.width,1,a);for(let i=0;i<a.length;i++)if(!Number.isFinite(h(a[i])))return true}}catch{}return false}
export function setHour(h,force){env.hour=(h+24)%24;h=env.hour;const a=(h-6)/14*Math.PI,el=Math.sin(a);env.sun.set(-Math.cos(a)*-.75*-1,Math.max(el,-.3)*.95,.48);if(h<6||h>20)env.sun.set(h>20||h<1?-.7:.7,-.2,.4);env.sun.normalize();
  const y=env.sun.y,n=env.night=1-ss(-.02,.17,y),dusk=1-ss(.18,.62,y);U.night.value=n;for(const m of[skyMat,env.em]){m.uniforms.uN.value=n;m.uniforms.uDusk.value=dusk;m.uniforms.uT.value=U.time.value}
  const day=1-n;env.dusk=dusk;
  if(n<.55){sunL.color.setRGB(1,lerp(.95,.60,dusk),lerp(.86,.32,dusk));sunL.intensity=lerp(4.2,4.4,dusk)*ss(0,.5,day);env.ld=env.sun}else{sunL.color.setRGB(.55,.68,1);sunL.intensity=.42*ss(.55,.9,n);env.ld=env.moon||(env.moon=new THREE.Vector3(.45,.75,.5).normalize())}
  hemi.color.setRGB(lerp(.75,.16,n),lerp(.78,.20,n),lerp(.95,.34,n));hemi.groundColor.setRGB(lerp(.5,.16,n),lerp(.36,.11,n),lerp(.26,.08,n));hemi.intensity=lerp(.75,.95,n)*(env.noEnv?2.6:1);
  const f=scene.fog.color;f.setRGB(lerp(lerp(.60,.86,dusk),.020,n),lerp(lerp(.70,.60,dusk),.026,n),lerp(lerp(.82,.50,dusk),.046,n));scene.fog.density=lerp(.0014,.0024,Math.max(dusk*.6,n));
  M.lit.emissiveIntensity=lerp(.03,1.25,n);M.shopw.emissiveIntensity=lerp(.22,1.5,n);M.bulb.emissiveIntensity=lerp(.25,5,n);M.sign.emissiveIntensity=lerp(0,.5,n);M.rose.emissiveIntensity=n*.9;glow.material.opacity=n*.6;glow.visible=env.hg.visible=n>.02;env.sil.color.setRGB(lerp(.30,.022,n),lerp(.22,.018,n),lerp(.16,.018,n));
  if(force||Math.abs(lastH-h)>.12){lastH=h;const o=rt;rt=pmrem.fromScene(envScene,.02);if(!env.noEnv&&env.chk!==2){env.chk=(env.chk||0)+1;if(badEnv())env.noEnv=true}scene.environment=env.noEnv?null:rt.texture;scene.environmentIntensity=lerp(.85,1.6,n);if(o)o.dispose()}}
export function updEnv(dt,cam,foc){sky.position.copy(cam.position);const s=env.ld,tx=env.r*2/Q.shadow*2;const cx=Math.round(foc.x/tx)*tx,cz=Math.round(foc.z/tx)*tx;sunL.target.position.set(cx,foc.y,cz);sunL.position.set(cx+s.x*130,foc.y+s.y*130,cz+s.z*130);
  if(env.night>.02){env.lt=(env.lt||0)-dt;if(env.lt<0){env.lt=.25;const L=lamps.map(l=>[(l.x-foc.x)**2+(l.z-foc.z)**2,l]).sort((a,b)=>a[0]-b[0]);env.near=L.slice(0,pool.length)}pool.forEach((p,i)=>{const q=env.near[i];p.position.set(q[1].x,q[1].y,q[1].z);p.intensity=34*env.night*ss(900,250,q[0])})}else for(const p of pool)p.intensity=0}
const GR={uniforms:{tDiffuse:{value:null},uT:U.time,uN:U.night,uH:{value:0},uFade:{value:0},uSat:{value:1}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 vUv;uniform sampler2D tDiffuse;uniform float uT,uN,uH,uFade,uSat;
 vec3 aces(vec3 v){v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v;v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*v,0.,1.);}
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+uT)*43758.5453);}
 void main(){vec2 q=vUv-.5;float r=dot(q,q);vec3 c;c.r=texture2D(tDiffuse,vUv-q*r*.006).r;c.g=texture2D(tDiffuse,vUv).g;c.b=texture2D(tDiffuse,vUv+q*r*.006).b;
 c=aces(c*mix(1.95,2.3,uN));c=pow(max(c,1e-5),vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));
 c=mix(vec3(l),c,1.10*uSat);c+=mix(vec3(-.004,.006,.018),vec3(.018,.006,-.014),smoothstep(.1,.8,l))*(1.-uN*.5);c=mix(c,c*c*(3.-2.*c),.22);
 c*=1.-r*.62;c=mix(c,vec3(.45,.02,.02),uH*smoothstep(.08,.5,r));c+=(h(vUv*917.)-.5)*.022;c*=1.-uFade;gl_FragColor=vec4(c,1.);}`};
export function initPost(cam){composer?.dispose();if(!Q.post){renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;composer=null;return}
  renderer.toneMapping=THREE.NoToneMapping;const sz=renderer.getDrawingBufferSize(new THREE.Vector2());const t=new THREE.WebGLRenderTarget(sz.x,sz.y,{type:THREE.HalfFloatType,samples:Q.level>1?4:2});composer=new EffectComposer(renderer,t);rp=new RenderPass(scene,cam);composer.addPass(rp);
  if(Q.ao){gtao=new GTAOPass(scene,cam,sz.x,sz.y);gtao.updateGtaoMaterial({radius:.9,distanceExponent:1.4,thickness:1.2,scale:1.15,samples:12});gtao.blendIntensity=.95;composer.addPass(gtao)}
  composer.addPass(new ShaderPass(CLEAN));
  bloom=new UnrealBloomPass(new THREE.Vector2(sz.x/2,sz.y/2),.26,.55,1.05);composer.addPass(bloom);grade=new ShaderPass(GR);composer.addPass(grade)}
export const fx={hurt:0,fade:0,sat:1};
export function render(cam){if(composer){grade.uniforms.uH.value=fx.hurt;grade.uniforms.uSat.value=fx.sat;grade.uniforms.uFade.value=0;grade.uniforms.uT.value=U.time.value%10;grade.uniforms.uN.value=env.night;bloom.strength=lerp(.24,.42,env.night);composer.render()}else renderer.render(scene,cam)}
export function resizePost(w,h,dpr){if(composer){composer.setPixelRatio(dpr);composer.setSize(w,h)}}
