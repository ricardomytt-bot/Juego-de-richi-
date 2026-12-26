// Porto Sant'Elmo: terreno, calles, edificios, monumentos y colisiones.
import {THREE,Geo,T,U,Q,pbr,std,canvasTex,clamp,lerp,ss,fbm,noise,rng} from './core.js';
export const X=[-205,-130,-60,20,90,150,205],Z=[-150,-85,-15,60,150],HW=4.3,SWK=2.7;
export const V={x:60,z:-335},RU={x:-290,z:-45};
export const P={ // lugares
  piazza:{x:-20,z:-30},duomo:{x:-20,z:-52},porto:{x:140,z:186},villa:{x:60,z:-296},despacho:{x:78,z:-352},ruinas:{x:-290,z:-45},faro:{x:-202,z:232},mercado:{x:-95,z:22},
  bar:{x:55,z:73.5},comisaria:{x:177,z:-77.5},jardin:{x:120,z:22},garaje:{x:-167,z:-77.5},armeria:{x:-95,z:-77.5},sastre:{x:-38,z:-7.5},caffe:{x:-2,z:-7.5},playa:{x:-262,z:150},almacen:{x:182,z:178}};
export const boxes=[],circles=[],lamps=[],parkSpots=[],signsPos=[];
export const quayZ=x=>x<70?172:218;
const inCity=(x,z)=>x>-214&&x<214&&z>-160&&z<quayZ(x);
export const onPier=(x,z)=>x>-206&&x<-198&&z>=170&&z<242;
function Hraw(x,z){
  const qz=quayZ(x),dx=Math.max(-214-x,x-214,0),dz=Math.max(-160-z,0),d=Math.hypot(dx,dz);
  if(dx===0&&z>=-160&&z<=150)return -.25;
  const coast=ss(128,172,z);
  if(dx===0&&z>150)return z<qz+1?-.6:-9;
  let h=ss(0,70,d)*(fbm(x*.011+3,z*.011)*13-2.5)+ss(0,14,d)*.3-.25;
  const hd=Math.hypot(x-V.x,z-V.z),k=1-ss(52,172,hd);h=lerp(h,27,k);
  const rd=Math.hypot(x-RU.x,z-RU.z);h=lerp(1.1,h,ss(30,62,rd));
  const mx=Math.max(ss(330,560,Math.abs(x))*Math.abs(1),ss(400,640,-z));h+=mx*(60+150*fbm(x*.006,z*.006+5));
  h=lerp(h,1.2+fbm(x*.03,z*.03)*.8,ss(105,140,z)*(1-mx));h=lerp(h,-8,ss(160,215,z));
  return h}
// malla de terreno (también fuente de alturas)
const GS=5,GX0=-640,GZ0=-720,GNX=257,GNZ=217,HM=new Float32Array(GNX*GNZ);
export function terrainH(x,z){const fx=clamp((x-GX0)/GS,0,GNX-1.001),fz=clamp((z-GZ0)/GS,0,GNZ-1.001),i=fx|0,j=fz|0,u=fx-i,v=fz-j,a=HM[j*GNX+i],b=HM[j*GNX+i+1],c=HM[(j+1)*GNX+i],d=HM[(j+1)*GNX+i+1];
  return u+v<1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v)}
export function slabAt(x,z){if(z>150+HW)return z<quayZ(x)&&x>-230&&x<214;for(let i=0;i<6;i++)if(x>X[i]+HW&&x<X[i+1]-HW){for(let j=0;j<4;j++)if(z>Z[j]+HW&&z<Z[j+1]-HW)return true}return false}
export const inTown=(x,z)=>x>-212&&x<212&&z>-157&&z<quayZ(x);
export function groundH(x,z){if(onPier(x,z))return .14;if(inTown(x,z))return slabAt(x,z)?.14:0;
  if(x>=-230&&x<-212&&z>154&&z<172)return .14;return Math.max(terrainH(x,z),roadH(x,z))}
const isWater=(x,z)=>groundH(x,z)<-.9;export {isWater};
// caminos rurales
const mk=p=>new THREE.CatmullRomCurve3(p.map(q=>new THREE.Vector3(q[0],0,q[1])),false,'catmullrom',.5);
export const paths=[{c:mk([[20,-150],[20,-172],[8,-196],[-22,-222],[-30,-250],[-6,-276],[34,-286],[60,-292]]),w:3.8},{c:mk([[-205,-15],[-224,-16],[-245,-30],[-268,-44]]),w:3.4}];
for(const p of paths)p.pts=p.c.getSpacedPoints(60);
const roadH=()=>-99;
export const addBox=(x0,x1,z0,z1,h=9,y=-1,tag)=>{const b={x0,x1,z0,z1,h,y,tag};boxes.push(b);return b};
export const addCirc=(x,z,r,h=4)=>circles.push({x,z,r,h});
// rejilla espacial
const cell=new Map(),CS=20,key=(i,j)=>i*4096+j;
export function buildGrid(){cell.clear();const put=(i,j,k,o)=>{const q=key(i+100,j+100);let c=cell.get(q);if(!c)cell.set(q,c={b:[],c:[]});c[k].push(o)};
  for(const b of boxes)for(let i=Math.floor(b.x0/CS);i<=Math.floor(b.x1/CS);i++)for(let j=Math.floor(b.z0/CS);j<=Math.floor(b.z1/CS);j++)put(i,j,'b',b);
  for(const c of circles)put(Math.floor(c.x/CS),Math.floor(c.z/CS),'c',c)}
export function collide(p,r,y=0,step=.45){ // empuja p={x,z}; devuelve normal de impacto
  let hit=null;const i0=Math.floor((p.x-r-2)/CS),i1=Math.floor((p.x+r+2)/CS),j0=Math.floor((p.z-r-2)/CS),j1=Math.floor((p.z+r+2)/CS);
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const c=cell.get(key(i+100,j+100));if(!c)continue;
    for(const b of c.b){if(y+step>b.h||y+1.6<b.y)continue;const cx=clamp(p.x,b.x0,b.x1),cz=clamp(p.z,b.z0,b.z1);let dx=p.x-cx,dz=p.z-cz,d=dx*dx+dz*dz;if(d>=r*r)continue;
      if(d<1e-9){const l=[p.x-b.x0,b.x1-p.x,p.z-b.z0,b.z1-p.z],m=l.indexOf(Math.min(...l));if(m==0){p.x=b.x0-r;hit={x:-1,z:0}}else if(m==1){p.x=b.x1+r;hit={x:1,z:0}}else if(m==2){p.z=b.z0-r;hit={x:0,z:-1}}else{p.z=b.z1+r;hit={x:0,z:1}}}
      else{d=Math.sqrt(d);p.x=cx+dx/d*r;p.z=cz+dz/d*r;hit={x:dx/d,z:dz/d}}}
    for(const b of c.c){if(y+step>b.h)continue;const dx=p.x-b.x,dz=p.z-b.z,R=r+b.r,d=Math.hypot(dx,dz);if(d<R&&d>1e-4){p.x=b.x+dx/d*R;p.z=b.z+dz/d*R;hit={x:dx/d,z:dz/d}}}}
  return hit}
export function ray(o,d,max){ // rayo 3D contra cajas; devuelve distancia
  let best=max;for(const b of boxes){let t0=0,t1=best;for(const [q,e,lo,hi] of[[o.x,d.x,b.x0,b.x1],[o.z,d.z,b.z0,b.z1],[o.y,d.y,b.y,b.h]]){if(Math.abs(e)<1e-7){if(q<lo||q>hi){t1=-1;break}}else{let a=(lo-q)/e,c=(hi-q)/e;if(a>c)[a,c]=[c,a];if(a>t0)t0=a;if(c<t1)t1=c;if(t0>t1)break}}if(t0<=t1&&t0<best&&t1>=0)best=t0}
  return best}
const _d={x:0,y:0,z:0};
export function los(a,b,ya=1.5,yb=1.4){const dx=b.x-a.x,dy=(b.y||0)+yb-(a.y||0)-ya,dz=b.z-a.z,l=Math.hypot(dx,dy,dz)||1;_d.x=dx/l;_d.y=dy/l;_d.z=dz/l;return ray({x:a.x,y:(a.y||0)+ya,z:a.z},_d,l)>=l-.01}

// ============ construcción ============
export let M={};export const anim=[];export const lampMats=[];
export function buildWorld(scene){
  const R=rng(1957);
  M={plaster:pbr('plaster',{wall:1}),stone:pbr('stone',{wall:1}),brick:pbr('brick',{wall:1}),roof:pbr('roof',{mat:{envMapIntensity:.6}}),cobble:pbr('cobble',{rough:'roughnessFactor*=mix(.72,1.05,dn);',n:1.1}),paving:pbr('paving'),grass:pbr('grass',{code:'diffuseColor.rgb*=mix(vec3(1.12,1.02,.8),vec3(.8,.95,.75),vn(vWp.xz*.02));float fd=length(vWp-cameraPosition);diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(map,vMapUv*.037).rgb*vColor*dn*1.05,smoothstep(35.,170.,fd)*.85);'}),dirt:pbr('dirt'),
    paint:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6}),slat:new THREE.MeshStandardMaterial({map:T.slat,normalMap:T.slatN,roughness:.62}),
    iron:std(0x17181a,.45,.6),glass:std(0x1a2226,.06,.0,{envMapIntensity:1.6}),lit:std(0x2a2620,.12,0,{emissive:0xffb35c,emissiveIntensity:0}),shopw:null,wood:std(0x4a2c18,.55),
    leaf:new THREE.MeshStandardMaterial({map:T.leaf,alphaTest:.45,side:THREE.DoubleSide,roughness:.85,vertexColors:true}),bulb:std(0x776a55,.4,0,{emissive:0xffbf73,emissiveIntensity:0}),cloth:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,side:THREE.DoubleSide})};
  const sway=s=>{s.uniforms.uT=U.time;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;').replace('#include <begin_vertex>',`#include <begin_vertex>
    float sw=uT*1.3+position.x*.7+position.y*.5;
    #ifdef USE_INSTANCING
    sw+=instanceMatrix[3].x*.3+instanceMatrix[3].z*.2;
    #endif
    transformed.x+=sin(sw)*.012*max(position.y,0.);transformed.z+=cos(sw*.8)*.01*max(position.y,0.);`)};
  M.leaf.onBeforeCompile=sway;
  // ---- terreno
  for(let j=0;j<GNZ;j++)for(let i=0;i<GNX;i++)HM[j*GNX+i]=Hraw(GX0+i*GS,GZ0+j*GS);
  {const g=new THREE.BufferGeometry(),p=[],u=[],c=[],ix=[];
    for(let j=0;j<GNZ;j++)for(let i=0;i<GNX;i++){const x=GX0+i*GS,z=GZ0+j*GS,h=HM[j*GNX+i];p.push(x,h,z);u.push(x/4,z/4);const s=ss(118,142,z)*ss(-3,.5,h+2)||0,far=ss(20,110,h),n=.85+.3*noise(x*.05,z*.05);c.push(lerp(lerp(n,1.9,s),n*.62,far),lerp(lerp(n,1.75,s),n*.72,far),lerp(lerp(n,2.9,s),n*.72,far))}
    for(let j=0;j<GNZ-1;j++)for(let i=0;i<GNX-1;i++){const a=j*GNX+i,x=GX0+i*GS,z=GZ0+j*GS;if(x>-205&&x<200&&z>-150&&z<160)continue;if(z>250)continue;ix.push(a,a+GNX,a+1,a+1,a+GNX,a+GNX+1)}
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();
    const m=new THREE.Mesh(g,M.grass);m.receiveShadow=true;scene.add(m)}
  // ---- calzada, muelles y caminos
  {const g=new Geo();g.quad([-212,0,157.3],[212,0,157.3],[212,0,-157],[-212,0,-157],5);scene.add(g.mesh(M.cobble,false));
   const q=new Geo();const qr=(x0,x1,z0,z1)=>q.box(x0,x1,-7,.14,z0,z1,3.2,'nsewt');qr(-230,70,154.3,172);qr(70,214,154.3,218);qr(-206,-198,172,242);scene.add(q.mesh(M.paving,false));
   const s=new Geo();s.box(-230,69.4,.14,.46,171.4,172,2,'nsewt').box(70,214,.14,.46,217.4,218,2,'nsewt').box(69.4,70,.14,.46,172,218,2,'nsewt').box(-206,-205.5,.14,.9,172,242,2).box(-198.5,-198,.14,.9,172,242,2);scene.add(s.mesh(M.stone));
   addBox(-230,-206,171.4,172,.46);addBox(-198,69.4,171.4,172,.46);addBox(70,214,217.4,218,.46);addBox(69.4,70,172,218,.46);addBox(-206.6,-205.5,172,242,3);addBox(-198.5,-197.6,172,242,3);addBox(-206,-198,242,243,3);
   for(const p of paths){const g=new Geo(),N=150,pt=p.c.getSpacedPoints(N);let pr=null;for(let i=0;i<=N;i++){const a=pt[Math.max(0,i-1)],b=pt[Math.min(N,i+1)],tx=b.x-a.x,tz=b.z-a.z,l=Math.hypot(tx,tz),nx=tz/l,nz=-tx/l,row=[];for(let k=0;k<=8;k++){const o=(k/8*2-1)*p.w,x=pt[i].x+nx*o,z=pt[i].z+nz*o,e=(k==0||k==8)?-.12:.09;const h=inTown(x,z)?.012:Math.max(terrainH(x,z),-.05)+e;row.push(g.v(x,h,z,0,1,0,o/3,i*.5))}if(pr)for(let k=0;k<8;k++)g.i.push(pr[k],row[k],row[k+1],pr[k],row[k+1],pr[k+1]);pr=row}
     const geo=g.build();geo.computeVertexNormals();if(geo.attributes.normal.getY(20)<0){const a=geo.index.array;for(let i=0;i<a.length;i+=3){const t=a[i];a[i]=a[i+1];a[i+1]=t}geo.computeVertexNormals()}const m=new THREE.Mesh(geo,M.dirt);m.receiveShadow=true;scene.add(m)}
   // pasos de cebra
   const zb=new Geo().color(0xb9b4a8);for(let i=1;i<6;i++)for(let j=1;j<4;j++){if((i+j)%2)continue;for(let k=-3;k<=3;k++){zb.quad([X[i]+HW+.3,.015,Z[j]+k*1.1+.3],[X[i]+HW+2.6,.015,Z[j]+k*1.1+.3],[X[i]+HW+2.6,.015,Z[j]+k*1.1-.3],[X[i]+HW+.3,.015,Z[j]+k*1.1-.3]);zb.quad([X[i]+k*1.1-.3,.015,Z[j]+HW+2.6],[X[i]+k*1.1+.3,.015,Z[j]+HW+2.6],[X[i]+k*1.1+.3,.015,Z[j]+HW+.3],[X[i]+k*1.1-.3,.015,Z[j]+HW+.3])}}scene.add(zb.mesh(M.paint,false))}
  // ---- plantillas instanciables (fachada mira a +z)
  const tpl={};
  {let g=new Geo().color(0xffffff);const w=.56,h=1.75;g.box(-w-.15,-w,-.02,h+.16,0,.09,1.6,'swet').box(w,w+.15,-.02,h+.16,0,.09,1.6,'swet').box(-w,w,h,h+.16,0,.09,1.6,'sb').box(-w-.25,w+.25,-.14,0,0,.2,1.6,'nsewtb').box(-w-.2,w+.2,h+.16,h+.25,0,.17,1.6,'sewtb');tpl.frame=[g.build(),'stone'];
   g=new Geo().color(0xe8e2d2);for(const x of[-.52,-.03,.03,.52])g.box(x-.035,x+.035,0,h,.01,.05,1,'sew');for(const y of[.03,.6,1.2,1.72])g.box(-.55,.55,y-.03,y+.03,.01,.045,1,'stb');tpl.mull=[g.build(),'paint'];
   g=new Geo();g.quad([-.56,0,.015],[.56,0,.015],[.56,h,.015],[-.56,h,.015]);tpl.glass=[g.build(),'glass'];tpl.lit=[g.build(),'lit'];
   const sh=(x0,x1,z=.1)=>{g.quad([x0,-.02,z+.04],[x1,-.02,z+.04],[x1,h+.04,z+.04],[x0,h+.04,z+.04],1,[0,0,.5,0,.5,1.25,0,1.25]);g.box(x0,x1,-.02,h+.04,z-.01,z+.04,4,'ewtb')};
   g=new Geo();sh(-1.3,-.72);sh(.72,1.3);tpl.shutO=[g.build(),'slat'];g=new Geo();sh(-.57,-.01,.05);sh(.01,.57,.05);tpl.shutC=[g.build(),'slat'];
   g=new Geo().color(0xffffff);g.box(-1.35,1.35,-.16,0,0,.95,1.6,'sewtb').box(-1.1,-.9,-.5,-.16,0,.6,1.6,'sewb').box(.9,1.1,-.5,-.16,0,.6,1.6,'sewb');tpl.balS=[g.build(),'stone'];
   g=new Geo();for(let i=0;i<=16;i++){const x=-1.3+i*.1625;g.box(x-.011,x+.011,0,.95,.89,.912,1,'nsew')}for(const s of[-1.3,1.3])for(let i=0;i<5;i++)g.box(s-.011,s+.011,0,.95,.05+i*.19,.072+i*.19,1,'nsew');g.box(-1.32,1.32,.95,.99,.87,.93,1,'nsewtb').box(-1.32,-1.28,.95,.99,0,.9,1,'nsewtb').box(1.28,1.32,.95,.99,0,.9,1,'nsewtb');tpl.balI=[g.build(),'iron'];
   g=new Geo().color(0xffffff);g.box(-1.05,-.8,0,3.1,0,.14,1.6,'swet').box(.8,1.05,0,3.1,0,.14,1.6,'swet').box(-1.15,1.15,3.1,3.4,0,.2,1.6,'sewtb').box(-1.0,1.0,0,.14,0,.35,1.6,'sewt');tpl.doorF=[g.build(),'stone'];
   g=new Geo();g.box(-.8,.8,.14,3.1,0,.03,1,'s');for(const x of[-.42,.42])for(const [a,b] of[[.4,1.2],[1.4,2.1],[2.25,2.95]])g.box(x-.27,x+.27,a,b,.03,.07,1,'sewtb');g.cbox(0,1.6,.05,.03,2.9,.06);tpl.door=[g.build(),'wood'];
   g=new Geo().color(0xffffff);g.box(-1.5,-1.25,0,2.9,0,.12,1.6,'swet').box(1.25,1.5,0,2.9,0,.12,1.6,'swet').box(-1.5,1.5,2.9,3.55,0,.14,1.6,'sewtb').box(-1.25,1.25,0,.45,0,.08,1.6,'st');tpl.shopF=[g.build(),'stone'];
   g=new Geo();g.quad([-1.25,.45,.03],[1.25,.45,.03],[1.25,2.9,.03],[-1.25,2.9,.03],1,[0,0,1,0,1,1,0,1]);tpl.shopG=[g.build(),'shopw'];
   g=new Geo();for(const x of[-1.22,-.42,.42,1.22])g.box(x-.03,x+.03,.45,2.9,.02,.09,1,'sew');g.box(-1.25,1.25,2.3,2.36,.02,.09,1,'stb');tpl.shopM=[g.build(),'wood'];
   g=new Geo();for(let i=0;i<10;i++){const x0=-1.6+i*.32,x1=x0+.32;g.color(i%2?0xf2ead8:0xffffff);if(!(i%2))g.col=[1,1,1];g.quad([x0,2.55,1.35],[x1,2.55,1.35],[x1,3.0,.1],[x0,3.0,.1]);g.quad([x0,2.33,1.36],[x1,2.33,1.36],[x1,2.55,1.35],[x0,2.55,1.35])}tpl.awn=[g.build(),'cloth']}
  {const r=rng(5),sw=canvasTex(512,512,c=>{const g=c.createLinearGradient(0,0,0,512);g.addColorStop(0,'#6b4a2a');g.addColorStop(.5,'#3b2817');g.addColorStop(1,'#1d140d');c.fillStyle=g;c.fillRect(0,0,512,512);const l=c.createRadialGradient(256,90,10,256,120,330);l.addColorStop(0,'rgba(255,214,140,.75)');l.addColorStop(1,'rgba(255,170,80,0)');c.fillStyle=l;c.fillRect(0,0,512,512);
      for(let k=0;k<4;k++){const y=175+k*92;c.fillStyle='#24170d';c.fillRect(20,y,472,9);for(let x=26;x<470;){const w=14+r()*26,h=26+r()*44;c.fillStyle=['#a4442c','#c79b4a','#e3d3ab','#5e6f45','#7c2f2a','#37505c','#d9c08a'][r()*7|0];if(r()<.5){c.beginPath();c.ellipse(x+w/2,y-h/2,w/2,h/2,0,0,7);c.fill()}else c.fillRect(x,y-h,w,h);c.fillStyle='rgba(0,0,0,.28)';c.fillRect(x+w*.62,y-h,w*.38,h);x+=w+5+r()*10}}});M.shopw=new THREE.MeshStandardMaterial({map:sw,roughness:.1,envMapIntensity:1.2,emissive:0xffd9a0,emissiveMap:sw,emissiveIntensity:.25})}
  const chunks=new Map(),CK=140;
  const chunk=(x,z)=>{const k=Math.floor((x+220)/CK)+','+Math.floor((z+160)/90);let c=chunks.get(k);if(!c)chunks.set(k,c={g:{},i:{},x:(Math.floor((x+220)/CK)+.5)*CK-220,z:(Math.floor((z+160)/90)+.5)*90-160});return c};
  const G=(x,z,m)=>{const c=chunk(x,z);return c.g[m]||(c.g[m]=new Geo())};
  const I=(name,x,y,z,ry,col,s=1)=>{const c=chunk(x,z);(c.i[name]||(c.i[name]=[])).push([x,y,z,ry,col,s])};
  const PAL=['#dca35c','#d08a58','#d9a08a','#ecd9b4','#e6c17c','#c9775a','#efe4cf','#d8b48c','#cf9a72','#e3b7a0','#d6c79f','#e2a86a'],SH=['#2f4a38','#3c5a44','#5b3a26','#6b4a30','#3a4f5c','#28382f','#7a7466'],AW=['#8f1f22','#1f4a37','#24405e','#b0762a','#7a2030'];
  const NAMES=['TRATTORIA','PANIFICIO','FARMACIA','TABACCHI','GELATERIA','BARBIERE','LIBRERIA','ENOTECA','PESCHERIA','ALIMENTARI','CAFFÈ','PASTICCERIA','OREFICE','MACELLERIA','FIORI','PIZZERIA'];
  const special=['BAR DA NINO','ARMERIA','SARTORIA','AUTORIMESSA','CARABINIERI','CAFFÈ DUOMO','',''];
  const st=canvasTex(1024,1024,(c,w,h)=>{const L=[...NAMES,...special];c.textAlign='center';c.textBaseline='middle';L.forEach((n,i)=>{const x=(i%4)*256,y=Math.floor(i/4)*128,k=i>=16?(['#5a1417','#1c1c1e','#20352c','#22303f','#0e1a3a','#3a2416'][i-16]||'#333'):['#4a1a18','#213a2e','#eee4cc','#1e2f44','#e9dcc0','#3b2a1c'][i%6];c.fillStyle=k;c.fillRect(x,y,256,128);c.strokeStyle=k[1]=='e'?'#5a4630':'#c9a86a';c.lineWidth=3;c.strokeRect(x+8,y+36,240,56);c.fillStyle=k[1]=='e'?'#3a2a1c':'#ecd9ae';let f=40;c.font=`600 ${f}px Georgia,serif`;while(c.measureText(n).width>222)c.font=`600 ${--f}px Georgia,serif`;c.fillText(n,x+128,y+66)})});
  M.sign=new THREE.MeshStandardMaterial({map:st,roughness:.5,emissive:0xffffff,emissiveMap:st,emissiveIntensity:0});
  const sign=(id,x,y,z,ry,w=2.5)=>{const g=G(x,z,'sign').at(x,y,z,ry),u=(id%4)/4,v=1-Math.floor(id/4)/8,e=.03;const hh=w*.25;g.quad([-w/2,0,e+.12],[w/2,0,e+.12],[w/2,hh,e+.12],[-w/2,hh,e+.12],1,[u+.012,v-.095,u+.238,v-.095,u+.238,v-.032,u+.012,v-.032]);G(x,z,'paint').color(0x2a221c).at(x,y,z,ry).box(-w/2-.04,w/2+.04,-.04,hh+.04,0,e+.11,1,'sewtb').at();g.at()};
  // fachada: origen esquina izq. mirando la pared, u = dirección, L largo
  function facade(cx,cz,ry,L,floors,opt){
    const n=Math.max(1,Math.floor((L-1.2)/3)),sp=L/n,c=Math.cos(ry),s=Math.sin(ry),at=o=>[cx+c*o,cz-s*o],shc=opt.sh;
    for(let k=0;k<n;k++){const o=(k+.5)*sp-L/2,[x,z]=at(o);
      const r=R();const forced=opt.shop!=null&&k==Math.floor(n/2);
      if(forced||(opt.shops&&r<.5&&n>1)){I('shopF',x,.14,z,ry);I('shopG',x,.14,z,ry);I('shopM',x,.14,z,ry);const id=forced?opt.shop:Math.floor(R()*16);sign(id,x,3.13,z,ry,2.7);if(forced?opt.shop!=20:R()<.7)I('awn',x,.02,z,ry,AW[forced?opt.shop%5:Math.floor(R()*5)])}
      else if(k==(opt.dk??0)||r<.6){I('doorF',x,.14,z,ry);I('door',x,.14,z,ry,['#6a4128','#38513f','#55301c','#2f3f4c'][Math.floor(R()*4)])}
      else win(x,1.5,z,ry,shc,.25);
      for(let f=0;f<floors;f++){const y=4.75+f*3.35;if(R()<.03)continue;const bal=(f==0&&R()<.42)||R()<.1;win(x,bal?y-.45:y,z,ry,shc,.3,bal);if(bal){I('balS',x,y-.45,z,ry);I('balI',x,y-.45,z,ry);if(R()<.55)flowers(x,y-.45,z,ry)}}}
  }
  function win(x,y,z,ry,shc,closed,bal){I('frame',x,y,z,ry);if(R()<closed*.55){I('shutC',x,y,z,ry,shc)}else{I('shutO',x,y,z,ry,shc);I('mull',x,y,z,ry);I(R()<.36?'lit':'glass',x,y,z,ry)}}
  const leafUV=(k)=>[[0,.5],[.5,.5],[0,0],[.5,0]][k];
  function card(g,x,y,z,s,k,nx,ny,nz,a,b,c0){const e=new THREE.Euler(a,b,R()*6),A=new THREE.Vector3(s,0,0).applyEuler(e),B=new THREE.Vector3(0,s,0).applyEuler(e),[u,v]=leafUV(k),h=.5;g.col=[c0,c0,c0];const q=(p,r,uu,vv)=>g.v(x+A.x*p+B.x*r,y+A.y*p+B.y*r,z+A.z*p+B.z*r,nx,ny,nz,u+uu*h,v+vv*h),i=[q(-1,-1,0,0),q(1,-1,1,0),q(1,1,1,1),q(-1,1,0,1)];g.i.push(i[0],i[1],i[2],i[0],i[2],i[3])}
  function flowers(x,y,z,ry){const g=G(x,z,'leaf');const c=Math.cos(ry),s=Math.sin(ry);for(let i=0;i<7;i++){const o=R()*2.2-1.1,d=.8+R()*.25,yy=y+.35-R()*.5;card(g,x+c*o+s*d,yy,z-s*o+c*d,.28+R()*.14,R()<.6?3:2,s,.5,c,R()-.5,ry+R()-.5,.8+R()*.4)}}
  function building(x0,x1,z0,z1,fl,ex,o={}){
    const col=o.col||PAL[Math.floor(R()*PAL.length)],sh=SH[Math.floor(R()*SH.length)],h=.14+4.1+fl*3.35+.5,cx=(x0+x1)/2,cz=(z0+z1)/2,g=G(cx,cz,'plaster').color(col);
    g.box(x0,x1,0,h,z0,z1,4.5,'nsew');addBox(x0,x1,z0,z1,h+1.5);
    const s=G(cx,cz,'stone').color(0xf2e8d8),e=.09;
    s.box(x0-e,x1+e,0,.95,z0-e,z1+e,2.6,'nsewt').box(x0-.07,x1+.07,4.0,4.2,z0-.07,z1+.07,2.6,'nsewtb').box(x0-.14,x1+.14,h-.42,h-.2,z0-.14,z1+.14,2.6,'nsewtb').box(x0-.3,x1+.3,h-.2,h,z0-.3,z1+.3,2.6,'nsewtb');
    const r=G(cx,cz,'roof').color(R()<.3?0xe0c8b8:0xffffff),v=.42,X0=x0-v,X1=x1+v,Z0=z0-v,Z1=z1+v,w=Math.min(X1-X0,Z1-Z0)/2,rh=w*.36,y=h,m=2.2;
    if(X1-X0>Z1-Z0){const a=X0+w,b=X1-w;r.quad([X0,y,Z1],[X1,y,Z1],[b,y+rh,cz],[a,y+rh,cz],m,uvs(X0,X1,a,b,w,rh,m));r.quad([X1,y,Z0],[X0,y,Z0],[a,y+rh,cz],[b,y+rh,cz],m,uvs(X0,X1,a,b,w,rh,m));tri(r,[X0,y,Z0],[X0,y,Z1],[a,y+rh,cz],w,rh,m);tri(r,[X1,y,Z1],[X1,y,Z0],[b,y+rh,cz],w,rh,m)}
    else{const a=Z0+w,b=Z1-w;r.quad([X1,y,Z1],[X1,y,Z0],[cx,y+rh,a],[cx,y+rh,b],m,uvs(Z0,Z1,a,b,w,rh,m));r.quad([X0,y,Z0],[X0,y,Z1],[cx,y+rh,b],[cx,y+rh,a],m,uvs(Z0,Z1,a,b,w,rh,m));tri(r,[X1,y,Z0],[X0,y,Z0],[cx,y+rh,a],w,rh,m);tri(r,[X0,y,Z1],[X1,y,Z1],[cx,y+rh,b],w,rh,m)}
    if(R()<.8){const px=lerp(x0,x1,.3+R()*.4),pz=lerp(z0,z1,.25+R()*.5);G(cx,cz,'brick').color(0xffffff).box(px-.4,px+.4,h,h+rh+1,pz-.3,pz+.3,1.5);G(cx,cz,'roof').color(0xffffff).box(px-.5,px+.5,h+rh+1,h+rh+1.12,pz-.4,pz+.4,2,'nsewtb')}
    const op={shops:o.shops??true,sh};
    if(ex.includes('s'))facade(cx,z1,0,x1-x0,fl,{...op,shop:o.shop});
    if(ex.includes('n'))facade(cx,z0,Math.PI,x1-x0,fl,op);
    if(ex.includes('e'))facade(x1,cz,Math.PI/2,z1-z0,fl,{...op,shop:ex=='e'?o.shop:null});
    if(ex.includes('w'))facade(x0,cz,-Math.PI/2,z1-z0,fl,{...op,shop:ex=='w'?o.shop:null});
    return h}
  const uvs=(a,b,c,d,w,rh,m)=>{const l=Math.hypot(w,rh);return[a/m,0,b/m,0,d/m,l/m,c/m,l/m]};
  function tri(g,a,b,c,w,rh,m){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),C=new THREE.Vector3(...c),n=B.clone().sub(A).cross(C.clone().sub(A)).normalize(),L=A.distanceTo(B)/m,l=Math.hypot(w,rh)/m;const i=[g.v(...a,n.x,n.y,n.z,0,0),g.v(...b,n.x,n.y,n.z,L,0),g.v(...c,n.x,n.y,n.z,L/2,l)];g.i.push(...i)}
  // ---- manzanas
  const SP={'2,1':'piazza','4,2':'park','1,2':'market'},
    fixed=[[3,3,'n',55,16],[1,0,'s',-95,17],[2,2,'n',-38,18],[0,0,'s',-167,19],[5,0,'s',177,20],[2,2,'n',-2,21]]; // rótulos especiales
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){
    const x0=X[i]+HW,x1=X[i+1]-HW,z0=Z[j]+HW,z1=Z[j+1]-HW,t=SP[i+','+j],cx=(x0+x1)/2,cz=(z0+z1)/2;
    G(cx,cz,'paving').color(t=='piazza'?0xf4ead8:0xd8d2c8).box(x0+.25,x1-.25,-.1,.14,z0+.25,z1-.25,t=='piazza'?4.6:3.4,'t');
    G(cx,cz,'stone').color(0xcfc8bc).box(x0,x1,-.1,.14,z0,z0+.25,2,'nt').box(x0,x1,-.1,.14,z1-.25,z1,2,'st').box(x0,x0+.25,-.1,.14,z0,z1,2,'wt').box(x1-.25,x1,-.1,.14,z0,z1,2,'et');
    for(let a=x0+8;a<x1-4;a+=26)for(const z of[z0+.8,z1-.8])lamp(a,z);
    for(let a=z0+16;a<z1-8;a+=28)for(const x of[x0+.8,x1-.8])lamp(x,a);
    if(t=='piazza'){piazza(cx,cz,x0,x1,z0,z1);continue}
    if(t=='park'){park(x0,x1,z0,z1);continue}
    const bx0=x0+SWK,bx1=x1-SWK,bz0=z0+SWK,bz1=z1-SWK;
    if(t=='market'){row(bx0,bx1,bz1-12,bz1,'x','s','n',i,j);market(bx0,bx1,bz0,bz1-14);continue}
    const mid=(bx0+bx1)/2,al=2.5,subs=bx1-bx0>40?[[bx0,mid-al],[mid+al,bx1]]:[[bx0,bx1]];
    // callejón transversal
    const cut=R()<.6?lerp(bz0,bz1,.42+R()*.16):null,zs=cut?[[bz0,cut-2],[cut+2,bz1]]:[[bz0,bz1]];
    for(const [a,b] of subs)for(const [c,d] of zs)sub(a,b,c,d,i,j);
    if(subs.length>1)for(let z=bz0+8;z<bz1-6;z+=11+R()*9)laundry(mid,5+R()*4,z,al);
    // bancos, macetas y sitios de aparcamiento
    if(j<3)parkSpots.push({x:x0+14+R()*10,z:z1+1.0,yaw:-Math.PI/2});if(R()<.8)parkSpots.push({x:x1+1.0,z:z0+14+R()*14,yaw:0});
  }
  function sub(x0,x1,z0,z1,i,j){ // hilera norte y sur + laterales
    const d=Math.min(11,(z1-z0)/2);const f=(sd,x,zz)=>{const q=fixed.find(k=>k[0]==i&&k[1]==j&&k[2]==sd&&k[3]>=x[0]&&k[3]<=x[1]);return q?q[4]:null};
    const w=x1-x0,ns=w>17?2:1;
    for(let k=0;k<ns;k++){const a=x0+w/ns*k,b=x0+w/ns*(k+1),ex=(k==0?'w':'')+(k==ns-1?'e':'');
      const atN=Math.abs(z0-(Z[j]+HW+SWK))<.1,atS=Math.abs(z1-(Z[j+1]-HW-SWK))<.1;
      const sn=atN?f('n',[a,b]):null,ssn=atS?f('s',[a,b]):null;
      bld(a,b,z0,z0+d,'n'+ex,sn,'n');bld(a,b,z1-d,z1,'s'+ex,ssn,'s')}
    const m=z1-z0-2*d;if(m>7){const n=Math.max(1,Math.round(m/13));for(let k=0;k<n;k++){const a=z0+d+m/n*k,b=a+m/n;bld(x0,x0+w/2,a,b,'w',null);bld(x0+w/2,x1,a,b,'e',null)}}
    else if(m>.5)G(x0,z0,'plaster').color('#cdb491').box(x0+.5,x1-.5,0,5,z0+d,z1-d,4.5,'nsewt'),addBox(x0+.5,x1-.5,z0+d,z1-d,5)}
  function bld(x0,x1,z0,z1,ex,shop,side){const fl=shop!=null?2:2+Math.floor(R()*3.2);
    if(shop!=null){ // garantiza el rótulo en su sitio
      const cx=(x0+x1)/2;building(x0,x1,z0,z1,fl,ex.replace(side,''),{});facade(cx,side=='s'?z1:z0,side=='s'?0:Math.PI,x1-x0,fl,{shops:false,sh:SH[0],shop});signsPos.push({id:shop,x:cx,z:side=='s'?z1+1.6:z0-1.6})}
    else building(x0,x1,z0,z1,fl,ex)}
  function row(x0,x1,z0,z1,_,a,b,i,j){const n=4;for(let k=0;k<n;k++){const p=lerp(x0,x1,k/n),q=lerp(x0,x1,(k+1)/n);building(p,q,z0,z1,2+Math.floor(R()*2.5),a+b+(k==0?'w':'')+(k==n-1?'e':''))}}
  function laundry(x,y,z,w){const g=G(x,z,'cloth').at();G(x,z,'iron').at().rod([x-w,y+.05,z],[x+w,y+.05,z],.012,4);for(let k=0;k<5;k++){const a=x-w+.4+k*.85+R()*.1;if(R()<.2)continue;const l=.6+R()*.7,ww=.5+R()*.2;g.color(['#f3efe6','#e9e3d4','#b9452f','#3f6485','#e5c46a','#f7f4ee'][Math.floor(R()*6)]).surf((u,v)=>[a+u*ww,y-v*l,z+Math.sin(u*5+k)*.05*v+.1*v*v],4,4)}}
  function lamp(x,z){lamps.push({x,y:3.75,z});const g=G(x,z,'iron').at(x,.14,z);g.lathe([[.17,0],[.17,.12],[.1,.2],[.09,.7],[.05,.85],[.042,3.2],[.08,3.25],[.03,3.35],[.16,3.42]],8).lathe([[.25,3.86],[.05,4.08],[.02,4.2]],6);for(let k=0;k<6;k++){const a=k/6*6.283;g.rod([Math.sin(a)*.16,3.42,Math.cos(a)*.16],[Math.sin(a)*.23,3.86,Math.cos(a)*.23],.012,3)}g.at();G(x,z,'bulb').at(x,.14,z).lathe([[.14,3.44],[.2,3.84]],6).at();addCirc(x,z,.16)}
  // ---- árboles
  function tree(kind,x,z,s=1){const y=groundH(x,z),L=G(x,z,'leaf').at(),B=G(x,z,'bark').color(kind=='olive'?0x8d8270:0x6d5540);
    if(kind=='cyp'){const h=(8+R()*4)*s;B.at(x,y,z).lathe([[.16,-.3],[.11,1.2]],6).at();for(let i=0;i<54;i++){const t=(i+R())/54,r=(.95*Math.sin(Math.PI*Math.pow(1-t,.62)*.96+.08)+.05)*s,a=i*2.4,q=y+.5+t*h;card(L,x+Math.sin(a)*r*.62,q,z+Math.cos(a)*r*.62,.62+.35*(1-t),2,Math.sin(a),.35,Math.cos(a),R()*.5-.25,a+R()*.6,.62+.5*t)}addCirc(x,z,.4)}
    if(kind=='pine'){const h=(7+R()*2.5)*s,lx=(R()-.5)*1.2,lz=(R()-.5)*1.2;B.at();B.rod([x,y-.3,z],[x+lx*.4,y+h*.5,z+lz*.4],.23*s,8).rod([x+lx*.4,y+h*.5,z+lz*.4],[x+lx,y+h,z+lz],.17*s,7);for(let k=0;k<6;k++){const a=k*1.05;B.rod([x+lx*.8,y+h*.8,z+lz*.8],[x+lx+Math.sin(a)*2.2*s,y+h+.6,z+lz+Math.cos(a)*2.2*s],.07,5)}
      for(let i=0;i<72;i++){const a=i*2.4,r=Math.sqrt((i+.5)/72)*3.5*s,q=y+h+.9+(1-(r/(3.5*s))**2)*1.3*s+(R()-.5)*.7;const nx=Math.sin(a)*r/3.5,nz=Math.cos(a)*r/3.5;card(L,x+lx+Math.sin(a)*r,q,z+lz+Math.cos(a)*r,1.05*s,1,nx,.9,nz,-1.2+R()*.9,a,.55+.6*clamp((q-y-h)/2.4))}addCirc(x,z,.32)}
    if(kind=='olive'){const h=1.9*s;B.at();let px=x,pz=z;for(let k=0;k<4;k++){const nx=px+(R()-.5)*.35,nz=pz+(R()-.5)*.35;B.rod([px,y-.2+h*k/4,pz],[nx,y+h*(k+1)/4,nz],(.26-.03*k)*s,7);px=nx;pz=nz}for(let k=0;k<4;k++){const a=k*1.6+R();B.rod([px,y+h*.9,pz],[px+Math.sin(a)*1.1*s,y+h+1*s,pz+Math.cos(a)*1.1*s],.08*s,5)}
      for(let i=0;i<58;i++){const a=i*2.4,b=Math.acos(1-1.5*(i+.5)/58),r=1.75*s*(.75+R()*.35),nx=Math.sin(b)*Math.sin(a),ny=Math.cos(b),nz=Math.sin(b)*Math.cos(a);card(L,px+nx*r,y+h+1*s+ny*r*.8,pz+nz*r,.7*s,0,nx,ny*.8+.3,nz,R()*3,a,.6+.5*clamp(ny+.4))}addCirc(x,z,.35)}
    if(kind=='bush'){for(let i=0;i<12;i++){const a=i*2.4,r=.5*s;card(L,x+Math.sin(a)*r*R(),y+.35*s+R()*.4*s,z+Math.cos(a)*r*R(),.5*s,R()<.3?3:2,Math.sin(a),.7,Math.cos(a),R()-.5,a,.6+R()*.5)}}
  }
  function bench(x,z,ry){const g=G(x,z,'wood2').color(0x6a4a30).at(x,.14,z,ry);for(let k=0;k<4;k++)g.box(-.9,.9,.42,.46,-.2+k*.12,-.11+k*.12,1,'nsewtb');for(let k=0;k<3;k++)g.box(-.9,.9,.58+k*.13,.68+k*.13,-.26-k*.02,-.22-k*.02,1,'nsewtb');g.at();G(x,z,'iron').at(x,.14,z,ry).box(-.75,-.7,0,.95,-.25,-.2).box(.7,.75,0,.95,-.25,-.2).box(-.75,-.7,0,.42,.15,.2).box(.7,.75,0,.42,.15,.2).at();addCirc(x,z,.5,1)}
  function pot(x,z,k='bush'){G(x,z,'roof2').color(0xb8694a).at(x,groundH(x,z),z).lathe([[.22,0],[.34,.5],[.38,.5],[.38,.58],[.3,.58],[.28,.48],[.01,.48]],12).at();const y0=groundH(x,z);const L=G(x,z,'leaf').at();for(let i=0;i<9;i++){const a=i*2.4;card(L,x+Math.sin(a)*.18,y0+.8+R()*.35,z+Math.cos(a)*.18,.38,k=='rose'?3:2,Math.sin(a),.6,Math.cos(a),R()-.5,a,.8+R()*.3)}addCirc(x,z,.38,1)}
  function umbrella(x,z,c){const g=G(x,z,'cloth').at(x,.14,z);for(let k=0;k<8;k++){g.color(k%2?0xf4ecdc:c);g.lathe([[1.7,2.15],[1.72,2.28],[.05,2.85]],1,1,k/8*6.283,(k+1)/8*6.283)}g.at();G(x,z,'iron').at(x,.14,z).cyl(0,0,2.8,0,.03,6).cyl(0,0,.06,0,.3,10).cyl(0,.7,.74,0,.5,14).at();for(let k=0;k<3;k++){const a=k*2.09+.5,cx=x+Math.sin(a)*.95,cz=z+Math.cos(a)*.95;G(x,z,'wood2').color(0x8a5a34).at(cx,.14,cz,a+Math.PI).box(-.2,.2,.42,.46,-.2,.2,1,'nsewtb').box(-.2,.2,.46,.88,-.2,-.17,1,'nsewtb').box(-.2,-.17,0,.42,-.2,-.17).box(.17,.2,0,.42,-.2,-.17).box(-.2,-.17,0,.42,.17,.2).box(.17,.2,0,.42,.17,.2).at()}addCirc(x,z,.5,1)}
  function columnT(g,x,z,y0,h,r){g.at(x,y0,z).box(-r*1.4,r*1.4,0,.25,-r*1.4,r*1.4,2).lathe([[r*1.3,.25],[r*1.3,.4],[r,.55],[r*.86,h-.5],[r*1.15,h-.35],[r*1.25,h-.25]],14,2).box(-r*1.45,r*1.45,h-.25,h,-r*1.45,r*1.45,2,'nsewtb').at()}
  function piazza(cx,cz,x0,x1,z0,z1){
    const s=G(cx,cz,'stone').color(0xfbf3e4),r=G(cx,cz,'roof').color(0xffffff),b=G(cx,cz,'plaster').color('#ecdfc6'),cX=-20,bz=z0+2.5,fz=-50; // fachada en z=fz
    // naves
    b.box(cX-7,cX+7,0,17,bz+4,fz-1,5,'nsew').box(cX-13,cX-7,0,9.5,bz+6,fz-1.6,5,'nsw').box(cX+7,cX+13,0,9.5,bz+6,fz-1.6,5,'nse');
    r.quad([cX-7.5,17,fz],[cX-7.5,17,bz+3],[cX,20.4,bz+3],[cX,20.4,fz],2.2);r.quad([cX+7.5,17,bz+3],[cX+7.5,17,fz],[cX,20.4,fz],[cX,20.4,bz+3],2.2);r.quad([cX-13.5,9.4,fz-1],[cX-13.5,9.4,bz+5],[cX-7,12.4,bz+5],[cX-7,12.4,fz-1],2.2);r.quad([cX+13.5,9.4,bz+5],[cX+13.5,9.4,fz-1],[cX+7,12.4,fz-1],[cX+7,12.4,bz+5],2.2);tri(b,[cX+7,17,bz+4],[cX-7,17,bz+4],[cX,20.2,bz+4],7,3,5);
    addBox(cX-13,cX+13,bz+4,fz+.6,18);
    // fachada de travertino
    s.box(cX-13.2,cX+13.2,0,9.8,fz-1.6,fz,3,'nsewt').box(cX-7.6,cX+7.6,9.8,17,fz-1.2,fz,3,'nsewt').box(cX-13.6,cX+13.6,9.4,10.1,fz-1.7,fz+.45,3,'nsewtb').box(cX-8,cX+8,16.6,17.3,fz-1.3,fz+.45,3,'nsewtb').box(cX-13.6,cX+13.6,.14,1.2,fz-1.7,fz+.35,3,'nsewt');
    tri(s,[cX-8,17.3,fz+.1],[cX+8,17.3,fz+.1],[cX,20.8,fz+.1],8,3.5,3);for(const k of[-1,1]){s.quad(...(k<0?[[cX-8.2,17.2,fz+.45],[cX,20.9,fz+.45],[cX,20.9,fz-1.2],[cX-8.2,17.2,fz-1.2]]:[[cX,20.9,fz+.45],[cX+8.2,17.2,fz+.45],[cX+8.2,17.2,fz-1.2],[cX,20.9,fz-1.2]]),3)}
    for(const o of[-12.4,-7.2,-3.4,3.4,7.2,12.4]){columnT(s,cX+o,fz+.32,1.2,8.2,.42)}for(const o of[-6.8,-3.2,3.2,6.8])columnT(s,cX+o,fz+.25,10.1,6.5,.33);
    for(const o of[-5.2,5.2])for(const y of[2.2,11.2]){s.lathe;G(cx,cz,'dark').at(cX+o,y,fz+.02).box(-.75,.75,0,3.4,0,.04,1,'s').lathe([[.01,3.4],[.75,3.4]],1).at();s.at(cX+o,y,fz).box(-1,-.75,-.2,3.7,0,.25,2).box(.75,1,-.2,3.7,0,.25,2).box(-1.2,1.2,3.7,4,0,.35,2,'nsewtb').at()}
    // portón y rosetón
    G(cx,cz,'wood2').color(0x4a2a18).box(cX-1.5,cX+1.5,.5,5.2,fz,fz+.1,2);for(let k=0;k<8;k++)G(cx,cz,'wood2').color(0x5b351f).cbox(cX+(k%2?.72:-.72),1.15+Math.floor(k/2)*1.12,fz+.14,1.1,.9,.1,1);s.box(cX-2.1,cX-1.5,.14,5.6,fz,fz+.4,2).box(cX+1.5,cX+2.1,.14,5.6,fz,fz+.4,2).box(cX-2.5,cX+2.5,5.4,6,fz,fz+.6,2,'nsewtb');tri(s,[cX-2.6,6,fz+.55],[cX+2.6,6,fz+.55],[cX,7.3,fz+.55],2.6,1.3,2);
    {const g=G(cx,cz,'rose');g.quad([cX-1.9,11.4,fz+.06],[cX+1.9,11.4,fz+.06],[cX+1.9,15.2,fz+.06],[cX-1.9,15.2,fz+.06],1,[0,0,1,0,1,1,0,1])}
    for(let k=0;k<4;k++)s.box(cX-5-k*.45,cX+5+k*.45,.14-.02,.14+(4-k)*.1,fz+.4,fz+1.1+k*.45,2.5,'sewt');
    // cúpula
    const dz=bz+12;s.at(cX,0,dz).lathe([[6.3,15],[6.3,18.2],[6.6,18.3],[6.6,18.8],[5.9,18.9],[5.9,23],[6.5,23.2],[6.5,23.9]],16,3,0,6.283,true);for(let k=0;k<8;k++){const a=(k+.5)/8*6.283;const px=Math.sin(a)*6,pz=Math.cos(a)*6;G(cx,cz,'dark').at(cX+px,19.6,dz+pz,a).box(-.6,.6,0,2.6,-.1,.02,1,'s').at();s.at(cX+px,19.6,dz+pz,a).box(-.85,-.6,-.2,2.8,-.1,.18,2).box(.6,.85,-.2,2.8,-.1,.18,2).box(-1,1,2.8,3.05,-.1,.28,2,'nsewtb').at()}
    const dp=[];for(let k=0;k<=12;k++){const a=k/12*Math.PI/2;dp.push([6.2*Math.cos(a)+.02,23.9+7.2*Math.sin(a)])}r.at(cX,0,dz).lathe(dp,28,2.2).at();for(let k=0;k<8;k++){const a=k/8*6.283;for(let q=0;q<11;q++){const [r0,y0]=dp[q],[r1,y1]=dp[q+1];s.at().rod([cX+Math.sin(a)*r0,y0,dz+Math.cos(a)*r0],[cX+Math.sin(a)*r1,y1,dz+Math.cos(a)*r1],.17,5)}}
    s.at(cX,0,dz).lathe([[1.3,30.9],[1.3,31.4],[.95,31.5],[.95,33.6],[1.4,33.8],[1.3,34],[.05,35.6]],10,2).at();G(cx,cz,'gold').at(cX,0,dz).lathe([[.02,35.5],[.28,35.8],[.02,36.1]],10).box(-.05,.05,36,37.4,-.05,.05).box(-.4,.4,36.8,36.9,-.05,.05,1,'nsewtb').at();
    // campanario
    const kx=x0+11,kz=bz+9,k=G(kx,kz,'brick').color(0xf0d8c4);k.box(kx-3.2,kx+3.2,0,26,kz-3.2,kz+3.2,3,'nsew');addBox(kx-3.4,kx+3.4,kz-3.4,kz+3.4,40);const ks=G(kx,kz,'stone').color(0xf6ecda);for(const y of[0,8.6,17.2,25.6])ks.box(kx-3.5,kx+3.5,y,y+.6,kz-3.5,kz+3.5,2.5,'nsewtb');for(const a of[-2.7,2.7])for(const c of[-2.7,2.7])k.box(kx+a-.6,kx+a+.6,26,32,kz+c-.6,kz+c+.6,3);for(const c of[-1,1]){for(let d=0;d<4;d++){}}ks.box(kx-3.4,kx+3.4,31.4,32.6,kz-3.4,kz+3.4,2.5,'nsewtb');r.at();const ap=[kx,39.5,kz],q=3.7;tri(r,[kx-q,32.6,kz+q],[kx+q,32.6,kz+q],ap,q,7,2.2);tri(r,[kx+q,32.6,kz+q],[kx+q,32.6,kz-q],ap,q,7,2.2);tri(r,[kx+q,32.6,kz-q],[kx-q,32.6,kz-q],ap,q,7,2.2);tri(r,[kx-q,32.6,kz-q],[kx-q,32.6,kz+q],ap,q,7,2.2);
    G(kx,kz,'gold').at(kx,0,kz).lathe([[1.1,27.6],[.95,28.1],[.7,29],[.45,29.6],[.02,29.7]],16).at();for(const [a,n] of[[0,0],[Math.PI/2,1],[Math.PI,2],[-Math.PI/2,3]])for(const y of[4.5,12.5,20.5]){G(kx,kz,'dark').at(kx+Math.sin(a)*3.21,y,kz+Math.cos(a)*3.21,a).box(-.35,.35,0,2,0,.02,1,'s').at()}
    // fuente
    const fx=cX,fzz=-31;const f=G(fx,fzz,'stone').color(0xf4eee2);f.at(fx,.14,fzz).lathe([[5.6,0],[5.6,.18],[5.1,.18],[5.1,.36],[4.6,.36],[4.6,.95],[4.75,1.05],[4.3,1.05],[4.2,.4],[.1,.4]],8,2.5,0,6.283,true).lathe([[1.1,.4],[.8,1],[.5,1.4],[.42,2.2],[.6,2.5],[2.1,2.9],[2.2,3.1],[2.0,3.05],[.5,2.75],[.34,2.9],[.28,4],[.4,4.2],[1.15,4.5],[1.2,4.62],[1.05,4.6],[.25,4.4],[.2,5.1],[.34,5.4],[.05,5.8]],20,2).at();addCirc(fx,fzz,5.1,2);
    const w=new Geo().at(fx,0,fzz);w.lathe([[4.25,.98],[.01,.98]],24).lathe([[2,3.16],[.01,3.16]],20).lathe([[1.05,4.7],[.01,4.7]],14);const wm=w.mesh(std(0x2d5a60,.05,0,{normalMap:T.water,envMapIntensity:1.6}),false);scene.add(wm);
    jets(scene,fx,fzz);
    for(const [a,b,c] of[[-46,-24,0x8f1f22],[-41,-24,0x8f1f22],[-46,-29.5,0x8f1f22],[4,-24.5,0x24503a],[9,-24.5,0x24503a],[4,-30,0x24503a],[9,-30,0x24503a]])umbrella(a,b,c);
    for(let k=0;k<8;k++){const a=k/8*6.283;if(k%2)bench(fx+Math.sin(a)*8.5,fzz+Math.cos(a)*8.5,a+Math.PI);else pot(fx+Math.sin(a)*8.5,fzz+Math.cos(a)*8.5,'rose')}
    for(const x of[x0+5,x1-5])for(const z of[-46,-38])tree('cyp',x,z,.8);for(let k=0;k<4;k++)pot(cX-10+k*6.7,fz+3.2,'rose');
    string(x0+6,z1-4,x1-6,z1-4);string(x0+6,z1-14,x1-6,z1-14)}
  function string(xa,za,xb,zb){const g=G(xa,za,'iron').at(),b=G(xa,za,'bulb').at(),N=26;let p=null;for(const [x,z] of[[xa,za],[xb,zb],[(xa+xb)/2,(za+zb)/2]]){g.rod([x,.1,z],[x,6,z],.05,6);addCirc(x,z,.1)}for(let i=0;i<=N;i++){const t=i/N,u=(t*2)%1,q=[lerp(xa,xb,t),5.9-Math.sin(u*Math.PI)*1.1,lerp(za,zb,t)];if(p)g.rod(p,q,.012,3);b.at(q[0],q[1]-.1,q[2]).lathe([[.01,-.07],[.06,0],[.02,.08]],6).at();p=q}}
  function park(x0,x1,z0,z1){const cx=(x0+x1)/2,cz=(z0+z1)/2;const g=G(cx,cz,'grass').color(0xb8d08a);for(const [a,b,c,d] of[[x0+4,cx-2.5,z0+4,cz-2.5],[cx+2.5,x1-4,z0+4,cz-2.5],[x0+4,cx-2.5,cz+2.5,z1-4],[cx+2.5,x1-4,cz+2.5,z1-4]]){g.box(a,b,.1,.2,c,d,4,'t');G(cx,cz,'stone').color(0xe0d6c4).box(a-.2,a,.1,.36,c,d,2).box(b,b+.2,.1,.36,c,d,2).box(a,b,.1,.36,c-.2,c,2).box(a,b,.1,.36,d,d+.2,2);for(let k=0;k<4;k++)tree(R()<.55?'pine':'olive',lerp(a+3,b-3,R()),lerp(c+3,d-3,k/3),.9);for(let k=0;k<6;k++)tree('bush',lerp(a+1,b-1,R()),R()<.5?c+.8:d-.8,.9)}
    const s=G(cx,cz,'stone').color(0xfaf2e2);for(let k=0;k<8;k++){const a=k/8*6.283;columnT(s,cx+Math.sin(a)*3.3,cz+Math.cos(a)*3.3,.14,3.6,.2);addCirc(cx+Math.sin(a)*3.3,cz+Math.cos(a)*3.3,.3)}s.at(cx,0,cz).lathe([[3.8,.14],[3.8,.3],[.1,.3]],16,2).lathe([[3.2,3.7],[3.7,3.7],[3.75,4.2],[3.4,4.25]],20,2).at();const dp=[];for(let k=0;k<=8;k++){const a=k/8*1.5708;dp.push([3.5*Math.cos(a)+.01,4.2+1.7*Math.sin(a)])}G(cx,cz,'copper').at(cx,0,cz).lathe(dp,20).at();
    bench(cx-1,cz+9,Math.PI/2);bench(cx+1.2,cz-12,-Math.PI/2);bench(x0+12,cz-1.2,0);bench(x1-12,cz+1.2,Math.PI)}
  function market(x0,x1,z0,z1){const C=['#a02a26','#2f6148','#c98f35','#2f4f73'];for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=lerp(x0+7,x1-7,i/3),z=lerp(z0+6,z1-6,j/3);if(R()<.12)continue;const g=G(x,z,'wood2').color(0x7a5535).at(x,.14,z);g.box(-1.5,1.5,.75,.82,-.7,.7,1,'nsewtb');for(const a of[-1.45,1.45])for(const b of[-.65,.65])g.box(a-.04,a+.04,0,b<0?2.5:2.2,b-.04,b+.04);for(let k=0;k<4;k++){g.color(0x9a7048).box(-1.4+k*.72,-.76+k*.72,.82,.98,-.5,.55,1);}g.at();
      const c=G(x,z,'cloth').at(x,.14,z),cc=C[(i+j*3)%4];for(let k=0;k<10;k++){c.color(k%2?'#f3ead8':cc);const a=-1.8+k*.36;c.quad([a,2.15,1.1],[a+.36,2.15,1.1],[a+.36,2.6,-.9],[a,2.6,-.9]);c.quad([a,1.95,1.12],[a+.36,1.95,1.12],[a+.36,2.15,1.1],[a,2.15,1.1])}c.at();
      const f=G(x,z,'fruit');for(let k=0;k<4;k++){f.color(['#d8541e','#c62a22','#e3b22a','#6e8f2c','#6b2447'][(i+j+k)%5]);for(let q=0;q<14;q++){f.at(x-1.08+k*.72+(R()-.5)*.5,.14+1.0+R()*.05,z+(R()-.45)*.9).lathe([[.001,-.055],[.05,-.03],[.062,.005],[.04,.045],[.001,.06]],6)}}f.at();addBox(x-1.6,x+1.6,z-.8,z+.8,1.3)}}
  // ---- puerto
  {const w=(x0,x1,z0,z1,c)=>{const cx=(x0+x1)/2,cz=(z0+z1)/2;G(cx,cz,'brick').color(c).box(x0,x1,0,7.5,z0,z1,3.2,'nsew');addBox(x0,x1,z0,z1,9);const r=G(cx,cz,'roof').color(0xc8b8ac),y=7.4;r.quad([x0-.4,y,z1+.5],[x1+.4,y,z1+.5],[x1+.4,y+3,cz],[x0-.4,y+3,cz],2.2);r.quad([x1+.4,y,z0-.5],[x0-.4,y,z0-.5],[x0-.4,y+3,cz],[x1+.4,y+3,cz],2.2);tri(G(cx,cz,'brick'),[x0,7.4,z0],[x0,7.4,z1],[x0,10.3,cz],cz-z0,3,3.2);tri(G(cx,cz,'brick'),[x1,7.4,z1],[x1,7.4,z0],[x1,10.3,cz],cz-z0,3,3.2);
      for(let k=0;k<4;k++){const x=lerp(x0+3.5,x1-3.5,k/3);G(x,cz,'wood2').color(k==1?0x24505a:0x58422f).at(x,.14,z1).box(-1.6,1.6,0,3.8,0,.12,1,'sewt').at();for(let q=0;q<6;q++)G(x,cz,'wood2').color(0x2e2620).at(x,.14,z1).box(-1.6+q*.62,-1.55+q*.62,0,3.8,.12,.15,1).at();G(x,cz,'glass0').at(x,5.2,z1).box(-1.1,1.1,0,1.2,0,.05,1,'s').at()}};
   w(96,122,164,178,0xf0d0bc);w(160,204,162,174,0xe8c8b4);
   const C=['#8c3a26','#2d5670','#4f6b3a','#b98a34','#6f3040','#8a8f92'];const con=(x,z,ry,y)=>{const g=G(x,z,'paint').color(C[Math.floor(R()*6)]).at(x,.14+y,z,ry);g.box(-3,3,.1,2.6,-1.2,1.2,1,'nsewt');for(let k=0;k<20;k++)for(const s of[-1,1])g.box(-2.9+k*.3,-2.76+k*.3,.2,2.5,s>0?1.2:-1.26,s>0?1.26:-1.2,1,'nsew');g.at();if(!y){const a=Math.abs(Math.sin(ry))>.5;addBox(x-(a?1.3:3.1),x+(a?1.3:3.1),z-(a?3.1:1.3),z+(a?3.1:1.3),R()<.0?0:2.7)}};
   for(const [x,z,r,s] of[[150,196,0,2],[158,199,0,1],[150,204,0,1],[168,196,1.5708,2],[174,203,1.5708,1],[186,198,0,2],[194,205,0,1],[200,190,1.5708,2],[120,205,0,1],[112,190,1.5708,1]]){con(x,z,r,0);if(s>1)con(x+(R()-.5)*.4,z,r,2.6)}
   // grúa
   const g=G(132,210,'iron2').color(0xb8862c).at();for(const a of[-3,3])for(const b of[-3,3])g.rod([132+a,.1,210+b],[132+a*.4,18,210+b*.4],.2,6);for(let y=3;y<18;y+=3.5){const k=lerp(3,1.2,y/18);for(const [a,b,c,d] of[[-k,-k,k,-k],[k,-k,k,k],[k,k,-k,k],[-k,k,-k,-k]])g.rod([132+a,y,210+b],[132+c,y+1.6,210+d],.09,4)}g.cbox(132,19,210,3.4,2.4,3.4);g.rod([132,20,210],[132,31,238],.3,5).rod([132,24,210],[132,31,238],.06,4).rod([132,20,210],[132,24,206],.2,5);g.rod([132,31,238],[132,8,238],.04,4);addBox(128.6,135.4,206.6,213.4,20);
   for(let x=-190;x<66;x+=17){G(x,170,'iron').at(x,.14,170.2).lathe([[.2,0],[.14,.1],[.14,.4],[.25,.5],[.2,.6],[.01,.62]],10).at()}
   for(let x=-180;x<60;x+=34){tree('pine',x,161,.85);bench(x+9,166,0);lamp(x+17,168)}for(let x=84;x<210;x+=40)lamp(x,212);
   // faro
   const f=G(-202,236,'plaster').color('#f2ece0').at(-202,0,236);f.lathe([[3,.1],[2.9,1],[2.5,1.1],[1.75,14],[2.4,14.4],[2.4,14.7],[.1,14.7]],20,4.5).at();G(-202,236,'paint').color('#a5282a').at(-202,0,236).lathe([[2.33,4],[2.06,8.6]],20).at();G(-202,236,'bulb').at(-202,0,236).lathe([[1,14.7],[1,16.6]],12).at();G(-202,236,'iron').at(-202,0,236).lathe([[1.5,16.6],[.1,17.9]],12).at();addCirc(-202,236,3,30)}
  // barcas
  const boats=[];{const mkB=(L,c1,c2,cab)=>{const g=new Geo();const hull=(u,v)=>{const z=(u-.5)*L,w=L*.17*Math.pow(Math.sin(Math.PI*Math.min(1,(1-u)*.62+.36)),.8)*(u>.985?.05:1),a=v*Math.PI;return[Math.cos(a)*w,(-Math.sin(a)*L*.11+L*.075*(1+Math.pow(Math.abs(u*2-1),2.5)*.6)),z]};g.color(c1).surf(hull,16,10,1,true);g.color(c2).surf((u,v)=>{const p=hull(u,v>.5?1:0);return[p[0]*1.05*(v==.5?0:1),p[1]-.12,p[2]]},16,2);g.color('#e9e0cc').box(-L*.15,L*.15,L*.06,L*.09,-.3,.0,1,'nsewtb').box(-L*.14,L*.14,L*.06,L*.09,L*.2,L*.24,1,'nsewtb');if(cab){g.color('#efe9dc').box(-L*.09,L*.09,L*.04,L*.3,-L*.22,-L*.02,1).color('#28353a').box(-L*.092,L*.092,L*.19,L*.26,-L*.2,-L*.015,1,'nsew').color('#a5282a').box(-L*.1,L*.1,L*.3,L*.32,-L*.24,0,1);g.color('#6a4a30').rod([0,L*.1,L*.12],[0,L*.7,L*.12],.05)}return g.build()};
    const A=mkB(5.2,'#2c5f86','#caa877'),B=mkB(5.2,'#a5382c','#d8c49a'),C=mkB(10,'#e8e2d4','#8a6642',1),mt=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55,side:THREE.DoubleSide});
    for(let k=0;k<13;k++){const big=k%4==3,m=new THREE.Mesh(big?C:k%2?A:B,mt);m.position.set(-170+k*18,-1.55,big?180:176+R()*2);m.rotation.y=big?Math.PI/2:R()*.5+(R()<.5?0:Math.PI);m.castShadow=m.receiveShadow=true;scene.add(m);boats.push({m,ph:R()*6,y:-1.75})}
    const y=new THREE.Mesh(C,mt);y.scale.setScalar(2.6);y.position.set(40,-1.4,250);y.rotation.y=1.9;scene.add(y);boats.push({m:y,ph:1,y:-2})}
  anim.push((dt,t)=>{for(const b of boats){b.m.position.y=b.y+Math.sin(t*.8+b.ph)*.12;b.m.rotation.z=Math.sin(t*.7+b.ph)*.04}});
  // ---- villa
  {const g=(m)=>G(V.x,V.z,m),y=27,x=V.x,z=V.z-10,pl=g('plaster').color('#e0ab72'),s=g('stone').color(0xf6ecd8),r=g('roof').color(0xffffff);
    const blk=(x0,x1,z0,z1,h)=>{pl.color('#e0ab72').box(x0,x1,y-1,y+h,z0,z1,4.5,'nsew');addBox(x0,x1,z0,z1,y+h+1,y-2);s.box(x0-.3,x1+.3,y+h-.25,y+h,z0-.3,z1+.3,2.6,'nsewtb').box(x0-.1,x1+.1,y-1,y+.8,z0-.1,z1+.1,2.6,'nsewt');const cx=(x0+x1)/2,cz=(z0+z1)/2,a=[cx,y+h+2.6,cz],o=.5;if(x1-x0>z1-z0+3){const w=(z1-z0)/2;r.quad([x0-o,y+h,z1+o],[x1+o,y+h,z1+o],[x1-w,y+h+2.6,cz],[x0+w,y+h+2.6,cz],2.2);r.quad([x1+o,y+h,z0-o],[x0-o,y+h,z0-o],[x0+w,y+h+2.6,cz],[x1-w,y+h+2.6,cz],2.2);tri(r,[x0-o,y+h,z0-o],[x0-o,y+h,z1+o],[x0+w,y+h+2.6,cz],w,2.6,2.2);tri(r,[x1+o,y+h,z1+o],[x1+o,y+h,z0-o],[x1-w,y+h+2.6,cz],w,2.6,2.2)}else{const q=[[x0-o,y+h,z1+o],[x1+o,y+h,z1+o],[x1+o,y+h,z0-o],[x0-o,y+h,z0-o]];for(let k=0;k<4;k++)tri(r,q[k],q[(k+1)%4],a,(x1-x0)/2,2.6,2.2)}};
    blk(x-14,x+14,z-8,z+5,8);blk(x-20,x-14,z-6,z+3,13);
    for(let k=0;k<8;k++)for(const f of[0,1]){const px=x-12+k*3.45;if(f==0&&(k==3||k==4))continue;win(px,y+(f?5:1.4),z+5,0,'#2f4a38',.2);win(px,y+(f?5:1.4),z-8,Math.PI,'#2f4a38',.2)}for(const q of[1.5,5,9.4])win(x-17,y+q,z+3,0,'#2f4a38',0);
    for(let k=0;k<7;k++){columnT(s,x-10.5+k*3.5,z+8.6,y,3.9,.24);addCirc(x-10.5+k*3.5,z+8.6,.35,y+4)}s.box(x-11.5,x+11.5,y+3.9,y+4.35,z+5,z+9.1,2.6,'nsewtb').box(x-11.5,x+11.5,y-.6,y+.1,z+5,z+9.4,2.6,'nsewt');I('doorF',x,y+.1,z+5,0,null,1.15);I('door',x,y+.1,z+5,0,'#4a2a18',1.15);
    for(let k=0;k<18;k++){const a=-11.2+k*1.32;s.at(x+a,y+4.35,z+8.8).lathe([[.1,0],[.13,.25],[.07,.5],[.1,.7]],7,2).at()}s.box(x-11.5,x+11.5,y+5.05,y+5.2,z+8.6,z+9.05,2.6,'nsewtb');
    // pabellón-despacho
    const px=P.despacho.x+3,pz=P.despacho.z;for(const a of[-4,0,4])for(const b of[-3.4,3.4]){columnT(s,px+a,pz+b,y,3.8,.24);addCirc(px+a,pz+b,.35,y+4)}s.box(px-5,px+5,y+3.8,y+4.3,pz-4.2,pz+4.2,2.6,'nsewtb').box(px-5,px+5,y-.5,y+.08,pz-4.2,pz+4.2,2.6,'nsewt');const ap=[px,y+6.2,pz],q=[[px-5.3,y+4.3,pz+4.5],[px+5.3,y+4.3,pz+4.5],[px+5.3,y+4.3,pz-4.5],[px-5.3,y+4.3,pz-4.5]];for(let k=0;k<4;k++)tri(r,q[k],q[(k+1)%4],ap,5,2,2.2);
    pl.color('#d9c09a').box(px+3.9,px+4.3,y,y+3.8,pz-3.4,pz+3.4,4.5,'nsew');addBox(px+3.8,px+4.4,pz-3.4,pz+3.4,y+4,y-1);const dk=g('wood2').color(0x4a2816);dk.cbox(px+1.6,y+.8,pz,1,.08,2.2).box(px+1.2,px+2,y+.08,y+.78,pz-1,pz-.7,1).box(px+1.2,px+2,y+.08,y+.78,pz+.7,pz+1,1).box(px+3.3,px+3.9,y+.08,y+2.5,pz-2.8,pz-1.2,1);addBox(px+1.1,px+2.1,pz-1.1,pz+1.1,y+1,y-1);g('paint').color('#7a1f22').box(px+2.5,px+3,y+.08,y+1.35,pz-.35,pz+.35).color('#e8dcc0').box(px+1.4,px+1.75,y+.84,y+.9,pz-.2,pz+.25);g('gold').at(px+1.6,y+.84,pz-.75).lathe([[.1,0],[.03,.05],[.03,.3],[.16,.32],[.09,.5]],10).at();
    // muros del recinto
    const wx0=x-34,wx1=x+36,wz0=z-24,wz1=z+44,w=(a,b,c,d)=>{const n=Math.max(1,Math.round(Math.max(b-a,d-c)/6));for(let k=0;k<n;k++){const A=b-a>d-c?[lerp(a,b,k/n),lerp(a,b,(k+1)/n),c,d]:[a,b,lerp(c,d,k/n),lerp(c,d,(k+1)/n)],hh=terrainH((A[0]+A[1])/2,(A[2]+A[3])/2);pl.color('#d8c3a0').box(A[0],A[1],hh-1.5,hh+2.6,A[2],A[3],4.5);r.color(0xffffff).box(A[0]-.15,A[1]+.15,hh+2.6,hh+2.78,A[2]-.15,A[3]+.15,2.2,'nsewtb');addBox(A[0],A[1],A[2],A[3],hh+2.8,hh-2)}};
    w(wx0,x-4,wz1,wz1+.5);w(x+4,wx1,wz1,wz1+.5);w(wx0,wx0+.5,wz0,wz1);w(wx1-.5,wx1,wz0+14,wz1);w(wx0,wx1,wz0,wz0+.5);
    for(const a of[-4,4]){const h=terrainH(x+a,wz1);s.box(x+a-.6,x+a+.6,h-1,h+3.6,wz1-.4,wz1+.9,2.4).at(x+a,h+3.6,wz1+.25).lathe([[.55,0],[.55,.12],[.15,.2],[.42,.55],[.3,.95],[.02,1.1]],14,2).at();addBox(x+a-.6,x+a+.6,wz1-.4,wz1+.9,h+4,h-2);lamps.push({x:x+a,y:h+3,z:wz1+1.6})}
    for(let k=0;k<6;k++)for(const a of[-7,7])if(k!=4)tree('cyp',x+a,z+14+k*5,.85);for(const [a,b] of[[-27,20],[-24,34],[26,30],[30,18],[-28,-14],[28,-18],[20,24],[-22,12]])tree(b%2?'pine':'olive',x+a,z+b,1);for(let k=0;k<10;k++)pot(x-15+k*3.4,z+10.4,'rose');
    const f=g('stone').color(0xf4eee2);f.at(x,y,z+19).lathe([[2.6,-.4],[2.6,.55],[2.3,.6],[2.2,.2],[.01,.2]],16,2).lathe([[.4,.2],[.2,1],[1.1,1.4],[1,1.45],[.12,1.3],[.1,2],[.02,2.2]],14,2).at();addCirc(x,z+19,2.7,y+1);
    for(const [a,b] of[[-10,12],[10,12],[18,-4],[-22,8]]){lamps.push({x:x+a,y:y+2.6,z:z+b});g('iron').at(x+a,y,z+b).cyl(0,0,2.6,0,.05,6).at();g('bulb').at(x+a,y,z+b).lathe([[.02,2.55],[.2,2.75],[.02,2.95]],8).at()}
    g('paint').color('#8f7c60').box(x-3,x+3,y+.0,y+.05,z+9.4,wz1,1,'t')}
  // ---- anfiteatro en ruinas
  {const N=26,r=21,g=G(RU.x,RU.z,'brick').color(0xf2dcc4),s=G(RU.x,RU.z,'stone').color(0xe8dcc6);for(let k=0;k<N;k++){const a=k/N*6.283,hh=k>4&&k<15?3:k>1&&k<18?2:k%5==0?0:1;if(!hh||k==21||k==22)continue;const x=RU.x+Math.sin(a)*r,z=RU.z+Math.cos(a)*r,y=1.0;for(let f=0;f<hh;f++){const w=2.6,b=y+f*4.6;s.at(x,b,z,a).box(-w,-w+1.15,-.4,3.1,-.9,.9,2.6).box(w-1.15,w,-.4,3.1,-.9,.9,2.6);g.at(x,b,z,a);for(let q=0;q<8;q++){const a0=q/8*Math.PI,a1=(q+1)/8*Math.PI,R1=1.45,yy=3.1;for(const zz of[.88,-.88]){const p=[[Math.cos(a0)*R1,yy+Math.sin(a0)*R1*.8,zz],[Math.cos(a0)*2.6,yy+(q==0?0:1.5),zz],[Math.cos(a1)*2.6,yy+(q==7?0:1.5),zz],[Math.cos(a1)*R1,yy+Math.sin(a1)*R1*.8,zz]];zz>0?g.quad(...p,2.4):g.quad(p[1],p[0],p[3],p[2],2.4)}g.quad([Math.cos(a0)*R1,yy+Math.sin(a0)*R1*.8,-.88],[Math.cos(a0)*R1,yy+Math.sin(a0)*R1*.8,.88],[Math.cos(a1)*R1,yy+Math.sin(a1)*R1*.8,.88],[Math.cos(a1)*R1,yy+Math.sin(a1)*R1*.8,-.88],2.4)}s.at(x,b,z,a).box(-2.75,2.75,4.3,4.62,-1.05,1.05,2.6,'nsewtb')}g.at();s.at();const c=Math.cos(a),q=Math.sin(a);for(const o of[-2.05,2.05])addCirc(x+c*o,z-q*o,.95,14)}
    for(let k=0;k<4;k++)s.color(0xd8cbb4).at(RU.x,.7,RU.z).lathe([[16.5-k*1.3,0],[16.5-k*1.3,1.6-k*.4],[15.2-k*1.3,1.6-k*.4]],40,2.6,1.1,5.0).at();
    for(const [a,b,h] of[[-5,4,5.5],[0,6,5.5],[5,4,2.2],[-7,-2,3],[7,-3,5.5]]){columnT(s,RU.x+a,RU.z+b,1,h,.4);addCirc(RU.x+a,RU.z+b,.55,6)}s.at(RU.x+3,1.4,RU.z-1,.6).box(-2,2,-.4,.4,-.4,.4,2,'nsewtb').at();s.box(RU.x-6,RU.x+1,6.5,7.1,RU.z+3.4,RU.z+6.8,2.6,'nsewtb')}
  // ---- vegetación rural
  for(let k=0;k<230;k++){const x=-420+R()*800,z=-440+R()*590;if(x>-222&&x<222&&z>-166)continue;const h=terrainH(x,z);if(h<.2||h>60)continue;if(x>V.x-37&&x<V.x+39&&z>V.z-37&&z<V.z+37)continue;if(Math.hypot(x-RU.x,z-RU.z)<27)continue;if(paths.some(p=>p.pts.some(q=>Math.hypot(q.x-x,q.z-z)<7)))continue;tree(R()<.4?'cyp':R()<.5?'pine':'olive',x,z,.85+R()*.4)}
  for(const p of paths)for(let i=4;i<58;i+=3){const a=p.pts[i],b=p.pts[i+1],l=Math.hypot(b.x-a.x,b.z-a.z);for(const s of[-1,1]){const x=a.x+(b.z-a.z)/l*s*6.4,z=a.z-(b.x-a.x)/l*s*6.4;if(z<-160||x<-216)if(!(x>V.x-37&&x<V.x+39&&z>V.z-37&&z<V.z+37))tree('cyp',x,z,.8)}}
  // hierba alta
  {const g=new Geo();for(let k=0;k<3;k++){const a=k*1.05,c=Math.cos(a)*.35,s=Math.sin(a)*.35;for(let q=0;q<5;q++){const o=(q/4*2-1),w=.022;g.col=[.32,.33,.14];const b0=g.v(c*o-w,0,s*o,0,1,0,0,0),b1=g.v(c*o+w,0,s*o,0,1,0,0,0);g.col=[.72,.66,.34];const h=.3+((q*7+k*3)%5)*.07;const t=g.v(c*o*1.35+(q%2?.06:-.05),h,s*o*1.3,0,1,0,0,0);g.i.push(b0,b1,t)}}
    const N=Q.level?7000:2500,m=new THREE.InstancedMesh(g.build(),new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.9}),N),o=new THREE.Object3D();let n=0;for(let k=0;k<N*4&&n<N;k++){const x=-340+R()*620,z=-400+R()*535;if(x>-216&&x<216&&z>-162)continue;if(noise(x*.06,z*.06)<.42)continue;const h=terrainH(x,z);if(h<.6||h>45)continue;if(paths.some(p=>p.pts.some(q=>Math.abs(q.x-x)<4.4&&Math.abs(q.z-z)<4.4)))continue;o.position.set(x,h-.03,z);o.rotation.y=R()*6;o.scale.setScalar(.8+R()*1.1);o.updateMatrix();m.setMatrixAt(n++,o.matrix)}m.count=n;m.receiveShadow=true;scene.add(m)}
  // ---- volcar trozos
  const rose=canvasTex(256,256,(c)=>{c.fillStyle='#d9ccb2';c.fillRect(0,0,256,256);c.translate(128,128);c.fillStyle='#1d2230';c.beginPath();c.arc(0,0,112,0,7);c.fill();for(let r=0;r<2;r++)for(let k=0;k<12;k++){c.save();c.rotate(k/12*6.283+(r?.26:0));c.fillStyle=['#7a1f2c','#23507a','#c08a2c','#2d6a4a'][(k+r)%4];c.beginPath();c.ellipse(0,r?45:84,r?9:17,r?17:20,0,0,7);c.fill();c.restore()}c.strokeStyle='#d9ccb2';c.lineWidth=7;for(const r of[20,64,112]){c.beginPath();c.arc(0,0,r,0,7);c.stroke()}for(let k=0;k<12;k++){c.rotate(6.283/12);c.lineWidth=4;c.beginPath();c.moveTo(0,20);c.lineTo(0,112);c.stroke()}});
  Object.assign(M,{rose:new THREE.MeshStandardMaterial({map:rose,roughness:.5,emissive:0xffffff,emissiveMap:rose,emissiveIntensity:0}),dark:std(0x15171a,.15),gold:std(0xc79a3e,.3,.9),bark:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,normalMap:T.dirtN}),wood2:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6}),roof2:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85}),copper:std(0x5d8f7c,.55,.3),fruit:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.4}),glass0:M.glass,iron2:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:.3})});
  const o=new THREE.Object3D(),col=new THREE.Color(),noCast=new Set(['glass','lit','mull','shopG','shopM','frame','door','doorF','shopF']),detail=new Set(['mull','shopM','balI']);
  const list=[];for(const c of chunks.values()){const grp=new THREE.Group(),det=new THREE.Group();
    for(const k in c.g){if(!c.g[k].i.length)continue;const m=c.g[k].mesh(M[k],!['paving','sign','glass0','rose','dark'].includes(k));grp.add(m)}
    for(const k in c.i){const [g,mt]=tpl[k],L=c.i[k],m=new THREE.InstancedMesh(g,M[mt],L.length);L.forEach((q,i)=>{o.position.set(q[0],q[1],q[2]);o.rotation.set(0,q[3],0);o.scale.setScalar(q[5]);o.updateMatrix();m.setMatrixAt(i,o.matrix);if(q[4])m.setColorAt(i,col.set(q[4]))});m.castShadow=!noCast.has(k);m.receiveShadow=true;m.computeBoundingSphere();(detail.has(k)?det:grp).add(m)}
    grp.add(det);scene.add(grp);grp.traverse(m=>{m.matrixAutoUpdate=false;m.updateMatrix()});list.push({det,x:c.x,z:c.z})}
  world.chunks=list;buildGrid()}
export const world={chunks:[]};
function jets(scene,x,z){const N=260,p=new Float32Array(N*3),s=new Float32Array(N);for(let i=0;i<N;i++)s[i]=Math.random();const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));const m=new THREE.Points(g,new THREE.PointsMaterial({color:0xdfeef2,size:.07,transparent:true,opacity:.6,depthWrite:false}));m.position.set(x,.14,z);m.frustumCulled=false;scene.add(m);
  anim.push((dt,t,cam)=>{m.visible=Math.hypot(cam.x-x,cam.z-z)<90;if(!m.visible)return;for(let i=0;i<N;i++){const k=(t*.7+s[i])%1,a=i*2.4,top=i%3==0,q=k*1.05,r=top?.15+q*1.1:1.9+q*1.7,y0=top?5.5:3.0,vy=top?1.6:.6;p[i*3]=Math.sin(a)*r;p[i*3+2]=Math.cos(a)*r;p[i*3+1]=Math.max(.85,y0+vy*q-4.9*q*q*(top?.75:.55))}g.attributes.position.needsUpdate=true})}
