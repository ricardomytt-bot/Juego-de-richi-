// Motor: carga modelos de Blender, personajes articulados, caras, partículas y composición 2D
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export {THREE};
export const W=1080,H=1920;
export const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,k)=>a+(b-a)*k;
export const ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export const back=(a,b,x)=>{x=cl((x-a)/(b-a));const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
export const outc=(a,b,x)=>1-Math.pow(1-cl((x-a)/(b-a)),3);
export const inq=(a,b,x)=>Math.pow(cl((x-a)/(b-a)),2);
export const rnd=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
export let R,scene,cam,sun,hemi,out,cx;
const lib={};
export async function init(extra=[]){
  const c=document.createElement('canvas');
  R=new THREE.WebGLRenderer({canvas:c,antialias:true,preserveDrawingBuffer:true});
  R.setPixelRatio(1);R.setSize(W,H,false);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
  R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.98;
  scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(40,W/H,.1,400);
  const pm=new THREE.PMREMGenerator(R);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.35;
  hemi=new THREE.HemisphereLight(0xcfe6ff,0x6a5a80,1.1);scene.add(hemi);
  sun=new THREE.DirectionalLight(0xfff0d8,2.6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  const s=sun.shadow.camera;s.left=-20;s.right=20;s.top=20;s.bottom=-20;s.far=90;sun.shadow.bias=-.0006;sun.shadow.normalBias=.04;scene.add(sun,sun.target);
  out=document.createElement('canvas');out.width=W;out.height=H;cx=out.getContext('2d');document.body.appendChild(out);
  for(const u of['modelos',...extra])for(const o of [...(await new GLTFLoader().loadAsync(`/assets/${u}.glb`)).scene.children]){o.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true}});lib[o.name]=o}
  await document.fonts.load('900 80px Poppins');await document.fonts.load('800 80px Poppins');
}
const tint={};
// clona un modelo; `col` recolorea los materiales *_base
export function M(name,col={}){
  if(!lib[name])throw Error('modelo '+name);
  const o=lib[name].clone(true);
  o.traverse(m=>{if(!m.isMesh)return;const c=col[m.material.name];if(c!==undefined){const k=m.material.name+c;m.material=tint[k]||(tint[k]=Object.assign(m.material.clone(),{color:new THREE.Color(c)}))}});
  return o}
const mc={};
export const mt=(c,o={})=>{const k=c+JSON.stringify(o);return mc[k]||(mc[k]=new THREE.MeshStandardMaterial({color:c,roughness:.45,...o}))};
const gc={};
export function B(w,h,d,c,x=0,y=0,z=0,r=.07,o){
  const k=[w,h,d,r].join();const g=gc[k]||(gc[k]=new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2.01,h/2.01,d/2.01)));
  const m=new THREE.Mesh(g,c.isMaterial?c:mt(c,o));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;return m}
export const G=(...c)=>{const g=new THREE.Group();c.length&&g.add(...c);return g};
export const at=(o,x,y,z,ry=0,s=1)=>{o.position.set(x,y,z);o.rotation.y=ry;o.scale.setScalar(s);return o};
// textura con "studs" (botones de bloque)
export function studs(c1,c2,rx,ry){
  const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
  g.fillStyle=c1;g.fillRect(0,0,128,128);
  for(const[x,y]of[[32,32],[96,32],[32,96],[96,96]]){g.fillStyle='rgba(0,0,0,.22)';g.beginPath();g.arc(x+3,y+4,20,0,7);g.fill();g.fillStyle=c2;g.beginPath();g.arc(x,y,19,0,7);g.fill();g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=3;g.beginPath();g.arc(x,y,17,3.3,5);g.stroke()}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=1000;t.repeat.set(rx,ry);t.colorSpace='srgb';t.anisotropy=8;return t}
export function piso(w,d,c1,c2,k=1){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshStandardMaterial({map:studs(c1,c2,w/2*k,d/2*k),roughness:.5}));m.rotation.x=-Math.PI/2;m.receiveShadow=true;return m}
export function letrero(txt,w,h,bg,fg,px=130){
  const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);
  g.strokeStyle=fg;g.lineWidth=14;g.strokeRect(16,16,c.width-32,c.height-32);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
  const ls=txt.split('\n');g.font=`900 ${px}px Poppins`;ls.forEach((l,i)=>g.fillText(l,512,c.height/2+(i-(ls.length-1)/2)*px*1.12+px*.05,940));
  const t=new THREE.CanvasTexture(c);t.colorSpace='srgb';t.anisotropy=8;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:.5,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.25}));return m}

// ---- caras (calcomanías curvas) ----
const faces={};
function cara(ojos,boca,ceja,extra){
  const k=[ojos,boca,ceja,extra].join('|');if(faces[k])return faces[k];
  const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.lineCap='round';g.lineJoin='round';
  const ink='#1c1418';
  for(const s of[-1,1]){const x=256+s*92,y=196;
    g.fillStyle=g.strokeStyle=ink;
    if(ojos==='feliz'){g.lineWidth=17;g.beginPath();g.arc(x,y+16,34,3.45,5.97);g.stroke()}
    else if(ojos==='cerrado'){g.lineWidth=15;g.beginPath();g.moveTo(x-32,y);g.lineTo(x+32,y);g.stroke()}
    else if(ojos==='xx'){g.lineWidth=16;g.beginPath();g.moveTo(x-26,y-26);g.lineTo(x+26,y+26);g.moveTo(x+26,y-26);g.lineTo(x-26,y+26);g.stroke()}
    else{const big=ojos==='susto';
      g.fillStyle='#fff';g.strokeStyle=ink;g.lineWidth=big?10:8;g.beginPath();g.ellipse(x,y,big?50:37,big?62:49,0,0,7);g.fill();g.stroke();
      const dx=ojos==='izq'?-14:ojos==='der'?14:0;
      g.fillStyle=ink;g.beginPath();g.ellipse(x+dx,y+4,big?15:25,big?18:35,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x+dx+(big?4:9),y-(big?4:13),big?5:10,0,7);g.fill();
      if(ojos==='pestañas'){g.lineWidth=9;for(const a of[-.5,0,.5]){g.beginPath();g.moveTo(x+s*(20+a*24),y-46+Math.abs(a)*6);g.lineTo(x+s*(34+a*34),y-70+Math.abs(a)*10);g.stroke()}}}
    if(ceja!==0){g.strokeStyle='#3b2015';g.lineWidth=19;const e=ceja*26;g.beginPath();g.moveTo(x-s*38,y-84+e);g.lineTo(x+s*38,y-84-e);g.stroke()}
    g.fillStyle='rgba(255,90,110,.35)';g.beginPath();g.ellipse(256+s*158,278,34,22,0,0,7);g.fill()}
  const by=332;g.strokeStyle=ink;g.lineWidth=14;
  if(boca==='s'){g.beginPath();g.arc(256,by-44,66,.5,2.64);g.stroke()}
  else if(boca==='t'){g.beginPath();g.arc(256,by+54,56,3.75,5.67);g.stroke()}
  else if(boca==='-'){g.beginPath();g.moveTo(212,by);g.lineTo(300,by);g.stroke()}
  else if(boca==='D'){g.fillStyle='#7a1020';g.beginPath();g.moveTo(176,by-30);g.quadraticCurveTo(256,by-14,336,by-30);g.quadraticCurveTo(330,by+66,256,by+68);g.quadraticCurveTo(182,by+66,176,by-30);g.fill();g.stroke();g.fillStyle='#fff';g.fillRect(200,by-22,112,20);g.fillStyle='#ff6d7d';g.beginPath();g.ellipse(256,by+48,38,16,0,0,7);g.fill()}
  else{const h=[0,14,32,54][+boca],w=[44,50,54,50][+boca];g.fillStyle='#7a1020';g.beginPath();g.ellipse(256,by+4,w,h,0,0,7);g.fill();g.stroke();if(+boca>1){g.fillStyle='#ff6d7d';g.beginPath();g.ellipse(256,by+h*.6,w*.55,h*.3,0,0,7);g.fill();g.fillStyle='#fff';g.fillRect(256-w*.55,by-h*.78,w*1.1,h*.3)}}
  if(extra==='arrugas'){g.strokeStyle='rgba(120,60,40,.55)';g.lineWidth=6;for(const s of[-1,1])for(const i of[0,1]){g.beginPath();g.moveTo(256+s*150,176+i*24);g.lineTo(256+s*176,166+i*32);g.stroke()}}
  if(extra==='gota'){g.fillStyle='#6cc8ff';g.beginPath();g.moveTo(436,70);g.quadraticCurveTo(480,150,436,156);g.quadraticCurveTo(396,150,436,70);g.fill()}
  const t=new THREE.CanvasTexture(c);t.colorSpace='srgb';t.anisotropy=8;return faces[k]=t}
const TH=1.75,fg=new THREE.CylinderGeometry(.632,.632,1.1,28,1,true,-TH/2,TH);

// ---- personaje articulado ----
export class P{
  constructor({piel='#f3b98a',camisa='#fff',pant='#333',zap='#222',cabeza=[],torso=[],nombre='',extra='',s=1,falda}){
    Object.assign(this,{nombre,extra,voz:null,ojos:'n',boca:'s',ceja:0});
    this.g=G();this.b=G();this.g.add(this.b);
    const pc={piel_base:piel,ropa_base:camisa,zapato_base:zap,falda:falda||'#d93c7a'};
    this.t=G(M('torso',pc),...torso.map(n=>M(n,pc)));this.t.position.y=3;
    this.h=G();this.h.position.y=1.0;this.hi=G(M('cabeza',pc),...cabeza.map(n=>M(n)));this.hi.position.y=.58;this.h.add(this.hi);this.t.add(this.h);
    this.fm=new THREE.Mesh(fg,new THREE.MeshStandardMaterial({transparent:true,roughness:.5,polygonOffset:true,polygonOffsetFactor:-2}));this.fm.receiveShadow=true;this.hi.add(this.fm);
    const arm=s=>{const a=G(M('brazo',pc),M('mano',pc));a.position.set(1.5*s,.6,0);this.t.add(a);return a};
    this.ai=arm(1);this.ad=arm(-1);// izquierdo = +x (visto de frente a la derecha)
    const leg=s=>{const a=G(M('pierna',{...pc,ropa_base:pant}),M('zapato',pc));a.position.set(.5*s,2,0);this.b.add(a);return a};
    this.pi=leg(1);this.pd=leg(-1);this.b.add(this.t);
    if(falda){const f=M('falda',pc);f.position.y=1.9;this.b.add(f);this.f=f}
    this.g.scale.setScalar(s);this.s=s;this.reset()}
  reset(){this.b.position.set(0,0,0);this.b.rotation.set(0,0,0);this.b.scale.set(1,1,1);this.t.rotation.set(0,0,0);this.t.position.y=3;this.h.rotation.set(0,0,0);
    for(const a of[this.ai,this.ad,this.pi,this.pd])a.rotation.set(0,0,0);this.ai.rotation.z=.06;this.ad.rotation.z=-.06;return this}
  pos(x,y,z,ry=0){this.g.position.set(x,y,z);this.g.rotation.y=ry;return this}
  idle(t,k=0){const s=Math.sin(t*3.2+k);this.b.scale.y=1+s*.012;this.h.rotation.z=Math.sin(t*1.7+k)*.04;this.ai.rotation.x=s*.05;this.ad.rotation.x=-s*.05;return this}
  corre(t,f=11,a=1){const s=Math.sin(t*f);this.pi.rotation.x=s*a;this.pd.rotation.x=-s*a;this.ai.rotation.x=-s*a*1.1;this.ad.rotation.x=s*a*1.1;this.b.position.y=Math.abs(Math.cos(t*f))*.28*a;this.t.rotation.x=.12*a;return this}
  habla(t,L){ // boca según amplitud de la voz
    let v=0;const e=L&&t>=L.s&&t<L.s+L.d?L.env[Math.floor((t-L.s)*30)]||0:-1;this.hab=e>=0;
    if(e>=0){v=e<.1?0:e<.32?1:e<.62?2:3;this.boca=''+v;const p=Math.sin((t-L.s)*15);this.h.rotation.x+=-.05*e+p*.035;this.b.scale.y*=1+.02*e}
    return this}
  cara(ojos,boca,ceja=0){this.ojos=ojos;if(!this.hab)this.boca=boca;this.ceja=ceja;return this}
  fin(t,k=0){let o=this.ojos;const p=(t+k*1.37)%2.9;if(p<.1&&!['feliz','xx','susto','cerrado'].includes(o))o='cerrado';
    const tx=cara(o,this.boca,this.ceja,this.extra);if(this.fm.material.map!==tx){this.fm.material.map=tx;this.fm.material.needsUpdate=!this.fm._ok;this.fm._ok=1}this.hab=false}
}
export const chars={
  richi:()=>new P({camisa:'#19b5fe',pant:'#28407a',zap:'#e8262c',cabeza:['pelo_richi','gorra'],nombre:'Richi',s:.86}),
  mama:(n,piel='#eeb083')=>{const p=new P({piel,camisa:'#3d6df0',pant:'#16265c',zap:'#ff5fa8',cabeza:['tubos','gorra_poli'],torso:['uniforme'],nombre:n});p.len=M('lentes');p.hi.add(p.len);return p},
  abuela:()=>new P({piel:'#e8b48c',camisa:'#ff8fc0',pant:'#6b3fa0',zap:'#5a2d82',cabeza:['chongo','anteojos'],torso:['chal'],falda:'#d93c7a',nombre:'Abuelita',extra:'arrugas',s:.74}),
  vecino:()=>new P({piel:'#d99a66',camisa:'#ffffff',pant:'#7b8794',zap:'#ffb02e',cabeza:['pelo_vecino','bigote'],nombre:'Don Ahorita'})
};
// ---- partículas deterministas ----
export class Puff{ // nube de bloques/humo
  constructor(n,cols,geo='s',size=1){this.g=G();this.i=[];const ge=geo==='s'?new RoundedBoxGeometry(.85,.85,.85,2,.14):new RoundedBoxGeometry(1,.55,.5,2,.06);
    for(let k=0;k<n;k++){const m=new THREE.Mesh(ge,mt(cols[k%cols.length],{roughness:.9}));m.castShadow=geo!=='s';m.scale.setScalar(size);this.i.push(m);this.g.add(m)}this.size=size}
  humo(t,seed=0,sp=4,life=1.2){this.g.visible=t>0&&t<life*1.4;this.i.forEach((m,k)=>{const a=rnd(k+seed)*6.28,r=sp*(.3+rnd(k*3+seed)),l=life*(.7+.6*rnd(k*7+seed)),q=cl(t/l),e=1-Math.pow(1-q,3);m.position.set(Math.cos(a)*r*e,rnd(k*5+seed)*sp*.7*e+.2,Math.sin(a)*r*e*.7);m.rotation.set(q*3*rnd(k)+k,q*4*rnd(k+9),k);m.scale.setScalar(Math.max(.001,this.size*(.35+.9*rnd(k*11+seed))*Math.sin(Math.PI*Math.sqrt(q))))})}
  bloques(t,seed=0,v=11,dir=[0,.5,1]){this.g.visible=t>0;this.i.forEach((m,k)=>{const f=x=>rnd(k*x+seed)-.5;const vx=f(3)*v*1.1+dir[0]*v,vy=(f(5)+.6)*v*dir[1]*2,vz=(rnd(k*7+seed)*.9+.15)*v*dir[2];
    let y=(rnd(k*13+seed))*5+vy*t-13*t*t,x=f(17)*4;const y0=.28;let tt=t;if(y<y0){y=y0;const a=vy,b=rnd(k*13+seed)*5-y0;tt=(a+Math.sqrt(a*a+52*b))/26;tt=tt+(1-Math.exp(-(t-tt)*5))*.12}
    m.position.set(x+vx*tt,y,vz*tt);m.rotation.set(tt*f(19)*16,tt*f(23)*16,y<=y0+.01?0:tt*f(29)*16)})}
}
export function confeti(t,n,seed=0,a=1){const col=['#ff3d8b','#ffd21f','#2ce0ff','#7bff4a','#a35bff','#ff7a1a','#fff'];
  for(let i=0;i<n;i++){const sp=260+rnd(i+seed)*420,x=(rnd(i*3+seed)*1.2-.1)*W+Math.sin(t*2+i)*40,y=((rnd(i*7+seed)*H*1.2+t*sp)%(H*1.2))-H*.1,s=10+rnd(i*11)*20;
    cx.save();cx.globalAlpha=a;cx.translate(x,y);cx.rotate(t*3*(rnd(i*5)-.5)*4+i);cx.scale(1,Math.cos(t*7+i));cx.fillStyle=col[i%7];cx.fillRect(-s/2,-s/3,s,s*.66);cx.restore()}}
// ---- texto ----
export function txt(s,x,y,px,fill='#fff',{st=.2,w=900,rot=0,sc=1,al='center',max}={}){
  cx.save();cx.translate(x,y);cx.rotate(rot);cx.scale(sc,sc);cx.font=`${w} ${px}px Poppins`;cx.textAlign=al;cx.textBaseline='middle';cx.lineJoin='round';
  if(max){const m=cx.measureText(s).width;if(m>max)cx.scale(max/m,max/m)}
  cx.strokeStyle='#0c0c14';cx.lineWidth=px*st;cx.strokeText(s,0,px*.05);cx.fillStyle='#0c0c14';if(px>70)cx.fillText(s,0,px*.1);cx.fillStyle=fill;cx.fillText(s,0,0);cx.restore()}
export function proy(o,dy=0){const v=new THREE.Vector3();o.getWorldPosition(v);v.y+=dy;v.project(cam);return v.z>1?null:[(v.x*.5+.5)*W,(-.5*v.y+.5)*H]}
export function etiqueta(p,vida=1){const q=proy(p.hi,1.75*p.s);if(!q)return;const d=cam.position.distanceTo(p.g.position),k=cl(17/d,.45,1.25);
  txt(p.nombre,q[0],q[1],36*k,'#fff',{w:800,st:.24});const w=150*k,h=12*k;cx.fillStyle='#0c0c14';cx.beginPath();cx.roundRect(q[0]-w/2-3,q[1]+24*k,w+6,h+6,8);cx.fill();cx.fillStyle=vida>.5?'#4be35a':vida>.2?'#ffc21f':'#ff3b3b';cx.beginPath();cx.roundRect(q[0]-w/2,q[1]+24*k+3,w*vida,h,6);cx.fill()}
let bl;
export function componer(glow=.2){
  R.render(scene,cam);cx.globalCompositeOperation='source-over';cx.globalAlpha=1;cx.filter='saturate(1.28) contrast(1.07)';cx.drawImage(R.domElement,0,0);cx.filter='none';
  if(!bl){bl=document.createElement('canvas');bl.width=W/6;bl.height=H/6}const b=bl.getContext('2d');b.filter='brightness(.8) contrast(3.2) blur(6px)';b.drawImage(out,0,0,W/6,H/6);
  cx.globalCompositeOperation='screen';cx.globalAlpha=glow;cx.imageSmoothingQuality='high';cx.drawImage(bl,0,0,W,H);cx.globalCompositeOperation='source-over';cx.globalAlpha=1;
  const v=cx.createRadialGradient(W/2,H*.48,H*.3,W/2,H*.48,H*.68);v.addColorStop(0,'rgba(10,0,40,0)');v.addColorStop(1,'rgba(10,0,40,.42)');cx.fillStyle=v;cx.fillRect(0,0,W,H)}
export function rayas(t,a=.5,cxp=W/2,cyp=H/2){cx.save();cx.translate(cxp,cyp);cx.fillStyle=`rgba(255,255,255,${a})`;const f=Math.floor(t*15);for(let i=0;i<44;i++){const g=i/44*6.283+rnd(i+f)*.12,r=620+rnd(i*3+f)*380,w=.006+rnd(i*7+f)*.014;cx.beginPath();cx.moveTo(Math.cos(g)*r,Math.sin(g)*r);cx.lineTo(Math.cos(g-w)*1500,Math.sin(g-w)*1500);cx.lineTo(Math.cos(g+w)*1500,Math.sin(g+w)*1500);cx.fill()}cx.restore()}
export function flash(a,c='255,255,255'){if(a>0){cx.fillStyle=`rgba(${c},${cl(a)})`;cx.fillRect(0,0,W,H)}}
