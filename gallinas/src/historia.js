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
const {X0,X1,K1,X2,K2,R1,X4,X5,X6,P0}=T.X;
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
const m1=[vec('El Chuy','#ff7a1a','#e3a273'),chars.vecino(),vec('Beto','#ff5b4a','#c98556'),mama('Doña Lucha','#19c8c0','#a96b42',false),mama('Tía Mary','#ffd21f','#f6c7a0'),vec('El Güero','#8a3fe0','#f6c7a0')],k1=[new Gal({nombre:'El Chuy',color:'#ffcf8a',color2:'#ff7a1a',s:1.1}),gVec(),...[2,0,3,1].map((c,i)=>new Gal({color:CG[c][0],color2:CG[c][1],nombre:['Beto','Doña Lucha','Tía Mary','El Güero'][i]}))];
[...m1,...k1].forEach(p=>s1.add(p.g));const pf1=m1.map((_,i)=>poof(s1,i<2?1.4:1.1));
const w1=[[-2.1,1.5,.95],[2.1,1.5,-.95],[-5.2,-7,.9],[-1.6,-7.6,-.9],[1.8,-8,.9],[5.3,-7.4,-.9]];
function e1(t){luz({c:['#1f8df2','#6fd0ff','#fff1c9'],i:3,p:[8,18,15],niebla:['#bfe9ff',50,110]});
  m1.forEach((m,i)=>{const[x,z,r]=w1[i],x0=X0+(i<2?0:.08+i*.06),q=t-x0;m.g.visible=q<0;k1[i].g.visible=q>=0;pf1[i](q,x,.4,z+.4,i);
    if(q<0){m.reset().idle(t,i);m.pos(x,0,z,r);furioso(m,t+i*.7,1+t*.5);m.cara('n',Math.sin(t*21+i*2)>0?'3':'1',-1.1);const e=ss(x0-.5,x0,t);m.b.scale.set(1+e*.18,1+e*.08,1+e*.18);m.fin(t+.5,i)}
    else{const g=k1[i];g.reset().idle(t,i);const v=ss(x0+.7,x0+1,t);g.pos(x,Math.abs(Math.sin(q*9))*.5*Math.exp(-q*3),z,lerp(r,i<2?0:r*.4,v));g.aletea(t,Math.max(0,1-q*1.3)).coc(t,i);if(q<.8)g.furia();estira(g,q)}});
  sk=golpe(t,X0,1.4)+(t<X0?.06+.14*ss(0,X0,t):0);const z=ss(0,X0,t),z2=outc(X0,X0+.6,t);camara([lerp(1.6,0,z),lerp(3.6,4.4,z),lerp(17.5,15.5,z)+z2*2.6],[0,lerp(3.9,4.1,z)-z2*.1,0],44,t);
  return{et:t<X0?m1.slice(0,2):k1.slice(0,2),vida:t<X0?[1-.8*z,1-.8*z]:[1,1],hud(){const a=L.n1.s;if(t<X0){enojo(m1[0],t);enojo(m1[1],t+.4)}letra('SI TE ENOJAS…',t,a+L.n1.d*.2,X0-a-L.n1.d*.2+9,540,310,116,'#fff',-.04);letra('¡TE CONVIERTES EN',t,X0-.12,9,540,440,84,'#ffd21f',-.04);letra('GALLINA!',t,X0+.18,9,540,590,190,'#ff4b5c',-.05);flash(t>=X0?.7-(t-X0)*5:0)},sub:0}}

// ---- reparto y utilería de esta historia ----
const RT={P:{camisa:'#e8262c',pant:'#ffffff',zap:'#22242e'}};
const dona=()=>mama('Doña Lucha','#19c8c0','#a96b42',false),gDona=()=>new Gal({nombre:'Doña Lucha',acc:['chongo'],cresta:false,color:'#9fe8e0',color2:'#19a8a0',s:1.05});
const beto=()=>new P({piel:'#c98556',...RT.P,cabeza:['pelo_richi'],nombre:'Beto',s:.86}),gBeto=()=>new Gal({nombre:'Beto',color:'#ff8a7a',color2:'#e8262c',s:.98});
const cil=(r1,r2,h,c,x=0,y=0,z=0)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,36),mt(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;return m};
const gRoco=()=>{const g=new Gal({nombre:'Don Roco',acc:['bigote'],color:'#b5652f',color2:'#5a2c14',s:1.35});const so=G(cil(1.25,1.3,.12,'#f2cf7a',0,.6,0),cil(.42,.62,.6,'#f2cf7a',0,.92,0),cil(.63,.64,.16,'#d61f3a',0,.72,0));so.rotation.x=-.06;g.hi.add(so);return g};
const pan=(k=1)=>{const g=G();const m=new THREE.Mesh(new THREE.SphereGeometry(.5,24,16),mt('#e39a3c',{roughness:.6}));m.scale.set(1.35,.62,.75);m.castShadow=true;g.add(m,B(.9,.08,.1,'#ffd98f',0,.29,0,.04));g.scale.setScalar(k);return g};
const pica=(g,t,f=.105)=>{const s=Math.abs(Math.sin(t/f*Math.PI/2));g.cu.rotation.x=.25+s*.6;g.h.rotation.x=s*.5;g.h.position.z=.62+s*.35;return g};
const tirita=(x,y,r)=>at(B(.42,.15,.05,'#ffd9a8',0,0,0,.05),x,y,.63);

// ================= 2. PANADERÍA =================
const s2=set();{s2.add(piso(34,34,'#f2d3a0','#fbe2b8',.7),B(34,20,.6,'#ff8fb0',0,10,-6,.05),B(34,3.4,.7,'#fff',0,1.7,-5.8,.1));for(let i=0;i<9;i++)s2.add(B(2,1.1,1.6,i%2?'#fff':'#e8262c',(i-4)*2,11,-4.8,.12));const l=letrero('PANADERÍA',9,1.8,'#8a3fe0','#fff6d8',150);l.position.set(0,13.1,-5.4);s2.add(l);
  for(const y of[5.2,7.6])s2.add(B(12,.25,1.6,'#a9682f',0,y,-5,.06));for(let i=0;i<14;i++){const p=pan(1.1);p.position.set((i%7-3)*1.6,i<7?5.75:8.15,-4.8);p.rotation.y=rnd(i)*.8-.4;s2.add(p)}
  s2.add(B(13,2.6,2,'#19c8c0',0,1.3,-3,.15),B(13.4,.3,2.4,'#fff',0,2.7,-3,.1));for(let i=0;i<6;i++){const d=new THREE.Mesh(new THREE.TorusGeometry(.42,.2,14,28),mt(['#ff5fa8','#7a3b1a','#ffd21f'][i%3]));d.rotation.x=-1.2;d.position.set((i-2.5)*1.9,3.05,-2.6);d.castShadow=true;s2.add(d)}}
const a2=mama(),b2=dona(),ga=gMama(),gb=gDona(),bol=pan(1.5);s2.add(a2.g,b2.g,ga.g,gb.g,bol);const pa=poof(s2,1.4),pb=poof(s2,1.4);
function e2(t){const q=t-X1,tug=Math.sin(t*13)*.28,e=ss(L.s2.s,X1,t);luz({c:'#ff8fb0',i:2.4,h:1,p:[6,17,16],hc:0xffe8d0});
  for(const[p,s]of[[a2,-1],[b2,1]]){p.g.visible=q<0;p.reset().idle(t,s);p.pos(s*2.15+tug,0,.8,-s*1.15);p.ai.rotation.set(-1.4,-.15,0);p.ad.rotation.set(-1.4,.15,0);p.t.rotation.x=-.1+Math.sin(t*13)*.1*s;p.cara('n','t',-1.2);p.b.scale.x=p.b.scale.z=1+e*.16;p.habla(t,s<0?L.s1:L.s2);p.fin(t+s)}
  bol.position.set(tug,3.65,1.1);bol.rotation.z=tug*.3;if(q>=0)bol.position.set(tug*1.2,2.9,2.1);
  for(const[g,s]of[[ga,-1],[gb,1]]){g.g.visible=q>=0;g.reset();g.pos(s*2.0+tug*1.2,Math.abs(Math.sin(q*9))*.5*Math.exp(-q*3),1.2,-s*1.25);if(q<.45)g.aletea(t);else g.aletea(t,.35).furia();g.h.position.z=.75;g.cu.rotation.x=.12;estira(g,q)}
  pa(q,-2.1,.5,1.2,1);pb(q,2.1,.5,1.2,2);sk=golpe(t,X1,1.3)+.05+e*.1;
  if(t<L.s2.s-.04)camara([1.2,4.6,18.4-(t-E[1])],[-.25,3.9,0],42,t);else if(q<0)camara([-1.2,4.6,17.6-(t-L.s2.s)],[.25,3.9,0],42,t);else camara([0,3.8,16.5-q],[0,3.0,0],42,t);
  return{et:q<0?[a2,b2]:[ga,gb],vida:q<0?[1-.8*e,1-.8*e]:[1,1],hud(){if(q<0){enojo(a2,t);enojo(b2,t+.4)}flash(q>=0?.6-q*5:0);letra('¡SUELTA!',t,X1+.3,1,540,330,150,'#ffd21f')}}}

// ================= 3. PARTIDO =================
const s3=set();{const c=piso(120,120,'#3fb54a','#53cf5c');s3.add(c);for(let i=0;i<6;i++){const f=B(40,.02,3.4,'#57d162',0,.015,8-i*6.8,.005);f.material=mt('#62dd6c',{transparent:true,opacity:.4});s3.add(f)}for(const s of[-1,1])s3.add(B(.25,.05,40,'#fff',s*11,.03,-4,.01));s3.add(B(22,.05,.25,'#fff',0,.03,-13,.01),B(13,.05,.25,'#fff',0,.03,-6,.01));
  for(const s of[-1,1])s3.add(B(.35,6,.35,'#fff',s*4.6,3,-13,.1),B(.06,6,.06,'#fff',s*4.6,3,-16,.01));s3.add(B(9.5,.35,.35,'#fff',0,6,-13,.1));for(let i=0;i<15;i++)s3.add(B(.05,6,.05,'#eaf4ff',(i-7)*.65,3,-15.6,.01));for(let i=0;i<9;i++)s3.add(B(9.2,.05,.05,'#eaf4ff',0,.4+i*.68,-15.6,.01));
  for(let i=0;i<5;i++){s3.add(at(casa(...cs[i]),(i-2)*9.4,0,-25),at(casa(...cs[(i+3)%6]),(i-2)*9.4,0,26,Math.PI))}for(const s of[-1,1])for(let i=0;i<4;i++)s3.add(at(M('arbol'),s*15,0,-14+i*9,i,.9));nubes(s3,7,-60);papel(s3,-19,13.5,26,13)}
const balT=(()=>{const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,512,256);g.fillStyle='#1c1c26';for(let r=0;r<4;r++)for(let i=0;i<5;i++){const x=(i+.5*(r%2))*102+30,y=36+r*62;g.beginPath();for(let k=0;k<5;k++)g.lineTo(x+22*Math.cos(k*1.257-1.57),y+22*Math.sin(k*1.257-1.57));g.fill()}const t=new THREE.CanvasTexture(c);t.colorSpace='srgb';return t})();
const bal=new THREE.Mesh(new THREE.SphereGeometry(.55,28,20),new THREE.MeshStandardMaterial({map:balT,roughness:.4}));bal.castShadow=true;s3.add(bal);
const ri3=chars.richi(),be3=beto(),gB3=gBeto();s3.add(ri3.g,be3.g,gB3.g);const pf3=poof(s3,1.4);
function e3(t){const q=t-X2,B0=[2.9,0,-8.5],R0=[-1.9,0,1.5],k1=t-K1,k2=t-K2,e=ss(L.b2.s,X2,t);luz({c:['#1f8df2','#6fd0ff','#e8f9ff'],i:3,p:[9,18,14],tg:[0,0,-4],niebla:['#bfe9ff',60,120]});
  be3.g.visible=q<0;be3.reset().idle(t);be3.pos(...B0,.25);if(t<L.r1.s){be3.b.position.y=Math.abs(Math.sin(t*9))*.5;be3.ai.rotation.set(-2.8+Math.sin(t*16)*.3,0,.5);be3.ad.rotation.set(-2.8-Math.sin(t*16)*.3,0,-.5);be3.cara('feliz','D',1)}else if(t<L.b2.s-.25){be3.h.rotation.x=-.35;be3.cara('susto','2',1)}else{furioso(be3,t,1.3);be3.cara('n','3',-1.3);be3.b.scale.x=be3.b.scale.z=1+e*.2}be3.habla(t,L.b1);be3.habla(t,L.b2);be3.fin(t);
  gB3.g.visible=q>=0;gB3.reset().idle(t);gB3.pos(...B0,t<L.n3.s-.1?.3:-.35);if(q<.9)gB3.aletea(t,1-q).coc(t);gB3.g.position.y=Math.abs(Math.sin(q*9))*.5*Math.exp(-q*3);if(t>L.n3.s-.1){gB3.aletea(t,1,22).coc(t);gB3.g.position.y=Math.abs(Math.sin(t*10))*.9}if(k2>0){gB3.reset().pos(...B0,-.35+Math.PI*.85*ss(.05,.5,k2));gB3.h.rotation.x=-.4;gB3.furia(k2>.6)}estira(gB3,q);pf3(q,B0[0],.5,B0[2]+.4,3);
  const back_=t>K1-.5,cara_=t>L.r1.s-.1&&t<K1-.28;ri3.reset().idle(t);ri3.pos(...R0,cara_?.3:Math.PI-.15);ri3.cara('feliz','s',1);ri3.habla(t,L.r1);const kk=k2>-.3?k2:k1;if(!cara_&&kk>-.3&&kk<.5){ri3.pd.rotation.x=kk<0?1.1*ss(-.3,-.08,kk):-1.5*(1-ss(.1,.5,kk));ri3.t.rotation.x=-.15}
  if(t>L.n2.s-.1&&t<L.n3.s-.1){ri3.g.rotation.y=.35;ri3.ai.rotation.set(-.4,0,.9);ri3.ad.rotation.set(-.4,0,-.9);ri3.cara('izq','s',1)}ri3.fin(t+.7);
  const fly=(k,x)=>bal.position.set(lerp(-1.5,x,k),.55+k*15,lerp(.2,-26,k));bal.visible=true;if(k2>0){if(k2<.62)fly(k2/.62,3);else bal.visible=false}else if(k1>0&&t<L.n2.s-.15){if(k1<.58)fly(k1/.58,-3);else bal.visible=false}else bal.position.set(-1.5,.55,cara_?2.9:.2);bal.rotation.set(-t*9*(k1>0&&k1<.6||k2>0),0,.4);
  sk=golpe(t,X2,1.3)+golpe(t,K1,.5)+golpe(t,K2,.5)+(t>L.b2.s&&q<0?.1:0);
  if(t<L.r1.s-.1)camara([.6,5.2,lerp(8,4,ss(E[2],L.r1.s,t))],[1.8,3.3,-9],40,t);else if(t<K1-.28)camara([-1,4,13.6],[-1.8,3.9,1.5],38,t);else if(t<L.b2.s-.12)camara([-3.6,5.4,13],[.2,5.2,-9],46,t);else if(t<L.n2.s-.15)camara([2.2,4,lerp(3.4,2,e)+outc(X2,X2+.4,t)*1.6],[2.8,3.5,-8.5],42,t);else if(t<L.n3.s-.12)camara([-.4,4.6,14.5],[.2,3.2,-3],42,t);else if(k2<.1)camara([1.6,5.2,12.5],[-.35,3.3,-6],45,t);else camara([1.6,5.2,12.5],[-.2,4.4,-8],49,t);
  return{et:t<L.r1.s-.1?[be3]:t<K1-.28?[ri3]:t<L.b2.s-.12?[be3]:t<L.n2.s-.15?[q<0?be3:gB3]:[gB3],vida:[q<0&&t>L.b2.s?1-.85*e:1],hud(){if(t<L.r1.s-.1)letra('SOLITO',t,E[2]+.2,9,540,330,150,'#ffd21f');if(t>L.b2.s-.1&&q<0)enojo(be3,t);flash(q>=0?.6-q*5:0);letra('¡CRASH!',t,K1+.55,.8,540,400,180,'#ffd21f');letra('¡CRASH! x2',t,K2+.6,.8,540,400,160,'#ffd21f')}}}

// ================= 4. DON ROCO =================
const s4=set();s4.add(calle(6,9,2));nubes(s4,6);{for(let i=0;i<9;i++)s4.add(B(.5,2.6,.3,'#fff',(i-4)*.9,1.3,-8.3,.1));s4.add(B(8.4,.3,.35,'#fff',0,1.9,-8.3,.08))}
const sol=new THREE.Mesh(new THREE.SphereGeometry(5,30,20),new THREE.MeshBasicMaterial({color:'#ffe06a',fog:false}));s4.add(sol);
const ro=gRoco(),se=mama('Doña Mary','#ffd21f'),ab4=chars.abuela(),hu=[vec('','#ff7a1a','#c98556'),mama('','#8a3fe0','#f6c7a0'),vec('','#19c8c0','#e3a273')];s4.add(ro.g,se.g,ab4.g);hu.forEach(h=>s4.add(h.g));
ab4.hi.add(...[[-.3,.42,.5],[.32,-.32,-.4]].map(([x,y,r])=>{const b=B(.5,.17,.06,'#fff1d6',x,y,.62,.05);b.rotation.z=r;return b}));
const pl4=new Puff(26,['#b5652f','#5a2c14','#fff'],'b',.36);s4.add(pl4.g);
function e4(t){const c1=t<L.s3.s-.3,c2=!c1&&t<L.d1.s-.05,c3=!c1&&!c2&&t<R1,c4=t>=R1&&t<L.s4.s-.1,c5=t>=L.s4.s-.1,z=ss(E[3],L.s3.s,t);luz({c:['#4a5fd0','#ff9a7a','#ffe08a'],i:2.3,col:0xffc890,h:.95,hc:0xffd8c0,p:[-10,12,12],niebla:['#ffc79a',45,100]});sol.position.set(-4,lerp(1,13,z),-60);
  ro.reset().idle(t*.6);ro.furia();se.g.visible=!c1&&!c5;ab4.g.visible=c5;hu.forEach(h=>h.g.visible=c5||c4);pl4.g.visible=false;
  se.reset().idle(t);se.pos(-2.6,0,.6,.9);se.cara('feliz','s',1);if(c2){se.ai.rotation.set(-2.7+Math.sin(t*12)*.3,0,.4);se.habla(t,L.s3)}
  if(c1){ro.pos(0,2.1,-7.9,0);const g=ss(E[3],E[3]+.25,t)*(1-ss(E[3]+1.1,E[3]+1.3,t));ro.h.rotation.x=-.55*g;ro.pico(g*1.1);ro.aletea(t,g*.8)}
  else if(!c5){ro.pos(2.3,0,.6,c3?-.25:-.95);if(c3){ro.habla(t,L.d1);ro.h.rotation.z=.08}if(c4){const k=t-R1,x=Math.min(1,k/.25);ro.pos(lerp(2.3,-.6,x)+Math.sin(k*9)*.3,Math.abs(Math.sin(k*15))*.3,.9,-1.2);pica(ro,t,.1).aletea(t,.7).furia();se.pos(-2.6-k*.7,Math.abs(Math.sin(k*16))*.4,.6,.9);se.cara('susto','3',1);se.ai.rotation.set(-2.8+Math.sin(t*30)*.4,0,.5);se.ad.rotation.set(-2.8-Math.sin(t*30)*.4,0,-.5);pl4.g.position.set(-1.6,2.4,1.4);pl4.bloques(k,3,6,[0,.6,.6]);hu.forEach((h,i)=>{h.reset().pos((i-1)*3.6,0,-9-i,0);h.cara('susto','2',1).fin(t,i)})}}
  se.fin(t);
  if(c5){const k=t-L.s4.s+.1;ab4.reset().idle(t);ab4.pos(0,0,5,0);ab4.ad.rotation.set(-.3,0,-.8);ab4.ai.rotation.set(-.3,0,.8);ab4.cara('cerrado','-',.6);ab4.habla(t,L.s4);ab4.fin(t);
    const X=x=>((x%24)+24)%24-12;hu.forEach((h,i)=>{h.reset().corre(t,17+i,1.1);h.pos(X(k*8+i*3.2+2),0,-3-i*.5,Math.PI/2);h.ai.rotation.set(-2.7+Math.sin(t*25+i)*.4,0,.4);h.ad.rotation.set(-2.7-Math.sin(t*25+i)*.4,0,-.4);h.cara('susto','3',1).fin(t,i)});ro.pos(X(k*8-2),0,-3,Math.PI/2);ro.corre(t,20);pica(ro,t,.13).aletea(t,.7).furia()}
  sk=c4?.28:0;if(c1)camara([lerp(2.5,.4,z),lerp(3,4.6,z),lerp(7,3.5,z)],[0,lerp(6,5,z),-8],44,t);else if(c2)camara([0,4.4,15],[-.3,3.6,0],42,t);else if(c3)camara([2,4.1,lerp(10.5,8.6,ss(L.d1.s,L.d1.e,t))],[2.3,4.0,.6],40,t);else if(c4)camara([0,4.6,15.5],[-1.2,3.2,0],42,t);else camara([.3,4,15.5-(t-L.s4.s)*.8],[0,3.1,3],40,t);
  return{et:c1||c3?[ro]:c2||c4?[se,ro]:[ab4],vida:c4?[.3,1]:c5?[.25]:[1,1],hud(){if(c1)letra('6:00 A.M.',t,E[3]+.15,9,540,330,150,'#fff',-.04);if(c1)letra('ENOJADO DESDE 1987',t,L.n4.s+L.n4.d*.5,9,540,470,90,'#ff4b5c',-.04);if(c4){rayas(t,.3);for(let i=0;i<3;i++){const u=Math.floor((t-R1)/.2)-i;if(u>=0)txt('¡PIC!',250+rnd(u*3)*560,330+rnd(u*7)*420,100,['#ffd21f','#fff','#ff4b5c'][u%3],{rot:rnd(u)*.5-.25})}}}}}

// ================= 5. TACOS =================
const s5=set();s5.add(calle(6,9,-4));papel(s5,-6,12.5,17);{const g=G(B(9,3,2.4,'#e8262c',0,1.5,0,.15),B(9.4,.3,2.8,'#fff',0,3.1,0,.1),B(.3,6,.3,'#fff',-4.4,5,-.8,.05),B(.3,6,.3,'#fff',4.4,5,-.8,.05));for(let i=0;i<9;i++)g.add(B(1.06,.5,3.6,i%2?'#fff':'#3cba54',(i-4)*1.06,8,.2,.1));const l=letrero('TACOS 2x1',7.6,1.9,'#ffd21f','#d61f3a',210);l.position.set(0,1.6,1.24);g.add(l);for(let i=0;i<7;i++)g.add(at(M('taco'),(i-3)*1.15,3.3,.3,.3,1.25));g.position.set(1.2,0,-5);s5.add(g);s5.tq=new Puff(10,['#fff'],'s',.7);s5.tq.g.position.set(1.2,3.8,-4.6);s5.add(s5.tq.g)}
const r5_=chars.richi(),m5=mama(),tq=chars.vecino();tq.nombre='Taquero';s5.add(r5_.g,m5.g,tq.g);
function e5(t){const m=L.m1,mm=t>m.s-.08,k=back(m.s-.1,m.s+.12,t);luz({c:['#1f8df2','#6fd0ff','#fff1c9'],i:2.9,p:[8,18,15],niebla:['#bfe9ff',50,110]});
  s5.tq.i.forEach((p,i)=>{const u=(t*.6+i/10)%1;p.position.set((rnd(i)-.5)*7,u*3,0);p.scale.setScalar(.5*Math.sin(u*3.14)+.001)});
  tq.reset().idle(t);tq.pos(1.2,1.0,-7,0);tq.ai.rotation.set(-2.5+Math.sin(t*9)*.3,0,.4);tq.cara('feliz','D',1).fin(t);
  const w=ss(E[4],E[4]+1.3,t);r5_.reset();r5_.pos(lerp(-5,mm?1.5:0,w),0,1.6,w<1?.9*(1-w):0);w<1?r5_.corre(t,9,.5):r5_.idle(t);r5_.cara('feliz','s',1);if(t>L.n5.s+L.n5.d*.45&&!mm){r5_.g.rotation.y=.35;r5_.cara('der','s',1)}if(mm){r5_.g.rotation.y=-.4;r5_.cara(t>m.s+.5?'cerrado':'susto',t>m.s+.5?'s':'-',1);r5_.extra='gota'}else r5_.extra='';r5_.fin(t+.4);
  m5.g.visible=mm;m5.reset().idle(t);m5.pos(lerp(-7,-1.7,k),0,2,.25);m5.ai.rotation.set(-1.5,.25,0);m5.ad.rotation.set(-.3,0,-.8);m5.cara('n','t',-1);m5.habla(t,m);m5.fin(t);
  sk=golpe(t,m.s,.8);if(!mm)camara([lerp(-1,.3,w),4.4,lerp(18,14,w)],[lerp(-.6,.3,w),4,0],42,t);else camara([-.1,4.3,13.4-(t-m.s)*.8],[-.1,4.2,1.6],42,t);
  return{et:mm?[m5,r5_]:[r5_],vida:[1,mm?.7:1],hud(){if(!mm)letra('ENOJOS: 0',t,L.n5.s+L.n5.d*.3,9,540,330,140,'#7bff4a',-.04);else letra('NO HAY TACOS',t,m.s+m.d*.5,9,540,330,120,'#ff4b5c',-.04)}}}

// ================= 6-8. CONCURSO =================
const sP=set();{const c=piso(120,120,'#e0a36a','#efb880',.8);sP.add(c);for(let i=0;i<5;i++)sP.add(at(casa(...cs[i]),(i-2)*9.4,0,-19));for(const s of[-1,1])for(let i=0;i<4;i++)sP.add(at(M(i%2?'arbol':'farol'),s*13,0,-9+i*8,-s*Math.PI/2,.95));
  sP.add(B(16,1.2,9,'#8a3fe0',0,.6,-5,.15),B(16.4,.25,9.4,'#ffc52e',0,1.22,-5,.08));for(let i=0;i<15;i++)sP.add(B(.95,9.6,.6,i%2?'#2c56e0':'#1f3fb8',(i-7)*1.05,6,-9.2,.28));for(const s of[-1,1])sP.add(B(.7,11,.7,'#ffc52e',s*7.9,5.5,-8.8,.15));sP.add(B(16.8,2.6,.6,'#ffc52e',0,11.8,-8.7,.2));const l=letrero('CONCURSO: NO TE ENOJES',15.4,2.1,'#d61f3a','#fff6d8',72);l.position.set(0,11.8,-8.35);sP.add(l);
  for(const[x,c]of[[-3.5,'#ff5fa8'],[0,'#ffd21f'],[3.5,'#19c8c0']])sP.add(B(2.7,1,2.4,c,x,1.75,-4.6,.14));papel(sP,0,15,26,13)}
const juez=vec('El Juez','#22242e','#f6c7a0','#22242e'),mj=M('micro');juez.t.add(B(.9,.34,.2,'#e8262c',0,.78,.56,.08),B(.5,1.3,.08,'#fff',0,.1,.5,.03));mj.position.set(0,-1.55,.45);mj.rotation.x=.9;juez.ad.add(mj);
const cA=vec('El Chuy','#ff7a1a','#e3a273'),cB=mama('Tía Mary','#3cba54','#f6c7a0'),gA=new Gal({nombre:'El Chuy',color:'#ffcf8a',color2:'#ff7a1a',s:1.05}),gC=new Gal({nombre:'Tía Mary',acc:['tubos'],cresta:false,color:'#c8f5c0',color2:'#3cba54',s:1.05}),rP=chars.richi(),gR=gRichi(),mP=mama(),aP=chars.abuela(),roP=gRoco();
const cel=B(.55,1,.12,'#22242e',0,-1.7,.35,.08);cel.add(B(.45,.8,.04,mt('#7fe0ff',{emissive:'#7fe0ff',emissiveIntensity:1}),0,0,.07,.02));mP.ai.add(cel);
const chq=G(B(5,2.5,.14,'#fff',0,0,0,.05));{const l=letrero('CHEQUE\n$1,000,000',4.8,2.3,'#d8ffd0','#1c8a3c',170);l.position.z=.09;chq.add(l)}const bil=new Puff(34,['#7ee08a','#3cba54','#c8f5c0'],'b',.6);
[juez,cA,cB,gA,gC,rP,gR,mP,aP,roP].forEach(p=>sP.add(p.g));sP.add(chq,bil.g);const fA=poof(sP,1.2),fB=poof(sP,1.2),f6=poof(sP,1.5);const PX=3.5,PZ=-4.6,PY=2.25;
const hide=(...p)=>p.forEach(o=>o.g.visible=false);
function plaza(n=0){luz({c:n?['#3b1a7a','#e0558f','#ffb35a']:['#1f8df2','#7fd0ff','#ffe9c9'],i:n?2:2.6,col:n?0xffcfa0:0xfff0d8,h:.9,hc:n?0xffc9e0:0xcfe6ff,p:[8,18,16],niebla:[n?'#e88aa0':'#bfe9ff',50,110]});foco.intensity=24;foco.position.set(0,20,8);foco.target.position.set(0,2,-4)}
function e6(t){plaza();const j=L.j1,m=L.m2,a=L.a1,r=L.r2,qa=t-X4,qb=t-X5;hide(gR,roP);chq.visible=bil.g.visible=false;f6(-1,0,0,0);
  const A=t<m.s-.15,Bc=!A&&t<a.s-.15,Cc=!A&&!Bc&&t<r.s-.5,D=!A&&!Bc&&!Cc;
  juez.g.visible=A;juez.reset().idle(t);juez.pos(0,0,2.2,0);juez.g.position.y=0;juez.ad.rotation.set(-2.05,.45,0);juez.ai.rotation.set(-2.2+Math.sin(t*7)*.3,0,.8);juez.cara('feliz','D',1);juez.habla(t,j);juez.fin(t);
  const comp=(p,g,q,x,s,e0,l)=>{p.g.visible=q<0;g.g.visible=q>=0;p.reset().idle(t,s);p.pos(x,PY,PZ,-s*.12);p.cara('feliz','s',1);const e=ss(e0,e0+.6,t);if(e>0){furioso(p,t,e);p.cara('n','t',-1.2);p.b.scale.x=p.b.scale.z=1+e*.2}p.fin(t,s);g.reset().idle(t,s);g.pos(x,PY+Math.abs(Math.sin(q*9))*.5*Math.exp(-q*3),PZ,0);if(q<1)g.aletea(t,1-q).coc(t);estira(g,q)};
  comp(cA,gA,qa,-PX,-1,X4-.6);comp(cB,gC,qb,PX,1,X5-.6);fA(qa,-PX,PY+.4,PZ+.3,4);fB(qb,PX,PY+.4,PZ+.3,5);
  rP.g.visible=true;rP.reset().idle(t);rP.pos(0,PY,PZ,0);rP.extra=t>m.e?'gota':'';rP.cara('feliz','s',1);if(Bc&&t>m.s+.5)rP.cara('susto','-',1);if(qa>0)rP.cara('izq','t',1);if(Cc)rP.cara('der','-',1);
  if(D){rP.b.position.x=(rnd(Math.floor(t*40))-.5)*.1;rP.h.rotation.z=(rnd(Math.floor(t*34)+9)-.5)*.12;rP.cara(Math.floor(t*13)%3?'n':'cerrado','s',-.9);rP.ai.rotation.set(-.25,0,.15);rP.ad.rotation.set(-.25,0,-.15);rP.habla(t,r)}rP.fin(5);
  mP.g.visible=Bc;mP.reset().idle(t);mP.pos(-1.75,1.3,-1.2,.1);mP.ai.rotation.set(-1.6,.35,0);mP.ad.rotation.set(-.3,0,-.5);mP.cara('feliz','s',1);mP.habla(t,m);mP.fin(t);aP.g.visible=Cc;aP.reset().idle(t);aP.pos(1.7,1.3,-1.2,-.1);aP.ai.rotation.set(-1.2,-.2,.2);aP.cara('feliz','s',1);aP.habla(t,a);aP.fin(t);
  sk=golpe(t,X4,1)+golpe(t,X5,1);const z=ss(E[5],m.s,t);
  if(A)camara([lerp(-4,0,z),lerp(8,5.6,z),lerp(24,19,z)],[0,lerp(6.4,5.4,z),-3],46,t);else if(Bc)camara([-1.2,6.4,13.4],[-1.6,5.4,-3.5],42,t);else if(Cc)camara([1.2,6.4,13.4],[1.6,5.3,-3.5],42,t);else camara([0,6.6,lerp(6.4,4,ss(r.s-.5,E[6],t))],[0,6.2,PZ],38,t);
  return{et:A?[]:Bc?[qa<0?cA:gA,mP]:Cc?[qb<0?cB:gC,aP]:[rP],vida:Bc?[qa<0?1-ss(X4-.6,X4,t)*.9:1,1]:Cc?[qb<0?1-ss(X5-.6,X5,t)*.9:1,1]:[D?.18:1],hud(){if(A){letra('PREMIO:',t,j.s+j.d*.45,9,540,290,90,'#fff',-.04);letra('$1,000,000',t,j.s+j.d*.55,9,540,420,160,'#7bff4a',-.04)}flash(qa>=0&&qa<.2?.5-qa*5:qb>=0&&qb<.2?.5-qb*5:0);if(D)rayas(t,.18)}}}
function e7(t){plaza();hide(mP,aP,gR,roP,cA,cB);f6(-1,0,0,0);fA(-1,0,0,0);fB(-1,0,0,0);const r=L.r3,w=L.r4,c=t>w.s-.15;
  for(const[g,x]of[[gA,-PX],[gC,PX]]){g.g.visible=true;g.reset().idle(t,x);g.pos(x,PY,PZ,-Math.sign(x)*.3);g.furia().coc(t,x)}
  juez.g.visible=!c;juez.reset().idle(t);juez.pos(3.3,1.3,-1.2,-.45);juez.ad.rotation.set(-2.05,.45,0);juez.ai.rotation.set(-2.8,0,.5);juez.cara('feliz','D',1);juez.habla(t,L.j2);juez.fin(t);
  rP.g.visible=true;rP.reset().idle(t);rP.extra='';rP.pos(0,1.3,-1,0);rP.cara('feliz','D',1);chq.visible=true;
  if(!c){rP.b.position.y=Math.abs(Math.sin(t*9))*.9;rP.ai.rotation.set(-2.75,0,.25);rP.ad.rotation.set(-2.75,0,-.25);chq.position.set(0,7.2+rP.b.position.y,-.8);chq.rotation.set(-.05,0,Math.sin(t*9)*.05)}else{rP.ai.rotation.set(-2.2,-.5,0);rP.ad.rotation.set(-1.0,.3,0);rP.cara('izq','s',-.5);rP.h.rotation.z=.12;chq.position.set(-.1,2.6,.3);chq.rotation.set(-.2,0,.06)}rP.habla(t,r);rP.habla(t,w);rP.fin(t);
  bil.g.visible=true;bil.i.forEach((b,i)=>{const u=(t*.33+rnd(i))%1;b.position.set((rnd(i*3)-.5)*16+Math.sin(t*3+i),14-u*14,(rnd(i*7)-.5)*9-2);b.rotation.set(t*3+i,t*2,i);b.scale.set(.9,.08,.9)});
  sk=golpe(t,E[6]+.1,.6);const z=ss(E[6],w.s,t);if(!c)camara([lerp(-2,1,z),5.2,lerp(18,15.5,z)],[.4,5.6,-1],44,t);else camara([0,5,lerp(8.6,7.4,ss(w.s,w.e,t))],[0,4.8,-1],40,t);
  return{et:c?[rP]:[],hud(){confeti(t,c?25:65,5);letra('¡GANÓ!',t,E[6]+.08,1.1,540,300,210,'#ffd21f')}}}
function e8(t){const q=t-X6,pk=t>L.n6.s-.2,fin=t>L.d2.s-.72;plaza(fin?1:0);hide(mP,aP,cA,cB);fA(-1,0,0,0);fB(-1,0,0,0);bil.g.visible=false;const r5=L.r5,r6=L.r6;
  for(const[g,x]of[[gA,-PX],[gC,PX]]){g.g.visible=!fin;g.reset().idle(t,x);g.pos(x,PY,PZ,-Math.sign(x)*.3)}
  const jz=t<r5.s-.12,jz2=t>L.j4.s-.1&&t<r6.s-.12,ric=!jz&&!jz2;juez.g.visible=!fin;juez.reset().idle(t);juez.pos(3.0,1.3,-1,-.35);juez.ad.rotation.set(-2.05,.45,0);juez.ai.rotation.set(-.4,0,.9);juez.cara('feliz','D',-.5);if(t>L.j3.s+L.j3.d*.45&&jz){juez.ai.rotation.set(-1.5,.9,.2);juez.g.rotation.y=-.1}if(t>L.j4.e&&t<r6.s){const k=Math.abs(Math.sin((t-L.j4.e-.01)*14.3));juez.ai.rotation.set(-1.35,-.35-.35*k,0);juez.ad.rotation.set(-1.35,.35+.35*k,0);juez.cara('cerrado','-',0)}juez.habla(t,L.j3);juez.habla(t,L.j4);
  rP.g.visible=q<0;rP.reset().idle(t);rP.extra='gota';rP.pos(-.9,1.3,-1,.25);rP.cara('susto','-',1);rP.ai.rotation.set(-1.0,-.2,0);rP.ad.rotation.set(-1.0,.2,0);if(t>r5.s-.1){rP.g.rotation.y=.4;rP.cara('n','t',1)}rP.habla(t,r5);const e=ss(r6.s-.1,X6,t);if(e>0){rP.extra='';rP.ai.rotation.set(-.5,0,.3);rP.ad.rotation.set(-.5,0,-.3);rP.g.rotation.y=0;rP.b.position.x=(rnd(Math.floor(t*40))-.5)*.2*e;rP.h.rotation.z=(rnd(Math.floor(t*34)+9)-.5)*.2*e;rP.cara(Math.floor(t*12)%3?'n':'susto','t',-1.3);rP.b.scale.set(1+e*.26,1+e*.12,1+e*.26)}rP.habla(t,r6);rP.fin(5);
  chq.visible=!pk;chq.position.set(-.6,2.7,.35);chq.rotation.set(-.25,.25,0);if(t>L.j3.s+L.j3.d*.4){const k=cl((t-L.j3.s-L.j3.d*.4)/.35);chq.position.set(-.6-k*.9,lerp(2.7,1.42,k*k),.6+k*.9);chq.rotation.set(lerp(-.25,-1.55,k),.2,.2)}
  f6(q,-.9,1.8,-.6,9);gR.g.visible=q>=0;gR.reset().idle(t,5);gR.pos(-.9,1.3+Math.abs(Math.sin(q*9))*.7*Math.exp(-q*2.5),-1,.1);if(q<1.2)gR.aletea(t,1-q*.6).coc(t);gR.furia(q>.1);estira(gR,q);
  if(pk&&!fin){const k=t-P0,x=Math.sin(k*2.4)*3.4;juez.corre(t,18,1.1);juez.pos(x+1.6*Math.sign(Math.cos(k*2.4)),0,2.6,Math.cos(k*2.4)>0?1.2:-1.2);juez.ai.rotation.set(-2.8+Math.sin(t*28)*.4,0,.5);juez.ad.rotation.set(-2.8-Math.sin(t*28)*.4,0,-.5);juez.cara('susto','3',1);gR.pos(x-1.0*Math.sign(Math.cos(k*2.4)),Math.abs(Math.sin(k*15))*.3,2.9,Math.cos(k*2.4)>0?1.2:-1.2);pica(gR,t,.105).aletea(t,.9).furia();gR.pi.rotation.x=Math.sin(t*20);gR.pd.rotation.x=-Math.sin(t*20)}juez.fin(t);
  roP.g.visible=fin;if(fin){const w=ss(L.d2.s-.72,L.d2.s-.05,t),y=t>L.d2.e+.1;gR.reset().idle(t*.6,5);gR.pos(-1.9,0,3.4,w<1?.2:.75);gR.h.rotation.x=-.18;roP.reset().idle(t*.5);roP.pos(lerp(8,1.7,w),0,3,w<1?-1.3:-.6);if(w<1)roP.corre(t,11,.8);roP.habla(t,L.d2);if(t>L.d2.s&&t<L.d2.s+L.d2.d*.4){roP.ad.rotation.z=-1.1;roP.g.rotation.y=-.75}if(t>L.d2.s+L.d2.d*.45){gR.g.rotation.y=.35;roP.g.rotation.y=-.3}if(y){for(const g of[gR,roP]){g.g.rotation.y=0;g.h.rotation.set(-.5*ss(L.d2.e+.1,L.d2.e+.35,t),0,0);g.pico(1).aletea(t,.8);g.furia()}}}
  sk=golpe(t,X6,1.6)+(e>0&&q<0?.05+.2*e:0)+(pk&&!fin?.15:0);
  if(jz)camara([2.2,5.2,12.5-(t-E[7])*.5],[1.5,4.8,-1],42,t);else if(t<L.j4.s-.1)camara([-.6,5,8.4],[-.8,4.6,-1],40,t);else if(jz2)camara([2.6,5.4,9.6],[2.9,5.0,-1],40,t);else if(q<0)camara([-.9,5,lerp(8.6,5.6,e)],[-.9,4.9,-1],40,t);else if(!pk)camara([-.7,4.4,11.5],[-.8,3.6,-1],42,t);else if(!fin)camara([0,5,19],[0,3.4,0],44,t);else{const z=ss(L.d2.s-.7,E[8],t);camara([.2,4.2,lerp(19,17.6,z)],[.1,3.9,2.5],42,t)}
  return{et:jz?[juez]:jz2?[juez]:q<0?[rP]:!pk?[gR]:fin?(t>L.d2.e+.1?[]:[gR,roP]):[gR,juez],vida:jz||jz2?[1]:q<0?[t>r6.s-.1?.15*(1-e)+.03:.5]:!pk||fin?[1,1]:[1,.15],hud(){if(t>r6.s&&q<0){enojo(rP,t);rayas(t,.25)}flash(q>=0&&q<.3?.7-q*5:0);if(jz)letra('ES BROMA',t,L.j3.s,1.4,540,300,150,'#ff4b5c');letra('¡COC!',t,X6+.12,.95,540,360,230,'#ffd21f',-.08);if(pk&&!fin)for(let i=0;i<3;i++){const u=Math.floor((t-P0)/.2)-i;if(u>=0)txt('¡PIC!',230+rnd(u*3)*600,330+rnd(u*7)*380,96,['#ffd21f','#fff','#ff4b5c'][u%3],{rot:rnd(u)*.5-.25})}letra('CONTINUARÁ…',t,L.d2.e+.25,9,540,320,132,'#ffd21f',-.04);flash(ss(E[8]-.12,E[8],t)*.9)}}}

// ---- subtítulos ----
const col={narrador:'#ffd21f',mama:'#6fb7ff',richi:'#ff6d6d',vecino:'#ffb35a',abuela:'#d79bff',beto:'#ff9d3c',roco:'#ffb35a',juez:'#7bff4a'};
function subs(t){const l=T.lineas.find(l=>t>=l.s-.03&&t<l.s+l.d+.12);if(!l)return;const w=l.palabras;let i=w.findIndex((q,j)=>t<(w[j+1]?w[j+1].t:1e9));
  const g=[];let c=[],n=0;w.forEach((q,j)=>{if(c.length&&(n+q.p.length>13||/[.!?…]$/.test(w[j-1].p))){g.push(c);c=[];n=0}c.push(j);n+=q.p.length+1});g.push(c);const f=g.find(a=>a.includes(i))||g[0];
  cx.font='900 86px Poppins';const sp=24,ws=f.map(j=>cx.measureText(w[j].p.toUpperCase()).width),tot=ws.reduce((a,b)=>a+b,0)+sp*(f.length-1),k=Math.min(1,960/tot)*(.8+.2*back(w[f[0]].t-.03,w[f[0]].t+.12,t));let x=-tot/2;
  cx.save();cx.translate(540,1400);cx.scale(k,k);f.forEach((j,q)=>{const a=j===i;txt(w[j].p.toUpperCase(),x+ws[q]/2,a?-5:0,86,a?col[l.who]:'#fff',{sc:a?1.07:1,st:.24});x+=ws[q]+sp});cx.restore()}
const F=[e1,e2,e3,e4,e5,e6,e7,e8],SI=[0,1,2,3,4,5,5,5];
function dibuja(t){let i=0;while(i<7&&t>=E[i+1])i++;S.forEach((g,j)=>g.visible=SI[i]===j);roja.color.set(0xff2040);const r=F[i](t);componer();(r.et||[]).forEach((p,j)=>p.g.visible&&p.nombre&&etiqueta(p,r.vida?.[j]??1));r.hud&&r.hud();if(r.sub!==0)subs(t);if(i)flash(.5-(t-E[i])*7)}
window.go=t=>{const a=performance.now();dibuja(t);const d=out.toDataURL('image/jpeg',.94);return[performance.now()-a,d]};
window.portada=()=>{const t=X0+.95;S.forEach((g,j)=>g.visible=!j);e1(t);componer();txt('¡NO TE',540,330,170,'#fff',{rot:-.05,max:960});txt('ENOJES!',540,520,215,'#ffd21f',{rot:-.05,max:980});return[0,out.toDataURL('image/jpeg',.95)]};
window.fin_=E[8];window.ready=1;
