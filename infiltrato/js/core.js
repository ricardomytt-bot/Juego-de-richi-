// Utilidades, materiales PBR y constructor de geometría.
import * as THREE from 'three';
export {THREE};
export const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t, ss=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
export const damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
export const angd=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d};
export const dist2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hsh=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
export function noise(x,y){const i=Math.floor(x),j=Math.floor(y),u=ss(0,1,x-i),v=ss(0,1,y-j);return lerp(lerp(hsh(i,j),hsh(i+1,j),u),lerp(hsh(i,j+1),hsh(i+1,j+1),u),v)}
export const fbm=(x,y)=>noise(x,y)*.55+noise(x*2.1+7,y*2.1)*.3+noise(x*4.3,y*4.3+9)*.15;

// ---------- calidad ----------
export const Q={level:1,shadow:2048,ao:false,post:true,dpr:1.5,npc:12,cars:8,far:900};
export const U={night:{value:0},time:{value:0},wet:{value:0}};

// ---------- texturas ----------
export const T={};const mgr=new THREE.LoadingManager();export const loading=mgr;
export const bad=[];
async function rescue(t,u,n){try{const b=await(await fetch(u)).blob(),i=new Image();i.src=URL.createObjectURL(b);await i.decode();t.image=i}catch{bad.push(n);const c=document.createElement('canvas');c.width=c.height=4;const x=c.getContext('2d');x.fillStyle=n.endsWith('_n')?'rgb(128,128,205)':/grass|leaf/.test(n)?'#5f7038':/roof|brick/.test(n)?'#a35a3c':'#c2ad8c';x.fillRect(0,0,4,4);t.image=c}t.needsUpdate=true}
export function loadTextures(aniso){
  const L=new THREE.TextureLoader(mgr),A=new URL('../assets/',import.meta.url).href;
  const g=(n,srgb,rep=true)=>{const u=A+n+'.webp',t=L.load(u,undefined,undefined,()=>rescue(t,u,n));if(srgb)t.colorSpace=THREE.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=aniso;return t};
  for(const n of['plaster','cobble','paving','stone','roof','brick','grass','dirt','slat']){T[n]=g(n+'_d',1);T[n+'N']=g(n+'_n',0)}
  T.water=g('water_n',0);T.leaf=g('leaf',1,false);
  T.char=n=>{const t=g(n,1,false);t.flipY=false;return t};
}
// Parche: normal XY + rugosidad en B, suciedad por altura y ruido a gran escala.
export function pbr(name,o={}){
  const m=new THREE.MeshStandardMaterial({map:T[name],normalMap:T[name+'N'],vertexColors:true,metalness:0,roughness:1,envMapIntensity:1,...o.mat});
  m.normalScale.setScalar(o.n??1);
  m.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>',`#include <project_vertex>
      vec4 wpp=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      wpp=instanceMatrix*wpp;
      #endif
      vWp=(modelMatrix*wpp).xyz;`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      varying vec3 vWp;
      float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`)
     .replace('#include <map_fragment>',`#include <map_fragment>
      ${o.wall?`vec2 q=vec2(vWp.x+vWp.z,vWp.y);
      float dn=vn(q*vec2(.35,.22))*.6+vn(q*vec2(1.7,.5))*.4;
      diffuseColor.rgb*=mix(.74,1.06,dn)*mix(vec3(.60,.56,.50),vec3(1.),smoothstep(0.,2.6,vWp.y+dn*1.6-.5));`:
      `float dn=vn(vWp.xz*.11)*.6+vn(vWp.xz*.45)*.4;diffuseColor.rgb*=mix(.74,1.14,dn);`}
      ${o.code||''}`)
     .replace('#include <roughnessmap_fragment>',`float roughnessFactor=roughness*texture2D(normalMap,vNormalMapUv).b;${o.rough||''}`)
     .replace('#include <normal_fragment_maps>',THREE.ShaderChunk.normal_fragment_maps.replace('texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;','vec3(texture2D(normalMap,vNormalMapUv).xy*2.-1.,0.);mapN.z=sqrt(max(.05,1.-dot(mapN.xy,mapN.xy)));'));
    if(o.uni)Object.assign(s.uniforms,o.uni);
  };
  m.customProgramCacheKey=()=>'pbr'+name+(o.wall|0)+(o.code||'')+(o.rough||'');
  return m;
}
export const std=(color,rough=.7,metal=0,x={})=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal,...x});

// ---------- constructor de geometría ----------
const _v=new THREE.Vector3(),_n=new THREE.Vector3(),_c=new THREE.Color();
export class Geo{
  constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[];this.m=new THREE.Matrix4();this.nm=new THREE.Matrix3();this.col=[1,1,1]}
  at(x=0,y=0,z=0,ry=0,s=1){this.m.makeRotationY(ry);if(s!==1)this.m.scale(_v.set(s,s,s));this.m.setPosition(x,y,z);this.nm.getNormalMatrix(this.m);return this}
  color(c){_c.set(c);this.col=[_c.r,_c.g,_c.b];return this}
  v(x,y,z,nx,ny,nz,u,v){_v.set(x,y,z).applyMatrix4(this.m);_n.set(nx,ny,nz).applyMatrix3(this.nm).normalize();this.p.push(_v.x,_v.y,_v.z);this.n.push(_n.x,_n.y,_n.z);this.u.push(u,v);this.c.push(...this.col);return this.p.length/3-1}
  // cuadrilátero a,b,c,d antihorario; uv en metros/esc
  quad(a,b,c,d,sc=1,uv){const e=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),f=new THREE.Vector3(d[0]-a[0],d[1]-a[1],d[2]-a[2]),n=new THREE.Vector3().crossVectors(e,f).normalize(),w=e.length()/sc,h=f.length()/sc;
    uv=uv||[0,0,w,0,w,h,0,h];const k=[a,b,c,d].map((q,i)=>this.v(q[0],q[1],q[2],n.x,n.y,n.z,uv[i*2],uv[i*2+1]));this.i.push(k[0],k[1],k[2],k[0],k[2],k[3]);return this}
  // caja: caras = subconjunto de 'nsewtb' (n=-z s=+z)
  box(x0,x1,y0,y1,z0,z1,sc=1,f='nsewt'){
    for(const k of f){
      if(k=='s')this.quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],sc,[x0/sc,y0/sc,x1/sc,y0/sc,x1/sc,y1/sc,x0/sc,y1/sc]);
      if(k=='n')this.quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],sc,[-x1/sc,y0/sc,-x0/sc,y0/sc,-x0/sc,y1/sc,-x1/sc,y1/sc]);
      if(k=='e')this.quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],sc,[-z1/sc,y0/sc,-z0/sc,y0/sc,-z0/sc,y1/sc,-z1/sc,y1/sc]);
      if(k=='w')this.quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],sc,[z0/sc,y0/sc,z1/sc,y0/sc,z1/sc,y1/sc,z0/sc,y1/sc]);
      if(k=='t')this.quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],sc,[x0/sc,-z1/sc,x1/sc,-z1/sc,x1/sc,-z0/sc,x0/sc,-z0/sc]);
      if(k=='b')this.quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],sc);
    }return this}
  cbox(x,y,z,w,h,d,sc=1,f='nsewtb'){return this.box(x-w/2,x+w/2,y-h/2,y+h/2,z-d/2,z+d/2,sc,f)}
  // revolución: perfil [[r,y],...]
  lathe(pr,seg=16,sc=1,a0=0,a1=Math.PI*2,flat=false){let vv=0;for(let j=0;j<pr.length-1;j++){const [r0,y0]=pr[j],[r1,y1]=pr[j+1],l=Math.hypot(r1-r0,y1-y0);if(l<1e-6)continue;const ny=(r0-r1)/l,nr=(y1-y0)/l,R=Math.max(r0,r1,.1),L=(a1-a0)*R/sc;
      for(let i=0;i<seg;i++){const t0=a0+(a1-a0)*i/seg,t1=a0+(a1-a0)*(i+1)/seg,tm=(t0+t1)/2,f=(t,r,y,u,v)=>{const tn=flat?tm:t;return this.v(Math.sin(t)*r,y,Math.cos(t)*r,Math.sin(tn)*nr,ny,Math.cos(tn)*nr,u,v)};
        const a=f(t0,r0,y0,i/seg*L,vv/sc),b=f(t1,r0,y0,(i+1)/seg*L,vv/sc),c=f(t1,r1,y1,(i+1)/seg*L,(vv+l)/sc),d=f(t0,r1,y1,i/seg*L,(vv+l)/sc);this.i.push(a,b,c,a,c,d)}vv+=l}return this}
  cyl(x,y0,y1,z,r,seg=10,sc=1,r1=r){const m=this.m.clone(),nm=this.nm.clone();this.m.multiply(new THREE.Matrix4().makeTranslation(x,0,z));this.lathe([[r,y0],[r1,y1],[0.001,y1]],seg,sc);this.m=m;this.nm=nm;return this}
  // tubo entre dos puntos
  rod(a,b,r=.03,seg=5){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),l=d.length();const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());const m=this.m.clone(),nm=this.nm.clone();this.m.multiply(new THREE.Matrix4().compose(A,q,new THREE.Vector3(1,1,1)));this.nm.getNormalMatrix(this.m);this.lathe([[r,0],[r,l]],seg);this.m=m;this.nm=nm;return this}
  // malla paramétrica suave f(u,v)->[x,y,z]
  surf(f,nu,nv,sc=1,flip=false,closed=false){const b=this.p.length/3,P=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++)P.push(new THREE.Vector3(...f(i/nu,j/nv)));const N=P.map(()=>new THREE.Vector3()),k=(i,j)=>i*(nv+1)+j,tr=[];
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=k(i,j),c=k(i+1,j),d=k(i+1,j+1),e=k(i,j+1);tr.push(...(flip?[a,d,c,a,e,d]:[a,c,d,a,d,e]))}
    for(let t=0;t<tr.length;t+=3){const [a,c,d]=[P[tr[t]],P[tr[t+1]],P[tr[t+2]]],n=c.clone().sub(a).cross(d.clone().sub(a));N[tr[t]].add(n);N[tr[t+1]].add(n);N[tr[t+2]].add(n)}
    if(closed)for(let i=0;i<=nu;i++){const s=N[k(i,0)].clone().add(N[k(i,nv)]);N[k(i,0)].copy(s);N[k(i,nv)].copy(s)}
    P.forEach((q,i)=>{const n=N[i].normalize();this.v(q.x,q.y,q.z,n.x,n.y,n.z,Math.floor(i/(nv+1))/nu/sc,(i%(nv+1))/nv/sc)});for(const t of tr)this.i.push(t+b);return this}
  build(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setIndex(this.p.length/3>65535?new THREE.Uint32BufferAttribute(this.i,1):new THREE.Uint16BufferAttribute(this.i,1));return g}
  mesh(mat,cast=true){const m=new THREE.Mesh(this.build(),mat);m.castShadow=cast;m.receiveShadow=true;return m}
}
export function canvasTex(w,h,fn,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
