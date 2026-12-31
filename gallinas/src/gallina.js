// Gallina articulada: misma interfaz que P (pos, idle, habla, fin) para reutilizar etiquetas y cámaras
import {THREE,M,G,B,cl,rnd} from '../../video/src/motor.js';
export class Gal{
  constructor({color='#ffffff',color2='#f1e3cf',nombre='',acc=[],torso=[],s=1,cresta=true}={}){
    this.nombre=nombre;this.g=G();this.b=G();this.g.add(this.b);const c={pluma:color,pluma2:color2};this.s=s;
    this.b.add(this.cu=G(M('g_cuerpo',c)));this.cu.position.y=.95;
    this.h=G();this.h.position.set(0,1.95,.62);this.cu.add(this.h);this.hi=G(M('g_cabeza',c),M('g_papada'));this.hi.position.y=.62;this.h.add(this.hi);if(cresta)this.hi.add(M('g_cresta'));
    this.fu=M('g_ojosfuria');this.fu.visible=false;this.hi.add(this.fu);this.pp=M('g_pico2');this.pp.position.set(0,-.08,.5);this.hi.add(this.pp);
    for(const n of acc){const o=M(n);o.scale.setScalar(.95);o.position.set(0,.02,0);this.hi.add(o)}
    for(const n of torso)this.cu.add(M(n));
    const al=s=>{const a=G(M('g_ala',c));if(s<0)a.children[0].scale.x=-1;a.position.set(s*1.02,1.45,.1);this.cu.add(a);return a};this.ai=al(1);this.ad=al(-1);
    const pt=s=>{const a=M('g_pata');a.position.set(s*.45,.8,0);this.b.add(a);return a};this.pi=pt(1);this.pd=pt(-1);
    this.g.scale.setScalar(s);this.reset()}
  reset(){this.b.position.set(0,0,0);this.b.rotation.set(0,0,0);this.b.scale.set(1,1,1);this.cu.rotation.set(0,0,0);this.h.rotation.set(0,0,0);this.h.position.set(0,1.95,.62);for(const a of[this.ai,this.ad,this.pi,this.pd])a.rotation.set(0,0,0);this.pp.rotation.x=0;this.fu.visible=false;return this}
  pos(x,y,z,ry=0){this.g.position.set(x,y,z);this.g.rotation.y=ry;return this}
  idle(t,k=0){ // cabeceo a tirones, como gallina de verdad
    const q=t*2.3+k*1.7,i=Math.floor(q),f=cl((q-i)*5),a=rnd(i+k*13),b=rnd(i+1+k*13),v=a+(b-a)*f;this.h.rotation.y=(v-.5)*1.1;this.h.rotation.z=(rnd(i+k*7)-.5)*.3*f;this.b.scale.y=1+Math.sin(t*5+k)*.015;this.ai.rotation.z=.06+Math.sin(t*4+k)*.03;this.ad.rotation.z=-this.ai.rotation.z;return this}
  aletea(t,a=1,f=26){const v=(Math.sin(t*f)*.5+.6)*1.5*a;this.ai.rotation.z=v;this.ad.rotation.z=-v;return this}
  corre(t,f=16,a=1){const s=Math.sin(t*f);this.pi.rotation.x=s*a;this.pd.rotation.x=-s*a;this.b.position.y=Math.abs(Math.cos(t*f))*.25*a;this.b.rotation.z=s*.09*a;this.h.position.z=.62+Math.abs(Math.sin(t*f))*.25*a;return this}
  pica(t,k=0){const p=Math.pow(Math.max(0,Math.sin(t*3.1+k)),3);this.cu.rotation.x=p*.75;this.h.rotation.x=p*.6;return this}
  pico(v){this.pp.rotation.x=v*.75;return this}
  coc(t,k=0){return this.pico(Math.max(0,Math.sin(t*17+k*3))*(rnd(Math.floor(t*2.2)+k)>.35?1:0))} // cacarea
  furia(v=true){this.fu.visible=v;return this}
  habla(t,L){if(L&&t>=L.s&&t<L.s+L.d){const e=L.env[Math.floor((t-L.s)*30)]||0;this.pico(e*1.1);this.h.rotation.x=-.12*e}return this}
  fin(){return this}
}
