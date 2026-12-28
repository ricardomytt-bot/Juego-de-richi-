// "En este pueblo, las mamás son la policía" — escenas deterministas: go(t) dibuja el instante t
import {THREE,W,H,cl,lerp,ss,back,outc,inq,rnd,init,R,scene,cam,sun,hemi,out,cx,M,B,G,at,mt,piso,letrero,chars,P,Puff,confeti,txt,proy,etiqueta,componer,rayas,flash} from './motor.js';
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
const patr=()=>{const g=G(M('patrulla'),M('sirena_r'),M('sirena_a'),M('tendedero'));g.sr=g.children[1];g.sa=g.children[2];return g};
const reja=(ancho=5.2)=>{const g=G();for(const[x,z,r]of[[0,2.6,0],[0,-2.6,0],[2.6,0,Math.PI/2],[-2.6,0,Math.PI/2]])g.add(at(M('reja'),x,0,z,r));g.add(B(5.7,.4,5.7,'#6d7484',0,5.2,0,.1));return g};
const vestir=p=>{const g=G(M('sueter'));const a=M('manga'),b=M('manga');p.t.add(g);p.ai.add(a);p.ad.add(b);p.su=[g,a,b];p.suet=v=>p.su.forEach(o=>o.visible=v);p.suet(false);return p};
const N=['Comandante Mamá','Mamá_de_Beto','Mamá_de_Luis','Mamá_Karen99','Mamá_de_Todos'],pl=['#eeb083','#c98556','#f6c7a0','#a96b42','#e3a273'];

// ================= 1. GANCHO =================
const s1=set();s1.add(calle(6,9,2));const c1=[patr(),patr(),patr()];c1.forEach(c=>s1.add(c));const m1=N.map((n,i)=>chars.mama(n,pl[i]));m1.forEach(m=>s1.add(m.g));
const ch1=M('chancla');ch1.scale.setScalar(1.15);ch1.position.set(0,-1.8,.55);ch1.rotation.set(-.4,Math.PI,0);m1[0].ad.add(ch1);
const hz=[];for(let i=0;i<6;i++){const m=new THREE.Mesh(new THREE.ConeGeometry(3.2,46,24,1,true),new THREE.MeshBasicMaterial({color:['#ff3d8b','#2ce0ff','#ffd21f','#a35bff','#ff3d8b','#2ce0ff'][i],transparent:true,opacity:.2,depthWrite:false,blending:THREE.AdditiveBlending,side:2,fog:false}));m.geometry.translate&&0;hz.push(m);s1.add(m)}
hz[0].geometry.translate(0,-23,0);for(const h of hz){h.geometry=hz[0].geometry}
const p1=new Puff(22,['#cfc7e8','#fff'],'s',1.5);s1.add(p1.g);
function e1(t){luz({c:['#150a3c','#4a1c86','#ff5f9a'],i:1.7,col:0xffd9f0,h:.9,hc:0x9fb0ff,sg:0x60307a,p:[7,16,18],niebla:['#5a2390',38,95]});
  const f=[[0,0,0,.1],[-4.5,-7,.1,.42],[4.5,-7,.16,-.42]];
  c1.forEach((c,i)=>{const[x,z,d,r]=f[i],k=outc(d,.85+d,t);c.position.set(lerp(x*.6,x,k),0,lerp(-58,z,k));c.rotation.y=r*k+Math.sin(k*3.14)*(i?-.5:.35)*(i===2?-1:1);c.rotation.x=.09*Math.sin(cl((t-.45-d)/.7)*3.14);const s=Math.sin(t*11+i*2)>0;c.sr.visible=s;c.sa.visible=!s});
  sirenas(t,0,6,5,190);
  const q=[[0,1.42,-2.45,1.0],[-2.5,0,3.4,1.08],[2.5,0,3.4,1.16],[-4.4,1.42,-9.0,1.24],[4.4,1.42,-9.0,1.32]];
  m1.forEach((m,i)=>{const[x,y,z,t0]=q[i],k=cl((t-t0)/.42);m.g.visible=t>t0;m.reset().idle(t,i);m.pos(lerp(x*.7,x,k),y+Math.sin(k*3.14)*4+(1-k)*3,lerp(z-4,z,k),i?-x*.05:0);
    const l=ss(t0+.42,t0+.62,t);m.b.scale.y*=1-.22*Math.sin(cl((t-t0-.42)/.22)*3.14);
    if(!i){m.ad.rotation.set(-2.65*l+Math.sin(t*9)*.12*l,0,-.25*l);m.ai.rotation.set(-.5*l,0,.75*l)}else{m.ai.rotation.set(-1.25*l,-.0,-.55*l);m.ad.rotation.set(-1.25*l,0,.55*l)}
    m.cara('n',i?'t':'D',-1);m.fin(t,i)});
  p1.g.position.set(0,0,3);p1.humo(t-.6,3,8,1.1);
  hz.forEach((h,i)=>{h.position.set((i-2.5)*5.4,-1,-26);h.rotation.set(-.1,0,Math.PI+Math.sin(t*1.7+i*1.4)*.42)});
  const k=outc(0,1.3,t),k2=ss(1.3,3.2,t);sk=golpe(t,.8,.8)+golpe(t,1.42,1);camara([lerp(3,0,k),lerp(1.1,2.7,k),lerp(20,25.5,k)-k2*2.6],[0,lerp(3,5.4,k),0],42,t);
  return{hud(){confeti(t,46,1,ss(1.2,1.6,t));if(t<.75)rayas(t,.35);
    const a=L.n1.s;letra('EN ESTE PUEBLO',t,a,9,540,330,104,'#fff',-.05);letra('LAS MAMÁS SON',t,a+L.n1.d*.42,9,540,462,118,'#ffd21f',-.05);letra('LA POLICÍA',t,a+L.n1.d*.7,9,540,606,158,'#ff4b5c',-.05);flash(.35-t*4)},sub:0}}

// ================= 2. SUÉTER =================
const s2=set();{const k=calle(4,10,-6);s2.add(k);nubes(s2)}const casa2=casa('#ffd25e','#e8562c',8);at(casa2,0,0,-7);s2.add(casa2);s2.add(at(M('arbol'),-6.6,0,-4),at(M('arbol'),7,0,-5,1),B(3,.08,12,'#e9dcc5',0,.05,2,.03));
const r2=vestir(chars.richi()),mm2=chars.mama(N[0]);s2.add(r2.g,mm2.g);const sf=M('sueter');s2.add(sf);const p2=new Puff(14,['#fff','#ffe6c0'],'s',1);s2.add(p2.g);
const sol=new THREE.Mesh(new THREE.SphereGeometry(3.4,24,16),new THREE.MeshBasicMaterial({color:'#ffe35a',fog:false}));s2.add(sol);
function e2(t){const a=L.m1,b=L.r1,c=L.m2,pl=c.e+.06;luz({c:['#1f8df2','#6fd0ff','#d8f4ff'],i:3});sol.position.set(-7,20,-30);
  const cam0=t<a.s-.12,k=ss(E[1],E[1]+.8,t);r2.reset();
  if(cam0){r2.pos(0,0,lerp(-3.6,2,k),0).corre(t,12,.75);r2.cara('feliz','D',1)}
  else{r2.pos(2.1,0,2,-.75).idle(t);r2.cara(t<a.s+.5?'susto':'n',t<a.s+.5?'2':'t',1);if(t<a.s+.35)r2.b.position.y=Math.sin(cl((t-a.s+.12)/.4)*3.14)*1}
  if(t>b.s-.05&&t<c.s){r2.ai.rotation.set(-.4,0,1.2+Math.sin(t*14)*.2);r2.ad.rotation.set(-.4,0,-1.2-Math.sin(t*14)*.2);r2.cara('n','2',1);r2.extra='gota'}else r2.extra=t>pl?'gota':'';
  r2.habla(t,b);
  const su=t>pl;r2.suet(su);if(su){r2.ai.rotation.set(0,0,.95);r2.ad.rotation.set(0,0,-.95);r2.b.scale.set(1+.18*Math.sin(cl((t-pl)/.3)*6.28)*(1-cl((t-pl)/.3)),1-.25*Math.sin(cl((t-pl)/.25)*3.14),1);r2.cara('susto','-',1)}
  sf.visible=t>c.e-.3&&!su;sf.scale.setScalar(.86);sf.position.set(2.1,2.6+(1-cl((t-c.e+.3)/.36))*9,2);
  mm2.g.visible=!cam0;mm2.reset().idle(t,2);const ca=cl((t-a.s+.12)/.22);mm2.pos(-2.2,(1-ca)*12,1.4,.72);mm2.b.scale.y*=1-.3*Math.sin(cl((t-a.s-.1)/.22)*3.14);mm2.cara('n','t',-1);
  mm2.ad.rotation.set(-.3,0,-.7);mm2.ai.rotation.set(-1.5+Math.sin(t*13)*.1,.3,0);if(t>c.s){mm2.ad.rotation.set(-1.3,.5,-.1+Math.sin(t*20)*.08);mm2.ai.rotation.set(-1.3,-.5,.1-Math.sin(t*20)*.08)}
  mm2.habla(t,a);mm2.habla(t,c);if(t>pl){mm2.ad.rotation.set(-.3,0,-.7);mm2.ai.rotation.set(-.3,0,.7);mm2.cara('n','s',-1)}
  r2.fin(t);mm2.fin(t,1);p2.g.position.set(-2.2,0,2);p2.humo(t-a.s-.08,5,4,.7);if(t>pl){p2.g.position.set(2.1,2,2.6);p2.humo(t-pl,9,3.4,.5)}
  sk=golpe(t,a.s+.08,1.1)+golpe(t,pl,.7);
  if(cam0)camara([lerp(3,1,k),2.4,16],[0,3.2,0],42,t);
  else if(t<b.s-.05){const z=ss(a.s,a.e,t);camara([0,4,23-z*1.5],[0,4.1,0],42,t)}
  else if(t<c.s-.05)camara([1.2,3.6,12.6-(t-b.s)*1.2],[2.1,3.9,2],40,t);
  else if(t<c.e-.3)camara([-1,2.2,11.6-(t-c.s)*1.5],[-2.1,4.7,1.4],42,t);
  else camara([.4,4,21-ss(pl,pl+.5,t)*3],[lerp(0,.6,ss(pl,pl+.5,t)),4.1,0],42,t);
  if(!cam0){foco.intensity=t<a.s+.6?70:0;foco.position.set(0,22,10);foco.target.position.set(2,0,2)}
  return{et:[r2,mm2],vida:[su?.35:.8,1],hud(){letra('¡ALTO!',t,a.s+.02,.75,540,380,190,'#ff4b5c');if(t>b.s&&t<c.s-.05)txt('38 °C',820,420,96,'#ffb02e',{rot:.08,sc:back(b.s,b.s+.2,t)});letra('¡PLOP!',t,pl,.7,560,400,180,'#ffd21f',.07)}}}

// ================= 3. AHORITA =================
const s3=set();{const f=piso(30,30,'#c98a4b','#d99a5a',.7);s3.add(f,B(30,18,.6,'#ff9d7a',0,9,-6,.05),B(30,1,.8,'#fff',0,.5,-5.8,.1));s3.add(at(M('sillon'),0,0,-1,0,1.15));const a=B(10,.12,7,'#7b5be0',0,.05,1,.05);s3.add(a);
  s3.add(B(3.6,2.6,.2,'#fff',-3.4,9.6,-5.6,.06));const l=letrero('HOGAR\nDULCE\n¿YA BARRISTE?',3.2,2.2,'#fff6d8','#d9364f',150);l.position.set(-3.4,9.6,-5.45);s3.add(l);const w=B(3.6,4,.2,mt('#8fe0ff',{emissive:'#7fd8ff',emissiveIntensity:.7}),3.6,9.2,-5.6,.06);s3.add(w,B(4,.3,.4,'#fff',3.6,7.1,-5.5,.05),B(.16,4,.3,'#fff',3.6,9.2,-5.5,.02),B(3.6,.16,.3,'#fff',3.6,9.2,-5.5,.02))}
const v3=chars.vecino();s3.add(v3.g);const pila=[];for(const[x,z,n]of[[-3.5,2.2,15],[3.5,2.4,19],[-4.5,.4,21],[4.6,.2,13],[-2.5,3.7,7],[2.6,4,6]])for(let i=0;i<n;i++){const o=at(M('plato'),x+(rnd(i+x)-.5)*.2,.05+i*.2,z,rnd(i)*6,1.1);o.w=[x,i];pila.push(o);s3.add(o)}
const con=G(B(.9,.12,1.6,'#22242e',0,0,0,.05),B(.2,.1,.2,'#ff3b3b',0,.08,-.5,.04));v3.ad.add(con);con.position.set(0,-1.75,.3);con.rotation.x=1.3;
const rj3=reja();s3.add(rj3);rj3.scale.set(1.25,1.45,1.05);const p3=new Puff(18,['#e8d8c8','#fff'],'s',1.3);s3.add(p3.g);
function e3(t){const v=L.v1,n=L.n2,c=v.e-.06;luz({c:'#ff9d7a',i:2.2,h:1,p:[6,16,16],hc:0xffe8d0});const tv=.5+.5*Math.sin(t*9)*Math.sin(t*5.3);azul.intensity=20+tv*30;azul.position.set(0,4,10);
  v3.reset().idle(t);v3.pos(0,.1,.1,0);v3.b.position.y=-.35;v3.pi.rotation.set(-1.5,0,.12);v3.pd.rotation.set(-1.5,0,-.12);v3.t.rotation.x=-.16;v3.h.rotation.x=.12;v3.ad.rotation.set(-1.05,0,-.1);v3.ai.rotation.set(-.2,0,.7);
  v3.cara(t<v.s-.25?'cerrado':'der','s',0);if(t>v.s-.05){v3.ai.rotation.set(-2.2+Math.sin(t*10)*.2,0,.5)}v3.habla(t,v);if(t>c){v3.cara('susto','3',1);v3.b.position.y=-.35+Math.sin(cl((t-c)/.3)*3.14)*.6}v3.fin(t);
  pila.forEach(o=>{o.rotation.z=Math.sin(t*2+o.w[0])*.012*o.w[1];o.position.x=o.w[0]+Math.sin(t*2+o.w[0])*.014*o.w[1]});
  const k=cl((t-c+.12)/.14);rj3.visible=t>c-.12;rj3.position.set(0,(1-k*k)*14+Math.abs(Math.sin((t-c)*22))*.35*Math.exp(-(t-c)*9)*(k>=1),.4);p3.g.position.set(0,0,3);p3.humo(t-c,2,7,.8);
  sk=golpe(t,c,1.6);const z=ss(E[2],v.s,t);if(t<v.s-.1)camara([lerp(-3,1.5,z),lerp(8,5.5,z),lerp(24,20,z)],[0,3.6,0],42,t);else if(t<c-.1)camara([0,4.4,13.5-(t-v.s)*2],[0,4,0],40,t);else camara([0,5,23],[0,4.2,0],42,t);
  return{et:[v3],vida:[t>c?.08:.6],hud(){letra('¡CLANC!',t,c,.9,540,400,190,'#ffd21f');if(t>n.s+n.d*.42&&t<v.s-.1){const a=n.s+n.d*.42;cx.save();letra('20 AÑOS',t,a,9,540,340,180,'#ff4b5c',-.1);cx.restore()}}}}

// ================= 4. CHANCLA TELEDIRIGIDA =================
const s4=set();const k4=calle(9,9,20);s4.add(k4);nubes(s4,7,-90);const r4=chars.richi();s4.add(r4.g);const mis=G(M('chancla'),M('cohete'));s4.add(mis);
const fu=[0,1].map(i=>{const m=new THREE.Mesh(new THREE.ConeGeometry(.2,1.6,12),new THREE.MeshBasicMaterial({color:i?'#ffd21f':'#ff7a1a'}));m.rotation.x=-Math.PI/2;m.position.set(i?.42:-.42,.1,-1.9);const g=G(m);mis.add(g);return m});
const p4=new Puff(26,['#fff','#ffb060','#dfe3f0'],'s',.9);s4.add(p4.g);
function e4(t){const n=L.n3,h=n.e+.12,t0=E[3];luz({c:['#1f8df2','#7fd6ff','#fff1c9'],i:3,p:[9,18,12],niebla:['#bfe9ff',50,110]});
  const v=22,off=((t-t0)*v)%18;k4.m.position.z=-off;k4.children.filter(o=>o.geometry&&o.position.y===.03).forEach((o,i)=>{o.position.z=30-i*5.4-((t-t0)*v)%5.4});
  const X=u=>Math.sin((u-t0)*3.1)*2.3,pov=t>t0+n.d*.5&&t<h-.38;
  r4.reset();if(t<h){r4.pos(X(t),0,0,Math.cos((t-t0)*3.1)*.35).corre(t,17,1.15);r4.t.rotation.x=.22;r4.ai.rotation.set(-2.6+Math.sin(t*25)*.4,0,.35);r4.ad.rotation.set(-2.6-Math.sin(t*25)*.4,0,-.35);r4.cara('susto',Math.sin(t*20)>0?'3':'D',1)}
  else{const q=t-h;r4.pos(X(h)*(1-q),Math.sin(cl(q/.95)*3.0)*4.2,q*9,0);r4.b.rotation.x=0;r4.b.position.y=0;r4.t.rotation.x=.3;r4.pi.rotation.set(.7,0,.5);r4.pd.rotation.set(.9,0,-.5);r4.ai.rotation.set(-2.7,0,.7);r4.ad.rotation.set(-2.7,0,-.7);r4.b.rotation.z=q*1.2;r4.cara('xx','3',1)}
  r4.extra='gota';r4.fin(9);
  const lag=.28,d=t<h?lerp(-13,-6,ss(t0,h-.5,t))+ss(h-.35,h,t)*5.1:-.9-(t-h)*6;mis.position.set(X(t<h?t-lag*(1-ss(h-.35,h,t)):h),2.6+Math.sin(t*9)*.25+(t>h?(t-h)*7:0),d);const fr=!pov&&t<h-.3?1:0;if(fr){mis.position.x=X(t)*.45-Math.sign(X(t)||1)*1.5*ss(.2,1.2,Math.abs(X(t)));mis.position.y=6.4+Math.sin(t*9)*.35;mis.position.z=-3.6}mis.rotation.set((t>h?(t-h)*-14:0),Math.PI+Math.cos((t-lag-t0)*3.1)*.5,Math.sin(t*6)*.35);mis.rotation.y+=Math.PI;mis.scale.setScalar(fr?1.7:1.25);mis.children[0].rotation.y=mis.children[1].rotation.y=Math.PI;
  mis.children[0].rotation.y=Math.PI;fu.forEach((m,i)=>m.scale.set(1,.7+rnd(t*50+i)*.8,1));
  p4.g.visible=true;p4.i.forEach((m,i)=>{const u=((t*2.2+i/26)%1),b=t-u*.45;m.position.set(X(b-lag)+(rnd(i)-.5)*.6,2.7+u*.8,d-2.4-u*10);m.scale.setScalar(t<h?(.15+u*.8)*(1-u):.001)});
  sk=golpe(t,h,1.8)+.1;
  if(pov){camara([mis.position.x*.8,5.4,d-7],[r4.g.position.x,2.8,4],55,t)}else if(t<h)camara([Math.sin(t)*1.2,2.1,16-(t-t0)*.6],[X(t)*.45,3.6,-2],48,t);else camara([0,2.4,20],[0,4.6,4],44,t);
  return{et:pov?[]:[r4],vida:[t>h?.12:.5],hud(){if(t<h)rayas(t,.28,540,840);
    if(pov){const q=proy(r4.t,0);if(q){const b=Math.floor(t*8)%2;cx.strokeStyle='#ff2d3f';cx.lineWidth=9;const s=150+30*Math.sin(t*14);for(let i=0;i<4;i++){cx.save();cx.translate(...q);cx.rotate(i*Math.PI/2+t);cx.beginPath();cx.moveTo(-s,-s+50);cx.lineTo(-s,-s);cx.lineTo(-s+50,-s);cx.stroke();cx.restore()}cx.beginPath();cx.arc(...q,s*.55,0,7);cx.stroke();if(b)txt('OBJETIVO FIJADO',540,330,82,'#ff4b5c');txt('CHANCLA-9000  ·  LUGAR: DONDE DUELE',540,420,40,'#fff',{w:800,max:900})}cx.fillStyle='rgba(255,0,40,.10)';cx.fillRect(0,0,W,H)}
    flash(t>=h?.75-(t-h)*5:0);letra('¡PAF!',t,h,1.2,540,430,300,'#ffd21f',-.12)}}}

// ================= 5. JUICIO =================
const s5=set();s5.add(piso(40,40,'#8a5530','#9a6238',.7),B(40,24,.6,'#5b3a8c',0,12,-10,.05));for(let i=0;i<7;i++)s5.add(B(1.1,20,1,'#7a52b8',(i-3)*4.6,10,-9.4,.2));
s5.add(B(9,5.4,2.6,'#8a4b22',0,2.7,-4,.16),B(9.8,.5,3.4,'#b0692f',0,5.5,-4,.14),B(6,3.2,.2,'#a55f2c',0,2.8,-2.65,.1),B(3.4,2.6,.4,'#6b3516',0,.0,-2.6,.1));{const l=letrero('HONORABLE\nMAMÁ',5.6,2.7,'#5a2d12','#ffd25e',190);l.position.set(0,2.85,-2.52);s5.add(l);const q=letrero('PORQUE LO DIGO YO',9.5,1.7,'#1b2a6b','#ffd25e',100);q.position.set(0,14.6,-8.7);s5.add(q)}
const jz=chars.mama('Jueza Mamá');s5.add(jz.g);const maz=M('chancla');maz.scale.setScalar(1.2);maz.position.set(0,-1.7,.9);maz.rotation.set(-1.2,Math.PI,0);jz.ad.add(maz);
const jur=[];for(let i=0;i<8;i++){const m=chars.mama(N[1+i%4],pl[(i*2+1)%5]);const s=i%2?1:-1,f=i>>1;m.w=[s*(3.6+(f%2)*2.1),f>1?2.4:0,(f>1?-6.6:-1)+ (f%2)*-1,-s*.35];s5.add(m.g);if(f>1)s5.add(B(5,2.4,3,'#6b3516',s*5,1.2,-7,.1));jur.push(m)}
const r5=chars.richi();s5.add(r5.g);s5.add(B(3.6,.5,3,'#b0692f',0,.25,4.4,.1));for(const s of[-1,1])s5.add(B(.25,2,3,'#8a4b22',s*1.95,1.2,4.4,.08));
function e5(t){const j=L.j1,r=L.r2,c=L.t1;luz({c:'#2a1650',i:2.1,h:.9,p:[5,20,16],hc:0xffe2c0});foco.intensity=45;foco.position.set(0,20,12);foco.target.position.set(0,0,4);
  jz.reset().idle(t);jz.pos(0,3.4,-5.4,0);jz.ai.rotation.set(-1.0,-.2,-.2);jz.ad.rotation.set(-1.1+Math.sin(t*7)*.25,0,-.2);jz.t.rotation.x=.2;jz.cara('n','t',-1);jz.habla(t,j);
  const g=t>c.s;if(g){const q=(t-c.s);jz.ad.rotation.x=-2.7+1.9*Math.abs(Math.cos(q*11))*(q<.55?1:0)+(q>=.55?1.9:0);jz.habla(t,c)}jz.fin(t);
  jur.forEach((m,i)=>{m.reset().idle(t,i*2);m.pos(m.w[0],m.w[1],m.w[2],m.w[3]);m.ai.rotation.set(-1.25,0,-.55);m.ad.rotation.set(-1.25,0,.55);m.cara('n','t',-1);if(t>j.s)m.h.rotation.y=0;if(g){m.b.position.y=Math.abs(Math.sin((t-c.s)*13+i))*.5;m[i%2?'ad':'ai'].rotation.set(-1.6,(i%2?1:-1)*.45,0);m.habla(t,c)}m.fin(t,i)});
  const cl2=t>r.s-.25&&t<c.s-.04;r5.reset().idle(t);r5.pos(0,.5,4.4,cl2?0:Math.PI);r5.extra=cl2?'gota':'';r5.cara('izq','-',1);if(cl2){r5.ad.rotation.set(-.5,0,-1.0);r5.ai.rotation.set(-.5,0,1.0);r5.h.rotation.z=.14};r5.habla(t,r);r5.fin(t+1);if(g)r5.b.scale.set(1.08,.8,1.08);
  sk=golpe(t,c.s+.02,1.6)+golpe(t,c.s+.3,1);const z=ss(E[4],j.e,t);
  if(cl2)camara([.6,3.7,16-(t-r.s)*1.2],[0,4,4.4],36,t);else if(g)camara([0,9.5,21-outc(c.s,c.s+.25,t)*4],[0,6.2,-4],50,t);else camara([lerp(3,.8,z),lerp(10.5,9.4,z),lerp(25,21,z)],[0,6.0,-4],46,t);
  return{et:cl2||g?[]:[jz],vida:[cl2?.3:1],hud(){if(g){rayas(t,.3);letra('¡CULPABLE!',t,c.s,2,540,350,200,'#ff4b5c',-.1)}}}}

// ================= 6. CELDA =================
const s6=set();s6.add(piso(30,30,'#3b4166','#474e78',.7),B(30,20,.6,'#39406b',0,10,-6,.05));for(let i=0;i<8;i++)for(let j=0;j<5;j++)s6.add(B(3.2,1.7,.3,(i+j)%3?'#434b7d':'#4d568c',(i-4)*3.4+(j%2)*1.7,1+j*3.5,-5.65,.1));
s6.add(B(3.8,3.2,.3,mt('#bfe0ff',{emissive:'#9fc8ff',emissiveIntensity:1.6}),0,10.6,-5.5,.08));for(let i=0;i<4;i++)s6.add(B(.2,3.4,.3,'#1d2138',(i-1.5)*.9,10.6,-5.2,.05));s6.add(B(2.6,2,2.2,'#8a4b22',2.3,1,1,.1),at(M('telefono'),2.3,2,1,-.3,1.1));
const r6=chars.richi();s6.add(r6.g);const au=M('auricular');au.scale.setScalar(.95);au.rotation.set(0,Math.PI/2,Math.PI/2);r6.hi.add(au);au.position.set(.82,-.06,.1);for(const x of[-5.2,0,5.2])s6.add(at(M('reja'),x*1.9,0,7,0,2.1));{const l=letrero('II II II  DÍA 1',4.6,1.3,'#434b7d','#dfe6ff',130);l.position.set(-4.4,6,-5.3);s6.add(l)}
function e6(t){const r=L.r3,q=r.s+r.d*.66;luz({c:'#1a1d3a',i:.85,col:0xa8c4ff,h:.55,hc:0x8fa6ff,sg:0x30305a,p:[-5,18,10]});foco.intensity=75;foco.position.set(0,20,9);foco.target.position.set(0,2,1);
  r6.reset().idle(t);r6.pos(0,0,1.4,.1);r6.ai.rotation.set(-2.75,0,.42);r6.ad.rotation.set(-.1,0,-.15);const b=t>q;r6.cara(b?'feliz':'izq','s',b?-1:1);if(b){r6.h.rotation.x=.12;r6.ad.rotation.set(-.4,0,-.7)}r6.habla(t,r);r6.fin(t);
  const f=t>r.e?Math.max(0,1-(t-r.e)*5)+(t>r.e+.22?Math.max(0,1-(t-r.e-.22)*4):0):0;hemi.intensity+=f*3;sk=f*.5;const z=ss(E[5],q,t),z2=outc(q,q+.35,t);
  camara([0,3.6,lerp(lerp(20,15.5,z),10,z2)],[0,lerp(4.6,4.3,z2),1],40,t);return{et:[r6],vida:[.2],hud(){flash(f*.55,'190,215,255');if(t>q)letra('LLAMADA PROHIBIDA',t,q+.1,9,540,370,92,'#c58bff',-.04)}}}

function rayosSol(){const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');g.fillStyle='#ffb52e';g.fillRect(0,0,1024,1024);g.translate(512,640);g.fillStyle='#ffe27a';for(let i=0;i<16;i++){g.beginPath();g.moveTo(0,0);g.arc(0,0,1100,i*Math.PI/8,(i+.5)*Math.PI/8);g.fill()}const q=g.createRadialGradient(0,0,20,0,0,420);q.addColorStop(0,'rgba(255,255,240,1)');q.addColorStop(1,'rgba(255,255,220,0)');g.fillStyle=q;g.fillRect(-512,-640,1024,1024);const t=new THREE.CanvasTexture(c);t.colorSpace='srgb';return t}
// ================= 7. LA ABUELA =================
const s7=set();s7.add(piso(40,60,'#3f4670','#4b5384',.7));for(const s of[-1,1]){s7.add(B(9,20,.9,'#4a5288',s*8.6,10,-5,.1))}s7.add(B(9,8,.9,'#4a5288',0,15.6,-5,.1));const cielo=new THREE.Mesh(new THREE.PlaneGeometry(40,40),new THREE.MeshBasicMaterial({map:rayosSol(),fog:false}));cielo.position.set(0,8,-26);s7.add(cielo);
const muro=G();for(let j=0;j<9;j++)for(let i=0;i<5;i++)muro.add(B(1.8,1.26,.9,(i+j)%3?'#565f9a':'#4a5288',(i-2)*1.84+(j%2?.4:-.4),.64+j*1.3,-5,.1));s7.add(muro);
const p7=new Puff(70,['#565f9a','#4a5288','#6d77b8'],'b',1.25);p7.g.position.set(0,0,-4);s7.add(p7.g);const h7=new Puff(34,['#fff','#ffe9c4','#e6dcf5'],'s',2.6);h7.g.position.set(0,0,-4);s7.add(h7.g);
const ab=chars.abuela();s7.add(ab.g);const bas=M('baston');ab.ad.add(bas);bas.position.set(0,-1.35,.35);bas.scale.setScalar(1);const m7=[0,1,2].map(i=>vestir(chars.mama(N[i],pl[i])));m7.forEach(m=>s7.add(m.g));const sf7=M('sueter');s7.add(sf7);
function e7(t){const a=L.a1,m=L.m3,b=L.a2,x=E[6]+.22,pp=b.e-.12;luz({c:'#ffcf6a',i:2.4,col:0xffe0b0,h:.95,p:[6,18,14],hc:0xffe8d0});roja.color.set(0xffa040);roja.intensity=t>x?260:0;roja.position.set(0,7,-10);
  muro.visible=t<x;cielo.visible=t>=x;p7.bloques(t-x,4,12,[0,.55,1]);h7.humo(t-x,1,10,1.7);const w=ss(x+.5,a.s+.1,t);
  ab.g.visible=t>x+.2;ab.reset();ab.pos(0,0,lerp(-9,.6,w));if(w<1)ab.corre(t,9,.35);else ab.idle(t);ab.ad.rotation.set(-.35,0,-.12);ab.ai.rotation.set(-.2,0,.55);ab.cara('n','t',-1);
  if(t>a.s&&t<m.s){ab.ai.rotation.set(-1.5+Math.sin(t*14)*.12,0,.1)}if(t>b.s-.1){const k=back(b.s-.1,b.s+.1,t);ab.ad.rotation.set(-1.5*k,.3*k,-.1);bas.rotation.x=-1.4*k;ab.g.rotation.y=-.55*k}else bas.rotation.x=.3;
  ab.habla(t,a);ab.habla(t,b);if(t>pp+.1&&t>b.e){ab.cara('feliz','s',-1)}ab.fin(t);
  m7.forEach((q,i)=>{const X=[-3.3,3.4,5.2][i],Z=[1.6,1.2,-1.6][i];q.reset().idle(t,i);const sh=t>x?Math.sin(t*46+i)*.07:0;q.pos(X+sh,0,Z,t<x?0:[.9,-.9,-.9][i]*(i?1:1));const mm=t>m.s-.1;if(t<x){q.ai.rotation.set(-1.25,0,-.55);q.ad.rotation.set(-1.25,0,.55);q.cara('n','t',-1)}else{q.ai.rotation.set(-2.1,-.5,0);q.ad.rotation.set(-2.1,.5,0);q.cara('susto','2',1);q.extra='gota'}q.len.visible=t<x+.6;
    if(!i&&mm&&t<b.s){q.g.rotation.y=.35;q.ai.rotation.set(-.6,0,.3);q.ad.rotation.set(-.6,0,-.3)}if(!i)q.habla(t,m);const su=t>pp;if(!i){q.suet(su);if(su){q.ai.rotation.set(0,0,.95);q.ad.rotation.set(0,0,-.95);q.cara('susto','-',1);q.b.scale.y=1-.25*Math.sin(cl((t-pp)/.25)*3.14)}}q.fin(t,i)});
  sf7.visible=t>pp-.3&&t<pp;sf7.position.set(-3.3,3+(1-cl((t-pp+.3)/.3))*10,1.6);
  sk=golpe(t,x,2.4,.8)+golpe(t,pp,.8)+(w<1&&t>x+.7?.12:0);
  if(t<a.s-.05){const z=ss(x,a.s,t);camara([0,lerp(4.4,2.2,z),lerp(25,19,z)],[0,lerp(5.5,3.8,z),-2],44,t)}else if(t<m.s-.08)camara([.5,2.4,lerp(12,9.6,ss(a.s,a.e,t))],[0,3.3,.6],40,t);else if(t<b.s-.06)camara([-2.4,5.4,14.4],[-3.2,4.3,1.6],38,t);else camara([.3,3,20.5],[-1.2,4.0,.6],42,t);
  return{et:t<x+.5?[]:t<m.s?[ab]:[ab,m7[0]],vida:t<m.s?[1]:[1,.1],hud(){flash(t>=x?1-(t-x)*3.4:0,'255,240,200');letra('¡BOOOM!',t,x+.04,.85,540,400,220,'#ffd21f');if(t>a.s-.75&&t<a.s-.02){const k=back(a.s-.75,a.s-.5,t);txt('JEFE FINAL',540,330,130,'#c58bff',{sc:k});txt('LA ABUELA',540,460,84,'#fff',{sc:k})}}}}

// ================= 8. GIRO FINAL =================
const s8=set();{const k=piso(80,80,'#4cc04a','#62d65c');s8.add(k);nubes(s8,7,-50);const c=casa('#ff8fb0','#8a3fe0',9,7);at(c,0,0,-17);s8.add(c,at(M('arbol'),-10,0,-12),at(M('arbol'),10,0,-13,1))}
const mesa=G(B(7.4,.35,3.4,'#b0692f',0,2.5,2.6,.12),B(7.6,.06,1.6,'#ff5fa8',0,2.71,2.6,.02));for(const x of[-3.2,3.2])mesa.add(B(.4,2.4,.4,'#8a4b22',x,1.2,3.7,.08),B(.4,2.4,.4,'#8a4b22',x,1.2,1.4,.08));s8.add(mesa,at(M('olla'),2.5,2.7,2.2,0,.8));for(let i=0;i<8;i++)s8.add(at(M('plato'),-2.6,2.7+i*.17,2.5,i,1));s8.add(at(M('plato'),0,2.72,3.1,0,1.25));const tac=[0,1,2].map(i=>at(M('taco'),(i-1)*.6,2.86,3.1,.2,.85));tac.forEach(x=>s8.add(x));
const r8=chars.richi(),a8=chars.abuela(),m8=[0,1,2].map(i=>vestir(chars.mama(N[i],pl[i])));s8.add(r8.g,a8.g);const jau=G(at(reja(),0,0,0));jau.scale.set(1.7,1.35,1);jau.position.set(0,2.6,-8);s8.add(B(10.5,2.6,6.5,'#6d7484',0,1.3,-8,.12));s8.add(jau);m8.forEach((m,i)=>{m.suet(true);m.len.visible=false;m.pos((i-1)*2.9,2.6,-6.6);m.g.scale.setScalar(.95);s8.add(m.g)});
const cuch=M('taco');cuch.position.set(0,-1.75,.3);cuch.rotation.x=1.2;r8.ad.add(cuch);const rj8=reja();rj8.scale.set(1.05,1.5,.9);s8.add(rj8);const p8=new Puff(16,['#fff','#ffe6c0'],'s',1.4);s8.add(p8.g);
function e8(t){const a=L.a3,r=L.r4,b=L.a4,c=b.e+.12,dk=ss(r.e+.1,r.e+.5,t);luz({c:dk>.5?['#3a0a2a','#8a1836','#ff5a3a']:['#2f9bf5','#8fdcff','#fff1c9'],i:lerp(3,1.3,dk),col:dk>.5?0xffa090:0xfff0d8,h:lerp(1.1,.55,dk),p:[8,18,14]});
  r8.reset().idle(t);r8.pos(0,.9,.6);const e=t<r.s-.1;if(e){const q=Math.sin(t*9);r8.ad.rotation.set(-1.75+q*.55,.6,0);r8.cara('feliz',q>0?'2':'-',0);r8.h.rotation.x=.08*q}else if(t<r.e+.12){r8.ai.rotation.set(-.9,-.6,0);r8.ad.rotation.set(-.9,.6,0);r8.cara('feliz','s',1);r8.t.rotation.x=-.12}else{r8.cara('susto',t>c?'3':'-',1);r8.extra='gota';r8.ai.rotation.set(-.5,0,.2);r8.ad.rotation.set(-.5,0,-.2)}r8.t.scale.set(1.12,1,1.18);r8.habla(t,r);r8.fin(t+.4);cuch.visible=e;
  a8.reset().idle(t,1);a8.pos(3.0,1.0,.2,-.5);a8.ad.rotation.set(-1.1+Math.sin(t*5)*.15,.2,0);a8.cara('feliz','s',1);a8.habla(t,a);if(t>r.e+.15){a8.pos(3.0,1.0,.2,lerp(-.5,-.12,dk));a8.cara('n','-',-1);a8.ad.rotation.set(-.2,0,-.5);a8.ai.rotation.set(-.2,0,.5);a8.h.rotation.z=.16}a8.habla(t,b);a8.fin(t+.7);
  m8.forEach((m,i)=>{m.reset().idle(t,i);m.ai.rotation.set(-1.4,0,.1);m.ad.rotation.set(-1.4,0,-.1);m.cara(t>c?'feliz':'n',t>c?'D':'t',1);m.fin(t,i)});
  const k=cl((t-c+.12)/.14);rj8.visible=t>c-.12;rj8.position.set(0,(1-k*k)*15+Math.abs(Math.sin((t-c)*22))*.3*Math.exp(-(t-c)*9)*(k>=1),1.4);p8.g.position.set(0,0,5);p8.humo(t-c,2,7,.8);if(t>c+.1)sirenas(t,0,7,8,220);
  sk=golpe(t,c,1.6);const z=ss(E[7],a.e,t);
  if(t<r.s-.08)camara([lerp(-4,.8,z),lerp(8.5,6.2,z),lerp(24,20.5,z)],[.4,4.4,-1],42,t);else if(t<r.e+.12)camara([0,5.4,12.8],[0,4.9,.6],38,t);else if(t<c-.12)camara([2.6,5,lerp(12.5,7.6,ss(r.e+.1,b.e,t))],[3.0,4.4,.2],38,t);else camara([0,5.8,23.5],[0,5,0],42,t);
  return{et:t<r.s-.08?[r8,a8]:t<r.e+.12?[r8]:t<c?[]:[r8],vida:[t>c?.05:1,1],hud(){if(t<r.s-.1)letra('PLATO N.º 9',t,E[7]+.15,9,540,330,120,'#ffd21f',-.05);letra('¡CLANC!',t,c,2,540,400,190,'#ffd21f');if(t>r.e+.3&&t<b.s-.02)txt('…',540,420,220,'#fff');flash(ss(E[8]-.12,E[8],t)*.9)}}}

// ---- subtítulos palabra por palabra ----
const col={narrador:'#ffd21f',mama:'#6fb7ff',richi:'#ff6d6d',vecino:'#ffb35a',abuela:'#d79bff',todas:'#ff4b5c'};
function subs(t){const l=T.lineas.find(l=>t>=l.s-.03&&t<l.s+l.d+.12);if(!l)return;const w=l.palabras;let i=w.findIndex((q,j)=>t<(w[j+1]?w[j+1].t:1e9));
  const g=[];let c=[],n=0;w.forEach((q,j)=>{if(c.length&&(n+q.p.length>13||/[.!?…]$/.test(w[j-1].p))){g.push(c);c=[];n=0}c.push(j);n+=q.p.length+1});g.push(c);const f=g.find(a=>a.includes(i))||g[0];
  cx.font='900 86px Poppins';const sp=24,ws=f.map(j=>cx.measureText(w[j].p.toUpperCase()).width),tot=ws.reduce((a,b)=>a+b,0)+sp*(f.length-1),k=Math.min(1,960/tot)*(.8+.2*back(w[f[0]].t-.03,w[f[0]].t+.12,t));let x=-tot/2;
  cx.save();cx.translate(540,1400);cx.scale(k,k);f.forEach((j,q)=>{const a=j===i;txt(w[j].p.toUpperCase(),x+ws[q]/2,a?-5:0,86,a?col[l.who]:'#fff',{sc:a?1.07:1,st:.24});x+=ws[q]+sp});cx.restore()}
const F=[e1,e2,e3,e4,e5,e6,e7,e8];
function dibuja(t){let i=0;while(i<7&&t>=E[i+1])i++;S.forEach((g,j)=>g.visible=i===j);if(i!==6)roja.color.set(0xff2040);const r=F[i](t);componer();(r.et||[]).forEach((p,j)=>p.g.visible&&etiqueta(p,r.vida?.[j]??1));r.hud&&r.hud();if(r.sub!==0&&!(t>=L.t1.s-.05&&t<L.t1.e+.2))subs(t);if(i)flash(.55-(t-E[i])*7)}
window.go=t=>{const a=performance.now();dibuja(t);const d=out.toDataURL('image/jpeg',.94);return[performance.now()-a,d]};
window.portada=()=>{const t=2.35;S.forEach((g,j)=>g.visible=!j);e1(t);componer();confeti(t,70,1);txt('DEMASIADO',540,360,168,'#fff',{rot:-.05,max:960});txt('REGAÑADO',540,545,190,'#ffd21f',{rot:-.05,max:960});return[0,out.toDataURL('image/jpeg',.95)]};
window.fin_=E[8];window.ready=1;
