// "En este pueblo, el que se enoja se convierte en gallina" — go(t) dibuja el instante t
import {THREE,W,H,cl,lerp,ss,back,outc,inq,rnd,init as init0,scene,cam,sun,hemi,out,cx,M,B,G,at,mt,piso,letrero,chars,P,Puff,confeti,txt,proy,etiqueta,componer,rayas,flash} from '../../video/src/motor.js';
import {Gal} from './gallina.js';
const init=()=>init0(['gallinas']);
import T from './tiempos.json';
const L=Object.fromEntries(T.lineas.map(l=>[l.id,{...l,e:l.s+l.d}])),E=T.escenas;
await init();
const roja=new THREE.PointLight(0xff2040,0,40,1.2),azul=new THREE.PointLight(0x2070ff,0,40,1.2),foco=new THREE.SpotLight(0xffffff,0,60,.32,.45,.6);scene.add(roja,azul,foco,foco.target);
const S=[];const set=()=>{const g=G();g.visible=false;scene.add(g);S.push(g);return g};
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
let sk=0;const camara=(p,q,f=40,t=0)=>{const a=sk;cam.position.set(p[0]+Math.sin(t*1.3)*.08+(rnd(t*91)-.5)*a,p[1]+Math.sin(t*1.7+1)*.06+(rnd(t*57)-.5)*a,p[2]);cam.lookAt(q[0]+(rnd(t*33)-.5)*a*.6,q[1]+(rnd(t*71)-.5)*a*.6,q[2]);cam.fov=f;cam.updateProjectionMatrix()};
const golpe=(t,t0,a=1.2,d=.45)=>t>=t0?a*Math.pow(1-cl((t-t0)/d),2):0;
const mix=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k));
function luz({c='#5cc0ff',i=2.6,col=0xfff0d8,h=1.1,hc=0xcfe6ff,sg=0x6a5a80,p=[9,18,14],tg=[0,0,0],niebla}){scene.background=bgs(c);sun.intensity=i;sun.color.set(col);sun.position.set(p[0]+tg[0],p[1],p[2]+tg[2]);sun.target.position.set(...tg);hemi.intensity=h;hemi.color.set(hc);hemi.groundColor.set(sg);scene.fog=niebla?new THREE.Fog(niebla[0],niebla[1],niebla[2]):null;roja.intensity=azul.intensity=foco.intensity=0}
const bg={};function bgs(c){const k=''+c;if(bg[k])return bg[k];if(!Array.isArray(c))return bg[k]=new THREE.Color(c);const d=document.createElement('canvas');d.width=8;d.height=512;const g=d.getContext('2d'),q=g.createLinearGradient(0,0,0,512);c.forEach((x,i)=>q.addColorStop(i/(c.length-1),x));g.fillStyle=q;g.fillRect(0,0,8,512);const t=new THREE.CanvasTexture(d);t.colorSpace='srgb';return bg[k]=t}
const sirenas=(t,x,y,z,k=160)=>{const s=.5+.5*Math.sin(t*11);roja.intensity=k*.6*s;azul.intensity=k*(1-s);roja.position.set(x-3,y,z);azul.position.set(x+3,y,z)};
const letra=(s,t,t0,d,x,y,px,c,rot=-.08)=>{if(t<t0||t>t0+d)return;const k=back(t0,t0+.16,t)*(1+.03*Math.sin(t*30)*(1-cl((t-t0)*3)))*(1-inq(t0+d-.1,t0+d,t));txt(s,x,y,px,c,{rot,sc:k,max:980})};
// ---- construcción del pueblo ----
function casa(c,tc,w=7,h=6.4){const g=G(B(w,h,6,c,0,h/2,0,.12),B(w+.9,.5,6.9,tc,0,h+.2,0,.14),B(w-.6,1,5.2,tc,0,h+.9,0,.3),B(w-2.6,.9,3.4,tc,0,h+1.7,0,.3),
  B(1.9,3.5,.3,'#7a4322',0,1.75,3.02,.08),B(2.3,.25,.5,'#fff',0,3.65,3.1,.06),B(.2,.2,.2,'#ffc52e',.6,1.7,3.25,.09),B(2.8,.3,1.2,'#d9d9e2',0,.15,3.6,.08));
  for(const s of[-1,1]){g.add(B(1.5,1.6,.2,'#fff',s*2.3,3.3,3.02,.06),B(1.2,1.3,.2,mt('#9fe4ff',{emissive:'#66c8ff',emissiveIntensity:.35,roughness:.1}),s*2.3,3.3,3.08,.04),B(1.7,.4,.5,'#c7663a',s*2.3,2.3,3.25,.08));for(let i=0;i<4;i++)g.add(B(.3,.3,.3,['#ff5fa8','#ffd21f','#fff','#ff4040'][i],s*2.3+(i-1.5)*.36,2.62,3.3,.12))}return g}
const cs=[['#ff8fb0','#8a3fe0'],['#ffd25e','#e8562c'],['#7fe0c4','#1f7fd6'],['#b9a2ff','#ff5fa8'],['#ff9f5a','#1fa88f'],['#8fd0ff','#e8262c']];
function calle(n=5,paso=9,z0=6){const g=G();const c=piso(120,160,'#4cc04a','#62d65c');c.position.set(0,-.02,-40);g.add(c);
  const r=new THREE.Mesh(new THREE.PlaneGeometry(9.4,160),mt('#4b4f63',{roughness:.85}));r.rotation.x=-Math.PI/2;r.position.set(0,.01,-40);r.receiveShadow=true;g.add(r);
  for(const s of[-1,1]){const a=B(2.6,.3,160,'#d6d2dc',s*6,.12,-40,.08);g.add(a)}
  for(let i=0;i<24;i++)g.add(B(.32,.04,2.4,'#fff',0,.03,30-i*5.4,.01));
  g.m=G();for(let i=0;i<n;i++)for(const s of[-1,1]){const q=(i*2+(s>0?1:0))%6,k=casa(...cs[q]);at(k,s*11.6,0,z0-i*paso-(s>0?3:0),-s*Math.PI/2);g.m.add(k);g.m.add(at(M(i%2?'arbol':'farol'),s*6.6,.2,z0-4.6-i*paso-(s>0?3:0),i%2?0:-s*Math.PI/2,i%2?.7:.9))}
  g.add(g.m);return g}
const nubes=(g,n=7,z=-55)=>{for(let i=0;i<n;i++){const k=G();for(let j=0;j<4;j++)k.add(B(5,2.6+rnd(i+j)*2,3,mt('#fff',{roughness:1,emissive:'#fff',emissiveIntensity:.25}),j*3-4.5,rnd(i*3+j)*1.6,0,.7));k.position.set((i-n/2)*13,18+rnd(i)*22,z);g.add(k)}};
const {X1,X2,X3,C,X6,H:HV}=T.X;
// transformación: nube + plumas volando
const poof=(g,s=1.2)=>{const p=new Puff(20,['#fff','#ffe3f1','#e8f4ff'],'s',s),f=new Puff(20,['#fff','#ffe9c4','#ffd1e6'],'b',.42);g.add(p.g,f.g);return(t,x,y,z,sd=1)=>{p.g.position.set(x,y,z);f.g.position.set(x,y,z);p.humo(t,sd,4.2,.8);f.bloques(t,sd+3,6.5,[0,.55,.7])}};
const estira=(o,q)=>{if(q>=0&&q<.5){const s=Math.sin(q/.5*9.4)*(1-q/.5);o.b.scale.set(1-.25*s,1+.38*s,1-.25*s)}}; // rebote al aparecer
const mama=(n='Mamá',camisa='#ff8fc0',piel='#eeb083',tb=true)=>new P({piel,camisa,pant:'#6b3fa0',zap:'#ff5fa8',cabeza:tb?['tubos']:['chongo'],nombre:n});
const vec=(n,camisa,piel,pant='#3b4a7a')=>new P({piel,camisa,pant,zap:'#ffb02e',cabeza:['pelo_vecino'],nombre:n});
const gMama=()=>new Gal({nombre:'Mamá',acc:['tubos'],cresta:false,color:'#ffd9ea',color2:'#ff9cc8',s:1.1}),gVec=()=>new Gal({nombre:'Don Ahorita',acc:['bigote'],color:'#d9954f',color2:'#8a5428',s:1.1}),gRichi=()=>new Gal({nombre:'Richi',acc:['gorra'],cresta:false,color:'#fff0a0',color2:'#ffc93d',s:.95});
const CG=[['#ffffff','#f1e3cf'],['#ffcf8a','#d98a3a'],['#c97a45','#7d4423'],['#fff0a0','#ffc93d'],['#cfe0ff','#86a8f0'],['#ffd0e4','#ff8fc0'],['#d8c4ff','#a07cf0']];
const papel=(g,z,y,w,n=11)=>{for(let i=0;i<n;i++){const x=(i/(n-1)-.5)*w,yy=y-1.1*(1-Math.pow(2*x/w,2));const c=['#ff3d8b','#ffd21f','#19c8c0','#ff7a1a','#a35bff'][i%5];g.add(B(w/n*.8,1.15,.05,mt(c,{emissive:c,emissiveIntensity:.25}),x,yy,z,.02));for(let k=-1;k<2;k++)g.add(B(w/n*.2,.35,.06,c,x+k*w/n*.27,yy-.66,z,.02))}};
const furioso=(p,t,k=1)=>{p.ai.rotation.set(-1.45+Math.sin(t*17)*.35*k,.2,.1);p.ad.rotation.set(-.6+Math.sin(t*13+1)*.5*k,0,-.6);p.t.rotation.x=.14;p.h.rotation.z=Math.sin(t*23)*.06*k;p.b.position.x=(rnd(Math.floor(t*30))-.5)*.08*k};
const enojo=(p,t)=>{const q=proy(p.hi,1.0*p.s);if(!q)return;const s=(.9+.2*Math.sin(t*18));cx.save();cx.translate(q[0]+95,q[1]+10);cx.scale(s,s);cx.strokeStyle='#ff1f3d';cx.lineWidth=13;cx.lineCap='round';for(let i=0;i<4;i++){cx.rotate(Math.PI/2);cx.beginPath();cx.arc(34,34,22,2.7,5.2);cx.stroke()}cx.restore()};

// ================= 1. GANCHO =================
const s1=set();s1.add(calle(6,9,2));nubes(s1);papel(s1,-3,11.5,17);papel(s1,-13,12.5,18);
const m1=[mama(),chars.vecino(),vec('Beto','#ff5b4a','#c98556'),mama('Doña Lucha','#19c8c0','#a96b42',false),mama('Tía Mary','#ffd21f','#f6c7a0'),vec('El Chuy','#8a3fe0','#e3a273')],k1=[gMama(),gVec(),...[2,0,3,1].map((c,i)=>new Gal({color:CG[c][0],color2:CG[c][1],nombre:['Beto','Doña Lucha','Tía Mary','El Chuy'][i]}))];
[...m1,...k1].forEach(p=>s1.add(p.g));const pf1=m1.map((_,i)=>poof(s1,i<2?1.4:1.1));
const w1=[[-2.1,1.5,.95],[2.1,1.5,-.95],[-5.2,-7,.9],[-1.6,-7.6,-.9],[1.8,-8,.9],[5.3,-7.4,-.9]];
function e1(t){luz({c:['#1f8df2','#6fd0ff','#fff1c9'],i:3,p:[8,18,15],niebla:['#bfe9ff',50,110]});
  m1.forEach((m,i)=>{const[x,z,r]=w1[i],x0=X1+(i<2?0:.08+i*.06),q=t-x0;m.g.visible=q<0;k1[i].g.visible=q>=0;pf1[i](q,x,.4,z+.4,i);
    if(q<0){m.reset().idle(t,i);m.pos(x,0,z,r);furioso(m,t+i*.7,1+t*.5);m.cara('n',Math.sin(t*21+i*2)>0?'3':'1',-1.1);const e=ss(x0-.5,x0,t);m.b.scale.set(1+e*.18,1+e*.08,1+e*.18);m.fin(t+.5,i)}
    else{const g=k1[i];g.reset().idle(t,i);const v=ss(x0+.7,x0+1,t);g.pos(x,Math.abs(Math.sin(q*9))*.5*Math.exp(-q*3),z,lerp(r,i<2?0:r*.4,v));g.aletea(t,Math.max(0,1-q*1.3)).coc(t,i);if(q<.8)g.furia();estira(g,q)}});
  sk=golpe(t,X1,1.4)+(t<X1?.06+.14*ss(0,X1,t):0);const z=ss(0,X1,t),z2=outc(X1,X1+.6,t);camara([lerp(1.6,0,z),lerp(3.6,4.4,z),lerp(17.5,15.5,z)+z2*2.6],[0,lerp(3.9,4.1,z)-z2*.1,0],44,t);
  return{et:t<X1?m1.slice(0,2):k1.slice(0,2),vida:t<X1?[1-.8*z,1-.8*z]:[1,1],hud(){const a=L.n1.s;if(t<X1){enojo(m1[0],t);enojo(m1[1],t+.4)}letra('SI TE ENOJAS…',t,a+L.n1.d*.2,X1-a-L.n1.d*.2+9,540,310,116,'#fff',-.04);letra('¡TE CONVIERTES EN',t,X1-.12,9,540,440,84,'#ffd21f',-.04);letra('GALLINA!',t,X1+.18,9,540,590,190,'#ff4b5c',-.05);flash(t>=X1?.7-(t-X1)*5:0)},sub:0}}

// ================= 2. TRÁNSITO =================
const s2=set();{const c=piso(160,220,'#4cc04a','#62d65c');c.position.set(0,-.02,-50);s2.add(c);const r=new THREE.Mesh(new THREE.PlaneGeometry(27,220),mt('#4b4f63',{roughness:.85}));r.rotation.x=-Math.PI/2;r.position.set(0,.01,-50);r.receiveShadow=true;s2.add(r);
  for(const s of[-1,1]){s2.add(B(3,.3,220,'#d6d2dc',s*15,.12,-50,.08));for(let i=0;i<7;i++){s2.add(at(casa(...cs[(i*2+(s>0?1:0))%6]),s*21,0,10-i*9.5,-s*Math.PI/2));s2.add(at(M(i%2?'arbol':'farol'),s*15.4,.2,5-i*9.5,i%2?0:-s*Math.PI/2,i%2?.8:1))}}
  for(const x of[-7.8,-2.6,2.6,7.8])for(let i=0;i<16;i++)s2.add(B(.28,.04,2.6,'#fff',x,.03,14-i*6,.01));nubes(s2,8,-80);
  const sm=G(B(.35,9,.35,'#33384a',0,4.5,0,.1),B(1.7,4.4,1,'#23283a',0,10.6,0,.2));['#5a1a20','#5a4a18','#3cff6a'].forEach((q,i)=>{const l=new THREE.Mesh(new THREE.SphereGeometry(.52,20,14),mt(q,i>1?{emissive:q,emissiveIntensity:1.6}:{}));l.position.set(0,12-i*1.35,.4);sm.add(l)});at(sm,-5.2,0,-3.4);s2.add(sm);s2.sm=sm}
const cc=['#ff5fa8','#ffd21f','#19c8c0','#ff7a1a','#8a3fe0','#3cba54','#e8262c','#3e7bff'],autos=[];
for(let r=0;r<7;r++)for(let c=0;c<5;c++){const i=r*5+c,k=at(M('coche',{azul:cc[(i*3+r)%8]}),(c-2)*5.2,0,-r*9.4+(c%2)*2.2);s2.add(k);const main=r===0&&c===2;const g=main?gVec():new Gal({color:CG[(i*5+2)%7][0],color2:CG[(i*5+2)%7][1],s:1.05});g.pi.visible=g.pd.visible=false;s2.add(g.g);autos.push({k,g,x:k.position.x,z:k.position.z,i,main})}
const v2=chars.vecino();v2.pi.visible=v2.pd.visible=false;s2.add(v2.g);const pf2=poof(s2,1.3);
function e2(t){const v=L.v1,q=t-X2,an=t>L.n2.s-.25;luz({c:['#1f8df2','#7fd6ff','#fff1c9'],i:3,p:[10,20,14],tg:[0,0,an?-14:0],niebla:['#bfe9ff',60,130]});s2.sm.visible=!an;
  autos.forEach(o=>{const b=an?Math.max(0,Math.sin(t*5+o.i*2.1))*.55:Math.sin(t*30+o.i)*.015,y=an?Math.abs(Math.sin(t*7+o.i))*.12:0;o.k.position.set(o.x,y,o.z+b);o.k.rotation.z=an?Math.sin(t*9+o.i)*.02:0;o.k.visible=an||o.i<13;const g=o.g;g.g.visible=(!o.main||q>=0)&&o.k.visible&&(an||o.main);if(!g.g.visible)return;
    g.reset().idle(t,o.i);g.pos(o.x,y+.45,o.z+b-1.0,0);g.coc(t,o.i);if(o.i%3===0)g.aletea(t+o.i,.8);if(o.i%4===1)g.furia();if(o.main&&!an){g.aletea(t,Math.max(0,1-q));g.h.rotation.y=Math.sin(t*3)*.5;estira(g,q)}});
  const X=autos[2].x,Z=autos[2].z;v2.g.visible=q<0;v2.reset().idle(t);v2.pos(X,-.55,Z-1.0,0);v2.ad.rotation.set(-1.25,.2,0);v2.ai.rotation.set(-2.3+Math.sin(t*19)*.35,0,.35);v2.cara('n','t',-1.2);v2.t.rotation.x=.12;v2.habla(t,v);v2.h.rotation.z=Math.sin(t*24)*.05;v2.fin(t+.4);pf2(q,X,2.4,Z-.6,5);
  sk=golpe(t,X2,1.3)+(t<X2?.05:0);const n=L.n2,z=ss(n.s-.25,E[2],t);
  if(!an)camara([1.4,5.2,lerp(12.6,10.6,ss(E[1],X2,t))+outc(X2,X2+.4,t)*1.2],[0,4.0,-1],44,t);else camara([lerp(-5,2,z),lerp(8,23,z),lerp(13,17,z)],[0,lerp(2,-1,z),lerp(-8,-17,z)],50,t);
  return{et:an?[]:[q<0?v2:autos[2].g],vida:[q<0?.25:1],hud(){if(q<0&&t>v.s)enojo(v2,t);flash(q>=0?.6-q*5:0);if(an){letra('200 GALLINAS',t,n.s+n.d*.42,9,540,330,140,'#ffd21f',-.05);letra('AL VOLANTE',t,n.s+n.d*.72,9,540,480,120,'#fff',-.05)}else letra('¡PIIIP!',t,E[1],.6,790,470,130,'#ffd21f',.1)}}}

// ================= 3. EL REGAÑO =================
const s3=set();{s3.add(piso(34,34,'#c98a4b','#d99a5a',.7),B(34,20,.6,'#7fd8e8',0,10,-7,.05),B(34,1,.8,'#fff',0,.5,-6.8,.1),B(12,.12,8,'#ff8fc0',0,.05,1,.05));
  s3.add(B(6.4,1.4,4.2,'#8a4b22',5.6,.8,-4,.15),B(6.1,.8,4,'#fff',5.6,1.7,-4,.25),B(6.2,.5,2.9,'#ff7a1a',5.6,2.1,-3.3,.2),B(1.6,.6,2.4,'#ffe9a0',8,2.3,-4,.25),B(.5,3.6,4.4,'#8a4b22',9,1.8,-4,.15));
  const w=B(4,4.4,.2,mt('#8fe0ff',{emissive:'#7fd8ff',emissiveIntensity:.7}),-4.4,9.4,-6.6,.06);s3.add(w,B(4.4,.3,.4,'#fff',-4.4,7.1,-6.5,.05),B(.16,4.4,.3,'#fff',-4.4,9.4,-6.5,.02));const l=letrero('CUARTO\nDE RICHI\nNO ENTRAR',3.8,2.5,'#fff6d8','#d9364f',150);l.position.set(2.4,9.4,-6.6);s3.add(l);
  for(let i=0;i<13;i++){const c=cc[i%8],x=(rnd(i*3)-.5)*15,z=-4+rnd(i*7)*3+(i%3)*.4;s3.add(at(B(1.3,.22,1.0,c,0,0,0,.1),x,.14+(i%4)*.18,z,rnd(i)*6))}for(let i=0;i<9;i++)s3.add(at(M('plato'),-6.2,.05+i*.2,-2.6,i,1.1));s3.add(at(M('sueter'),-3.2,.75,-4.4,.6,.7))}
const m3=mama(),g3=gMama(),r3=chars.richi();s3.add(m3.g,g3.g,r3.g);const ch3=M('chancla');s3.add(ch3);const pf3=poof(s3,1.5),es3=[0,1,2,3,4].map(i=>{const m=B(.42,.42,.12,mt('#ffd21f',{emissive:'#ffb000',emissiveIntensity:.8}),0,0,0,.05);s3.add(m);return m});
function e3(t){const m=L.m1,r=L.r1,q=t-X3,h=t-C;luz({c:'#7fd8e8',i:2.4,h:1.05,p:[6,17,16],hc:0xffe8d0});const e=ss(m.s,X3,t);
  m3.g.visible=q<0;g3.g.visible=q>=0;m3.reset().idle(t);m3.pos(-2.2,0,1,.85);furioso(m3,t,.6+e);m3.ai.rotation.set(-1.5+Math.sin(t*15)*.18,.2,0);m3.cara('n','t',-1.2);m3.habla(t,m);m3.b.scale.x*=1+e*.16;m3.b.scale.z*=1+e*.16;m3.fin(t+.3);
  const tr=t>r.e-.05&&t<C;g3.reset().idle(t,2);g3.pos(-2.3,0,1.2,q<.6?.85:.6);if(q<1.1&&q>=0){g3.aletea(t,1-q*.8).coc(t);g3.g.position.y=Math.abs(Math.sin(q*8))*.7*Math.exp(-q*2)}if(q>.5&&t<r.s)g3.g.rotation.y=.2;if(t>r.s)g3.g.rotation.y=.95;if(tr){g3.furia();g3.b.rotation.x=-.25*Math.sin(cl((t-r.e)/.5)*3.14);g3.aletea(t,.7)}if(h>0){g3.furia().aletea(t,.5,18);g3.pico(.6*(Math.sin(t*20)>0));g3.g.position.y=Math.abs(Math.sin(h*10))*.4}estira(g3,q);pf3(q,-2.2,.6,1.4,2);
  r3.reset().idle(t);r3.pos(2.4,0,1.2,-.7);r3.extra=q<0?'gota':'';r3.cara(q<0?'susto':q<.9?'susto':'n',q<0?'t':'1',1);if(t>r.s-.15){r3.g.rotation.y=-.25;r3.cara('feliz','D',1);r3.ai.rotation.set(-.4,0,1.0);r3.ad.rotation.set(-.4,0,-1.0)}r3.habla(t,r);
  if(h>=0){const k=cl(h/.4);r3.cara('xx','2',1);r3.g.position.set(2.4+k*1.3,Math.sin(k*3.14)*1.4+.45*k,1.2);r3.b.rotation.x=-1.45*k;r3.b.position.y=.3*k;r3.ai.rotation.set(0,0,1.2*k);r3.ad.rotation.set(0,0,-1.2*k)}r3.fin(t+.9);
  const f=cl((t-C+.4)/.4);ch3.visible=t>C-.4;ch3.scale.setScalar(1.15);if(h<0){ch3.position.set(lerp(-1.2,2.1,f),lerp(2.6,3.9,f)+Math.sin(f*3.14)*.7,lerp(1.8,1.9,f));ch3.rotation.set(f*13,1.2,f*3)}else{ch3.position.set(2.1-h*2.4,Math.max(.2,4+h*5-h*h*16),2.2+h*1.4);ch3.rotation.set(h*9*(h<.85),1.2,0)}
  es3.forEach((s,i)=>{s.visible=h>.2;const a=t*5+i*1.257;s.position.set(3.9+Math.cos(a)*1.3,2.6+Math.sin(t*4+i)*.2,.2+Math.sin(a)*.8);s.rotation.set(a,a,0)});
  sk=golpe(t,X3,1.4)+golpe(t,C,1.6)+(q<0?.04+.12*e:0);
  if(q<0)camara([-.5,4.4,lerp(18,14.5,e)],[0,4,0],42,t);else if(t<r.s-.12)camara([-.9,3.6,14.2],[-.9,3.2,1],42,t);else if(t<r.e+.1)camara([1.4,4,11.4-(t-r.s)],[2.2,3.9,1.2],40,t);else camara([.2,4.2,17.5],[.3,3.4,1],42,t);
  return{et:q<0?[m3,r3]:t<r.s-.12?[g3]:t<r.e+.1?[r3]:[g3,r3],vida:q<0?[1-.85*e,.8]:t>C?[1,.12]:[1,1],hud(){if(q<0&&t>m.s+.5)enojo(m3,t);flash(q>=0&&q<.3?.6-q*5:0);if(h>=0&&h<.3)rayas(t,.35);letra('¡PAF!',t,C,.9,640,440,230,'#ffd21f',-.1);if(h>.45)letra('SÍ HAY REGAÑO',t,C+.45,2,540,330,110,'#ff4b5c',-.04)}}}

// ================= 4-6. PLAZA: LA FUNCIÓN =================
const sP=set();{const c=piso(120,120,'#e0a36a','#efb880',.8);sP.add(c);for(let i=0;i<5;i++)sP.add(at(casa(...cs[i]),(i-2)*9.4,0,-17));for(let i=0;i<5;i++)sP.add(at(casa(...cs[(i+2)%6]),(i-2)*9.4,0,33,Math.PI));for(const s of[-1,1])for(let i=0;i<4;i++){sP.add(at(casa(...cs[(i+(s>0?3:0))%6]),s*22,0,-6+i*9.4,-s*Math.PI/2),at(M(i%2?'arbol':'farol'),s*14,0,-7+i*8,-s*Math.PI/2,.95))}
  sP.add(B(13,1.6,6.5,'#8a3fe0',0,.8,-7,.15),B(13.4,.25,6.9,'#ffc52e',0,1.62,-7,.08));for(let i=0;i<11;i++)sP.add(B(.7,8.6,.6,i%2?'#d61f3a':'#b3152d',(i-5)*1.1,5.9,-9.6,.28));for(const s of[-1,1])sP.add(B(.7,10,.7,'#ffc52e',s*6.3,5,-9.2,.15));sP.add(B(13.6,1.9,.6,'#ffc52e',0,10.8,-9.1,.2));const l=letrero('SHOW DE CHISTES',12.6,1.6,'#d61f3a','#fff6d8',104);l.position.set(0,10.8,-8.75);sP.add(l);
  papel(sP,-2,14.5,26,13);papel(sP,8,15,28,13);papel(sP,18,15,28,13)}
const pub=[];for(let r=0;r<4;r++)for(let c=0;c<6;c++){const i=r*6+c;const o={i,x:(c-2.5)*2.75+(r%2?.7:-.4),z:1.2+r*2.9,c:CG[(i*4+1)%7]};if(i===9)o.don=1;o.g=o.don?gVec():new Gal({color:o.c[0],color2:o.c[1],s:.9});sP.add(o.g.g);if(r<3&&!o.don){o.p=i%2?vec('',cc[i%8],pcol(i)):mama('',cc[(i*3)%8],pcol(i+1),i%4<2);o.p.g.scale.setScalar(.82);sP.add(o.p.g)}pub.push(o)}
function pcol(i){return['#eeb083','#c98556','#f6c7a0','#a96b42','#e3a273'][i%5]}
const pfP=[0,1,2,3,4,5,6,7,8].map(()=>poof(sP,1.2)),rP=chars.richi(),gR=gRichi(),ab=chars.abuela(),mic=M('micro'),huevo=new THREE.Mesh(new THREE.SphereGeometry(.42,24,18),mt('#fff6e6'));huevo.scale.set(1,1.3,1);huevo.castShadow=true;sP.add(rP.g,gR.g,ab.g,huevo);mic.position.set(0,-1.55,.45);mic.rotation.x=.9;mic.scale.setScalar(1.15);rP.ad.add(mic);
const oll=M('ollota');sP.add(oll);const don=pub[9].g,pf6=poof(sP,1.6),vap=new Puff(12,['#fff'],'s',.8);sP.add(vap.g);const D=[1.9,0,3.2];
const tarde=()=>luz({c:['#3b1a7a','#d6478f','#ffb35a'],i:1.9,col:0xffd6a8,h:.85,hc:0xffc9e0,sg:0x7a4a70,p:[9,18,16],niebla:['#e88aa0',45,95]});
function e4(t){tarde();const n4=L.n4.s,rs=L.r2,rm=L.r3,ri=L.t1,LG=ri.s+.55,sil=t>rm.e+.45&&t<ri.s-.05,rie=t>=ri.s-.05;oll.visible=vap.g.visible=gR.g.visible=ab.g.visible=false;pf6(-1,0,0,0);
  foco.intensity=38;foco.position.set(0,20,6);foco.target.position.set(0,2,-6);
  pub.forEach((o,k)=>{const x0=LG+(k%9)*.13+(k>8?.06:0),q=o.p?t-x0:-1,g=o.g;g.g.visible=q<0;if(o.p)o.p.g.visible=q>=0;
    if(q<0){g.reset().idle(t*(sil?.35:1),o.i);g.pos(o.x,0,o.z,Math.PI);if(!sil&&!rie)g.coc(t*.6,o.i);if(sil){g.h.rotation.z=(o.i%2?1:-1)*.32*ss(rm.e+.6,rm.e+.8,t);g.h.rotation.y=0}if(rie){g.aletea(t+o.i,.8);g.pico(Math.abs(Math.sin(t*14+o.i)));g.g.position.y=Math.abs(Math.sin(t*11+o.i))*.5}}
    else{const p=o.p;p.reset().idle(t,o.i);p.pos(o.x,Math.abs(Math.sin(t*9+o.i))*.45,o.z,Math.PI);p.ai.rotation.set(-2.8+Math.sin(t*16+o.i)*.3,0,.4);p.ad.rotation.set(-2.8-Math.sin(t*16+o.i)*.3,0,-.4);p.cara('feliz',Math.sin(t*15+o.i)>0?'D':'3',1);estira(p,q);p.fin(t,o.i)}});
  pfP.forEach((f,i)=>{const o=pub[[0,1,2,3,4,5,6,7,8][i]];f(t-LG-i*.13,o.x,.4,o.z,i)});
  const en=ss(E[3]+.3,rs.s-.1,t);rP.g.visible=!rie;rP.reset().idle(t);rP.pos(lerp(7,0,en),1.75,-5.6,en<1?-1.2*(1-en):0);if(en<1)rP.corre(t,10,.5*(1-en)+.1);rP.ad.rotation.set(-2.05,.45,0);mic.visible=true;rP.ai.rotation.set(-.2,0,.35);rP.extra='';rP.cara('n','s',1);
  if(t>rs.s&&t<rs.e)rP.ai.rotation.set(-.9+Math.sin(t*8)*.25,0,.6);if(t>rm.s-.1){rP.ai.rotation.set(-1.0,0,1.35);rP.cara('feliz','D',1)}if(sil){rP.extra='gota';rP.cara('izq','-',1)}if(rie){rP.cara('feliz','D',1);rP.ai.rotation.set(-2.9,0,.4);rP.b.position.y=Math.abs(Math.sin(t*9))*.5}rP.habla(t,rs);rP.habla(t,rm);rP.fin(t+.2);
  const hq=t-HV,hg=pub[8];huevo.visible=hq>0;huevo.position.set(hg.x,Math.max(.5,1.4-hq*6),hg.z+1.6);if(sil&&hq>-.25&&hq<.4)hg.g.g.position.y=.35*Math.sin(cl((hq+.25)/.65)*3.14);
  sk=golpe(t,rm.e+.06,.5)+(rie?.05:0);const z=ss(E[3],E[4],t);
  if(t<E[4])camara([lerp(-6,0,z),lerp(5,7.6,z),lerp(24,18,z)],[0,lerp(3.4,5.2,z),-4],46,t);else if(t<rm.s-.12)camara([.6,5,lerp(5.4,3.6,ss(E[4],rs.e,t))],[0,5.0,-5.6],42,t);else if(t<rm.e+.45)camara([0,5.1,2.3],[0,5.4,-5.6],38,t);else if(sil)camara([.6,4.6,-5.2+(t-rm.e)*.5],[.4,1.6,5],50,t);else camara([lerp(3,-2,ss(ri.s,E[5],t)),6.4,-4.6],[0,2.0,5.5],54,t);
  return{et:t>E[4]&&t<rm.e+.45?[rP]:[],hud(){if(t<E[4]){letra('LA CURA:',t,L.n3.s+.1,9,540,330,96,'#fff',-.04);letra('¡REÍRSE!',t,L.n3.s+L.n3.d*.55,9,540,480,180,'#ffd21f',-.05)}if(sil){letra('CRI… CRI…',t,rm.e+.62,1,540,420,110,'#fff',.04)}if(rie)confeti(t,60,3,ss(LG,LG+.4,t))}}}
function e6(t){tarde();const v2_=L.v2,r4=L.r4,v3=L.v3,r5=L.r5,a=L.a1,b=L.a2,q=t-X6,bt=b.s-.1,osc=ss(bt,bt+.25,t);pfP.forEach(f=>f(-1,0,0,0));huevo.visible=false;foco.intensity=14;foco.position.set(0,20,12);foco.target.position.set(0,2,3);
  if(osc>0)luz({c:['#1a0626','#6a1030','#ff5a2a'],i:1.5,col:0xffa070,h:.6,hc:0xff9a80,p:[-8,14,14]});
  pub.forEach(o=>{if(!o.don)o.g.g.visible=false;if(o.p){const f=t<L.v2.s-.25,p=o.p;p.g.visible=true;const c=o.i%6-2.5;p.reset().idle(t,o.i);p.pos(c*2.7+((o.i/6|0)%2)*.8,(o.i/6|0)>0?1.75:0,-2.4-(o.i/6|0)*2.2,0);if(f){p.b.position.y=Math.abs(Math.sin(t*9+o.i))*.5;p.ai.rotation.set(-2.8,0,.4);p.ad.rotation.set(-2.8,0,-.4);p.cara('feliz','D',1)}else p.cara(q>0?'susto':'n',q>0?'2':'-',q>0?1:0);if(osc>.5)p.cara('susto','t',1);p.fin(t,o.i)}});
  don.g.visible=true;don.reset();don.pos(-1.9,0,D[2],t<r4.s-.1?0:.75);don.idle(t*.45,3);don.habla(t,v2_);don.habla(t,v3);if(t>v3.s-.1&&t<v3.e+.1){don.g.rotation.y=.2;don.h.rotation.z=.35}if(q>0){don.g.rotation.y=t>a.s?0:.9;don.h.rotation.z=0}
  rP.g.visible=q<0;mic.visible=false;rP.reset().idle(t);const w=ss(E[5]+.6,L.v2.s,t);rP.pos(lerp(6.5,D[0],w),0,D[2],w<1?-1.2:-.6);if(w<1)rP.corre(t,11,.7);rP.extra=t>v2_.s?'gota':'';rP.cara('n','s',1);if(t>v2_.s-.1&&t<r4.s)rP.cara('n','-',0);if(t>r4.s-.1){rP.ai.rotation.set(-1.1,-.3,.2);rP.ad.rotation.set(-1.1+Math.sin(t*9)*.3,.3,-.2);rP.cara('n','-',.3)}if(t>v3.s)rP.cara('cerrado','t',-.6);if(t>r5.s-.15){const e=ss(r5.s,X6,t);furioso(rP,t,1.4);rP.cara('n','3',-1.3);rP.b.scale.set(1+e*.24,1+e*.1,1+e*.24);rP.extra=''}rP.habla(t,r4);rP.habla(t,r5);rP.fin(t+.6);
  gR.g.visible=q>=0;gR.reset().idle(t,5);gR.pos(D[0],0,D[2],lerp(-.5,0,ss(X6+.6,X6+.9,t)));if(q<1.1){gR.aletea(t,1-q*.7).coc(t);gR.g.position.y=Math.abs(Math.sin(q*9))*.7*Math.exp(-q*2.5)}if(q<.7)gR.furia();if(t>a.s-.4){gR.g.rotation.y=.5;gR.h.rotation.set(-.25,.25,0)}if(t>bt){gR.g.rotation.y=0;gR.g.position.x=D[0]+(rnd(t*60)-.5)*.14;gR.h.rotation.set(0,Math.sin(t*22)*.12,0);gR.aletea(t,.35,40);don.g.position.x+=(rnd(t*55+3)-.5)*.14}if(t>b.e+.12)gR.coc(t*1.5).aletea(t,1);estira(gR,q);pf6(q,D[0],.5,D[2]+.3,7);
  const A=ss(a.s-.6,a.s-.05,t);ab.g.visible=t>a.s-.62;ab.reset();const s=osc>0;ab.pos(s?0:lerp(11,5.0,A),s?1.3:0,s?-.7:D[2]-.2,s?0:-.95);if(A<1)ab.corre(t,9,.3);else ab.idle(t);ab.g.scale.setScalar(s?1.0:.74);ab.ad.rotation.set(-.4,0,-.4);ab.ai.rotation.set(-.4,0,.4);if(!s){ab.ai.rotation.set(-1.3,-.5,0);ab.ad.rotation.set(-1.3,.5,0);ab.t.rotation.x=.12}ab.cara('feliz','s',1);ab.habla(t,a);if(s){ab.ai.rotation.set(-1.1,-.6,0);ab.ad.rotation.set(-1.1+Math.sin(t*9)*.15,.6,0);ab.cara(t>b.e?'feliz':'n',t>b.e?'D':'s',-1)}ab.habla(t,b);ab.fin(t+.7);
  oll.visible=s;oll.position.set(0,0,1.9);oll.scale.setScalar(.92);vap.g.visible=s;vap.i.forEach((m,i)=>{const u=(t*.7+i/12)%1;m.position.set((i%2?1:-1)*(1.0+rnd(i)*.7),2.3+u*2.8,1.9+(rnd(i*3)-.5)*1.4);m.scale.setScalar(.5*Math.sin(u*3.14)*(.4+rnd(i*5)*.5)+.001)});if(s){don.g.position.x-=1.05;gR.g.position.x+=1.05;don.g.position.z=gR.g.position.z=3.4;roja.color.set(0xff6a20);roja.intensity=38;roja.position.set(0,1.2,6)}
  sk=golpe(t,X6,1.6)+golpe(t,bt,1)+(t>r5.s&&q<0?.14:0);
  if(t<v2_.s-.25){const z=ss(E[5],v2_.s-.25,t);camara([lerp(3,-1.2,z),lerp(6.5,3.6,z),lerp(22,15,z)],[lerp(0,-1.3,z),lerp(4,2.8,z),0],44,t)}
  else if(t<r4.s-.12)camara([-1.5,3.3,11.2-(t-v2_.s)*.6],[-1.9,2.9,D[2]],38,t);else if(t<v3.s-.12)camara([.3,4.2,16.4],[.2,3.4,D[2]],40,t);else if(t<r5.s-.1)camara([-1.6,3.2,10.2],[-1.9,3,D[2]],36,t);else if(q<0)camara([1.3,3.9,lerp(12,9.8,ss(r5.s,X6,t))],[1.9,3.7,D[2]],40,t);else if(t<a.s-.55)camara([.2,3.3,15],[.1,2.6,D[2]],40,t);else if(!s)camara([2.8,3.7,16.2],[3.2,3.0,D[2]],40,t);else camara([0,5.2,lerp(21,18.6,ss(bt,E[6],t))],[0,3.7,1.5],46,t);
  return{et:t<v2_.s-.25?[]:t<r4.s-.12?[don]:t<v3.s-.12?[don,rP]:t<r5.s-.1?[don]:q<0?[rP]:t<a.s-.55?[don,gR]:s?[don,gR]:[gR,ab],vida:t<v3.s-.12?[1,.6]:t<r5.s-.1?[1]:q<0?[.12]:s?[.1,.1]:[1,1],hud(){if(t<v2_.s-.25)confeti(t,50,3,1-ss(v2_.s-.7,v2_.s-.25,t));if(t>v2_.e+.02&&t<r4.s-.12)txt('?',820,520,240,'#ffd21f',{rot:.15});if(t>r5.s&&q<0){enojo(rP,t);rayas(t,.25)}flash(q>=0&&q<.3?.7-q*5:0);letra('¡OH, NO!',t,X6+.35,1,540,270,170,'#ff4b5c');if(s){letra('CONTINUARÁ…',t,b.e+.3,9,540,330,132,'#ffd21f',-.04)}flash(ss(E[6]-.12,E[6],t)*.9)}}}

// ---- subtítulos ----
const col={narrador:'#ffd21f',mama:'#6fb7ff',richi:'#ff6d6d',vecino:'#ffb35a',abuela:'#d79bff',risas:'#7bff4a'};
function subs(t){const l=T.lineas.find(l=>t>=l.s-.03&&t<l.s+l.d+.12);if(!l)return;const w=l.palabras;let i=w.findIndex((q,j)=>t<(w[j+1]?w[j+1].t:1e9));
  const g=[];let c=[],n=0;w.forEach((q,j)=>{if(c.length&&(n+q.p.length>13||/[.!?…]$/.test(w[j-1].p))){g.push(c);c=[];n=0}c.push(j);n+=q.p.length+1});g.push(c);const f=g.find(a=>a.includes(i))||g[0];
  cx.font='900 86px Poppins';const sp=24,ws=f.map(j=>cx.measureText(w[j].p.toUpperCase()).width),tot=ws.reduce((a,b)=>a+b,0)+sp*(f.length-1),k=Math.min(1,960/tot)*(.8+.2*back(w[f[0]].t-.03,w[f[0]].t+.12,t));let x=-tot/2;
  cx.save();cx.translate(540,1400);cx.scale(k,k);f.forEach((j,q)=>{const a=j===i;txt(w[j].p.toUpperCase(),x+ws[q]/2,a?-5:0,86,a?col[l.who]:'#fff',{sc:a?1.07:1,st:.24});x+=ws[q]+sp});cx.restore()}
const F=[e1,e2,e3,e4,e4,e6],SI=[0,1,2,3,3,3];
function dibuja(t){let i=0;while(i<5&&t>=E[i+1])i++;S.forEach((g,j)=>g.visible=SI[i]===j);roja.color.set(0xff2040);const r=F[i](t);componer();(r.et||[]).forEach((p,j)=>p.g.visible&&p.nombre&&etiqueta(p,r.vida?.[j]??1));r.hud&&r.hud();if(r.sub!==0)subs(t);if(i&&i!==5)flash(.5-(t-E[i])*7)}
window.go=t=>{const a=performance.now();dibuja(t);const d=out.toDataURL('image/jpeg',.94);return[performance.now()-a,d]};
window.portada=()=>{const t=X1+.95;S.forEach((g,j)=>g.visible=!j);e1(t);componer();txt('¡NO TE',540,330,170,'#fff',{rot:-.05,max:960});txt('ENOJES!',540,520,215,'#ffd21f',{rot:-.05,max:980});return[0,out.toDataURL('image/jpeg',.95)]};
window.fin_=E[6];window.ready=1;
