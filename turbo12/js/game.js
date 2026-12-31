const $=id=>document.getElementById(id);
if(!window.THREE){$('msg').textContent='No se pudo cargar el motor 3D. Revisa tu internet y recarga.';throw new Error('sin three')}
const T=THREE;
/* pilotos inventados: nombre, país, bandera, traje, franja, piel, pelo, peinado. Todos corren con las mismas estadísticas */
const D=[
['Diego Arriaga','México','🇲🇽',0x006847,0xce1126,0xc68a62,0x17100c,0],
['Camila Rocha','Brasil','🇧🇷',0xffcc00,0x009c3b,0x9a6240,0x1d100a,1],
['Haruto Kanzaki','Japón','🇯🇵',0xf2f2f2,0xbc002d,0xe8bd98,0x0c0c10,2],
['Giulia Ferrante','Italia','🇮🇹',0x0066cc,0xffffff,0xe0ac88,0x4a2410,1],
['Oliver Ashford','Reino Unido','🇬🇧',0x012169,0xc8102e,0xf0c6a6,0xa8702c,0],
['Lukas Brenner','Alemania','🇩🇪',0x20232a,0xffcc00,0xeabb98,0xd9b25c,2],
['Lucía Montalbán','España','🇪🇸',0xaa151b,0xf1bf00,0xd9a07a,0x24140e,1],
['Marcus Reed','Estados Unidos','🇺🇸',0x0a2a66,0xd62828,0x6b4028,0x0d0a08,3]];
const PAL=['#c00000','#ff6a00','#f2c400','#00824a','#00a6b8','#0a4fd6','#4a1fa8','#d6247a','#e9edf2','#101218','#8d98a7','#8a6a1f'];
const OPT=[['main','Carrocería',PAL],['trim','Alerones y franjas',PAL],['rim','Rines',PAL],['finish','Pintura',['Brillante','Metálica','Mate']],['tire','Neumáticos',['Blandos','Medios','Duros']],['wing','Alerón trasero',['Estándar','Alta carga','Baja carga']],['design','Diseño de pintura',['Clásico','Doble franja','Bicolor','Flechas']],['helm','Diseño del casco',['Banda','Cruz','Estrellas']],['num','Número',[1,3,5,7,10,11,23,44,77,99]]];
let cfg={gfx:'auto',off:[],ch:0,main:'#c00000',trim:'#e9edf2',rim:'#8d98a7',finish:1,tire:0,wing:0,num:7,design:0,helm:0,fans:100,up:null,easy:0,laps:3,snd:1,voz:1,nick:'',career:0};
try{const old=JSON.parse(localStorage.getItem('gp12-cfg')||'{}');if(!old.laps)delete old.easy;Object.assign(cfg,old)}catch(e){}
/* tu piloto */
const SKINS=[0xf3cdb0,0xe8bd98,0xd9a07a,0xc68a62,0x9a6240,0x6b4028],HAIRS=[0x0c0c10,0x3a2012,0x7a4a22,0xf2cf5b,0xc0521f,0xb9bdc4,0x2f6fe0,0xe0409a],EYES=[0x2a1a10,0x2f6fb8,0x3f8a4a,0x6a7078];
const STYLES=['Corto','Cola','Picos','Rapado','Largo','Rizado'],SUITS=[0xc00000,0xff6a00,0xf2c400,0x00824a,0x00a6b8,0x0a4fd6,0x4a1fa8,0xd6247a,0xf2f2f2,0x14161c];
const clamp=(v,n)=>v>=0&&v<n?v|0:0;
if(!cfg.pil){const o=D[cfg.ch]||D[0];cfg.pil={name:'',country:clamp(cfg.ch,8),skin:Math.max(0,SKINS.indexOf(o[5])),hair:Math.max(0,HAIRS.indexOf(o[6])),style:o[7],eyes:0,beard:0,suit:0,stripe:8}}
const ME=8;
if(cfg.pil.face===undefined)cfg.pil.face=0;
function syncPlayer(){const q=cfg.pil,n=D[clamp(q.country,8)];
 D[ME]=[q.name||'Alex Vega',n[1],n[2],SUITS[clamp(q.suit,10)],SUITS[clamp(q.stripe,10)],SKINS[clamp(q.skin,6)],HAIRS[clamp(q.hair,8)],clamp(q.style,6),EYES[clamp(q.eyes,4)],!!q.beard]}
syncPlayer();
if(!cfg.up)cfg.up={motor:0,aero:0,frenos:0,boxes:0};
const rivals=()=>{const out=clamp(cfg.pil.country,8);return[0,1,2,3,4,5,6,7].filter(i=>i!==out)};
if(!(cfg.career>=0&&cfg.career<=8))cfg.career=0;
const save=()=>{try{localStorage.setItem('gp12-cfg',JSON.stringify(cfg))}catch(e){}};

const ren=new T.WebGLRenderer({canvas:$('c'),antialias:false,powerPreference:'high-performance'});
const autoLv=()=>cfg.al&&Date.now()-cfg.al[1]<864e5?cfg.al[0]:matchMedia('(pointer:coarse)').matches&&devicePixelRatio<2.5?'med':'high';let lv=cfg.gfx==='auto'?autoLv():cfg.gfx,dpr=1;
ren.outputEncoding=T.sRGBEncoding;
FX.init(ren,lv);if(!Array.isArray(cfg.off))cfg.off=[];cfg.off.forEach(k=>FX.set(k,false));
const setDpr=()=>{dpr=Math.min(devicePixelRatio||1,FX.maxDpr);ren.setPixelRatio(dpr)};setDpr();
const col=h=>new T.Color(h).convertSRGBToLinear();
const MATS={};
const mat=(h,r=.6,m=0)=>MATS[[h,r,m]]||(MATS[[h,r,m]]=new T.MeshStandardMaterial({color:col(h),roughness:r,metalness:m}));
const add=(p,geo,m,x=0,y=0,z=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);p.add(o);return o};
const box=(p,w,h,d,m,x,y,z)=>add(p,new T.BoxGeometry(w,h,d),m,x,y,z);
const cyl=(p,a,b,h,m,x,y,z,n=16)=>add(p,new T.CylinderGeometry(a,b,h,n),m,x,y,z);
const ball=(p,r,m,x,y,z)=>add(p,new T.SphereGeometry(r,20,16),m,x,y,z);
// une las piezas fijas que comparten material: muchas menos llamadas de dibujo
function bake(root){
 root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),by=new Map();
 root.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.material.vertexColors){if(!by.has(o.material))by.set(o.material,[]);by.get(o.material).push(o)}});
 for(const[m,list]of by){const at={position:[],normal:[],uv:[]};
  for(const o of list){const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(inv.clone().multiply(o.matrixWorld));
   for(const k in at){const a=g.attributes[k].array;for(let i=0;i<a.length;i++)at[k].push(a[i])}g.dispose();o.geometry.dispose();o.parent.remove(o)}
  const g=new T.BufferGeometry();for(const k in at)g.setAttribute(k,new T.Float32BufferAttribute(at[k],k==='uv'?2:3));root.add(new T.Mesh(g,m))}
 return root;
}
// caja de bordes redondeados (w ancho, h alto, d largo)
function soft(p,w,h,d,m,x,y,z){
 const r=Math.min(w,h)*.3,s=new T.Shape(),a=w/2-r,b=h/2-r;
 s.absarc(a,b,r,0,Math.PI/2);s.absarc(-a,b,r,Math.PI/2,Math.PI);s.absarc(-a,-b,r,Math.PI,Math.PI*1.5);s.absarc(a,-b,r,Math.PI*1.5,Math.PI*2);
 const g=new T.ExtrudeGeometry(s,{depth:d-r,bevelEnabled:true,bevelSize:r*.5,bevelThickness:r*.5,bevelSegments:3,curveSegments:5});g.center();
 return add(p,g,m,x,y,z)}
function rod(p,a,b,r,m){const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),o=cyl(p,r,r,d.length(),m,0,0,0,8);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o}

/* ---------- personas ---------- */
function head(c,helmet){
 const g=new T.Group(),skin=mat(c[5],.7),hair=mat(c[6],.8),dark=mat(0x14100e,.4),iris=mat(c[8]||0x14100e,.3);
 if(helmet){
  const s=ball(g,.27,mat(c[3],.2,.3),0,0,0);s.scale.set(1,1.02,1.1);
  const band=add(g,new T.TorusGeometry(.262,.03,8,32),mat(c[4],.3),0,.09,0);band.rotation.x=Math.PI/2;band.scale.y=1.1;
  add(g,new T.SphereGeometry(.278,24,10,Math.PI*.18,Math.PI*.64,Math.PI*.38,Math.PI*.2),mat(0x111722,.05,.9),0,0,0).scale.z=1.1;
  return g;
 }
 ball(g,.22,skin,0,0,0).scale.set(.9,1.12,.95);
 for(const s of[-1,1]){
  ball(g,.034,mat(0xf4f1ea,.3),s*.072,.025,.188).scale.z=.5;
  ball(g,.019,iris,s*.072,.025,.204);ball(g,.008,dark,s*.072,.025,.221);
  box(g,.075,.014,.02,hair,s*.074,.082,.198).rotation.z=-s*.08;
  ball(g,.045,skin,s*.2,0,0).scale.set(.5,1,.7);
 }
 const nose=cyl(g,.012,.032,.09,skin,0,-.025,.212,8);nose.rotation.x=-.25;
 g.mouth=box(g,.085,.018,.02,mat(0x8c4a44,.5),0,-.11,.19);
 if(c[9]){const bd=add(g,new T.SphereGeometry(.212,20,10,0,Math.PI,Math.PI*.66,Math.PI*.3),hair,0,-.01,.012);bd.scale.set(.93,1.12,.98)}
 const top=add(g,new T.SphereGeometry(.232,22,12,0,Math.PI*2,0,Math.PI*(c[7]===3?.36:.4)),hair,0,.035,-.012);top.scale.set(.93,1.1,1);top.rotation.x=-.28;
 const back=add(g,new T.SphereGeometry(.224,22,12,Math.PI,Math.PI,0,Math.PI*.72),hair,0,.02,-.012);back.scale.set(.95,1.1,1);
 if(c[7]===1){ball(g,.1,hair,0,.06,-.24);const t=cyl(g,.07,.025,.36,hair,0,-.14,-.27);t.rotation.x=.25}
 if(c[7]===2)for(let k=-2;k<3;k++){const t=cyl(g,0,.05,.13,hair,k*.06,.245-Math.abs(k)*.012,.07,6);t.rotation.set(.5,0,-k*.22)}
 if(c[7]===4){const l=add(g,new T.CylinderGeometry(.215,.25,.42,20,1,true,Math.PI*.55,Math.PI*.9),hair,0,-.18,-.02);l.material.side=T.DoubleSide}
 if(c[7]===5)for(let k=0;k<34;k++){const u=k*2.4,v=(k%7)/7*1.15;ball(g,.075,hair,Math.sin(u)*Math.sin(v+.25)*.21,.04+Math.cos(v+.25)*.23,Math.cos(u)*Math.sin(v+.25)*.19-.05)}
 return g;
}
// muestra a la persona realista en cuanto sus archivos están listos; mientras tanto, la sencilla
function person(c,id){
 const g=new T.Group();
 if(!id||!window.PEOPLE)return simple(c);
 const put=()=>{const h=PEOPLE.make(id,c);if(!h)return false;while(g.children.length){const o=g.children[0];g.remove(o);if(!o.human)dispose(o)}g.add(h);g.human=h.human;g.arms=null;g.head=null;return true};
 if(!(PEOPLE.has(id,c)&&put())){const s=simple(c);s.visible=!FX.on.face&&FX.on.face!==undefined;g.add(s);g.arms=s.arms;g.head=s.head;g.wait=PEOPLE.need(id,c).then(()=>{if(!g.dead&&!put())s.visible=true}).catch(()=>{s.visible=true})}
 return g;
}
const myFace=()=>PEOPLE.FACES[clamp(cfg.pil.face,4)];
function simple(c){
 const g=new T.Group(),suit=mat(c[3],.65),st=mat(c[4],.6),black=mat(0x0c0d11,.5),skin=mat(c[5],.7);
 g.arms=[];
 for(const s of[-1,1]){
  rod(g,[s*.13,.95,0],[s*.16,.12,0],.095,suit);
  box(g,.17,.11,.32,black,s*.16,.06,.05);
  const arm=new T.Group();arm.position.set(s*.29,1.48,0);g.add(arm);g.arms.push(arm);
  ball(arm,.115,suit,0,0,0);
  rod(arm,[s*.01,-.01,0],[s*.1,-.33,0],.075,suit);
  rod(arm,[s*.1,-.33,0],[s*.12,-.62,.06],.062,suit);
  ball(arm,.062,black,s*.12,-.66,.07);
  box(g,.035,.52,.02,st,s*.17,1.27,.19);
 }
 const torso=cyl(g,.29,.2,.62,suit,0,1.26,0,20);torso.scale.z=.66;
 ball(g,.2,suit,0,.95,0).scale.set(1,.75,.7);
 cyl(g,.205,.205,.07,black,0,.98,0).scale.z=.7;
 box(g,.3,.09,.02,st,0,1.4,.192);
 cyl(g,.085,.095,.14,skin,0,1.63,0);
 cyl(g,.11,.12,.06,st,0,1.58,0);
 const h=head(c);h.position.y=1.85;g.add(h);g.head=h;
 return g;
}

/* ---------- auto ---------- */
const NUMS={};
const numMat=n=>NUMS[n]||(NUMS[n]=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#fff';x.beginPath();x.arc(64,64,60,0,7);x.fill();x.fillStyle='#111';x.font='900 72px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText(n,64,68);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return new T.MeshBasicMaterial({map:t,alphaTest:.5})})());
const TAIL=new T.MeshBasicMaterial({color:0xff1111}),FLAME=new T.MeshBasicMaterial({color:0x44bbff,transparent:true,opacity:.85}),FAKE=new T.MeshBasicMaterial({color:0,transparent:true,opacity:.3,depthWrite:false});
// el auto esculpido; si sus archivos aún no llegan (o la técnica está apagada) se usa el sencillo
function makeCar(o,drv,hi){
 const n=FX.on.body&&window.CAR&&CAR.make({finish:1,tire:0,wing:0,...o},drv,hi);if(!n)return simpleCar(o,drv);
 const m=n.userData.mats;extras(n);FX.car(n,[m.body,m.trim],m.rub);n.traverse(x=>{if(x.userData.noSh)x.castShadow=false});return n;
}
let ctM=null;const CONTACT=()=>ctM||(ctM=(()=>{const n=128,d=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=Math.abs(x/(n-1)*2-1)*1.5,v=Math.abs(y/(n-1)*2-1)*3.3,s=(a,b,q)=>{const t=Math.max(0,Math.min(1,(q-a)/(b-a)));return t*t*(3-2*t)};const a=(1-s(.55,1.45,u))*(1-s(1.9,3.25,v));d[(y*n+x)*4+3]=a*190}const t=new T.DataTexture(d,n,n,T.RGBAFormat);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return new T.MeshBasicMaterial({map:t,color:0,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})})());
function extras(root){
 root.flame=new T.Group();root.add(root.flame);root.flame.visible=false;
 for(const s of[-.05,.05]){const f=add(root.flame,new T.ConeGeometry(.075,1.1,10),FLAME,s,.63,-2.75);f.rotation.x=-Math.PI/2}
 box(root,.12,.09,.04,TAIL,0,.455,-2.40);
 const sh=add(root,new T.PlaneGeometry(2.6,5.6),FAKE,0,.04,.2);sh.rotation.x=-Math.PI/2;sh.userData.fake=true;root.fake=sh;sh.visible=false;sh.scale.setScalar(.0001);
 const ct=add(root,new T.PlaneGeometry(3,6.6),CONTACT(),0,.035,.15);ct.rotation.x=-Math.PI/2;ct.userData.fake=true;ct.renderOrder=7;
}
function simpleCar(o,drv){
 const root=new T.Group(),g=new T.Group(),fin=[[.16,.35],[.22,.85],[.85,0]][o.finish];root.add(g);
 const body=mat(o.main,...fin),trim=mat(o.trim,...fin),carbon=mat('#0d0f13',.45,.5),rubber=mat('#101012',.9),rim=mat(o.rim,.2,.9);
 box(g,1.7,.08,3.6,carbon,0,.2,-.1);
 function hull(pts,m){const geo=new T.BoxGeometry(1,1,1,1,1,1),p=geo.attributes.position,[z0,w0,h0,y0,z1,w1,h1,y1]=pts;
  for(let i=0;i<p.count;i++){const f=p.getZ(i)>0;p.setXYZ(i,p.getX(i)*(f?w1:w0),p.getY(i)*(f?h1:h0)+(f?y1:y0),f?z1:z0)}
  geo.computeVertexNormals();return add(g,geo,m)}
 hull([-.2,.85,.42,.47,1,.66,.4,.47],body);
 const nose=cyl(g,.11,.42,1.8,body,0,.45,1.88,20);nose.rotation.x=Math.PI/2+.06;nose.scale.z=.55;
 ball(g,.11,body,0,.395,2.77).scale.y=.6;
 hull([-2.1,.3,.22,.45,-.2,.75,.62,.56],body);
 hull([1,.14,.02,.685,2.6,.06,.02,.44],trim);
 for(const s of[-1,1]){const pod=new T.Group();g.add(pod);
  soft(pod,.46,.38,1.6,body,s*.6,.43,-.45);box(pod,.34,.24,.05,carbon,s*.6,.44,.31);
  box(pod,.02,.1,1.4,trim,s*.82,.48,-.45);
  box(g,.3,.05,.12,carbon,s*.56,.76,.62);
 }
 hull([-.9,.2,.2,.95,-.45,.34,.42,.92],body);
 box(g,.07,.3,1,trim,0,.92,-1.3);
 if(o.design===1)for(const s of[-1,1]){box(g,.07,.02,1.5,trim,s*.5,.625,-.45);box(g,.07,.02,1.5,trim,s*.7,.625,-.45)}
 if(o.design===2){box(g,.69,.47,.5,trim,0,.55,-1.55);for(const s of[-1,1])box(g,.48,.4,.45,trim,s*.6,.43,-.95)}
 if(o.design===3)for(const s of[-1,1])for(let k=0;k<3;k++)box(g,.02,.3,.09,trim,s*.84,.43,-.95+k*.32).rotation.x=.6;
 if(o.num!==undefined){const n=numMat(o.num);for(const s of[-1,1])add(g,new T.PlaneGeometry(.36,.36),n,s*.85,.43,.02).rotation.y=s*Math.PI/2;const t=add(g,new T.PlaneGeometry(.3,.3),n,0,.7,1.2);t.rotation.x=-Math.PI/2+.06;t.rotation.z=Math.PI}
 /* alerón delantero */
 box(g,2,.05,.5,carbon,0,.18,2.75);box(g,1.9,.05,.24,trim,0,.27,2.62).rotation.x=-.25;
 for(const s of[-1,1])box(g,.05,.26,.6,body,s*1,.29,2.72);
 /* alerón trasero */
 const wy=[1.05,1.2,.92][o.wing],wd=[.46,.62,.32][o.wing];
 box(g,1.45,.07,wd,trim,0,wy,-2.15).rotation.x=.18;box(g,1.45,.05,wd*.55,body,0,wy-.2,-2.1).rotation.x=.12;
 for(const s of[-1,1])box(g,.05,.62,.68,body,s*.74,wy-.18,-2.15);
 rod(g,[0,.45,-1.95],[0,wy,-2.15],.05,carbon);
 box(g,.14,.1,.05,TAIL,0,.42,-2.14);
 /* halo, volante y piloto */
 const halo=add(g,new T.TorusGeometry(.36,.04,8,24,Math.PI),carbon,0,.98,.22);halo.rotation.x=Math.PI/2;
 rod(g,[0,.66,.82],[0,.98,.58],.04,carbon);
 for(const s of[-1,1])rod(g,[s*.36,.98,.22],[s*.36,.7,-.12],.04,carbon);
 box(g,.34,.14,.04,carbon,0,.73,.45);
 if(drv){const h=head(drv,true);
  if(o.helm===1)box(h,.07,.03,.5,trim,0,.272,0);if(o.helm===2)for(let k=0;k<5;k++){const u=k*1.26;ball(h,.035,trim,Math.sin(u)*.17,.215,Math.cos(u)*.19)}h.position.set(0,.93,.02);h.scale.setScalar(.85);g.add(h);
  const sh=ball(g,.26,mat(drv[3],.6),0,.64,-.03);sh.scale.set(1.15,.6,.7)}
 /* ruedas */
 root.wheels=[];
 const band=mat(['#e01b1b','#ffd100','#f1f1f1'][o.tire],.5);
 for(const[z,w,x]of[[1.75,.38,.92],[-1.55,.5,.9]])for(const s of[-1,1]){
  const p=new T.Group();p.position.set(s*x,.43,z);const spin=new T.Group();p.add(spin);root.add(p);
  cyl(spin,.43,.43,w,rubber,0,0,0,28).rotation.z=Math.PI/2;
  const face=s*(w/2+.006);
  const ring=add(spin,new T.TorusGeometry(.33,.018,6,32),band,face,0,0);ring.rotation.y=Math.PI/2;
  cyl(spin,.25,.25,.02,rim,face,0,0,24).rotation.z=Math.PI/2;
  for(let k=0;k<3;k++)box(spin,.025,.46,.05,carbon,face+s*.012,0,0).rotation.x=k*Math.PI/3;
  cyl(spin,.06,.06,.06,trim,face+s*.02,0,0,10).rotation.z=Math.PI/2;
  rod(g,[s*.25,.55,z+.3],[s*(x-w/2),.46,z],.025,carbon);rod(g,[s*.25,.35,z-.3],[s*(x-w/2),.38,z],.025,carbon);
  bake(spin);root.wheels.push({p,spin,front:z>0});
 }
 root.flame=new T.Group();root.add(root.flame);root.flame.visible=false;
 for(const s of[-.14,.14]){const f=add(root.flame,new T.ConeGeometry(.11,1.1,10),FLAME,s,.42,-2.75);f.rotation.x=-Math.PI/2}
 const sh=add(root,new T.PlaneGeometry(2.6,5.6),FAKE,0,.04,.2);sh.rotation.x=-Math.PI/2;sh.userData.fake=true;root.fake=sh;sh.visible=false;sh.scale.setScalar(.0001);
 const ct=add(root,new T.PlaneGeometry(3,6.6),CONTACT(),0,.035,.15);ct.rotation.x=-Math.PI/2;ct.userData.fake=true;ct.renderOrder=7;
 bake(g);FX.car(root,[body,trim],rubber);return root;
}
function dispose(o){o.dead=true;o.traverse(m=>{if(m.geometry&&!m.geometry.userData.keep)m.geometry.dispose()})}

/* ---------- cielo y luces ---------- */
function sky(scene,top,bot){
 const geo=new T.SphereGeometry(1500,24,16),p=geo.attributes.position,a=col(top),b=col(bot),arr=[];
 for(let i=0;i<p.count;i++){const c=b.clone().lerp(a,Math.max(0,Math.min(1,p.getY(i)/600)));arr.push(c.r,c.g,c.b)}
 geo.setAttribute('color',new T.Float32BufferAttribute(arr,3));
 const s=add(scene,geo,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false}));return s;
}
function lights(s){s.add(new T.HemisphereLight(0xdfeaff,0x4a4238,.85));const d=new T.DirectionalLight(0xfff0d8,1.25);d.position.set(60,120,40);s.add(d);return d}
/* ---------- estudio: cuarto con paneles de luz que ilumina autos y personas ---------- */
const lamp_=k=>new T.MeshBasicMaterial({color:new T.Color(k,k*.97,k*.92)});
const studio=(()=>{const s=new T.Scene(),flat=(r,g,b)=>new T.MeshBasicMaterial({color:new T.Color(r,g,b),side:T.BackSide}),room=new T.Mesh(new T.BoxGeometry(24,9,24),[flat(.2,.21,.23),flat(.16,.17,.2),flat(.09,.09,.1),flat(.07,.072,.08),flat(.24,.24,.25),flat(.13,.13,.15)]);room.position.y=4.4;s.add(room);
 const L=(w,h,k,x,y,z,rx,ry)=>{const m=add(s,new T.PlaneGeometry(w,h),lamp_(k),x,y,z);m.material.side=T.DoubleSide;m.rotation.set(rx,ry,0)};
 for(const x of[-5,0,5])L(1.5,17,x?5:7,x,8.7,0,Math.PI/2,0);L(5,3.4,3.2,9,4.4,9,0,-Math.PI*.75);L(2.2,5,2.4,-11,4,3,0,Math.PI/2);L(8,1,2,0,5.5,-11.5,0,0);
 const pm=new T.PMREMGenerator(ren),t=pm.fromScene(s,.02,.1,60).texture;pm.dispose();return t})();
// pared con luz rasante ya pintada: placas, juntas y manchas suaves
const wallTex=(a,b,stripe,txt)=>{const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,1024,512);
 for(let i=0;i<5;i++){const h=x.createRadialGradient(i*256,-30,10,i*256,-30,330);h.addColorStop(0,'rgba(255,248,232,.55)');h.addColorStop(1,'rgba(255,248,232,0)');x.fillStyle=h;x.fillRect(0,0,1024,512)}
 for(let i=0;i<260;i++){x.fillStyle=`rgba(${i%2?0:255},${i%2?0:255},${i%2?0:255},.012)`;const r=20+Math.random()*90;x.beginPath();x.ellipse(Math.random()*1024,Math.random()*512,r,r*.6,Math.random()*3,0,7);x.fill()}
 if(stripe){x.fillStyle=stripe;x.fillRect(0,150,1024,92);if(txt){x.fillStyle='rgba(255,255,255,.93)';x.font='italic 900 62px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,512,198)}}
 x.fillStyle='rgba(0,0,0,.42)';for(let i=0;i<=4;i++)x.fillRect(i*256-1.5,0,3,512);x.fillRect(0,340,1024,3);x.fillStyle='rgba(255,255,255,.10)';for(let i=0;i<=4;i++)x.fillRect(i*256+2,0,1.5,512);
 const o=x.createLinearGradient(0,430,0,512);o.addColorStop(0,'rgba(0,0,0,0)');o.addColorStop(1,'rgba(0,0,0,.6)');x.fillStyle=o;x.fillRect(0,430,1024,82);
 const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.wrapS=T.RepeatWrapping;t.anisotropy=8;return t};
const envScene=new T.Scene();sky(envScene,'#5f86c8','#f2e6d8');
for(const x of[-500,0,500])box(envScene,200,60,10,new T.MeshBasicMaterial({color:0xffffff}),x,500,-300);
const env=new T.PMREMGenerator(ren).fromScene(envScene,0,1,3000).texture;

/* ---------- garaje ---------- */
const garage=new T.Scene();garage.environment=studio;garage.background=col('#14161b');
function softSun(d){d.castShadow=true;d.shadow.mapSize.set(2048,2048);const c=d.shadow.camera;c.left=c.bottom=-7;c.right=c.top=7;c.near=60;c.far=220;d.shadow.bias=-.0009;d.shadow.normalBias=.045;d.shadow.radius=4;return d}
const castAll=o=>o.traverse(m=>{if(m.isMesh&&!m.isInstancedMesh&&m.material.isMeshStandardMaterial)m.castShadow=m.receiveShadow=true});
const gSun=softSun(lights(garage));
const floor=add(garage,new T.CircleGeometry(30,48),FX.floor('#4b4e54'));floor.receiveShadow=true;floor.rotation.x=-Math.PI/2;floor.position.y=-.12;
const plat=cyl(garage,4,4.2,.12,FX.floor('#2a2c31'),0,-.06,0,64);plat.receiveShadow=true;
const glow=add(garage,new T.TorusGeometry(4.05,.04,8,96),new T.MeshBasicMaterial({color:0xff2a1f}),0,.01,0);glow.rotation.x=Math.PI/2;
gSun.position.set(48,88,72);gSun.color.set(0xfffaf2);garage.fog=new T.Fog(col('#1b1d22'),20,62);
{const w=wallTex('#8d9198','#4a4d54','#b01010','GRAN PREMIO TURBO');w.repeat.set(4,1);w.repeat.x=-4;add(garage,new T.CylinderGeometry(22,22,11,64,1,true),new T.MeshBasicMaterial({map:w,side:T.BackSide}),0,5.4,0);
 const c=add(garage,new T.CircleGeometry(22,48),new T.MeshBasicMaterial({color:col('#24262c')}),0,10.8,0);c.rotation.x=Math.PI/2;
 for(const x of[-9,-4.5,0,4.5,9]){const q=add(garage,new T.PlaneGeometry(1.1,24),lamp_(2.6),x,10.6,0);q.rotation.x=Math.PI/2}}
const stage=new T.Group();garage.add(stage);
const cam=new T.PerspectiveCamera(45,1,.3,3000);
let peek=false;const solo_=()=>view==='pil'||view==='gfx'&&peek;
let tab=0,yaw=.7,pitch=.28,drag=null,gcar,gman;
function rebuild(){
 if(gcar){stage.remove(gcar,gman);dispose(gcar);dispose(gman)}
 const solo=solo_();gcar=makeCar(cfg,null,true);gcar.visible=!solo;gman=person(D[ME],myFace());$('chip').style.display='none';if(gman.wait){const g=gman;setTimeout(()=>{if(g===gman&&!g.human&&state==='menu')$('chip').style.display='block'},120);gman.wait.then(()=>{if(g===gman)$('chip').style.display='none'})}const wait=view==='home';gman.position.set(solo?0:1.55,0,solo?0:1.15);gman.rotation.y=solo?0:.5;gman.visible=solo||wait;castAll(gman);stage.add(gcar,gman);gSun.intensity=solo?1.05:1.7;garage.children.concat(stage.children).forEach(o=>{if(o.isHemisphereLight)o.intensity=.1});
}
/* ---------- circuitos ---------- */
const TRACKS=[
{name:'Costa Azul',r:[420,440,290,390,250,370,430,270,350,410],sky:'#2f6fd0',low:'#dbe9f7',ground:'#3f7d36',sun:1.2,amb:.85,tree:'#1f5c30',night:0},
{name:'Dunas del Sol',r:[380,300,420,440,300,260,400,430,290,330],sky:'#3b3f8f',low:'#ffb066',ground:'#c29a5c',sun:1.1,amb:.7,tree:'#6f7f34',night:0},
{name:'Neón Nocturno',r:[400,260,380,420,280,430,300,390,250,360],sky:'#04061a',low:'#3a2a70',ground:'#14222b',sun:.45,amb:.75,tree:'#123a35',night:1},
{name:'Sierra Nevada',r:[440,370,260,400,430,290,330,420,280,300],sky:'#5f8fc4',low:'#eef4fb',ground:'#dfe7ee',sun:1,amb:.8,tree:'#21483a',night:0}];
const N=800,P=[],TAN=[],R=[],H=[],K=[];
let standSet=null,world,skyball,L=1,curTrack=-1;
const wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
const idx=d=>((Math.floor(d/L*N)%N)+N)%N;
function place(o,d,x,y=0){const f=((d/L*N)%N+N)%N,i=Math.floor(f)%N,j=(i+1)%N,k=f-Math.floor(f);
 o.position.set(P[i].x+(P[j].x-P[i].x)*k+(R[i].x+(R[j].x-R[i].x)*k)*x,y,P[i].z+(P[j].z-P[i].z)*k+(R[i].z+(R[j].z-R[i].z)*k)*x);
 return H[i]+wrapA(H[j]-H[i])*k}
const free=(v,min)=>P.every(p=>(p.x-v.x)**2+(p.z-v.z)**2>min*min);
function textMat(text,bg,fg,w=512,h=128){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle=fg;x.font='italic 900 '+h*.52+'px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText(text,w/2,h/2);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return new T.MeshBasicMaterial({map:t})}
function buildTrack(ti){
 if(ti===curTrack)return;curTrack=ti;const K_=TRACKS[ti];
 if(world){world.traverse(o=>{if(o.geometry)o.geometry.dispose()})}
 world=new T.Scene();world.environment=env;world.fog=new T.Fog(col(K_.low),160,800);
 const hemi=new T.HemisphereLight(0xdfeaff,0x4a4238,K_.amb);world.add(hemi);const sun=new T.DirectionalLight(ti===1?0xffc890:0xfff0d8,K_.sun);sun.position.set(60,110,40);world.add(sun);
 skyball=sky(world,K_.sky,K_.low);
 const curve=new T.CatmullRomCurve3(K_.r.map((r,i)=>{const a=i/10*Math.PI*2;return new T.Vector3(Math.sin(a)*r,0,Math.cos(a)*r)}),true,'catmullrom',.5);
 L=curve.getLength();P.length=TAN.length=R.length=H.length=K.length=0;
 P.push(...curve.getSpacedPoints(N).slice(0,N));
 for(let i=0;i<N;i++){const t=P[(i+1)%N].clone().sub(P[(i-1+N)%N]).normalize();TAN.push(t);R.push(new T.Vector3(-t.z,0,t.x));H.push(Math.atan2(t.x,t.z))}
 for(let i=0;i<N;i++)K.push(wrapA(H[(i+3)%N]-H[(i-3+N)%N])/(6*L/N));
 const surf=[],KS=K.map((_,i)=>{let s=0;for(let j=-9;j<10;j++)s+=K[(i+j+N)%N];return s/19}),wallM=FX.wall(),roadM=FX.road();
 function ribbon(a,b,ya,yb,colorAt){
  const pos=[],cs=[],rd=[];
  for(let i=0;i<N;i++){const j=(i+1)%N,c=col(colorAt(i));
   const v=(k,x,y)=>[P[k].x+R[k].x*x,y,P[k].z+R[k].z*x];
   for(const[q,x,k]of[[v(i,a,ya),a,i],[v(i,b,yb),b,i],[v(j,a,ya),a,i+1],[v(i,b,yb),b,i],[v(j,b,yb),b,i+1],[v(j,a,ya),a,i+1]]){pos.push(...q);cs.push(c.r,c.g,c.b);rd.push(x,k*L/N,KS[k%N])}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(cs,3));g.setAttribute('rd',new T.Float32BufferAttribute(rd,3));g.computeVertexNormals();
  const old=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});surf.push({mesh:add(world,g,old),old,neu:a===b?wallM:roadM,wall:a===b});
 }
 const gr=add(world,new T.PlaneGeometry(2600,2600),mat(K_.ground,1),0,-.1,0);gr.rotation.x=-Math.PI/2;surf.push({mesh:gr,old:gr.material,neu:FX.ground(K_.ground)});
 ribbon(-7,7,0,0,i=>(i%24<12?'#3b3e45':'#36393f'));
 ribbon(-.12,.12,.015,.015,i=>i%6<3?'#cfd3da':'#393c43');
 for(const s of[-1,1]){
  ribbon(s*7,s*8.4,.02,.02,i=>i%6<3?'#d01818':'#f2f2f2');
  ribbon(s*6.6,s*6.85,.012,.012,()=>K_.night?'#3fe8ff':'#f2f2f2');
  ribbon(s*8.4,s*11,0,0,()=>ti===3?'#aab6c2':ti===2?'#232a3a':'#b7a476');
  ribbon(s*11,s*11,0,1.1,i=>(K_.night?['#ff2fa8','#16192a','#2fe0ff','#16192a']:['#0a3fa8','#e9edf2','#c00000','#101218'])[Math.floor(i/10)%4]);
 }
 const still=new T.Group(),oldG=new T.Group(),city=new T.Group(),stands=[],crowd=[];world.add(still,oldG,city);
 for(let q=0;q<14;q++)for(let r=0;r<2;r++){const m=add(still,new T.PlaneGeometry(1,1),(q+r)%2?mat('#ffffff',.8):mat('#111111',.8));m.rotation.order='YXZ';m.rotation.y=place(m,r+.2,q-6.5,.03);m.rotation.x=-Math.PI/2}
 {const g=new T.Group(),m=mat('#1a1d25',.4,.7);still.add(g);g.rotation.y=place(g,0,0);
  for(const s of[-1,1])box(g,.6,8,.6,m,s*9.5,4,0);box(g,20,1.8,.8,mat('#c00000',.4),0,8,0);
  const sign=add(g,new T.PlaneGeometry(19,1.7),textMat(K_.name.toUpperCase(),'#c00000','#fff',1024,92),0,8,-.45);sign.rotation.y=Math.PI;}
 const fans=[],spots=[],oldS=new T.Group(),oldC=new T.Group(),newS=new T.Group(),newC=new T.Group();world.add(oldS,oldC,newS,newC);
 {const conc=mat('#8b909c',.9),roof=mat(K_.night?'#4b3d8f':'#e4e8f0',.4,.4),steel=mat('#3a3f4c',.5,.6),o=new T.Object3D();
  for(let n=0;n<18;n++){
   const d=n<5?n*26-30:(n-5)*(L/14)+90,s=n%2?1:-1;
   o.rotation.y=place(o,d,s*19);o.updateMatrixWorld();
   if(![-10,0,10].every(z=>free(o.localToWorld(new T.Vector3(0,0,z)),15)))continue;
   const g=new T.Group();g.position.copy(o.position);g.rotation.y=o.rotation.y+(s>0?Math.PI:0);oldS.add(g);stands.push(g.position.clone());spots.push({p:g.position.clone(),ry:g.rotation.y});
   for(let k=0;k<5;k++)box(g,1.6,1+k,22,conc,-3+k*1.6,(1+k)/2,0);
   box(g,9,.25,23,roof,1,9,0);for(const z of[-11,11])box(g,.3,9,.3,steel,5,4.5,z);
   g.updateMatrixWorld();
   for(let k=0;k<5;k++)for(let z=-10;z<=10;z+=1.25)if(Math.random()<.85)fans.push(g.localToWorld(new T.Vector3(-3+k*1.6,1.45+k,z+Math.random()*.3)));
  }bake(oldS)}
 const inst=(geo,m,list,set,to=world)=>{const mesh=new T.InstancedMesh(geo,m,list.length),o=new T.Object3D();list.forEach((v,i)=>{o.position.copy(v);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);set&&set(mesh,i)});to.add(mesh);return mesh};
 const SHIRT=['#e10600','#ffd100','#0a6fe0','#ffffff','#00a05a','#ff7a00','#8a2be2'].map(col),SKIN=['#f0c6a6','#c68a62','#8a5a3c','#e0ac88'].map(col);
 const blocks=(list,to)=>{const g=new T.Group();to.add(g);g.frustumCulled=false;
  inst(new T.BoxGeometry(.6,.75,.45),new T.MeshLambertMaterial(),list,(m,i)=>m.setColorAt(i,SHIRT[(i*5+i%11)%7]),g);
  inst(new T.SphereGeometry(.23,6,4),new T.MeshLambertMaterial(),list.map(v=>v.clone().add(new T.Vector3(0,.58,0))),(m,i)=>m.setColorAt(i,SKIN[i*7%4]),g);return g};
 const st=STANDS.build(spots,{night:K_.night,sea:['#0a3fa8','#c2571a','#5a1fb0','#a81616'][ti]},{low:.55,med:.8,high:.93}[FX.level]);newS.add(st.group);
 STANDS.U.uLit.value=[.62,.55,.42,.6][ti];
 crowd.push(blocks(fans,oldC),STANDS.crowd(fans.map(v=>({p:v.clone().setY(v.y-.42),sh:.95}))),blocks(st.ppl.filter((_,i)=>i%2).map(e=>e.p.clone().setY(e.p.y+.5)),newC),st.people);
 oldC.add(crowd[1]);newC.add(crowd[3]);
 standSet={spots,oldS,newS,oldC,newC,crowd};
 const pole=mat('#666e7c',.4,.8),lamp=new T.MeshBasicMaterial({color:0xfff6c8});
 for(let i=0;i<30;i++){const g=new T.Group(),s=i%2?1:-1;g.rotation.y=place(g,i*L/30+20,s*12.5);box(g,.25,9,.25,pole,0,4.5,0);box(g,1.8,.35,.7,lamp,s*.7,9,0);still.add(g)}
 ['TURBO MAX','NEUMA+','AGUA VIVA','COMETA AIR','VOLTIO','NUBE RED'].forEach((name,i)=>{const m=textMat(name,['#c00000','#0a3fa8','#00824a','#101218','#f2c400','#4a1fa8'][i],i===4?'#111':'#fff');m.side=T.DoubleSide;
  for(let k=0;k<2;k++){const s=(i+k)%2?1:-1,o=add(still,new T.PlaneGeometry(9,2.25),m),d=(i+k*6)*L/12+55;o.rotation.y=place(o,d,s*11.2,2.4)+s*Math.PI/2}});
 bake(still);
 FX.track({world,P,R,N,L,K:K_,ti,free,place,sun,hemi,sky:skyball,skyOld:skyball.material,still,surf,oldG:[oldG],crowd:[],stands,glowM:lamp,glowC:new T.Color(0xfff6c8),rain:race.rain});
 const oldT=(...a)=>{const m=inst(...a);world.remove(m);oldG.add(m);m.castShadow=true},still2=new T.Group(),neon=[0xffd86b,0x6be8ff,0xff6bc4].map(c=>new T.MeshBasicMaterial({color:c}));oldG.add(still2);
 const trees=[];for(let i=0;i<900&&trees.length<260;i++){const k=Math.random()*N|0,x=(Math.random()<.5?-1:1)*(28+Math.random()*55),v=P[k].clone().addScaledVector(R[k],x);if(free(v,26)&&FX.dry(v))trees.push(v)}
 oldT(new T.CylinderGeometry(.3,.45,3,5),mat('#5a3d26',1),trees.map(v=>v.clone().setY(1.5)));
 oldT(new T.ConeGeometry(2.6,4.5,7),mat(K_.tree,1),trees.map(v=>v.clone().setY(4.8)));
 oldT(new T.ConeGeometry(1.9,3.8,7),mat(ti===3?'#eef5fa':K_.tree,.9),trees.map(v=>v.clone().setY(7)));
 for(let i=0;i<30;i++){const a=i/30*Math.PI*2,h=70+Math.random()*90,x=Math.sin(a)*720,z=Math.cos(a)*720;add(oldG,new T.ConeGeometry(130,h,7),mat(['#5d7390','#a8784e','#1c1d45','#7f93ad'][ti],1),x,h/2-4,z);if(ti===3)add(oldG,new T.ConeGeometry(47,h*.36,7),mat('#ffffff',1),x,h*.82-4,z)}
 const glass=[0,1,2].map(i=>mat(['#9fb2c8','#c9c2b4','#6d7f99'][i],.3,.5));
 for(let i=0;i<24;i++){const h=15+Math.random()*45,v=new T.Vector3((Math.random()-.5)*220,h/2,(Math.random()-.5)*220);if(!free(v,45)||!FX.dry(v,14))continue;box(city,16,h,16,glass[i%3],v.x,v.y,v.z);
  if(K_.night)for(let y=4;y<h-3;y+=6)box(still2,16.3,.9,16.3,neon[i%3],v.x,y,v.z)}
 castAll(bake(city));world.remove(city);oldG.add(city);if(still2.children.length)bake(still2);
 showStands();FX.apply();
}
/* ---------- sonido: canciones originales y efectos ---------- */
let ac,master,mus,engine,egain,rain,rgain,nbuf,step=0,next=0,song='menu';
// bpm, acordes (notas MIDI), melodía en corcheas, golpes de bombo, onda del solista, bajo cada n
const SONGS={
menu:{bpm:96,ch:[[50,53,57],[46,50,53],[53,57,60],[48,52,55]],mel:[74,0,0,0,77,0,81,0,82,0,81,0,77,0,0,0],kick:[0,8],lead:'triangle',bass:4},
r0:{bpm:132,ch:[[50,53,57],[46,50,53],[53,57,60],[48,52,55]],mel:[74,0,0,77,0,0,81,0,82,0,81,0,77,0,0,0,81,0,0,84,0,0,81,0,79,0,76,0,79,0,81,0],kick:[0,3,6,8,11,14],lead:'sawtooth',bass:2},
r1:{bpm:118,ch:[[52,55,59],[53,57,60],[52,55,59],[50,53,57]],mel:[76,77,76,0,71,0,0,0,77,79,81,0,77,0,0,0,76,0,79,0,83,0,81,79,77,0,74,0,77,0,0,0],kick:[0,6,8,14],lead:'square',bass:2},
r2:{bpm:144,ch:[[45,48,52],[41,45,48],[43,47,50],[40,43,47]],mel:[81,0,81,0,0,81,0,84,83,0,0,79,0,0,76,0],kick:[0,4,8,12],lead:'square',bass:1},
r3:{bpm:126,ch:[[55,59,62],[52,55,59],[48,52,55],[50,54,57]],mel:[79,0,83,0,86,0,0,0,84,0,83,0,79,0,0,0,76,0,79,0,84,0,83,0,81,0,0,0,78,0,81,0],kick:[0,3,8,11],lead:'sawtooth',bass:2},
story:{bpm:72,ch:[[57,60,64],[53,57,60],[48,52,55],[55,59,62]],mel:[76,0,0,0,0,0,72,0,77,0,0,0,76,0,0,0],kick:[],lead:'sine',bass:8},
tense:{bpm:100,ch:[[45,48,52],[44,48,51],[45,48,52],[46,50,53]],mel:[0,0,69,0,0,0,68,0],kick:[0,3,8,11],lead:'triangle',bass:2},
win:{bpm:120,ch:[[48,52,55],[53,57,60],[55,59,62],[48,52,55]],mel:[72,72,72,0,76,0,79,0,77,0,81,0,84,0,0,0,83,0,79,0,86,0,83,0,84,0,0,0,0,0,0,0],kick:[0,4,8,12,14],lead:'sawtooth',bass:2},
sad:{bpm:60,ch:[[50,53,57],[45,48,52],[46,50,53],[45,49,52]],mel:[74,0,0,0,72,0,0,0,70,0,0,0,69,0,0,0],kick:[],lead:'triangle',bass:8}};
function setSong(n){SND.music(n);if(song!==n){song=n;step=0;if(ac)next=ac.currentTime+.08}}
function audio(){
 if(ac){if(ac.state!=='running')ac.resume().catch(()=>{});return}
 const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
 ac=new A();const comp=ac.createDynamicsCompressor();comp.connect(ac.destination);
 master=ac.createGain();master.gain.value=cfg.snd?.8:0;master.connect(comp);mus=ac.createGain();mus.gain.value=.7;mus.connect(master);
 nbuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 engine=ac.createOscillator();engine.type='sawtooth';const f=ac.createBiquadFilter();f.frequency.value=900;egain=ac.createGain();egain.gain.value=0;engine.connect(f);f.connect(egain);egain.connect(master);engine.start();
 rain=ac.createBufferSource();rain.buffer=nbuf;rain.loop=true;const hf=ac.createBiquadFilter();hf.type='highpass';hf.frequency.value=2500;rgain=ac.createGain();rgain.gain.value=0;rain.connect(hf);hf.connect(rgain);rgain.connect(master);rain.start();
 next=ac.currentTime+.1;setInterval(music,40);SND.init(ac,master,mus);volumes();SND.music(song);
}
// el teléfono puede pausar el audio (llamadas, cambio de app, voz): se reanuda solo
for(const e of['pointerdown','keydown','visibilitychange','focus'])addEventListener(e,()=>{if(ac&&ac.state!=='running'&&!document.hidden)ac.resume().catch(()=>{})},true);
const VOL=[0,.45,1];
function volumes(){if(!ac)return;mus.gain.value=.5*VOL[clamp(cfg.vm??2,3)];SND.vol(VOL[clamp(cfg.ve??2,3)])}
function note(midi,t,dur,type,vol,cut,att=.02,out=mus){
 const f=ac.createBiquadFilter(),g=ac.createGain(),o=ac.createOscillator();f.frequency.value=cut;
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(.001,t+dur);
 o.type=type;o.frequency.value=440*2**((midi-69)/12);o.connect(f);f.connect(g);g.connect(out);o.start(t);o.stop(t+dur+.05);o.onended=()=>g.disconnect();
}
function noise(t,dur,vol,type,freq,out=master,to){
 const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nbuf;s.loop=true;f.type=type;f.frequency.setValueAtTime(freq,t);if(to)f.frequency.exponentialRampToValueAtTime(to,t+dur);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+Math.min(.08,dur/3));g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f);f.connect(g);g.connect(out);s.start(t);s.stop(t+dur+.05);s.onended=()=>g.disconnect();
}
function kickDrum(t,vol){const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(38,t+.3);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+.35);o.connect(g);g.connect(mus);o.start(t);o.stop(t+.4);o.onended=()=>g.disconnect()}
function music(){
 if(!ac||ac.state!=='running'||SND.pending)return; // el sintetizador solo toca si la música no se pudo cargar
 if(next<ac.currentTime-.1)next=ac.currentTime+.05; // tras una pausa no se amontonan notas
 const S=SONGS[song],s16=60/S.bpm/4;
 while(next<ac.currentTime+.25){
  const q=step%16,c=S.ch[(step>>4)%4];
  if(S.kick.includes(q))kickDrum(next,q%8?.3:.55);
  if(S.kick.length&&(q===4||q===12))noise(next,.12,.2,'highpass',1500,mus);
  if(q%S.bass===0)note(c[0]-12,next,s16*S.bass*.95,'sawtooth',.1,600);
  if(S.kick.length>2)note(c[[0,1,2,1][q%4]]+12,next,s16*.9,'triangle',.05,2400,.005);
  if(q===0)for(const n of c)note(n,next,s16*16,'sawtooth',.03,1100,.3);
  if(step%2===0){const n=S.mel[(step/2)%S.mel.length];if(n)note(n,next,s16*(S.kick.length?3.5:8),S.lead,S.lead==='sine'||S.lead==='triangle'?.11:.05,2400,.04)}
  step++;next+=s16;
 }
}
const beep=(m,d)=>{if(ac)note(m,ac.currentTime,d,'square',.16,3000,.005,master)};
function sfx(n){
 if(n==='cheer')hype=1;
 if(!ac||ac.state!=='running'||SND.sfx(n))return;const t=ac.currentTime;
 if(n==='crash'){noise(t,.3,.5,'lowpass',900,master,120)}
 else if(n==='screech')noise(t,.28,.12,'bandpass',2300,master,1800);
 else if(n==='curb')noise(t,.09,.25,'lowpass',260);
 else if(n==='whoosh')noise(t,.45,.22,'bandpass',300,master,2600);
 else if(n==='cheer'){noise(t,2.6,.28,'bandpass',900,master,1400);noise(t+.2,2.2,.18,'bandpass',1800)}
 else if(n==='gun')for(let i=0;i<3;i++){noise(t+i*.16,.1,.35,'bandpass',3200);note(40+i*3,t+i*.16,.1,'square',.12,900,.005,master)}
 else if(n==='radio'){note(88,t,.07,'square',.08,3000,.005,master);note(93,t+.09,.07,'square',.08,3000,.005,master)}
 else if(n==='flash')noise(t,.06,.12,'highpass',4000);
 else note(84,t,.06,'triangle',.12,3000,.003,master);
}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('button'))sfx('click')});

/* ---------- servicios compartidos: clasificación, en línea y voz ---------- */
let db=null,room=null,tts=null,uid=null,myDoc=null,board=null,peers=[],seenGo={},lastSay=0,net=null,netMsg='',netOff=[],joining=false;
(async()=>{
 const C=window.claude;if(!C||!C.use)return;
 C.use('tts').then(v=>tts=v);
 C.use('room').then(v=>{room=v;if(v&&state==='menu')panel()});
 const[d,u]=await Promise.all([C.use('db'),C.use('user')]);db=d;if(u)uid=await u.id();
 if(db)db.collection('board').onSnapshot(q=>{board=q.docs.map(x=>({id:x.id,...x.data()}));const me_=board.find(b=>b.id===uid);if(me_)myDoc=me_;if(state==='menu'&&view==='board')panel()},()=>{board=[];db=null});
})();
function say(text,force){
 if(!cfg.voz||!tts)return;const now=performance.now();if(!force&&now-lastSay<6000)return;lastSay=now;
 SND.duck(1+text.length*.06);tts.speak(text,{language:'es',rate:1.15}).catch(()=>{});
}
async function record(track,time){
 if(!db||!uid||!cfg.nick)return;
 const k='t'+track;if(myDoc&&myDoc[k]&&myDoc[k]<=time)return;
 const next={...(myDoc||{}),n:cfg.nick.slice(0,14),[k]:Math.round(time*100)/100};delete next.id;myDoc=next;
 try{await db.doc('board/'+uid).set(next)}catch(e){$('msg').textContent+=' · No se pudo guardar en la clasificación'}
}

/* ---------- carrera ---------- */
const keys={l:0,r:0,g:0,b:0,t:0},PTS=[25,18,15,12,10,8,6,4];
let state='menu',p,cars=[],ghosts={},t,count,me,lastBeep,camH=0,race={mode:'quick',track:0,laps:3},tour=null,view='home';
const TYRES=[{n:'Blandos 🔴',top:1.035,wear:.45},{n:'Medios 🟡',top:1,wear:.25},{n:'Duros ⚪',top:.98,wear:.14},{n:'Lluvia 🔵',top:.99,wear:.25}];
let radioT=0,pit=null,drops=null;
function radio(text,speak){$('radio').textContent='📻 Rosa: '+text;$('radio').style.display='block';radioT=4;sfx('radio');if(speak)say(text,true)}
const career=()=>race.mode==='career'||race.mode==='quali';
function weather(on,snow){
 if(drops){drops.parent&&drops.parent.remove(drops);drops.geometry.dispose();drops=null}
 if(!on)return;const pos=[],n=snow?900:520;for(let i=0;i<n;i++){const x=(Math.random()-.5)*40,y=Math.random()*18,z=(Math.random()-.5)*40;for(const h of[0,18])snow?pos.push(x,y+h-9,z):pos.push(x,y+h-9,z,x,y+h-9.9,z)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));drops=snow?new T.Points(g,new T.PointsMaterial({color:0xffffff,size:.11,transparent:true,opacity:0,depthWrite:false})):new T.LineSegments(g,new T.LineBasicMaterial({color:0xaac8ff,transparent:true,opacity:0}));drops.k=0;drops.snow=snow;drops.frustumCulled=false;world.add(drops);
}
const hex=n=>'#'+n.toString(16).padStart(6,'0');
const mk=(ch,o,hi)=>makeCar(o||{main:hex(D[ch][3]),trim:hex(D[ch][4]),rim:'#8d98a7',finish:1,tire:ch%3,wing:ch%3,design:ch%4,num:[21,8,33,46,5,72,14,99][ch]},D[ch],hi||FX.level==='high'&&false);
function reset(){
 FX.lost();buildTrack(race.track);
 for(const c of cars)dispose(c.m);for(const k in ghosts)dispose(ghosts[k].m);if(me)dispose(me);
 for(const c of[...cars,...Object.values(ghosts)])world.remove(c.m);if(me&&me.parent)me.parent.remove(me);
 ghosts={};syncPlayer();me=mk(ME,cfg,true);world.add(me);
 p={x:2.5,d:0,v:0,e:60,boost:false,steer:0};t=0;count=3.9;lastBeep=4;camH=H[0];
 p.tyre=career()?race.tyre:1;p.wear=0;p.stops=0;pit=null;document.body.classList.remove('inpit');$('pitbox').style.display='none';radioT=0;$('radio').style.display='none';WX.plan();DMG.reset();REP.reset();REP.have=false;p.dmg=DMG.fresh();p.lap=0;p.wantPit=false;
 const ptop=86,f=race.mode==='career'?.953+cfg.career*.0065+[0,-.03,.03][cfg.easy]:[.987,.95,1.03][cfg.easy];
 cars=race.mode==='online'?[]:rivals().map((ch,i)=>{const x=i%2?2.8:-2.8,m=mk(ch);world.add(m);
  return{ch,m,d:(7-i)*9+6,x,lane:x,v:0,e:40+Math.random()*50,top:ptop*f-i*.7}});
 if(race.mode==='quali'){for(const c of cars){world.remove(c.m);dispose(c.m)}cars=[];count=3.9}
 if(race.mode==='career'){const slot=(race.grid||8)-1;cars.forEach((c,i)=>{const k=i<slot?i:i+1;c.d=63-9*k;c.x=c.lane=k%2?.0+2.8:-2.8});p.d=63-9*slot;p.x=slot%2?2.8:-2.8;if(!p.d)p.d=0}
 race.lead=false;race.lastLap=false;CV.apply();
}
// cuánto te saca la curva: sube con la dificultad y con cada capítulo
const gripK=()=>race.mode==='online'||race.mode==='quali'||race.mode==='demo'?.1:race.mode==='career'?.107+cfg.career*.0035+[0,-.01,.012][cfg.easy]:[.12,.1,.135][cfg.easy];
const others=()=>race.mode==='online'?Object.values(ghosts):cars;
const rank=()=>1+others().filter(c=>c.d>p.d).length;
const fmt=s=>Math.floor(s/60)+':'+(s%60).toFixed(2).padStart(5,'0');
function update(dt){
 if(count>-1){count-=dt;const n=Math.ceil(count-.6);if(n<lastBeep&&n>=0&&n<=3){lastBeep=n;if(SND.ready)sfx(n?'light':'go');else beep(n?69:81,n?.25:.7);if(!n)hype=1;if(!n)say('¡Arrancan en '+TRACKS[race.track].name+'!',true)}}
 if(count>.6)return;
 t+=dt;
 const up=career()?cfg.up:{motor:0,aero:0,frenos:0,boxes:0},ty=TYRES[p.tyre];
 if(radioT>0&&(radioT-=dt)<=0)$('radio').style.display='none';
 if(pit){updatePit(dt);return}
 WX.step(dt);const W_=WX.wet*(career()?1:.55),hurt=DMG.grip(p);
 p.wear=Math.min(1,p.wear+(career()?ty.wear:0)*dt*p.v/L*(p.tyre!==3?1+.3*W_:1)*.82);
 const worn=Math.max(0,p.wear-.55),wet=(p.tyre===3?.92+.08*WX.wet:1-.07*W_)*(1-hurt*.03);
 const c=D[ME],top=(86+up.motor*1.1)*(career()?ty.top:1)*(1-worn*.2)*wet,acc=32+up.motor;
 const nitro=!!keys.t&&p.e>1;p.boost=nitro;p.e=Math.max(0,Math.min(100,p.e+(nitro?-33:6)*dt));
 // rebufo: ir justo detrás de un rival empuja y recarga turbo
 const draft=others().some(o=>o.d-p.d>6&&o.d-p.d<28&&Math.abs(o.x-p.x)<1.8);if(draft)p.e=Math.min(100,p.e+14*dt);p.draft=draft;
 if(keys.b)p.v-=(60+up.frenos*9)*dt;else if(nitro)p.v+=55*dt;else if(keys.g)p.v+=acc*(1-p.v/top*.5)*dt;else p.v-=14*dt;
 const straight=Math.abs(K[idx(p.d+15)])<.0022,drs=draft&&straight;p.drs=drs;const lim=nitro?top*1.25:top*(drs?1.08:draft?1.03:1);if(p.v>lim)p.v=Math.max(lim,p.v-45*dt);p.v=Math.max(0,p.v);
 p.steer+=((keys.r-keys.l)-p.steer)*Math.min(1,dt*9);
 const k=K[idx(p.d)],assist=cfg.easy===1&&race.mode!=='online';
 p.x+=p.steer*11*(1-worn*.35)*(p.tyre!==3?1-.18*W_:1)*(1-hurt*.06)*Math.min(1,p.v/25)*dt;
 p.x+=k*p.v*p.v*dt*(assist?.045:gripK())*(1-up.aero*.06)*(1+worn*.6)*(p.tyre!==3?1+.2*W_:1);
 if((p.sfxT=(p.sfxT||0)-dt)<=0){if(Math.abs(k)*p.v*p.v>16&&Math.abs(p.steer)>.5){sfx('screech');p.sfxT=.25}else if(Math.abs(p.x)>7&&p.v>20){sfx('curb');p.sfxT=.11}}
 if(assist&&!keys.l&&!keys.r&&Math.abs(p.x)>5)p.x-=Math.sign(p.x)*3*dt;
 if(Math.abs(p.x)>7.5&&p.v>35)p.v-=(assist?30:55)*dt;
 if(Math.abs(p.x)>9.8){const s=Math.sign(p.x),lat=Math.abs(p.steer*11+k*p.v*p.v*gripK());p.x=s*9.8;
  if(p.v>25){DMG.sparks(me,s,.8-Math.random()*2,p.v,1);if((p.wallT||0)<t){const sev=Math.min(1,.1+lat/26)*Math.min(1,p.v/70);sfx('crash');CV.shake=Math.max(CV.shake,.4+sev);DMG.sparks(me,s,1.6,p.v,16);DMG.shards(me,1.8,3,p.v);DMG.hit(p,'f',sev*(assist?.5:1),s);p.v*=1-sev*.16}p.wallT=t+.8}p.v*=1-dt*1.2}
 p.d+=p.v*dt;
 // rivales: frenan en curva, usan turbo, atacan por dentro y tapan el hueco
 const lvl=cfg.easy,car_=race.mode==='career',ahead1=cars.reduce((a,o)=>o.d>p.d+3&&(!a||o.d<a.d)?o:a,null);
 for(const o of cars){
  const lead=o.d-p.d,cap=car_?.105+cfg.career*.006+[0,-.03,.03][lvl]:[.17,.1,.26][lvl],chase=lead<-12?1+Math.min(cap,(-lead-12)/280):lead>220?.95:lead>(lvl===2?130:75)?.972:1,ok=o.dmg&&o.dmg.bits?.965:1;
  const ko=Math.abs(K[idx(o.d+20)]),atk=lead<-4&&lead>-30,def=o===ahead1&&lead<26&&p.v>o.v-3;
  if(o.nit){o.e-=27*dt;if(o.e<4||ko>.009)o.nit=false}else{o.e=Math.min(100,o.e+(lvl===1?4:7)*dt);if(ko<.004&&o.e>[45,80,35][lvl]&&t>4&&(atk||def||Math.sin(t*.45+o.ch*2.1)>.85))o.nit=true}
  if(o.m.flame)o.m.flame.visible=!!o.nit;
  const goal=o.top*(1-.05*WX.wet)*chase*ok*(o.nit?1.12:1)*(1-Math.min(.15,ko*5.6));
  o.v+=(goal-o.v)*(chase>1||o.nit?1:.65)*dt;o.d+=o.v*dt;
  let to=o.lane+Math.sin(o.d/90+o.ch)*1.4,rate=1;
  if(atk&&Math.abs(o.x-p.x)<2.7){to=p.x>0?p.x-3.4:p.x+3.4;rate=1.5}
  else if(def&&lvl!==1&&lead>5){to=Math.max(-5.5,Math.min(5.5,p.x));rate=car_?.45+cfg.career*.07:lvl===2?1.05:.7}
  for(const q of cars)if(q!==o&&Math.abs(q.d-o.d)<5.5&&Math.abs(q.x-o.x)<2.3)to=o.x+(o.x>q.x||o.x===q.x&&o.ch>q.ch?2:-2);
  o.x+=(Math.max(-6.4,Math.min(6.4,to))-o.x)*Math.min(1,rate*dt);
  const gap=o.d-p.d;
  if(Math.abs(gap)<5&&Math.abs(o.x-p.x)<2){
   const v0=p.v;p.x+=(p.x<o.x?-1:1)*5*dt;if(gap>0){p.v=Math.min(p.v,o.v*.93);p.d=o.d-5}else o.v*=1-dt;
   if((p.hitT||0)<t){const dv=Math.abs(v0-o.v),sev=Math.min(1,.14+dv/32+Math.abs(p.steer)*.08)*(assist?.6:1),sd=o.x>p.x?1:-1,fr=gap>1.5,bk=gap<-1.5;sfx('crash');CV.shake=.35+sev;DMG.sparks(me,sd*.8,fr?2.4:bk?-2:0,p.v,12);DMG.hit(p,fr?'f':bk?'r':'f',fr||bk?sev:sev*.45,sd);DMG.hit(o,fr?'r':bk?'f':'f',fr||bk?sev:sev*.45,-sd);p.hitT=t+.7}
  }
 }
 const lap=Math.floor(p.d/L);
 const lead=rank()===1&&others().length>0;
 if(t>8&&lead!==race.lead){race.lead=lead;sfx(lead?'cheer':'whoosh');say(lead?'¡'+c[0].split(' ')[0]+' toma la punta!':'¡Te quitaron el primer lugar!')}
 if(lap>p.lap){p.lap=lap;sfx('cheer');
  if(p.wantPit&&lap<race.laps){p.wantPit=false;enterPit()}
  else if(career()&&lap<race.laps){const ahead=others().filter(o=>o.d>p.d).sort((a,b)=>a.d-b.d)[0];radio(ahead?'Vas '+rank()+'°. El de adelante está a '+((ahead.d-p.d)/Math.max(30,p.v)).toFixed(1)+' segundos.':'Vas primero. Cuida los neumáticos.')}}
 if(hurt&&!p.hurtSaid&&race.mode!=='quali'&&lap<race.laps-1){p.hurtSaid=true;radio('Perdiste parte del alerón. Entra a boxes y te lo cambiamos.',true)}
 if(career()&&p.wear>.6&&!p.warned){p.warned=true;radio('Neumáticos muy gastados. Toca ENTRAR A BOXES.',true)}
 if(!race.lastLap&&lap===race.laps-1&&race.laps>1){race.lastLap=true;radio('¡Última vuelta! ¡Todo lo que tengas!',true)}
 if(!demo&&p.d>=L*race.laps)finish();
}
const freeKeys=()=>{for(const k in keys)keys[k]=0;for(const e of document.querySelectorAll('.pad .on'))e.classList.remove('on')};
function enterPit(){document.body.classList.add('inpit');freeKeys();$('radio').style.display='none';radioT=0;$('big').textContent='';pit={time:0,green:2.8+Math.random()*.8,done:false,out:0};p.v=0;p.boost=false;$('pitbox').style.display='flex';$('pitgo').textContent='ESPERA…';$('pitgo').className='';$('pitmsg').textContent=(p.dmg&&p.dmg.bits?'🔧 Llantas y alerón nuevos.':'🔧 Llantas nuevas.')+' Toca cuando se ponga VERDE.';PIT.enter()}
function updatePit(dt){if(!pit)return;
 pit.time+=dt;const lit=pit.time>pit.green;if(lit&&!pit.lit){pit.lit=true;$('pitgo').textContent='¡YA!';$('pitgo').className='green';if(!sfxOk('go'))beep(81,.2)}
 if(!pit.out&&(pit.done||pit.time>pit.green+2.5)){pit.out=pit.time;pit.secs=Math.max(1.8,pit.time-pit.green+1.9-cfg.up.boxes*.25);$('pitbox').style.display='none';radio('Parada de '+pit.secs.toFixed(1)+' segundos. ¡Sal ya!',true);sfx('whoosh')}
 if(pit.out&&pit.time>pit.out+.95){const lost=Math.max(0,pit.secs-1.9)*35;for(const o of cars){o.d+=lost;o.v=Math.max(o.v,o.top*.8)}p.tyre=career()?WX.wet>.4?3:1:p.tyre;p.wear=0;p.warned=p.hurtSaid=false;p.stops++;p.v=22;DMG.repair(p);pit=null;document.body.classList.remove('inpit');freeKeys();camH=H[idx(p.d+8)];FX.lost();fade()}
}
const sfxOk=n=>SND.ready&&(sfx(n),true);
$('pitgo').addEventListener('pointerdown',e=>{e.preventDefault();if(!pit)return;if(pit.lit)pit.done=true;else{pit.green+=.8;$('pitmsg').textContent='¡Muy pronto! Pierdes tiempo. Espera el verde.';sfx('crash')}});
$('pit').addEventListener('click',()=>{if(state!=='race'||!p)return;p.wantPit=!p.wantPit;radio(p.wantPit?'Copiado. Paramos al cruzar la meta.':'Cancelado, sigues en pista.')});
/* en línea: cada quien manda su posición; los demás se dibujan con ella */
/* salas privadas con código */
const LETTERS='ABCDEFGHJKLMNPQRSTUVWXYZ';
const inRoom=()=>peers.filter(q=>q.presence&&q.presence.t);
const hostPeer=()=>inRoom().slice().sort((a,b)=>a.presence.t-b.presence.t)[0];
async function enterRoom(code,create){
 if(!room||joining)return;joining=true;netMsg=create?'Creando sala…':'Buscando la sala…';panel();
 try{
  const n=await room.join('sala-'+code.toLowerCase());
  net={room:n,code,ready:false,seen:{}};peers=[];
  netOff=[n.onPeers(c=>{peers=c.peers;onPeers()},()=>{leaveRoom('Se perdió la conexión con la sala.')})];
  announce({t:create?1:Date.now(),n:cfg.nick||D[ME][0],go:null,rid:null});
  // margen para que aparezcan los que ya están
  setTimeout(()=>{if(!net||net.code!==code)return;
   if(!create&&!inRoom().some(q=>!q.sameTab)){leaveRoom('No encontré a nadie con el código '+code+'. Revisa las letras.');return}
   net.ready=true;netMsg='';if(state==='menu')panel()},2500);
 }catch(e){netMsg='No se pudo entrar a la sala. Intenta otra vez.'}
 joining=false;if(state==='menu')panel();
}
function leaveRoom(msg){
 if(net){for(const off of netOff)off&&off();net.room.leave().catch(()=>{});net=null}
 peers=[];netOff=[];netMsg=msg||'';if(state==='menu')panel();else if(race.mode==='online')menu(netMsg||'Saliste de la sala');
}
function onPeers(){
 if(!net)return;
 for(const q of peers){const s=q.presence;if(q.sameTab||typeof s.go!=='number')continue;const key=q.peer+':'+s.go;
  if(net.seen[key])continue;net.seen[key]=1;
  // solo arranca si la largada llega cuando ya estoy esperando en la sala
  if(net.ready&&state==='menu'&&view==='online'&&hostPeer()===q){startOnline(Math.max(0,Math.min(3,s.tr|0)),s.go);return}}
 if(state==='menu'&&view==='online'&&tab===0&&document.activeElement?.tagName!=='INPUT')panel();
}
const announce=patch=>{if(net)net.room.presence(patch).catch(()=>{})};
function onlinePanel(box_,card,tracks){
 if(!room){el('p',box_,'','El modo en línea no está disponible en esta vista. Abre el juego desde claude.ai con tu cuenta.');return}
 if(netMsg)el('p',box_,'',netMsg);
 if(!net){
  el('h3',box_,'','Tu apodo');const nick=el('input',box_);nick.value=cfg.nick;nick.maxLength=14;nick.placeholder=D[ME][0];nick.oninput=()=>{cfg.nick=nick.value.trim();save()};
  card('➕ Crear sala','Te doy un código para tus amigos.',()=>enterRoom(Array.from({length:4},()=>LETTERS[Math.random()*LETTERS.length|0]).join(''),true)).className='card big';
  el('h3',box_,'','¿Tienes un código?');const row=el('div',box_,'join'),inp=el('input',row);inp.maxLength=4;inp.placeholder='ABCD';inp.autocomplete='off';
  el('button',row,'sel','Unirse').onclick=()=>{const c=inp.value.toUpperCase().replace(/[^A-Z]/g,'');if(c.length!==4){netMsg='El código tiene 4 letras.';panel();return}audio();enterRoom(c,false)};
  return}
 el('h3',box_,'','Código de la sala');el('div',box_,'code',net.code);
 const list=inRoom().slice().sort((a,b)=>a.presence.t-b.presence.t),host=list[0],iHost=host&&host.sameTab;
 el('h3',box_,'','Jugadores ('+list.length+')');const tb=el('table',box_);
 list.forEach((q,i)=>{const s=q.presence,tr=el('tr',tb);el('td',tr,'',(i?'🏎️ ':'👑 ')+String(s.n||'Piloto').slice(0,14)+(q.sameTab?' (tú)':''));
  el('td',tr,'',s.rid?'corriendo':typeof s.last==='number'?fmt(s.last):'listo')});
 if(!net.ready)el('p',box_,'','Conectando…');
 else if(iHost){el('h3',box_,'','Elige circuito para arrancar');
  if(list.length<2)el('p',box_,'','Comparte el código y espera a que entre alguien.');
  else if(list.some(q=>q.presence.rid))el('p',box_,'','Espera a que terminen todos.');
  else tracks(i=>{const go=Date.now();announce({go,tr:i});startOnline(i,go)})}
 else el('p',box_,'','Esperando a que el anfitrión arranque la carrera…');
 el('button',box_,'','Salir de la sala').onclick=()=>leaveRoom('');
}
function syncOnline(dt){
 const seen={};
 for(const q of peers){const s=q.presence;if(q.sameTab||s.rid!==race.rid||typeof s.d!=='number')continue;seen[q.peer]=1;
  let g=ghosts[q.peer];if(!g){const suit=SUITS[clamp(s.su,10)],m=makeCar({design:1,main:PAL.includes(s.c)?s.c:'#c00000',trim:'#e9edf2',rim:'#8d98a7',finish:1,tire:0,wing:0},[0,0,0,suit,SUITS[clamp(s.st,10)]]);world.add(m);g=ghosts[q.peer]={m,d:s.d,x:+s.x||0,v:0}}
  g.v=+s.v||0;g.d+=g.v*dt;if(Math.abs(s.d-g.d)>30)g.d=s.d;else g.d+=(s.d-g.d)*dt*3;g.x+=((+s.x||0)-g.x)*Math.min(1,dt*8)}
 for(const k in ghosts)if(!seen[k]){world.remove(ghosts[k].m);dispose(ghosts[k].m);delete ghosts[k]}
}
let sent=0;
function scene3d(dt){
 const pose=(m,d,x,v,steer)=>{const h=place(m,d,x);m.rotation.y=h-steer*.09;for(const w of m.wheels){w.spin.rotation.x+=v*dt/.43;if(w.front)w.p.rotation.y=-steer*.3}};
 pose(me,p.d,p.x,p.v,p.steer);me.flame.visible=p.boost&&!me.ck;if(me.heat){const b=keys.b&&p.v>18;p.heat=Math.max(0,Math.min(1,(p.heat||0)+(b?1.3:-.45)*dt));me.heat.value=FX.on.heat?p.heat:0}me.flame.scale.z=.8+Math.random()*.4;
 for(const c of others())pose(c.m,c.d,c.x,c.v,0);
 camH+=wrapA(H[idx(p.d+8)]-camH)*Math.min(1,dt*7);
 if(!(REP.on?REP.camera(dt):CV.place(dt))){
  const far=cfg.cam===4,tall=cam.aspect<1,v=p.v/90,h=camH-p.steer*(far?0:.045)*Math.min(1,v*2),fx=Math.sin(h),fz=Math.cos(h),calm_=matchMedia('(prefers-reduced-motion:reduce)').matches?0:1,j=CV.shake*.09+(far?0:v*v*.012*calm_),n=t*50;
  camBk+=((p.boost?1.5:0)+v*.7-camBk)*Math.min(1,dt*3);const back=far?10+camBk*.9:(tall?7.4:6.3)+camBk,up=far?3.7:tall?2.35:1.95;
  cam.position.set(me.position.x-fx*back+Math.sin(n)*j,up+Math.sin(n*1.3)*j,me.position.z-fz*back);
  cam.up.set(Math.cos(h)*p.steer*(far?0:-.028)*Math.min(1,v*2),1,-Math.sin(h)*p.steer*(far?0:-.028)*Math.min(1,v*2));
  cam.lookAt(me.position.x+fx*9,far?.9:tall?1.05:1.15,me.position.z+fz*9);
  const fov=far?(tall?68:56)+v*8+(p.boost?10:0):(tall?70:57)+v*11+(p.boost?11:0);cam.fov+=(fov-cam.fov)*Math.min(1,dt*5);cam.updateProjectionMatrix();
 }
 if(drops){const m=drops.material,vy=drops.snow?3.2:21;drops.fall=((drops.fall||0)+vy*dt)%18;drops.position.set(cam.position.x,-drops.fall,cam.position.z);m.opacity=drops.k*(drops.snow?.9:.5)*(FX.on.wx||race.rain?1:0);drops.visible=m.opacity>.02}
 DMG.step(dt);
 skyball.position.copy(cam.position);skyball.position.y=0;
 emitT=Math.min(.08,emitT+dt);while(emitT>.022){emitT-=.022;FX.emit(me,p.v,p.x,p.steer,p.boost,keys.b,K[idx(p.d)],true);for(const c of others()){const g=c.d-p.d;if(g>-12&&g<95)FX.emit(c.m,c.v,c.x,0,false,false,0,false)}}
 {const S=STANDS.U;S.uT.value+=dt;hype=Math.max(0,hype-dt*.12);let near=1e9;for(const q of (standSet?standSet.spots||[]:[]))near=Math.min(near,q.p.distanceToSquared(me.position));S.uEx.value+=(Math.min(1,hype+.16+(near<3600?.38:0)+(count>-2?.35:0))-S.uEx.value)*Math.min(1,dt*2)}
 {const near=others().map(c=>({m:c.m,q:c.m.position.distanceToSquared(cam.position)})).sort((a,b)=>a.q-b.q);near.forEach((e,i)=>e.m.lod&&e.m.lod(i<({low:0,med:1,high:2})[FX.level]&&e.q<560))}
 STANDS.lod(cam.position);FX.step(dt);
}
let emitT=0,hype=0,camBk=0;
function hud(){
 $('hp').textContent=rank()+'°/'+(others().length+1);$('hl').textContent=Math.min(race.laps,Math.floor(p.d/L)+1)+'/'+race.laps;$('ht').textContent=fmt(t);$('hs').textContent=Math.round(p.v*3.6);$('he').style.width=p.e+'%';
 $('big').textContent=count>.6?'🔴'.repeat(Math.min(5,Math.max(1,Math.ceil((3.9-count)*1.55)))):count>-.6?'¡YA!':p.drs?'DRS':p.draft?'💨':'';$('big').style.fontSize=count>.6?'2.2rem':'';
 const tyres=career()&&race.mode!=='quali';$('tyre').style.display=tyres?'block':'none';$('pit').style.display=(tyres||race.mode!=='quali'&&DMG.grip(p)>0||p.wantPit)&&!pit&&Math.floor(p.d/L)<race.laps-1?'block':'none';
 $('pit').textContent=p.wantPit?'✔ BOXES PEDIDO':'🔧 ENTRAR A BOXES';if(tyres){$('tyre').textContent=TYRES[p.tyre].n+' '+Math.round((1-p.wear)*100)+'%'}
}
function show(racing){
 for(const id of['steer','right'])$(id).style.display=racing?'flex':'none';
 document.body.classList.remove('inpit');$('hud').style.display=racing?'grid':'none';for(const id of['tyre','pit','pitbox','radio'])$(id).style.display='none';if(!racing&&rgain)rgain.gain.value=0;$('quit').style.display=racing?'block':'none';$('ba').style.display=$('cam').style.display=racing&&race.mode!=='demo'?'block':'none';if(!cfg.ba)$('ba').style.display='none';$('rep').style.display='none';$('menu').style.display=racing?'none':'flex';$('big').textContent='';
}
function menu(text){loadN++;intro=null;document.body.classList.remove('intro');REP.on=false;cam.near=.3;cam.up.set(0,1,0);SND.end();state='menu';if(demo||before){demo=null;before=false;refreshFx()}$('cap').style.display='none';setSong('menu');pit=null;$('story').classList.remove('on');for(const k in keys)keys[k]=0;for(const e of document.querySelectorAll('.pad .on'))e.classList.remove('on');if(egain)egain.gain.value=0;show(false);announce({rid:null});$('msg').textContent=text;size();panel()}
function finish(){
 if(race.mode==='quali')return qualiDone(t);
 if(!race.shown&&race.mode!=='online'&&REP.ok){race.shown=true;return REP.play(-6,finish,'🏁 LLEGADA')}
 REP.have=REP.ok;
 const pos=rank(),n=D[ME][0];sfx('cheer');let msg=(pos===1?'🏆 ¡Ganaste! ':'Llegaste en '+pos+'°. ')+fmt(t);
 if(race.laps===3&&race.mode!=='career')record(race.track,t);
 if(race.mode==='online')announce({last:Math.round(t*100)/100,rid:null});
 const order=cars.map(c=>({ch:c.ch,d:c.d})).concat({ch:ME,d:p.d}).sort((a,b)=>b.d-a.d);
 say(pos===1?'¡Bandera a cuadros! '+n+' gana la carrera.':'Termina la carrera. '+n+' llega en la posición '+pos+'.',true);
 if(race.mode==='career'){
  const ch=STORY[Math.min(cfg.career,7)];view='taller';tab=0;
  if(pos===1){cfg.career++;cfg.fans+=500*cfg.career;cfg.points=(cfg.points||0)+1;save();
   podium(order,ch,()=>cfg.career>=8?playScene('El mejor de la historia',ENDING,()=>menu('👑 ¡Eres el mejor piloto de la historia!')):menu('Gran Premio ganado. Tienes una mejora para tu auto.'))}
  else playScene('Llegaste en '+pos+'°',[['rosa','Hoy no se pudo, y está bien. Los campeones también pierden antes de ganar.'],['rosa','Consejo: '+ch.tip],['yo','Otra vez. Ahora sí.']],()=>menu('Repite el capítulo: necesitas llegar en 1° lugar.'),'sad');
  return;
 }
 if(race.mode==='tour'){
  order.forEach((o,i)=>tour.pts[o.ch]+=PTS[i]);tour.round++;view='tour';
  if(tour.round>=4){const win=Object.keys(tour.pts).sort((a,b)=>tour.pts[b]-tour.pts[a])[0];msg=+win===ME?'🏆 ¡Ganaste el torneo!':'El torneo lo ganó '+D[win][0]+'.'}
 }else view=race.mode==='online'?'online':'quick';
 tab=0;menu(msg);
}

/* ---------- modo historia ---------- */
const WHO={rosa:['Rosa Ibarra','México','',0x20242f,0xffd83d,0xc68a62,0xb9bdc4,1,0x2a1a10,false],max:['Lukas Brenner','Alemania','',0x20232a,0xffcc00,0xeabb98,0xd9b25c,2,0x2f6fb8,false],sam:['Samuel Ortega','México','',0x0a4fd6,0xf2f2f2,0xd9a07a,0x3a2012,0,0x2a1a10,true]};
WHO.prensa=['Vale','México','',0x3a3f4c,0xe9edf2,0xc68a62,0x3a2012,4,0x2a1a10,false];
const NAMES={prensa:'Vale · periodista',rosa:'Rosa · tu ingeniera',max:'Lukas Brenner · tu rival',sam:'Samuel · jefe del equipo'};
const STORY=[
{title:'La llamada',track:0,tip:'suelta un poco el acelerador antes de las curvas cerradas.',lines:[['sam','¿Eres {n}? Vi tus carreras de karts. Mi equipo, Halcón, quiere probarte.'],['yo','¿En Fórmula 1? ¿De verdad?'],['rosa','Soy Rosa, tu ingeniera. Yo cuido el auto y te hablo durante las carreras.'],['rosa','Fórmula 1 es simple de entender: autos muy rápidos, varias vueltas, y gana quien cruza primero la meta.'],['sam','Gana hoy y el asiento es tuyo.']],win:'¡Lo lograste! Bienvenido al equipo Halcón.'},
{title:'El rival',track:1,tip:'pégate detrás del auto de adelante: eso se llama rebufo y te da velocidad.',lines:[['max','Así que tú eres la novedad. Qué suerte la de tu primer día.'],['yo','No fue suerte.'],['max','Ya veremos. Soy Lukas Brenner y no me gusta perder.'],['rosa','Ignóralo. Aprende algo: si vas justo detrás de otro auto, el aire te frena menos. Se llama rebufo.']],win:'Le ganaste a Brenner. Ya no se está riendo.'},
{title:'Noche de luces',track:2,tip:'guarda el turbo para las rectas largas.',lines:[['rosa','Hoy corremos de noche. La tele de todo el mundo está mirando.'],['yo','Estoy un poco nervioso.'],['rosa','Normal. Respira. Usa el turbo en las rectas, no en las curvas.'],['max','Disfruta las cámaras. Van a grabar cómo te paso.']],win:'Todo el mundo ya sabe tu nombre.'},
{title:'La montaña',track:3,tip:'toma las curvas por dentro y no toques la zona de afuera.',lines:[['sam','El equipo tiene problemas de dinero. Si no ganamos, cerramos.'],['yo','Entonces vamos a ganar.'],['rosa','Trabajé toda la noche en el auto. Cuídalo entre la nieve.']],win:'¡El equipo se salva gracias a ti!'},
{title:'La oferta',track:0,tip:'no frenes de más: levanta el dedo del acelerador y gira.',lines:[['max','Mi equipo quiere ficharte. Más dinero, mejor auto. Lo único: serías mi ayudante.'],['yo','No vine a ser ayudante de nadie.'],['max','Entonces serás el que pierda.'],['sam','Gracias por quedarte. Demuéstrales.']],win:'Rechazaste el dinero y ganaste. Eso no se olvida.'},
{title:'Contra todos',track:1,tip:'si vas atrás, no te desesperes: tres vueltas alcanzan para remontar.',lines:[['rosa','Ya no eres novato. Ahora todos te quieren ganar a ti.'],['yo','Mejor. Así sabrán contra quién corren.'],['rosa','En el campeonato cada carrera cuenta. El que más gana se corona.']],win:'Seis de seis. Ya hablan de ti como leyenda.'},
{title:'El respeto',track:2,tip:'sal de cada curva acelerando y usa el turbo enseguida.',lines:[['max','Vi tus seis victorias. Eres bueno... muy bueno.'],['yo','¿Eso fue un halago?'],['max','No te acostumbres. Hoy corro como nunca.']],win:'Hasta Brenner se quitó el casco para aplaudirte.'},
{title:'La final del mundo',track:3,tip:'no choques: cada golpe te quita mucha velocidad.',lines:[['sam','Última carrera. Si ganas, nadie en la historia habrá ganado todas.'],['rosa','Cuando llegaste no sabías nada. Mírate ahora.'],['max','Que gane el mejor, {n}.'],['yo','Vamos por la historia.']],win:'¡OCHO DE OCHO! ¡Campeón del mundo!'}];
const ENDING=[['sam','Ocho carreras. Ocho victorias. Nadie lo había hecho jamás.'],['max','Lo admito: eres el mejor piloto que he visto.'],['rosa','Estoy muy orgullosa de ti, {n}.'],['yo','Esto apenas empieza.']];

/* ---------- fin de semana de Gran Premio ---------- */
const GP=['Costa Azul','las Dunas','la Noche de Neón','la Sierra','la Bahía','el Desierto','las Luces','el Campeonato'];
const RAIN=[false,false,false,true,false,false,true,false];
const PRESS=['¿Qué se siente debutar?','Brenner dice que fue suerte. ¿Qué le respondes?','Todo el mundo te está viendo. ¿Nervios?','Tu equipo está en problemas. ¿Puedes salvarlo?','¿Por qué rechazaste la oferta de Brenner?','Ahora eres el rival a vencer. ¿Te pesa?','¿Qué opinas hoy de Brenner?','Una carrera para hacer historia. ¿Tu mensaje?'];
const ANSWERS=[['Respeto a todos. Vengo a aprender.',200,'Humilde. A la afición le gusta.'],['Vengo a ganar desde hoy.',350,'¡Titular de mañana! Ahora cumple.'],['Hablaré en la pista.',300,'Poca palabra, mucha intriga.']];
let weekendN=0;
function weekend(n){
 weekendN=n;const ch=STORY[n],title='GP de '+GP[n];
 playScene(title+' · Jueves',ch.lines.concat([['rosa',RAIN[n]?'Ojo: el pronóstico dice lluvia. Vamos a necesitar llantas azules.':'Cielo despejado. Buen día para correr.']]),()=>press(n),'',  'garage');
}
function press(n){
 playScene('Conferencia de prensa',[['prensa',PRESS[n],ANSWERS]],()=>playScene('Sábado · Clasificación',[['rosa','Una sola vuelta, tú contra el reloj. Mientras más rápido, más adelante sales mañana. Salir primero se llama «pole».']],()=>start('quali',STORY[n].track,1,{rain:RAIN[n],tyre:RAIN[n]?3:0}),'','pitwall'),'','press');
}
function qualiDone(time){
 const ref=L/84*(RAIN[weekendN]?1.07:1)+1.5,grid=Math.max(1,Math.min(8,1+Math.floor((time-ref)/1.1+1)));
 race.grid=grid;view='taller';tab=0;state='menu';show(false);setSong('story');
 strategy(weekendN,grid,time);
}
function strategy(n,grid,time){
 const opts=RAIN[n]?[[3,'Lluvia 🔵: la elección segura con agua'],[1,'Medios 🟡: arriesgado, resbalan']]:[[0,'Blandos 🔴: muy rápidos, se gastan pronto (tendrás que parar)'],[1,'Medios 🟡: equilibrados'],[2,'Duros ⚪: lentos, aguantan toda la carrera']];
 playScene((grid===1?'¡POLE! ':'Sales '+grid+'° · ')+fmt(time),[['rosa','¿Qué llantas ponemos para las 4 vueltas?',opts.map(([v,l])=>[l,0,'Hecho. Mañana a correr.',v])]],()=>start('career',STORY[n].track,4,{rain:RAIN[n],tyre:race.pick??opts[0][0],grid}),'','pitwall');
}

/* ---------- escenas animadas ---------- */
const stageS=new T.Scene();stageS.environment=studio;stageS.background=col('#15171c');const sSun=softSun(lights(stageS));sSun.position.set(55,95,85);sSun.intensity=1.5;stageS.children[0].intensity=.1;
const sFloor=add(stageS,new T.CircleGeometry(30,40),FX.floor('#55585e'));sFloor.rotation.x=-Math.PI/2;sFloor.receiveShadow=true;
const sets=new T.Group();stageS.add(sets);let flashes=[],stageSky;const floorIn=sFloor.material,floorOut=FX.floor('#3d3f43');floorOut.metalness=0;floorOut.envMapIntensity=.6;
// el lugar de la escena: taller cerrado con paneles de luz, o la pista al atardecer con su público
function place_(kind){
 const out=kind==='podium'||kind==='pitwall';stageSky=out?1:undefined;sFloor.material=out?floorOut:floorIn;stageS.environment=out?FX.useSky(1,false):studio;sSun.color.set(out?0xffd9b4:0xfffaf2);sSun.intensity=out?2:1.05;sSun.position.set(out?95:52,out?62:88,out?80:80);stageS.children[0].intensity=out?.12:.1;
 if(out){const k=add(sets,new T.SphereGeometry(900,32,20),FX.skyMat);k.frustumCulled=false;
  if(FX.on.stand){const ti=Math.max(0,curTrack),st=STANDS.build([-24.5,0,24.5].map(x=>({p:new T.Vector3(x,0,-17),ry:Math.PI/2})),{night:0,solo:1,sea:['#0a3fa8','#c2571a','#5a1fb0','#a81616'][ti]},.9);sets.add(st.group,st.people)}
  const barr=mat('#c9ced8',.6);box(sets,60,1.05,.35,barr,0,.52,-9.5);box(sets,60,.22,.37,mat('#c00000',.5),0,.8,-9.49);return}
 const dark=kind==='press',a=wallTex(dark?'#3b4150':'#a9adb4',dark?'#1c2029':'#5f636a',dark?'':'#b01010','');a.repeat.set(1,1);const m=new T.MeshBasicMaterial({map:a});
 add(sets,new T.PlaneGeometry(17,5),m,0,2.4,-4.6);for(const s of[-1,1]){const w=add(sets,new T.PlaneGeometry(17,5),m,s*8.5,2.4,3.9);w.rotation.y=-s*Math.PI/2}
 const c=add(sets,new T.PlaneGeometry(17,17),new T.MeshBasicMaterial({color:col('#2b2e34')}),0,4.9,3.9);c.rotation.x=Math.PI/2;for(const x of[-5,-1.7,1.7,5]){const q=add(sets,new T.PlaneGeometry(.5,12),lamp_(dark?1.4:2.4),x,4.86,1.8);q.rotation.x=Math.PI/2;for(const s of[-1,1])box(sets,.05,.1,12,mat('#1a1c20',.6),x+s*.29,4.83,1.8)}
}
function setStage(kind){
 while(sets.children.length>0&&sets.children.length<999){const o=sets.children[0];sets.remove(o);dispose(o)}
 place_(kind);flashes=[];const glow=c=>new T.MeshBasicMaterial({color:c});
 const tyres=(x,z)=>{for(let k=0;k<4;k++){const o=add(sets,new T.TorusGeometry(.32,.14,10,20),mat('#101012',.9),x,.15+k*.28,z);o.rotation.x=Math.PI/2;if(k===3)add(sets,new T.TorusGeometry(.32,.03,6,20),mat('#e01b1b',.5),x,1.12,z).rotation.x=Math.PI/2}};
 if(kind==='press'){
  for(let i=0;i<6;i++)for(let j=0;j<4;j++)box(sets,1.5,.75,.1,mat((i+j)%2?'#10245a':'#e9edf2',.7),(i-2.5)*1.55,.6+j*.8,-2);
  box(sets,4.6,.08,.8,mat('#c00000',.4),0,.95,.75);box(sets,4.6,.9,.06,mat('#101218',.6),0,.48,1.12);
  for(const x of[-1.1,-.75,-.4,.6]){rod(sets,[x,1,.8],[x,1.28,.62],.015,mat('#333844',.4,.8));ball(sets,.05,mat('#15161b',.8),x,1.3,.6)}
  for(let i=0;i<9;i++){const q=ball(sets,.07,glow(0xffffff),(Math.random()-.5)*7,.5+Math.random()*2.4,2+Math.random());q.visible=false;flashes.push(q)}
 }else if(kind==='pitwall'){
  box(sets,12,1.1,.5,mat('#c9ced8',.6),0,.55,-2.2);for(let i=-2;i<=2;i++){box(sets,1.3,.8,.1,mat('#15161b',.5),i*1.6,1.9,-2.25);box(sets,1.15,.66,.02,glow(i%2?0x1f7bff:0x19c37d),i*1.6,1.9,-2.18)}
  box(sets,12,.15,1.8,mat('#c00000',.4),0,3,-2.4);for(const x of[-5,5])box(sets,.15,3,.15,mat('#555b68',.5,.6),x,1.5,-2);
  tyres(-3,-1);tyres(3.2,-.8);
 }else if(kind!=='podium'){
  for(let i=0;i<4;i++){box(sets,1,.95,.6,mat('#a11212',.38,.15),-1.5+i*1.05,.48,-4);for(let k=0;k<3;k++)box(sets,.85,.04,.02,mat('#d9dde6',.3,.8),-1.5+i*1.05,.25+k*.28,-3.69)}
  tyres(2.9,-3);tyres(3.7,-2.6);tyres(-4.3,-1.6);
  for(const x of[-1.2,1.4]){box(sets,.9,.55,.07,mat('#15161b',.5),x,2.2,-4.3);box(sets,.78,.45,.02,glow(0x1f7bff),x,2.2,-4.25)}
 }else{box(sets,8.4,2.9,.2,mat('#12306e',.6),0,1.75,-3);box(sets,8.4,.12,.24,mat('#d9b23a',.35,.8),0,3.22,-3);const s=add(sets,new T.PlaneGeometry(7.6,.9),textMat('GRAN PREMIO TURBO','#12306e','#fff',1024,120),0,2.7,-2.88)}
}
const actors=new T.Group();stageS.add(actors);
let scene_=null;
function clearActors(){while(actors.children.length){const o=actors.children[0];actors.remove(o);dispose(o)}}
function actor(data,x,z,turn,id){const a=person(data,id);a.turn=turn;a.position.set(x,0,z);a.rotation.y=turn;castAll(a);actors.add(a);return a}
function fade(){const f=$('fade');f.style.transition='none';f.style.opacity=1;requestAnimationFrame(()=>requestAnimationFrame(()=>{f.style.transition='opacity .7s';f.style.opacity=0}))}
function begin(title,lines,done,kind){
 setStage(kind);setSong(kind==='podium'?'win':kind==='pitwall'?'tense':'story');$('choices').style.display='none';race.pick=undefined;
 SND.end();state='scene';audio();for(const k in keys)keys[k]=0;show(false);$('menu').style.display='none';$('story').classList.add('on');$('chap').textContent=title;
 scene_={lines,i:-1,done,time:0,chars:0,who:{},mood:'',confetti:null};clearActors();cam.near=.3;cam.up.set(0,1,0);cam.clearViewOffset();cam.fov=45;cam.updateProjectionMatrix();fade();
}
// si falta alguien por cargar, primero sale la pantalla de carga
const castOf=lines=>[[myFace(),D[ME]],...[...new Set(lines.map(l=>l[0]).filter(w=>w!=='yo'))].map(w=>[w,WHO[w]||WHO.rosa])];
async function withCast(title,cast,go){
 if(state==='load')return;const miss=cast.filter(([i,c])=>!PEOPLE.has(i,c));if(!miss.length&&CAR.ok)return go();
 const id=++loadN;state='load';await LOAD.show(title,'','story');await LOAD.most([CAR.ready,...miss.map(([i,c])=>PEOPLE.need(i,c))],14000,.08,.85);if(id!==loadN)return;
 await LOAD.paint();go();LOAD.step(.95);if(scene_)scene_.hold=true;await LOAD.paint();await LOAD.hide(400);if(scene_)scene_.hold=false;
}
function playScene(title,lines,done,mood,kind){withCast(title,castOf(lines),()=>playScene_(title,lines,done,mood,kind))}
function podium(order,ch,done){withCast('🏆 Podio',order.slice(0,3).map(o=>o.ch===ME?[myFace(),D[ME]]:[PEOPLE.CAST[o.ch],D[o.ch]]),()=>podium_(order,ch,done))}
function playScene_(title,lines,done,mood,kind){
 syncPlayer();begin(title,lines,done,kind);if(mood==='sad')setSong('sad');scene_.mood=mood||'';
 scene_.who.yo=actor(D[ME],-.62,0,.4,myFace());
 const names=[...new Set(lines.map(l=>l[0]).filter(w=>w!=='yo'))];
 names.forEach((w,i)=>scene_.who[w]=actor(WHO[w]||WHO.rosa,.62+i*.95,-i*.5,-.4,w));
 if(!kind||kind==='garage'){const c=makeCar(cfg,null,true);c.position.set(-2.9,0,-2.2);c.rotation.y=.8;actors.add(c)}
 nextLine();
}
function podium_(order,ch,done){
 syncPlayer();begin('🏆 '+ch.title+' · Victoria',[['rosa',ch.win]],done,'podium');scene_.mood='party';sfx('cheer');
 const spots=[[0,1.1],[-1.6,.75],[1.6,.5]];
 spots.forEach(([x,h],i)=>{box(actors,1.5,h,1.3,mat(['#d9b23a','#b9c0c9','#a8683a'][i],.3,.8),x,h/2,0);const a=actor(D[order[i].ch],x,0,0,order[i].ch===ME?myFace():PEOPLE.CAST[order[i].ch]);a.position.y=h;a.base=h;if(order[i].ch===ME)scene_.who.yo=a});
 const cup=new T.Group(),gold=mat('#f2c14e',.18,.95);cyl(cup,.2,.08,.28,gold,0,.3,0);cyl(cup,.04,.04,.14,gold,0,.1,0);cyl(cup,.13,.15,.07,gold,0,0,0);
 for(const s of[-1,1]){const h=add(cup,new T.TorusGeometry(.09,.018,8,20),gold,s*.2,.32,0)}
 actors.add(cup);scene_.cup=cup;
 const n=260,m=new T.InstancedMesh(new T.PlaneGeometry(.07,.12),new T.MeshBasicMaterial({side:T.DoubleSide}),n),pts=[];
 for(let i=0;i<n;i++){m.setColorAt(i,col(['#e10600','#ffd100','#0a6fe0','#ffffff','#00a05a'][i%5]));pts.push([(Math.random()-.5)*8,Math.random()*6,(Math.random()-.5)*4,Math.random()*6])}
 actors.add(m);scene_.confetti={m,pts};nextLine();
}
function nextLine(){
 const S=scene_;if(!S)return;
 if(S.i>=0&&S.chars<S.text.length){S.chars=S.text.length;return}
 if(S.i>=0&&S.lines[S.i][2]&&!S.answered)return;
 S.answered=false;$('choices').style.display='none';
 if(++S.i>=S.lines.length)return endScene();
 const[w,text]=S.lines[S.i];S.w=w;S.text=text.replace('{n}',D[ME][0]);S.chars=0;S.time=0;
  const opts=S.lines[S.i][2];$('who').textContent=(w==='yo'?D[ME][0]+' · tú':NAMES[w])+(opts?'   ▸ elige':'   ▸ toca');say(S.text,true);
 if(opts){const C=$('choices');C.innerHTML='';C.style.display='flex';for(const[label,fans,reply,pick]of opts){const b=el('button',C,'',label+(fans?'  (+'+fans+' fans)':''));b.onclick=e=>{e.stopPropagation&&e.stopPropagation();answer(fans,reply,pick)}}}
}
function answer(fans,reply,pick){
 const S=scene_;if(!S)return;cfg.fans+=fans;save();if(pick!==undefined)race.pick=pick;S.answered=true;$('choices').style.display='none';
 S.lines.splice(S.i+1,0,['rosa',reply]);if(!S.who.rosa)S.who.rosa=actor(WHO.rosa,1.7,-.5,-.6,'rosa');S.chars=S.text.length;nextLine();
}
function endScene(){const S=scene_;if(!S)return;
 const q=S.lines.findIndex((l,i)=>i>=S.i&&l[2]&&!(i===S.i&&S.answered));if(q>=0){while(scene_.i<q){scene_.chars=scene_.text.length;nextLine()}scene_.chars=scene_.text.length;return}
 $('choices').style.display='none';scene_=null;$('story').classList.remove('on');if(tts&&tts.stop)tts.stop();fade();size();S.done()}
function animate(dt,now){
 const S=scene_,T_=now/1000;if(S.hold)dt=0;S.time+=dt;
 if(S.chars<S.text.length){S.chars=Math.min(S.text.length,S.chars+dt*45)}
 $('line').textContent=S.text.slice(0,S.chars|0);
 const talking=S.chars<S.text.length;
 for(const a of actors.children){
  if(a.human){const yo=a===S.who.yo,sp=a===S.who[S.w]&&S.mood!=='party',pt=S.mood==='party';a.position.y=a.base||0;a.human.act(dt,T_+a.position.x*3,{speak:sp&&S.mood!=='sad',talk:sp&&talking,party:pt&&(yo||!S.who.yo),cup:pt&&yo,sad:S.mood==='sad'&&yo,turn:sp?0:Math.max(-.5,Math.min(.5,((S.who[S.w]||a).position.x-a.position.x)*.35)),pose:pt?'':a===S.who.sam?'hips':a===S.who.max?'cross':'',smile:pt?.8:S.who.max===a?.05:undefined});continue}
  if(!a.arms)continue;
  const speaks=a===S.who[S.w],party=S.mood==='party'&&a===S.who.yo;
  a.position.y=(a.base||0)+(party?Math.abs(Math.sin(T_*5))*.18:Math.sin(T_*2+a.position.x)*.008);
  a.arms.forEach((m,i)=>{const s=i?1:-1;
   m.rotation.z+=((party?s*2.6:speaks&&i?.5+Math.sin(T_*3)*.25:s*.04)-m.rotation.z)*Math.min(1,dt*8);
   m.rotation.x+=((speaks&&i&&!party?-.7:0)-m.rotation.x)*Math.min(1,dt*6)});
  a.head.rotation.x=S.mood==='sad'&&a===S.who.yo?.35:speaks&&talking?Math.sin(T_*9)*.05:0;
  if(a.head.mouth)a.head.mouth.scale.y=speaks&&talking?1+Math.abs(Math.sin(T_*16))*3:1;
 }
 const wide=cam.aspect<1?1.5:1;
 if(S.mood==='party'){
  const y=S.who.yo?S.who.yo.position:{x:0,y:1,z:0};S.cup.position.set(y.x,y.y+2.3,y.z+.3);S.cup.rotation.y=T_*2;
  S.confetti.pts.forEach((c,i)=>{const o=S.o||(S.o=new T.Object3D());o.position.set(c[0]+Math.sin(T_*2+c[3])*.2,(c[1]-T_*.9%6+12)%6,c[2]);o.rotation.set(T_*3+c[3],T_*2,c[3]);o.updateMatrix();S.confetti.m.setMatrixAt(i,o.matrix)});S.confetti.m.instanceMatrix.needsUpdate=true;
  const a=Math.sin(T_*.35)*.45,d=6.2*wide;cam.position.set(Math.sin(a)*d,2.6,Math.cos(a)*d);cam.lookAt(0,1.9,0);
 }else{
  const who=S.who[S.w]||S.who.yo,x=who.position.x,z=who.position.z,side=S.w==='yo'?.5:-.5,push=Math.min(S.time,4)*.07,d=(S.i===0&&S.time<1.6?4.3-S.time*.95:2.75-push)*wide;
  const tx=x+side*.15,px=x+side*d*.45;
  if(S.shot!==S.i){S.shot=S.i;cam.position.set(px,1.68,z+d)}else{cam.position.x+=(px-cam.position.x)*dt*3;cam.position.z+=(z+d-cam.position.z)*dt*3}
  cam.lookAt(tx,1.5-(cam.aspect<1?.12:.06),z);
 }
 for(const f of flashes){const on=Math.random()<.012;if(on&&!f.visible)sfx('flash');f.visible=on}
 STANDS.U.uT.value+=dt;STANDS.U.uEx.value=stageSky?.8:.3;FX.draw(stageS,cam,{dt,floor:[sFloor],set:stageSky});
}
$('story').addEventListener('click',nextLine);
$('skip').addEventListener('click',e=>{e.stopPropagation();endScene()});

/* ---------- menú ---------- */
function el(tag,parent,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;parent.appendChild(e);return e}
let loadN=0;
const PIC=['Costa Azul, junto al mar','Dunas del Sol, en el desierto','Neón Nocturno, bajo las luces','Sierra Nevada, entre la nieve'];
// arma el circuito detrás de la pantalla de carga; devuelve false si se canceló
async function start(...a){try{return await start_(...a)}catch(e){console.error(e);LOAD.hide(0);menu('No se pudo cargar la carrera. Inténtalo otra vez.');return false}}
async function start_(mode,track,laps,extra){
 if(state==='load')return false;if(matchMedia('(pointer:coarse)').matches&&!FULL.no)FULL.on();const id=++loadN;audio();race={mode,track,laps,...extra};state='load';setSong('r'+track);const ok=()=>id===loadN;
 await LOAD.show(TRACKS[track].name,mode==='quali'?'Clasificación · 1 vuelta':mode==='demo'?'Demostración':laps+' vueltas','t'+track);if(!ok())return false;
 const box_=mode!=='quali'&&mode!=='demo';
 await LOAD.most([CAR.ready,STANDS.preload(),SND.wait&&SND.wait(),box_&&PIT.need()],12000,.05,.45);if(!ok())return false;
 $('story').classList.remove('on');buildTrack(track);LOAD.step(.6);await LOAD.paint();if(!ok())return false;
 reset();LOAD.step(.72);await LOAD.paint();if(!ok())return false;
 if(box_){PIT.build();LOAD.step(.8);await LOAD.paint();if(!ok())return false;PIT.warm()}
 LOAD.step(.88);await LOAD.paint();if(!ok())return false;
 show(true);size();scene3d(.016);FX.draw(world,cam,{dt:.016,me,h:camH,d:p.d,cars:[me,...others().map(c=>c.m)],drops});
 if(mode==='demo')for(const e of['steer','right','hud'])$(e).style.display='none';
 await LOAD.hide();if(!ok())return false;state='race';last=0;if((mode==='quick'||mode==='tour'||mode==='career')&&!window.NOINTRO){intro={t:0,i:-1,o:new T.Object3D()};document.body.classList.add('intro');toast(TRACKS[track].name)}if(rgain)rgain.gain.value=race.rain?.12:0;return true;
}
async function startOnline(tr,go){announce({rid:go,last:null});if(await start('online',tr,3,{rid:go}))p.x=(Math.random()*8)-4;else if(net&&state!=='race')announce({rid:null})}
const HOME=[['quick','▶ Jugar'],['career','📖 Modo historia'],['online','🌐 En línea']];
const MORE=[['pil','🧑‍🚀 Mi piloto'],['car','🏎️ Mi auto'],['taller','🔧 Taller y trofeos'],['opt','🔊 Sonido y dificultad'],['gfx','✨ Gráficos y técnicas'],['tour','🏆 Torneo'],['board','📊 Mejores tiempos']];
const TITLE={quick:'Carrera rápida',online:'En línea',set:'Ajustes',career:'Mi historia',...Object.fromEntries(MORE)};
function go(v){
 // Modo historia entra directo al capítulo que sigue
 if(v==='career'){view='taller';if(cfg.career<8)return weekend(cfg.career);v='taller'}
 view=v;tab=0;peek=false;yaw=v==='pil'?.25:.7;pitch=v==='pil'?.08:.28;
 netMsg='';rebuild();panel();
}
function playPanel(box_){
 const card=(title,sub,fn)=>{const b=el('button',box_,'card',title);el('small',b,'',sub);b.onclick=()=>{audio();fn()};return b};
 const tracks=(fn)=>TRACKS.forEach((k,i)=>card('📍 '+k.name,['Día junto al mar','Atardecer en el desierto','Carrera de noche','Entre nieve y montañas'][i],()=>fn(i)));
 if(REP.have&&REP.ok&&(view==='quick'||view==='tour'))card('🎬 Ver repetición','Tu última carrera con cámaras de tele, dron y cabina',()=>REP.play(0,()=>menu($('msg').textContent))).className='card rep';
 if(view==='quick')tracks(i=>start('quick',i,cfg.laps===5?5:3));
 else if(view==='career'||view==='taller'){const n=Math.min(cfg.career,7);
  el('h3',box_,'','👥 '+cfg.fans.toLocaleString('es-MX')+' fans · 🏆 '+cfg.career+' de 8 · 🔧 '+(cfg.points||0)+' mejoras libres');
  if(cfg.career<8)card('▶ Gran Premio de '+GP[n]+(RAIN[n]?' 🌧️':''),'Capítulo '+(n+1)+': '+STORY[n].title+' · prensa → clasificación → carrera de 4 vueltas',()=>weekend(n)).className='card big';
  else card('👑 Ver el final otra vez','Eres el mejor piloto de la historia.',()=>playScene('El mejor de la historia',ENDING,()=>menu('👑 Campeón de todos los tiempos'),'','podium'));
  el('h3',box_,'','Taller del equipo (gana carreras para mejorar)');
  for(const[k,name,sub]of[['motor','Motor','Más velocidad'],['aero','Aerodinámica','Más agarre en curvas'],['frenos','Frenos','Frenas en menos espacio'],['boxes','Mecánicos','Paradas más rápidas']]){const l=cfg.up[k],b=card(name+' '+'■'.repeat(l)+'□'.repeat(3-l),sub,()=>{if(cfg.points>0&&cfg.up[k]<3){cfg.up[k]++;cfg.points--;save();sfx('gun')}panel()});b.style.opacity=cfg.points>0&&l<3?1:.6}
  el('h3',box_,'','Sala de trofeos');el('p',box_,'',STORY.map((x,i)=>(i<cfg.career?'🏆 ':i===cfg.career?'👉 ':'🔒 ')+GP[i]).join('   '));
  el('h3',box_,'','Fórmula 1 en 4 palabras');el('p',box_,'','POLE: salir primero. BOXES: parada para cambiar llantas. DRS: alerón que da velocidad si vas pegado a otro en recta. REBUFO: el aire te frena menos detrás de otro auto.');
  if(cfg.career)card('↺ Empezar la historia de nuevo','Borra tu avance.',()=>{cfg.career=0;cfg.fans=100;cfg.points=0;cfg.up={motor:0,aero:0,frenos:0,boxes:0};save();panel()})}
 else if(view==='tour'){
  if(!tour){tour={round:0,pts:{}};[ME,...rivals()].forEach(i=>tour.pts[i]=0)}
  if(tour.round<4)card('▶ Ronda '+(tour.round+1)+' de 4',TRACKS[tour.round].name+' · 3 vueltas',()=>start('tour',tour.round,3));
  else card('↺ Nuevo torneo','Empieza otra vez',()=>{tour=null;panel()});
  if(tour.round){const tb=el('table',box_);Object.keys(tour.pts).sort((a,b)=>tour.pts[b]-tour.pts[a]).forEach((i,n)=>{const tr=el('tr',tb);el('td',tr,'',(n+1)+'. '+D[i][2]+' '+D[i][0]+(+i===ME?' (tú)':''));el('td',tr,'',tour.pts[i]+' pts')})}}
 else if(view==='online')onlinePanel(box_,card,tracks);
 else{
  if(!db){el('p',box_,'','La clasificación compartida no está disponible en esta vista.');TRACKS.forEach(()=>0);return}
  el('h3',box_,'','Tu apodo (lo verán quienes tengan acceso)');const inp=el('input',box_);inp.value=cfg.nick;inp.maxLength=14;inp.placeholder='Escribe tu apodo para aparecer';inp.onchange=()=>{cfg.nick=inp.value.trim();save()};
  TRACKS.forEach((k,i)=>{el('h3',box_,'',k.name+' · 3 vueltas');const rows=(board||[]).filter(b=>typeof b['t'+i]==='number').sort((a,b)=>a['t'+i]-b['t'+i]).slice(0,5);
   if(!rows.length){el('div',box_,'',board?'Aún no hay tiempos.':'Cargando…');return}
   const tb=el('table',box_);rows.forEach((b,n)=>{const tr=el('tr',tb);el('td',tr,'',(n+1)+'. '+String(b.n||'Piloto').slice(0,14));el('td',tr,'',fmt(b['t'+i]))})})}
}
/* ---------- las técnicas: interruptores, antes/después y demostración ---------- */
let before=false,demo=null;
const PPL=['skin','eyes','hair','cloth','face'],DEMO=FX.LIST.filter(l=>!PPL.includes(l[0])),NT=FX.LIST.length;
const applyOff=()=>FX.LIST.forEach(l=>FX.set(l[0],!before&&!cfg.off.includes(l[0])));
// cambia los autos entre el esculpido y el sencillo sin reiniciar la carrera
let bodyOn=true;function swapCars(){if(bodyOn===FX.on.body||!me)return;bodyOn=FX.on.body;const sw=(old,ch,o,hi)=>{const n=mk(ch,o,hi);n.position.copy(old.position);n.rotation.copy(old.rotation);world.remove(old);dispose(old);world.add(n);return n};me=sw(me,ME,cfg,true);for(const c of cars)c.m=sw(c.m,c.ch)}
const fakes=()=>{swapCars();if(me){CV.apply();DMG.sync()}for(const m of[gcar,me,...others().map(c=>c.m)])if(m&&m.fake)m.fake.visible=!FX.on.shadow;gSun.castShadow=sSun.castShadow=FX.on.shadow;showStands()};
function showStands(){const s=standSet;if(!s)return;const n=FX.on.stand,c=FX.on.crowd;s.newS.visible=s.newC.visible=n;s.oldS.visible=s.oldC.visible=!n;s.crowd[0].visible=s.crowd[2].visible=!c;s.crowd[1].visible=s.crowd[3].visible=c}
function refreshFx(){applyOff();fakes();$('ba').textContent=before?'ANTES':'DESPUÉS';$('ba').classList.toggle('off',before)}
function gfxPanel(P_,full){
 if(full){el('p',P_,'','El mismo circuito, encendiendo una técnica cada pocos segundos. Elige dónde verlo:');const r_=el('div',P_,'row');[3,1,0,2].forEach(i=>el('button',r_,'','▶ '+TRACKS[i].name).onclick=()=>startDemo(i))}
 if(full){const c_=el('div',P_,'row');el('button',c_,cfg.ba?'sel':'','Botón ANTES / DESPUÉS en carrera: '+(cfg.ba?'SÍ':'NO')).onclick=()=>{cfg.ba=!cfg.ba;save();panel()}}
 el('h3',P_,'','Calidad');const q_=el('div',P_,'row');[['Automática','auto'],['Ligera','low'],['Media','med'],['Alta','high']].forEach(([n,v])=>el('button',q_,cfg.gfx===v?'sel':'',n).onclick=()=>{cfg.gfx=v;cfg.al=null;save();FX.setLevel(v==='auto'?autoLv():v);setDpr();size();panel()});
 el('p',P_,'','El juego ajusta la resolución solo para mantenerse fluido. Ligera quita la oclusión, los rayos de sol y los bordes MSAA.');
 el('h3',P_,'','Las '+NT+' técnicas');if(full){const v_=el('div',P_,'row');[['🏎️ Ver auto',false],['🙂 Ver rostro',true]].forEach(([n,v])=>el('button',v_,peek===v?'sel':'',n).onclick=()=>{peek=v;yaw=v?.25:.7;pitch=v?.02:.28;rebuild();panel()})};const b_=el('div',P_,'row');el('button',b_,'','Encender todas').onclick=()=>{cfg.off=[];save();refreshFx();panel()};el('button',b_,'','Apagar todas').onclick=()=>{cfg.off=FX.LIST.map(l=>l[0]);save();refreshFx();panel()};
 FX.LIST.forEach(([k,n,d],i)=>{const on=!cfg.off.includes(k),b=el('button',P_,'card tec'+(on?' on':''),(i+1)+'. '+n);b.setAttribute('role','switch');b.setAttribute('aria-checked',on);el('small',b,'',d);el('i',b,'',on?'SÍ':'NO');b.onclick=()=>{cfg.off=on?[...cfg.off,k]:cfg.off.filter(x=>x!==k);save();const v=PPL.includes(k)?true:['body','carbon'].includes(k)?false:peek;if(v!==peek){peek=v;yaw=v?.25:.7;pitch=v?.02:.28}refreshFx();if(full)rebuild();panel()}});
}
async function startDemo(i){if(!await start('demo',i,999))return;demo={n:-1,t:2.2};FX.all(false);fakes();count=.55;for(const id of['steer','right','hud'])$(id).style.display='none';$('cap').style.display='block';cap('Sin técnicas','Así se ve el juego normal',0)}
function cap(a,b,n){$('capT').textContent=a;$('capS').textContent=b;$('capN').textContent=n?n+' / '+DEMO.length:'ANTES';$('capB').style.width=n/DEMO.length*100+'%';$('cap').classList.remove('pop');void $('cap').offsetWidth;$('cap').classList.add('pop')}
function stepDemo(dt){
 // piloto automático: sigue la trazada
 keys.g=1;keys.t=0;keys.b=0;const goal=Math.max(-3,Math.min(3,-K[idx(p.d+22)]*420)),e=goal-p.x;keys.l=e<-.5?1:0;keys.r=e>.5?1:0;if(p.v>66)p.v-=40*dt;p.x+=e*dt*1.4;
 if((demo.t-=dt)>0)return;demo.n++;const l=DEMO[demo.n];
 if(l){FX.set(l[0],true);cap(l[1],FX.level==='low'&&(l[0]==='ao'||l[0]==='vol'&&race.track!==2)?'Solo se ve en calidad Media o Alta':l[2],demo.n+1);demo.t=3.4;sfx('whoosh')}
 else{const off=(demo.n-DEMO.length)%2===1;FX.all(!off);cap(off?'Antes':'Después',off?'Todo apagado':'Todo encendido',off?0:DEMO.length);demo.t=4}
 fakes()}
$('ba').onclick=()=>{before=!before;refreshFx()};
function creator(P_){
 const q=cfg.pil,set=(k,v)=>{q[k]=v;save();syncPlayer();rebuild();panel()};
 el('h3',P_,'','Nombre');const inp=el('input',P_);inp.value=q.name;inp.maxLength=14;inp.placeholder='¿Cómo se llama tu piloto?';inp.onchange=()=>set('name',inp.value.trim());
 const row=(title,k,list,color)=>{el('h3',P_,'',title);const R_=el('div',P_,'row');list.forEach((v,i)=>{const b=el('button',R_,color?'sw'+(q[k]===i?' on':''):(q[k]===i?'sel':''),color?'':v);if(color){b.style.background=hex(v);b.setAttribute('aria-label',title+' '+(i+1))}b.onclick=()=>set(k,i)})};
 row('Rostro','face',['1','2','3','4']);
 row('Color de pelo','hair',HAIRS,true);row('Peinado','style',STYLES);row('Piel','skin',SKINS,true);row('Ojos','eyes',EYES,true);row('Barba','beard',['No','Sí']);
 row('Color del traje y casco','suit',SUITS,true);row('Franjas','stripe',SUITS,true);row('País','country',D.slice(0,8).map(d=>d[2]+' '+d[1]));
}
function panel(){
 const P_=$('panel'),y=P_.scrollTop,home=view==='home';P_.innerHTML='';$('head').innerHTML='';$('tabs').innerHTML='';
 $('menu').className=home?'home':'';
 const pick=(k,v,re)=>{cfg[k]=v;save();volumes();if(re)rebuild();panel()};
 $('gear').style.display=home?'block':'none';
 if(home){for(const[v,title]of HOME)el('button',P_,'go '+v,title).onclick=()=>{audio();go(v)};return}
 const up=view==='set'||view==='quick'||view==='online'?'home':'set';
 el('button',$('head'),'','‹ Volver').onclick=()=>{if(net)leaveRoom('');go(up)};
 el('span',$('head'),'',TITLE[view]);
 if(view==='set'){const g=el('div',P_,'more');for(const[v,title]of MORE)el('button',g,'card',title).onclick=()=>{audio();go(v)}}
 else if(view==='gfx')gfxPanel(P_,true);
 else if(view==='pil')creator(P_);
 else if(view==='car')for(const[k,name,list]of OPT){el('h3',P_,'',name);const r=el('div',P_,'row');list.forEach((v,i)=>{const c=list===PAL,val=c?v:i,b=el('button',r,c?'sw'+(cfg[k]===val?' on':''):(cfg[k]===val?'sel':''),c?'':v);if(c){b.style.background=v;b.setAttribute('aria-label',name+' '+(i+1))}b.onclick=()=>pick(k,val,true)})}
 else if(view!=='opt')playPanel(P_);
 else{const opts=(title,k,list,cur=cfg[k])=>{el('h3',P_,'',title);const r=el('div',P_,'row');list.forEach(([n,v])=>el('button',r,cur===v?'sel':'',n).onclick=()=>pick(k,v))};
  opts('Dificultad (todos los modos menos En línea)','easy',[['Fácil',1],['Profesional',0],['Leyenda',2]]);
  opts('Vueltas (carrera rápida)','laps',[['3',3],['5',5]],cfg.laps===5?5:3);
  opts('Volumen de la música','vm',[['Alto',2],['Bajo',1],['Sin música',0]],cfg.vm??2);opts('Volumen de motores y efectos','ve',[['Alto',2],['Bajo',1],['Sin efectos',0]],cfg.ve??2);
  opts('Narrador','voz',[['Activada',1],['Apagada',0]]);
  el('h3',P_,'','Cómo jugar');el('p',P_,'','Mantén ACELERA y desliza el pulgar entre ◀ ▶. El turbo se recarga solo. Pégate detrás de un rival para ganar rebufo. Teclado: flechas y espacio.')}
 P_.scrollTop=y;
}

let GIRA=false;
function size(){const b_=document.body,W_=innerWidth,H_=innerHeight,up=H_>W_;GIRA=!!cfg.hz&&up;const w=GIRA?H_:W_,h=GIRA?W_:H_;b_.style.setProperty('--gw',w+'px');b_.style.setProperty('--gh',h+'px');b_.classList.toggle('gira',GIRA);b_.classList.toggle('ls',w>h&&h<=560);b_.classList.toggle('pt',w<=h);b_.classList.toggle('ancho',!up);$('giro').textContent=GIRA?'📱 Vertical':'📱 Horizontal';ren.setSize(w,h,false);cam.aspect=w/h;if(state==='menu'){cam.fov=45;cam.setViewOffset(w,h,0,h*.2,w,h)}else cam.clearViewOffset();cam.updateProjectionMatrix()}
addEventListener('resize',size);addEventListener('orientationchange',()=>setTimeout(size,300));new ResizeObserver(size).observe(document.documentElement);
/* pantalla completa: Android y iPad la permiten; en iPhone el juego ya llega a los bordes */
/* con el modo horizontal el juego ya viene girado: se fija la pantalla para que el teléfono no la gire otra vez */
const lockO=()=>{try{const o=screen.orientation;if(GIRA&&FULL.is())o.lock('portrait').catch(()=>{});else o.unlock()}catch(e){}};
const FULL={ok:!!(document.fullscreenEnabled||document.webkitFullscreenEnabled),is:()=>document.fullscreenElement||document.webkitFullscreenElement,on(){if(!this.ok||this.is())return;const d=document.documentElement;try{const r=(d.requestFullscreen||d.webkitRequestFullscreen).call(d,{navigationUI:'hide'});r&&r.then&&r.then(lockO).catch(()=>{})}catch(e){}},off(){try{const r=(document.exitFullscreen||document.webkitExitFullscreen).call(document);r&&r.catch&&r.catch(()=>{})}catch(e){}}};
$('giro').onclick=()=>{cfg.hz=!cfg.hz;save();size();lockO()};$('full').hidden=!FULL.ok;$('full').onclick=()=>{if(FULL.is()){FULL.no=true;FULL.off()}else{FULL.no=false;FULL.on()}};
$('gear').onclick=()=>{audio();go('set')};
$('cam').onclick=()=>{CV.set((cfg.cam|0)+1);toast(CAMS[cfg.cam])};
$('repSkip').onclick=()=>REP.stop();
$('c').addEventListener('click',()=>{if(REP.on)REP.cut=0});
let toastT;function toast(x){const e=$('toast');e.textContent=x;e.style.opacity=1;clearTimeout(toastT);toastT=setTimeout(()=>e.style.opacity=0,1300)}
$('quit').onclick=()=>menu(demo?'Puedes apagarlas en Ajustes':'Carrera abandonada');
$('mute').textContent=cfg.snd?'🔊':'🔇';
$('mute').onclick=()=>{cfg.snd=cfg.snd?0:1;save();audio();if(master)master.gain.value=cfg.snd?.8:0;$('mute').textContent=cfg.snd?'🔊':'🔇'};
document.addEventListener('pointerup',audio,{once:true});
const cv=$('c');
const dragAt=e=>GIRA?[e.clientY,-e.clientX]:[e.clientX,e.clientY];
cv.addEventListener('pointerdown',e=>{if(state==='menu'){drag=dragAt(e);cv.setPointerCapture(e.pointerId)}});
cv.addEventListener('pointermove',e=>{if(!drag)return;const q_=dragAt(e);yaw+=(q_[0]-drag[0])*.012;pitch=Math.max(.06,Math.min(1.2,pitch+(q_[1]-drag[1])*.005));drag=q_});
for(const n of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,()=>drag=null);
function hold(id,k){const b=$(id),set=v=>e=>{e.preventDefault();if(v)b.setPointerCapture(e.pointerId);keys[k]=v;b.classList.toggle('on',!!v)};
 b.addEventListener('pointerdown',set(1));for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,set(0))}
hold('gas','g');hold('brk','b');hold('turbo','t');
const st=$('steer');let sid=null;
function steerAt(e){const r=st.getBoundingClientRect(),left=GIRA?e.clientY<r.top+r.height/2:e.clientX<r.left+r.width/2;keys.l=+left;keys.r=+!left;$('izq').classList.toggle('on',left);$('der').classList.toggle('on',!left)}
st.addEventListener('pointerdown',e=>{e.preventDefault();sid=e.pointerId;st.setPointerCapture(sid);steerAt(e)});
st.addEventListener('pointermove',e=>{if(e.pointerId===sid)steerAt(e)});
for(const n of['pointerup','pointercancel','lostpointercapture'])st.addEventListener(n,e=>{if(e.pointerId!==sid)return;sid=null;keys.l=keys.r=0;$('izq').classList.remove('on');$('der').classList.remove('on')});
addEventListener('contextmenu',e=>e.preventDefault());
const MAP={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'g',ArrowDown:'b',' ':'t'};
for(const[ev,v]of[['keydown',1],['keyup',0]])addEventListener(ev,e=>{const k=MAP[e.key];if(REP.on)return;if(v&&!e.repeat&&(e.key==='c'||e.key==='C')&&state==='race'&&!demo)$('cam').click();if(k&&state==='race'){keys[k]=v;e.preventDefault()}});

function soundStep(dt){
 let near=1e9;for(const q of(standSet?standSet.spots:[]))near=Math.min(near,q.p.distanceTo(me.position));
 const ok=SND.step(dt,{p,on:FX.on,gas:keys.g,boost:p.boost,brake:keys.b,wait:count>.6,go:t<4,t:performance.now()/1000,rain:WX.snow?0:WX.rk,snow:race.track===3,pit:!!pit,lat:Math.abs(K[idx(p.d)])*p.v*p.v*(Math.abs(p.steer)>.4?1.35:.7),stand:near,hype,cars:others(),me:me.position,h:camH});
 if(rgain)rgain.gain.value=WX.rk>.5&&!WX.snow&&!ok?.12:0;return ok;
}
let last=0,slow=0,frames=0,calm=0,waitUp=3;
function autoScale(ms){
 slow+=ms;if(++frames<45)return;const a=slow/45,s=FX.scale,b=FX.base,au=cfg.gfx==='auto',min=b*(au&&FX.level!=='low'?.86:.62);slow=frames=0;
 if(a>20.5){if(calm<0)waitUp=Math.min(40,waitUp*2);calm=0;if(s>min+.01)FX.setScale(Math.max(min,s*Math.max(.8,Math.sqrt(17/a))));else if(a>23.5&&au&&FX.level!=='low'){FX.setLevel(FX.level==='high'?'med':'low');cfg.al=[FX.level,Date.now()];save();setDpr();size()}}
 else if(a<17.6&&s<b){if(++calm>=waitUp){FX.setScale(Math.min(b,s*1.07));calm=-3}}else if(calm<0)calm++;
}
// presentación: tres tomas de cine antes del semáforo (se salta con un toque)
let intro=null;const IN_=[2.1,2.0,1.9],inEnd=()=>{if(!intro)return;intro=null;document.body.classList.remove('intro');cam.near=.3;cam.up.set(0,1,0);FX.lost()};
addEventListener('pointerdown',()=>{if(intro&&intro.t>.35)inEnd()});addEventListener('keydown',()=>{if(intro&&intro.t>.35)inEnd()});
function introStep(dt){
 const I=intro;I.t+=dt;let k=I.t,i=0;while(i<3&&k>IN_[i])k-=IN_[i++];if(i>2||state!=='race')return inEnd();
 scene3d(dt);if(i!==I.i){I.i=i;FX.lost();if(!i)sfx('cheer')}k/=IN_[i];const q=k*k*(3-2*k),mix=(a,b)=>a+(b-a)*q,tall=cam.aspect<1,O=I.o,V=(d,x,y)=>{place(O,d,x);return new T.Vector3(O.position.x,y,O.position.z)};
 let a,b,f;const s=p.x>0?-1:1,F0=cars.reduce((m,c)=>c.d>m.d?c:m,p);
 if(i===0){a=V(p.d+mix(3.7,5.4),p.x+s*mix(3.2,2.4),mix(.36,.66));b=V(p.d+mix(1,-.8),p.x,.62);f=mix(36,42)}
 else if(i===1){a=V(F0.d+mix(8.6,6.4),F0.x+(F0.x>0?-1:1)*mix(3.6,2.4),mix(.62,1.15));b=V(F0.d-6,F0.x*.4,.95);f=mix(44,38)}
 else{a=V(p.d-mix(4.4,tall?7.4:6.3),p.x+s*mix(2.6,0),mix(.5,tall?2.35:1.95));b=V(p.d+mix(3,9),p.x,mix(.7,tall?1.05:1.15));f=tall?48:57}
 if(tall&&i===0){a=V(p.d+mix(5.6,7),p.x+s*mix(2.6,1.7),mix(.5,.8));b=V(p.d,p.x,.75)}
 if(tall&&i===1){a=V(F0.d+mix(10,8),F0.x*mix(.1,.35),mix(.8,1.25));b=V(F0.d-4,F0.x*.62,1)}
 if(tall&&i===2)a=V(p.d-mix(6,7.4),p.x+s*mix(1.5,0),mix(.8,2.35));
 if(tall)f=Math.min(80,2*Math.atan(Math.tan(f*Math.PI/360)*1.45)*180/Math.PI);
 cam.up.set(0,1,0);cam.near=.15;cam.position.copy(a);cam.lookAt(b);cam.fov=f;cam.updateProjectionMatrix();soundStep(dt);
 FX.draw(world,cam,{dt,me,h:camH,d:p.d,cars:[me,...others().map(c=>c.m)],drops});
}
function loop(now){
 // resolución dinámica: baja un poco si el teléfono no alcanza y vuelve a subir cuando puede
 if(last&&now-last<250)autoScale(now-last);
 requestAnimationFrame(loop);
 const dt=Math.min(.04,(now-last)/1000||0);last=now;
 if(state==='race'){
  if(intro)return introStep(dt);
  if(REP.on){REP.step(dt);if(!REP.on)return}else{if(demo)stepDemo(dt);update(dt);if(state!=='race'||REP.on)return;REP.rec(dt)}
  if(pit&&PIT.sc){PIT.step(dt);hud();soundStep(dt);return}
  if(race.mode==='online'){syncOnline(dt);if(now-sent>100){sent=now;announce({d:Math.round(p.d*10)/10,x:Math.round(p.x*10)/10,v:Math.round(p.v),su:cfg.pil.suit,st:cfg.pil.stripe,c:cfg.main,rid:race.rid})}}
  scene3d(dt);demo||REP.on?$('big').textContent='':hud();
  const real=soundStep(dt);if(engine){const gear=p.v/13%1;engine.frequency.value=55+p.v*1.3+(p.v>2?gear*70:0)+(p.boost?60:0);egain.gain.value=real&&FX.on.eng?0:.05+(keys.g?.03:0)}
  FX.draw(world,cam,{dt,me,h:camH,d:p.d,cars:[me,...others().map(c=>c.m)],drops});
 }else{
  if(state==='load')return;
  if(state==='scene'){if(scene_)animate(dt,now);return}
  const solo=solo_();if(!drag&&!solo)yaw+=dt*(view==='home'?.12:.25);if(gman.human&&gman.visible)gman.human.act(dt,now/1000,{pose:solo?'':'hips',smile:.35,talk:peek&&solo,speak:peek&&solo});
  if(solo){const d=(peek?1.35:3.1)*(cam.aspect<.8?1.35:1);cam.position.set(Math.sin(yaw)*d,1.62+pitch*.8,Math.cos(yaw)*d);cam.lookAt(0,peek?1.6:1.42,0);FX.draw(garage,cam,{dt,floor:[floor,plat]});return}
  const dist=cam.aspect<1?Math.min(17,7.2/cam.aspect):11;
  cam.position.set(Math.sin(yaw)*Math.cos(pitch)*dist,Math.sin(pitch)*dist+.6,Math.cos(yaw)*Math.cos(pitch)*dist);
  cam.lookAt(.4,.7,0);FX.draw(garage,cam,{dt,floor:[floor,plat]});
 }
}
// arranque: la portada aparece cuando el auto y tu piloto ya están listos
(async()=>{
 state='load';refreshFx();size();panel();requestAnimationFrame(loop);LOAD.step(.1);
 await LOAD.most([CAR.ready,PEOPLE.need(myFace(),D[ME]),document.fonts&&document.fonts.ready],20000,.1,.85);await LOAD.paint();
 state='menu';bodyOn=FX.on.body;rebuild();fakes();size();panel();LOAD.step(.95);await LOAD.paint();await LOAD.hide(700);
 if(!CAR.ok)CAR.ready.then(()=>{if(state==='menu')rebuild();else if(me){bodyOn=null;swapCars()}});
 setTimeout(STANDS.preload,600);
})();
