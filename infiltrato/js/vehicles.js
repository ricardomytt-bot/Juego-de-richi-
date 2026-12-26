// Vehículos: carrocerías por secciones, física arcade y daños.
import {THREE,Geo,clamp,lerp,ss,damp,angd,U,canvasTex} from './core.js';
import {collide,groundH,isWater} from './world.js';
const cr=(P,t)=>{ // interpolación suave de tabla [[t,...vals]]
  if(t<=P[0][0])return P[0].slice(1);for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];if(t<=b[0]){const u=ss(0,1,(t-a[0])/(b[0]-a[0]))*.6+(t-a[0])/(b[0]-a[0])*.4;return a.slice(1).map((v,k)=>lerp(v,b[k+1],u))}}return P[P.length-1].slice(1)};
export const SPEC={
  utilitario:{n:'Topino 500',L:3.0,W:.68,wb:.95,tr:.56,r:.27,max:27,acc:6.5,grip:7,price:4000,seat:[.27,.02,-.02],
    d:[[-1,.52,.50],[-.93,.70,.60],[-.7,.82,.66],[-.3,.86,.68],[.35,.84,.68],[.68,.80,.65],[.9,.72,.58],[1,.52,.48]],c:[-.80,-.42,.12,.46,.80,1.34,.62]},
  berlina:{n:'Aurelia Berlina',L:4.35,W:.82,wb:1.28,tr:.68,r:.31,max:38,acc:8.5,grip:8,price:12000,seat:[.36,.05,.02],
    d:[[-1,.55,.66],[-.96,.80,.76],[-.8,.89,.81],[-.35,.90,.82],[.3,.88,.82],[.62,.84,.80],[.9,.76,.75],[1,.52,.66]],c:[-.60,-.36,.08,.38,.86,1.38,.68]},
  deportivo:{n:'Saetta GT',L:4.2,W:.86,wb:1.22,tr:.72,r:.32,max:52,acc:13,grip:10,price:38000,seat:[.36,-.12,-.05],
    d:[[-1,.52,.70],[-.95,.76,.80],[-.7,.84,.86],[-.3,.79,.85],[.2,.76,.83],[.62,.74,.84],[.88,.60,.78],[1,.40,.66]],c:[-.80,-.20,-.02,.30,.74,1.16,.62]},
  furgon:{n:'Furgoncino',L:4.1,W:.84,wb:1.2,tr:.70,r:.31,max:27,acc:5.5,grip:7,price:7000,seat:[.36,.18,1.05],
    d:[[-1,.80,.80],[-.97,1.0,.84],[-.5,1.02,.84],[.4,1.02,.84],[.8,1.0,.84],[.95,.88,.80],[1,.55,.72]],c:[-.99,-.95,.66,.93,.98,1.86,.78]}};
const mats=()=>{if(mats.m)return mats.m;return mats.m={trim:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.25}),glass:new THREE.MeshStandardMaterial({color:0x070b0d,roughness:.05,metalness:0,transparent:true,opacity:.70,envMapIntensity:.8}),
  wheel:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.35}),head:new THREE.MeshStandardMaterial({color:0xf5efe0,roughness:.1,emissive:0xfff0cf,emissiveIntensity:.1}),tail:new THREE.MeshStandardMaterial({color:0x8a1512,roughness:.2,emissive:0xff1a0c,emissiveIntensity:.12}),
  blue:new THREE.MeshStandardMaterial({color:0x2a50d8,emissive:0x2a5cff,emissiveIntensity:.3,roughness:.2}),chrome:new THREE.MeshStandardMaterial({color:0xd8d8d6,roughness:.13,metalness:1,envMapIntensity:1.3}),seat:new THREE.MeshStandardMaterial({color:0x5a3520,roughness:.75})}};
export {mats as carMats};
const paints={};export const paint=c=>paints[c]||(paints[c]=new THREE.MeshPhysicalMaterial({color:c,roughness:.36,metalness:.25,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1.15}));
const wheelGeo={};function wheel(r){if(wheelGeo[r])return wheelGeo[r];const g=new Geo();const w=.085;g.m.makeRotationZ(-Math.PI/2);g.nm.getNormalMatrix(g.m);g.color('#141414').lathe([[r*.66,-w],[r*.93,-w],[r,-w*.7],[r,w*.7],[r*.93,w],[r*.66,w]],26);g.color('#b9b9b6').lathe([[r*.66,w],[r*.62,w*.75],[r*.55,w*.45],[r*.2,w*.62],[r*.17,w*.95],[.001,w*1.0]],22).color('#55565a').lathe([[.001,-w*.4],[r*.66,-w*.4]],16);g.color('#1c1c1e');for(let k=0;k<8;k++){const a=k/8*6.283;const m=g.m.clone(),nm=g.nm.clone();g.m.multiply(new THREE.Matrix4().makeTranslation(Math.sin(a)*r*.42,w*.545,Math.cos(a)*r*.42));g.lathe([[r*.075,0],[.001,.004]],8);g.m=m;g.nm=nm}return wheelGeo[r]=g.build()}
const geos={};
function build(type){if(geos[type])return geos[type];const s=SPEC[type],h=s.L/2,out={};
  const yb=.17+(s.r-.27)*.5,sec=(a,w,y0,y1,e,f)=>{const c=Math.cos(a),q=Math.sin(a);return[w*Math.sign(c)*Math.abs(c)**e,y0+(y1-y0)*q**f]};
  const body=(z,a,off=0)=>{const [t,w]=cr(s.d,z),end=1-ss(.93,1,Math.abs(z))*.35,p=sec(a,w+off,yb+(1-end)*.25,t+off,.24,.42);const cham=1-ss(.45,1,(p[1]-yb)/(t-yb))*.045-ss(.35,0,(p[1]-yb)/(t-yb))*.05;return[p[0]*cham,p[1],z*h]};
  const g=new Geo();g.surf((u,v)=>{const z=-1+2*u,zz=Math.sign(z)*(1-(1-Math.abs(z))**1.25);return body(zz,v*Math.PI)},72,40,1,true);
  {const k=[];for(let i=0;i<g.i.length;i+=3){let x=0,y=0,z=0;for(let q=0;q<3;q++){const o=g.i[i+q]*3;x+=g.p[o]/3;y+=g.p[o+1]/3;z+=g.p[o+2]/3}const w=Math.min(Math.abs(z-s.wb),Math.abs(z+s.wb));if(Math.abs(x)>s.W*.6&&Math.hypot(w,y-s.r)<s.r+.055)continue;k.push(g.i[i],g.i[i+1],g.i[i+2])}g.i=k}
  // tapas delantera y trasera
  for(const e of[-1,1]){const c=[0,(yb+cr(s.d,e)[0])/2+.05,e*h*1.0];g.surf((u,v)=>{const p=body(e,v*Math.PI);return[lerp(c[0],p[0],u),lerp(c[1],p[1],u),e*h+e*.035*(1-u*u)]},4,24,1,e>0)}
  // aletas
  for(const z of[-s.wb,s.wb])for(const x of[-1,1]){const W=cr(s.d,z/h)[1];g.surf((u,v)=>{const a=-.12+u*(Math.PI+.24),R=s.r+.045+Math.sin(v*Math.PI)*.028;return[x*(W*.955+Math.sin(v*Math.PI)*.045-.03+v*.02),s.r+Math.sin(a)*R,z+Math.cos(a)*(R+(v-.5)*.05)]},18,4,1,x>0)}
  const [z0,zr0,zr1,z1,by,ry,rw]=s.c,bw=cr(s.d,0)[1]*.93;
  const cab=(u,a,off=0)=>{const z=lerp(z0,z1,u),k=Math.min(ss(z0,zr0+.06,z),1-ss(zr1-.05,z1,z)),kk=k**.8,w=lerp(bw,rw,kk*.92),y=by-.04+(ry-by+.04)*kk+.0,p=sec(a,w+off,by-.05,Math.max(by-.04,y)+off,.30,.5);const lean=ss(by,ry,p[1]);return[p[0]*(1-lean*(1-rw/bw)*.35),p[1],z*h]};
  const gl=new Geo();gl.surf((u,v)=>cab(u,v*Math.PI),30,22,1,true);
  // techo y montantes en color
  const uz=z=>(z-z0)/(z1-z0);g.surf((u,v)=>cab(lerp(uz(zr0)-.03,uz(zr1)+.045,u),lerp(.21,.79,v)*Math.PI,.012),12,18,1,true);
  const pil=(ua,ub,w)=>{for(const x of[0,1])g.surf((u,v)=>{const a=lerp(.02,.30,u);return cab(lerp(ua,ub,u)+(v-.5)*w,(x?1-a:a)*Math.PI,.013)},8,2,1,!!x===true?false:true)};
  pil(uz(z1)-.03,uz(zr1)+.02,.05);pil(uz(z0)+.03,uz(zr0)+.0,.12);pil(uz((zr0+zr1)/2-.02),uz((zr0+zr1)/2-.02),.045);if(type=='furgon'){g.surf((u,v)=>cab(lerp(.02,.55,u),v*Math.PI,.012),14,22,1,true)}
  out.paint=g.build();out.glass=gl.build();
  // detalles
  const t=new Geo().color('#0c0c0d');for(const z of[-s.wb,s.wb])for(const x of[-1,1]){const W=cr(s.d,z/h)[1];t.at(x*(W*.62),s.r,z,x>0?Math.PI/2:-Math.PI/2);t.surf((u,v)=>{const a=-.1+v*(Math.PI+.2);return[Math.cos(a)*(s.r+.12)*u,Math.sin(a)*(s.r+.12)*u,.002]},1,18,1,true);t.at()}
  t.color('#0d0d0e').cbox(0,yb+.02,0,s.W*1.7,.07,s.L*.9);
  // juntas de puertas y manillas
  const zd=[type=='furgon'?.35:(zr0+zr1)/2*1.0-.16*(type=='berlina'?1:.9),type=='furgon'?.80:zr1+.16].map(z=>z);if(type=='berlina')zd.splice(1,0,(zr0+zr1)/2+.05);t.color('#101011');for(const z of zd)for(const x of[0,1])t.surf((u,v)=>{const a=lerp(.10,.36,u);return body(z+(v-.5)*.006,(x?1-a:a)*Math.PI,.003)},8,1,1,!x);
  out.trim=t;const c=new Geo();for(const x of[-1,1]){const W=cr(s.d,.1)[1];c.cbox(x*(W*.985),by-.09,zd[zd.length-2]*h+.18+(zd.length>2?0:0),.02,.018,.13);c.at(x*(W+.06),by+.06,(zr1+.17)*h).lathe([[.001,-.05],[.055,-.03],[.06,.03],[.001,.05]],10).at().rod([x*(W-.06),by-.02,(zr1+.17)*h],[x*(W+.05),by+.04,(zr1+.17)*h],.012,4)}
  // parachoques, parrilla, moldura
  for(const e of[-1,1]){const [,w]=cr(s.d,e*.97);c.surf((u,v)=>{const a=(u-.5)*2,b=v*6.283,zc=e*(h+.075-Math.abs(a)**3*.16);return[a*(w+.05),.36+Math.sin(b)*.045,zc+Math.cos(b)*.03]},14,8,1,e<0,true)}
  if(type!='utilitario'){for(let k=0;k<7;k++)c.cbox(0,.45+k*.028,h+.035,.52-Math.abs(k-3)*.02,.009,.02);t.color('#0a0a0b').cbox(0,.535,h+.018,.56,.22,.025)}else c.cbox(0,.6,h*.985,.2,.02,.03);
  // matrícula
  t.color('#e9e7de').cbox(0,.50,-h-.04,.42,.10,.012);t.color('#1b2a5a').cbox(-.19,.50,-h-.047,.04,.10,.004);t.color('#1a1a1a');for(let k=0;k<7;k++)t.cbox(-.13+k*.052,.50,-h-.048,.028,.055,.004);
  // interior
  t.color('#4a2c1c');for(const x of[-1,1]){t.cbox(x*s.seat[0],.46+s.seat[1],s.seat[2]-.05,.44,.14,.46).cbox(x*s.seat[0],.72+s.seat[1],s.seat[2]-.32,.44,.5,.12)}if(type=='berlina'||type=='utilitario')t.cbox(0,.5,s.seat[2]-.95,1.05,.45,.14);t.color('#17120e').cbox(0,by-.10,zr1*h+.32,s.W*1.6,.16,.22);
  out.chrome=c.build();const q=new THREE.TorusGeometry(.18,.014,6,20);q.rotateX(-.35);q.translate(s.seat[0],by-.02,s.seat[2]+.48);out.sw=q;out.trim=t.build();
  const hl=new Geo(),tl=new Geo(),fw=cr(s.d,.93),bw2=cr(s.d,-.95);for(const x of[-1,1]){const rx=type=='deportivo'?.10:.095;hl.m.makeRotationX(Math.PI/2);hl.m.setPosition(x*(fw[1]-.17),type=='furgon'?.72:fw[0]-.13,h-(type=='utilitario'?.10:.045));hl.nm.getNormalMatrix(hl.m);hl.lathe([[rx,-.05],[rx,.0],[rx*.8,.04],[.001,.06]],18);tl.at().cbox(x*(bw2[1]-.14),bw2[0]-.16,-h+.005,.13,type=='berlina'?.10:.17,.10)}
  out.head=hl.build();out.tail=tl.build();return geos[type]=out}
let vg;function vespaGeo(){if(vg)return vg;const g=new Geo(),el=(x,y,z,a,b,c,ex=1)=>g.at(x,y,z).surf((u,v)=>{const p=u*Math.PI,q=v*6.283;return[Math.sin(p)*Math.cos(q)*a,Math.cos(p)*b,Math.sin(p)*Math.sin(q)*c]},12,16,1,false,true).at();
  el(0,.52,-.42,.20,.22,.42);el(.16,.42,-.48,.13,.17,.30);el(-.16,.42,-.48,.13,.17,.30);g.surf((u,v)=>{const y=lerp(.28,.98,u),a=(v-.5)*2.1;return[Math.sin(a)*(.30-.06*u),y,.40+u*-.06+Math.cos(a)*.10-.02]},10,12,1,false);g.surf((u,v)=>{const y=lerp(.28,.98,u),a=(v-.5)*2.1;return[Math.sin(a)*(.295-.06*u),y,.385+u*-.06+Math.cos(a)*.10-.02]},10,12,1,true);g.box(-.17,.17,.24,.29,-.25,.45,1,'nsewtb');el(0,.42,.62,.12,.17,.28);el(0,1.03,.30,.13,.09,.16);
  const t=new Geo().color('#141414');t.color('#3a2015').at(0,.77,-.34).surf((u,v)=>{const p=u*Math.PI,q=v*6.283;return[Math.sin(p)*Math.cos(q)*.17,Math.cos(p)*.07,Math.sin(p)*Math.sin(q)*.40]},8,14,1,false,true).at();t.color('#222').rod([.13,1.05,.28],[.36,1.07,.20],.02,6).rod([-.13,1.05,.28],[-.36,1.07,.20],.02,6);t.color('#8d8d8b').rod([0,.95,.36],[0,.25,.60],.03,6).rod([.26,1.08,.24],[.30,1.28,.22],.008,4);t.color('#c9c9c6').at(.31,1.32,.22).lathe([[.001,-.02],[.05,-.01],[.05,.01],[.001,.02]],10).at();t.color('#e9e7de').cbox(0,.42,-.87,.2,.14,.01);
  const h=new Geo();h.m.makeRotationX(Math.PI/2);h.m.setPosition(0,1.04,.42);h.nm.getNormalMatrix(h.m);h.lathe([[.075,-.03],[.07,.02],[.001,.045]],14);const b=new Geo();b.cbox(0,.58,-.84,.10,.07,.05);return vg={paint:g.build(),trim:t.build(),head:h.build(),tail:b.build()}}
SPEC.vespa={n:'Vespina',L:1.75,W:.34,wb:.62,r:.21,max:25,acc:8,grip:9,price:1500,seat:[0,0,-.28],bike:true};
let id=0;
export class Vehicle{
  constructor(scene,type,color,x,z,yaw,police){this.id=++id;this.scene=scene;this.type=type;this.s=SPEC[type];this.color=color;this.police=police;this.pos=new THREE.Vector3(x,groundH(x,z),z);this.yaw=yaw;this.v=0;this.lat=0;this.st=0;this.hp=100;this.driver=null;this.ai=null;this.roll=0;this.pitch=0;this.spin=0;
    const g=this.root=new THREE.Group(),m=mats();this.body=new THREE.Group();g.add(this.body);const add=(ge,mt,sh)=>{const q=new THREE.Mesh(ge,mt);q.castShadow=!!sh;q.receiveShadow=true;this.body.add(q);return q};
    if(this.s.bike){const G=vespaGeo();add(G.paint,paint(color),1);add(G.trim,m.trim,1);add(G.head,m.head);this.tl=add(G.tail,m.tail);this.wh=[-this.s.wb,this.s.wb].map(z=>{const w=new THREE.Group(),q=new THREE.Mesh(wheel(this.s.r),m.wheel);q.castShadow=true;w.position.set(0,this.s.r,z);w.add(q);g.add(w);w.f=z>0;return w})}
    else{const G=build(type);add(G.paint,paint(color),1);add(G.trim,m.trim,1);add(G.chrome,m.chrome);add(G.sw,m.trim);add(G.head,m.head);this.tl=add(G.tail,m.tail);add(G.glass,m.glass,0).renderOrder=2;
      this.wh=[];for(const z of[-this.s.wb,this.s.wb])for(const x of[-1,1]){const w=new THREE.Group(),q=new THREE.Mesh(wheel(this.s.r),m.wheel);q.castShadow=true;if(x<0)w.scale.x=-1;w.position.set(x*this.s.tr,this.s.r,z);w.add(q);g.add(w);w.f=z>0;this.wh.push(w)}
      if(police){const p=new Geo();const y=this.s.c[5]+.02;p.color('#e8e8e4').cbox(0,y+.02,-.2,1.0,.03,.24);for(const x of[-1,1])p.color('#c4161c').cbox(x*(this.s.W*.992),.60,0,.012,.10,this.s.L*.60),p.color('#f2f2ee').cbox(x*(this.s.W*.997),.60,.1,.012,.05,1.3);add(p.build(),m.trim);this.sir=[-1,1].map(x=>{const q=new THREE.Mesh(new THREE.CylinderGeometry(.08,.10,.13,12),new THREE.MeshStandardMaterial({color:0x2246c8,emissive:0x2a5cff,emissiveIntensity:.2,roughness:.2}));q.position.set(x*.36,y+.09,-.2);this.body.add(q);return q})}}
    scene.add(g);this.sync(0)}
  get cs(){return this._cs||(this._cs=this.s.bike?[[0,.42]]:[[-this.s.L*.31,this.s.W+.02],[0,this.s.W+.02],[this.s.L*.31,this.s.W+.02]])}
  get r(){return this.s.L*.5}
  fwd(o=new THREE.Vector3){return o.set(Math.sin(this.yaw),0,Math.cos(this.yaw))}
  drive(dt,thr,steer,hand){const s=this.s,hv=clamp(this.hp/60,.35,1);let a=0;const v=this.v;
    if(thr>0)a=v<-.5?20*thr:s.acc*thr*(1-Math.max(0,v)/(s.max*hv));else if(thr<0)a=v>.5?22*thr:s.acc*.7*thr*(1+Math.min(0,v)/9);a-=v*.045+Math.sign(v)*Math.min(Math.abs(v),.7)*(thr?0:1.8);
    const sl=(groundH(this.pos.x+Math.sin(this.yaw),this.pos.z+Math.cos(this.yaw))-groundH(this.pos.x-Math.sin(this.yaw),this.pos.z-Math.cos(this.yaw)))/2;if(Math.abs(sl)>.04)a-=sl*5;
    if(hand)a-=Math.sign(v)*Math.min(Math.abs(v)*4,8);this.v+=a*dt;this.brk=thr<0&&v>.5||hand;
    this.st=damp(this.st,steer,hand?9:7,dt);const lim=lerp(.62,.085,ss(3,s.max*.95,Math.abs(v)));const w=this.v*Math.tan(this.st*lim)/(s.wb*2)*(hand?1.35:1);this.yaw+=w*dt;
    // deriva lateral
    const gr=hand?1.6:s.grip;this.lat+=-w*this.v*dt*(hand?.62:.20);this.lat*=Math.exp(-gr*dt);this.lat=clamp(this.lat,-12,12);this.w=w;
    this.roll=damp(this.roll,clamp(w*this.v*(s.bike?.075:-.0065),s.bike?-.6:-.08,s.bike?.6:.08),6,dt);this.pitch=damp(this.pitch,clamp(-a*.0045,-.05,.05),6,dt);
    this.move(dt)}
  coast(dt){if(Math.abs(this.v)<.02&&Math.abs(this.lat)<.02){this.v=0;return}this.drive(dt,0,0,true)}
  move(dt){const c=Math.cos(this.yaw),s=Math.sin(this.yaw);this.pos.x+=(s*this.v+c*this.lat)*dt;this.pos.z+=(c*this.v-s*this.lat)*dt;this.hit=0;
    for(const [o,r] of this.cs){const p={x:this.pos.x+s*o,z:this.pos.z+c*o},x=p.x,z=p.z,n=collide(p,r,this.pos.y,.5);if(n){this.pos.x+=p.x-x;this.pos.z+=p.z-z;const vx=s*this.v+c*this.lat,vz=c*this.v-s*this.lat,vn=vx*n.x+vz*n.z;if(vn<0){this.hit=Math.max(this.hit,-vn);const bx=vx-n.x*vn*1.18,bz=vz-n.z*vn*1.18;this.v=bx*s+bz*c;this.lat=(bx*c-bz*s)*.7;if(-vn>3)this.v*=.82;const cr=(n.x*c-n.z*s)*Math.sign(o||1);this.yaw+=cr*Math.min(.05,-vn*.006)}}}
    if(this.hit>5){this.hp=Math.max(8,this.hp-this.hit*.55)}}
  sync(dt){const p=this.pos,s=Math.sin(this.yaw),c=Math.cos(this.yaw),b=this.s.wb,h1=groundH(p.x+s*b,p.z+c*b),h0=groundH(p.x-s*b,p.z-c*b);const y=(h0+h1)/2;p.y=dt?(Math.abs(p.y-y)>3?y:damp(p.y,y,14,dt)):y;const gp=-Math.atan2(h1-h0,2*b);this.gp=dt?damp(this.gp||0,gp,10,dt):gp;
    let gr=0;if(!this.s.bike){const w=this.s.tr,hl=groundH(p.x+c*w,p.z-s*w),hr=groundH(p.x-c*w,p.z+s*w);gr=Math.atan2(hl-hr,2*w)}this.gr=dt?damp(this.gr||0,gr,10,dt):gr;
    this.root.position.copy(p);this.root.rotation.set(this.gp,this.yaw,this.gr,'YXZ');this.body.rotation.set(this.pitch,0,this.s.bike?-this.roll:this.roll);if(this.s.bike&&!this.driver)this.body.rotation.z=.12;
    this.spin+=this.v*dt/this.s.r;for(const w of this.wh){w.rotation.y=w.f?this.st*.5:0;if(this.s.bike)w.rotation.z=this.body.rotation.z;w.children[0].rotation.x=this.spin}
    if(this.sir){const t=U.time.value*7,on=this.chase;this.sir[0].material.emissiveIntensity=on?(Math.sin(t)>0?9:.1):.15;this.sir[1].material.emissiveIntensity=on?(Math.sin(t)<0?9:.1):.15}}
  seatPos(o){const S=this.s.seat;o.set(S[0],0,S[2]).applyAxisAngle(THREE.Object3D.DEFAULT_UP,this.yaw).add(this.pos);return o}
  dispose(){this.scene.remove(this.root)}
}
