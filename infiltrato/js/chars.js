// Humanos con esqueleto (MakeHuman) y animación procedural por poses.
import {THREE,T,Q,clamp,lerp,ss,Geo,std} from './core.js';
import DATA from './chardata.js';
const b64=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer};
const cache={},V=THREE.Vector3,QT=THREE.Quaternion;
function proto(n){if(cache[n])return cache[n];const d=DATA[n],lods=d.lods.map(l=>{const v=b64(l.v),N=l.n,dv=new DataView(v),p=new Float32Array(N*3),no=new Float32Array(N*3),uv=new Float32Array(N*2),ji=new Uint8Array(N*4),jw=new Uint8Array(N*4);
    for(let i=0;i<N;i++){const o=i*24;for(let a=0;a<3;a++){p[i*3+a]=l.min[a]+dv.getUint16(o+a*2,true)/65535*(l.max[a]-l.min[a]);no[i*3+a]=dv.getInt8(o+8+a)/127}uv[i*2]=dv.getUint16(o+12,true)/65535;uv[i*2+1]=dv.getUint16(o+14,true)/65535;for(let a=0;a<4;a++){ji[i*4+a]=dv.getUint8(o+16+a);jw[i*4+a]=dv.getUint8(o+20+a)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(no,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('skinIndex',new THREE.BufferAttribute(ji,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(jw,4,true));g.setIndex(new THREE.BufferAttribute(new Uint16Array(b64(l.i)),1));g.boundingSphere=new THREE.Sphere(new V(0,1,0),2.2);return g});
  const map=T.char(n),mat=new THREE.MeshStandardMaterial({map,alphaTest:.42,side:THREE.DoubleSide,roughness:.72,envMapIntensity:.95});
  mat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>',`float roughnessFactor=roughness;bool sk=vMapUv.x<.5&&vMapUv.y<.5;if(sk)roughnessFactor=.52;else if(vMapUv.y>.5)roughnessFactor=vMapUv.x>.75&&vMapUv.y<.75?.12:.5;else roughnessFactor=.86;`)
     .replace('#include <opaque_fragment>',`if(sk){float w=1.-abs(dot(normal,normalize(vViewPosition)));outgoingLight+=diffuseColor.rgb*vec3(.55,.16,.08)*w*w*.35*(reflectedLight.indirectDiffuse+reflectedLight.directDiffuse*.4);}\n#include <opaque_fragment>`)};
  return cache[n]={lods,mat,bones:d.bones,h:d.h}}
const NB=['hips','spine','chest','neck','head'];
// parámetros de pose
const PK=['hx','hy','hp','hr','hw','sp','sy','sr','np','ny','tLx','tLz','tRx','tRz','kL','kR','fL','fR','aLx','aLy','aLz','eLx','eLy','eLz','aRx','aRy','aRz','eRx','eRy','eRz','fg','fgR','wh'],PI_={};PK.forEach((k,i)=>PI_[k]=i);
const REST={aLx:.2,aLy:-1,aLz:0,eLx:.12,eLy:-1,eLz:.22,aRx:-.2,aRy:-1,aRz:0,eRx:-.12,eRy:-1,eRz:.22,fg:.35,fgR:.35};
export const capGeo=(()=>{let g;return()=>{if(!g){const q=new Geo();q.color('#10172c').surf((u,v)=>{const a=v*6.283,r=[.098,.104,.135,.128,.02][Math.round(u*4)],y=[.0,.035,.075,.10,.112][Math.round(u*4)];return[Math.sin(a)*r,y+(u>.4?Math.cos(a)*.018:0),Math.cos(a)*r*1.08]},4,18,1,false,true);q.color('#08090c').surf((u,v)=>{const a=(v-.5)*2.1,r=.1+u*.055;return[Math.sin(a)*r*(1-u*.12),.012-u*.03,Math.cos(a)*r*1.12]},2,10,1,true);q.color('#c9a040').at(0,.07,.142).lathe([[.001,-.02],[.02,0],[.001,.02]],8);g=q.build()}return g}})();
const capMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55,side:THREE.DoubleSide});
export const gunGeo=(()=>{let g;return()=>{if(!g){const q=new Geo();q.color('#1b1c1f').box(-.013,.013,.0,.034,-.05,.155,1,'nsewtb').color('#26272b').box(-.011,.011,-.018,.002,-.03,.12,1,'nsewtb').color('#3a2417').at(0,0,0).box(-.013,.013,-.11,0,-.052,-.008,1,'nsewtb');q.color('#1b1c1f').box(-.004,.004,-.045,-.015,.0,.04,1,'nsewtb');g=q.build()}return g}})();
const gunMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.35,metalness:.6});
const _q=new QT,_q2=new QT,_q3=new QT,_e=new THREE.Euler(),_a=new V,_b=new V,_c=new V,DN=new V(0,-1,0);
export class Human{
  constructor(scene,kind){this.scene=scene;this.root=new THREE.Group();scene.add(this.root);this.p=new Float32Array(PK.length);this.t=new Float32Array(PK.length);this.ph=Math.random()*6;this.time=Math.random()*9;this.state='idle';this.speed=0;this.aim=0;this.pitch=0;this.act=null;this.actT=0;this.yaw=0;this.lod=-1;this.flash=0;this.set(kind);this.pose(REST);this.p.set(this.t)}
  set(kind){if(this.kind===kind)return;this.kind=kind;const pr=this.pr=proto(kind);if(this.body)this.root.remove(this.body);const B=this.B={},L=[];
    pr.bones.forEach(([n,p,x,y,z],i)=>{const b=new THREE.Bone();b.name=n;const q=p<0?[0,0,0]:pr.bones[p].slice(2);b.position.set(x-q[0],y-q[1],z-q[2]);if(p>=0)L[p].add(b);L.push(b);B[n]=b});
    const body=this.body=new THREE.Group();body.add(L[0]);this.root.add(body);this.bones=L;const sk=new THREE.Skeleton(L,pr.bones.map(b=>new THREE.Matrix4().makeTranslation(-b[2],-b[3],-b[4])));this.sk=sk;
    this.meshes=pr.lods.map(g=>{const m=new THREE.SkinnedMesh(g,pr.mat);m.castShadow=true;m.receiveShadow=true;m.visible=false;body.add(m);m.bind(sk,new THREE.Matrix4());return m});this.setLod(this.lod<0?0:this.lod,1);
    const P=n=>new V(...pr.bones.find(b=>b[0]==n).slice(2));this.r={};for(const s of'LR'){this.r['a'+s]=P('fore'+s).sub(P('arm'+s)).normalize();this.r['e'+s]=P('hand'+s).sub(P('fore'+s)).normalize();this.r['t'+s]=P('shin'+s).sub(P('thigh'+s));this.r['k'+s]=P('foot'+s).sub(P('shin'+s))}
    this.hipY=P('hips').y;this.L1=this.r.tL.length();this.L2=this.r.kL.length();this.ank=P('footL').y;this.hd=P('hips').y-P('thighL').y;
    if(kind=='police'){const c=new THREE.Mesh(capGeo(),capMat);c.position.set(0,.135,.012);c.castShadow=true;B.head.add(c)}
    if(this.gunOn!==undefined){const g=this.gunOn;this.gun=null;this.showGun(g)}}
  setLod(i,f){if(this.lod===i&&!f)return;this.lod=i;this.meshes.forEach((m,k)=>m.visible=k===i)}
  showGun(on){this.gunOn=on;if(!this.gun){this.gun=new THREE.Mesh(gunGeo(),gunMat);this.gun.castShadow=true;this.B.handR.add(this.gun);this.fl=new THREE.Mesh(new THREE.IcosahedronGeometry(.07,0),new THREE.MeshBasicMaterial({color:0xffd08a}));this.gun.add(this.fl);this.fl.position.z=.2;this.fl.visible=false}this.gun.visible=on}
  pose(o){const t=this.t;t.fill(0);for(const k in REST)t[PI_[k]]=REST[k];this.add(o)}
  add(o){for(const k in o)this.t[PI_[k]]=o[k]}
  // elige pose según estado
  update(dt,far){this.time+=dt;const t=this.time,s=this.speed;this.actT+=dt;let k=11;this.pose({});
    const br=Math.sin(t*1.7)*.5+.5,st=this.state;let auto=true;
    if(st=='idle'){this.add({sp:.02+br*.012,hx:Math.sin(t*.45)*.012,hr:Math.sin(t*.45)*.02,tLz:.05,tRz:-.05,tLx:-.03,tRx:.03,kL:.05,kR:.03,np:.02+Math.sin(t*.7)*.02,ny:Math.sin(t*.37)*.16,aLx:.23,aRx:-.23,eLz:.2+br*.02,eRz:.2+br*.02});k=7}
    if(st=='talk'){const g=Math.sin(t*2.1),h=Math.sin(t*1.3+1);this.add({sp:.03,ny:h*.08,np:.03+g*.04,tLz:.06,tRz:-.06,aRx:-.25,aRy:-1,aRz:.25,eRx:.1+h*.15,eRy:-.05+g*.22,eRz:.95,fgR:.15,aLx:.22,eLz:.35+Math.max(0,h)*.5,eLy:-.8,hr:h*.02});k=6}
    if(st=='lean'){this.add({sp:.05,aLx:.12,aLy:-1,aLz:.35,eLx:-.75,eLy:.05,eLz:.5,aRx:-.12,aRz:.35,eRx:.75,eRy:.0,eRz:.55,ny:Math.sin(t*.4)*.4,tLz:.09,tRz:-.09});k=6}
    if(st=='phone'){this.add({np:.35,aRz:.35,aRx:-.1,eRx:.12,eRy:.35,eRz:1,fgR:.8,tLz:.05,tRz:-.05});k=6}
    if(st=='move'){const run=ss(2.6,5.2,s),snk=this.sneak?1:0,len=lerp(1.42,3.0,ss(1.2,6.5,s))*(snk?.8:1);this.ph+=dt*s/len*6.283;const a=this.ph,A=lerp(.42,.80,run),f=(o)=>{const u=a+o,sw=Math.sin(u),lift=Math.max(0,Math.cos(u));return{th:-(sw*A+lerp(.06,.24,run)+snk*.45),kn:lerp(.10,.30,run)+lift**1.4*lerp(.95,1.75,run)+snk*.75,ft:-Math.max(0,-sw)*lerp(.35,.6,run)+(sw>.6?.18:0)}},L=f(0),R=f(Math.PI),sw=Math.sin(a),h=lerp(.44,.85,run),ey=lerp(-1,-.12,run);
      this.add({tLx:L.th,tRx:R.th,kL:L.kn,kR:R.kn,fL:L.ft,fR:R.ft,tLz:.03,tRz:-.03,hw:sw*lerp(.10,.16,run),sy:-sw*lerp(.18,.32,run),sp:lerp(.05,.20,run)+snk*.38,hr:Math.cos(a)*.035,np:-lerp(.02,.12,run)-snk*.25,
        aLx:lerp(.20,.24,run),aLz:-sw*h-.05*run,eLx:lerp(.08,-.18,run),eLy:ey-Math.min(0,sw)*0,eLz:lerp(.28,.9,run)-sw*h*.8,aRx:-lerp(.20,.24,run),aRz:sw*h-.05*run,eRx:-lerp(.08,-.18,run),eRy:ey,eRz:lerp(.28,.9,run)+sw*h*.8,fg:.5+run*.7,fgR:.5+run*.7});k=22}
    if(st=='crouch'){this.add({tLx:-1.25,tRx:-.75,kL:1.75,kR:1.6,fL:.1,fR:-.5,sp:.38,np:-.28,aLz:.3,eLz:.7,aRz:.3,eRz:.7});k=10}
    if(st=='jump'){this.add({tLx:-.75,tRx:.05,kL:1.05,kR:.75,fL:-.3,fR:-.5,sp:.12,aLx:.65,aLy:-.5,aLz:.3,eLx:.5,eLy:-.3,eLz:.8,aRx:-.65,aRy:-.5,aRz:-.2,eRx:-.5,eRy:-.3,eRz:.5});k=13;auto=false}
    if(st=='drive'){const w=this.steer||0;this.add({tLx:-1.38,tRx:-1.38,tLz:.12,tRz:-.12,kL:1.05,kR:1.0,fL:.2,fR:.25,sp:-.16,np:.1,aLx:.14,aLy:-.72,aLz:.62,eLx:-.02,eLy:.28+w*.25,eLz:1,aRx:-.14,aRy:-.72,aRz:.62,eRx:.02,eRy:.28-w*.25,eRz:1,fg:1.1,fgR:1.1,ny:-w*.25});k=12;auto=false}
    if(st=='ride'){const w=this.steer||0;this.add({tLx:-1.22,tRx:-1.22,tLz:.26,tRz:-.26,kL:1.35,kR:1.35,fL:-.02,fR:-.02,sp:.14,np:-.1,aLx:.24,aLy:-.62,aLz:.75+w*.15,eLx:.12,eLy:-.18,eLz:1,aRx:-.24,aRy:-.62,aRz:.75-w*.15,eRx:-.12,eRy:-.18,eRz:1,fg:1.1,fgR:1.1});k=12;auto=false}
    if(st=='hands'){this.add({aLx:.75,aLy:.35,aLz:.15,eLx:-.05,eLy:1,eLz:.1,aRx:-.75,aRy:.35,aRz:.15,eRx:.05,eRy:1,eRz:.1,fg:.05,fgR:.05,np:.1,tLz:.08,tRz:-.08})}
    if(st=='kneel'){this.add({tLx:.12,tRx:.12,kL:1.65,kR:1.65,fL:-.9,fR:-.9,aLx:.5,aLy:-.1,aLz:-.35,eLx:-.6,eLy:.8,eLz:-.3,aRx:-.5,aRy:-.1,aRz:-.35,eRx:.6,eRy:.8,eRz:-.3,np:.35,sp:.1});k=6}
    if(st=='dead'){const v=this.dv||0;this.add(v?{tLx:-.3,tRx:.12,kL:.7,kR:.25,tLz:.22,tRz:-.12,aLx:1,aLy:-.1,aLz:.3,eLx:.5,eLy:.7,eLz:.1,aRx:-.7,aRy:-.7,aRz:.1,eRx:-.1,eRy:-1,eRz:.2,ny:.6,fg:.4,fgR:.4}:{tLx:-.1,tRx:-.5,kL:.3,kR:.9,tLz:.1,tRz:-.25,aLx:.9,aLy:-.5,aLz:-.05,eLx:.8,eLy:-.2,eLz:.1,aRx:-1,aRy:.2,aRz:.1,eRx:-.6,eRy:.8,eRz:.1,ny:-.7});k=6;auto=false}
    // capas
    if(this.aim>0&&st!='dead'){const p=this.pitch,c=Math.cos(p),y=Math.sin(p),rc=Math.max(0,1-this.actT*7)*(this.act=='shoot'?1:0);this.add({aRx:-.02,aRy:y-.08+rc*.22,aRz:c,eRx:.20,eRy:y+.03+rc*.4,eRz:c,aLx:-.32,aLy:y-.22+rc*.2,aLz:c,eLx:-.52,eLy:y+.12+rc*.35,eLz:c,fgR:1.0,fg:.9,np:-p*.5-.04,ny:-.05,sy:0,sp:.05-p*.15});if(s<.2)this.add({tLx:-.22,tRx:.2,kL:.25,kR:.2,tLz:.1,tRz:-.14})
      k=Math.max(k,18)}
    if(this.act=='punch'&&this.actT<.42&&st!='dead'){const u=this.actT/.42,o=Math.sin(Math.min(1,u*1.5)*Math.PI),R=this.side;this.add(R?{aRx:.1,aRy:-.12-.5*(1-o),aRz:.9,eRx:.18,eRy:lerp(.7,.05,o),eRz:1,sy:.55*o,sp:.12,aLz:.5,eLx:-.2,eLy:.9,eLz:.6,fg:1.4,fgR:1.4,tLx:-.35,kL:.35,tRx:.3}:{aLx:-.1,aLy:-.12-.5*(1-o),aLz:.9,eLx:-.18,eLy:lerp(.7,.05,o),eLz:1,sy:-.55*o,sp:.12,aRz:.5,eRx:.2,eRy:.9,eRz:.6,fg:1.4,fgR:1.4,tLx:-.35,kL:.35,tRx:.3});k=26}
    if(this.act=='hit'&&this.actT<.3)this.add({sp:-.22,sy:.3,np:.3});if(this.act=='use'&&this.actT<.8)this.add({aRz:.8,eRz:1,eRy:-.2,sp:.25,fgR:.1});
    const m=1-Math.exp(-k*dt),p=this.p,q=this.t;for(let i=0;i<p.length;i++)p[i]+=(q[i]-p[i])*m;
    this.apply(auto);if(this.fl){this.flash-=dt;this.fl.visible=this.flash>0;this.fl.scale.setScalar(.6+Math.random()*1.4)}}
  shoot(){this.act='shoot';this.actT=0;this.flash=.045}
  punch(){this.act='punch';this.actT=0;this.side=!this.side}
  apply(auto){const p=this.p,g=n=>p[PI_[n]],B=this.B;
    // altura de cadera para apoyar el pie más bajo
    const leg=(t,k,f)=>Math.cos(t)*this.L1+Math.cos(t+k)*this.L2;let y=this.hipY+g('hy');
    if(this.state=='kneel')y=this.L1*1.0+.07+this.hd;else if(this.state=='drive'||this.state=='ride')y=this.hipY;else if(auto){const l=Math.max(leg(g('tLx'),g('kL')),leg(g('tRx'),g('kR')));y=l+this.ank+this.hd-.005}
    B.hips.position.set(g('hx'),y,0);B.hips.quaternion.setFromEuler(_e.set(g('hp'),g('hw'),g('hr'),'YXZ'));
    B.spine.quaternion.setFromEuler(_e.set(g('sp')*.5,g('sy')*.45-g('hw')*.5,g('sr')*.5-g('hr'),'YXZ'));B.chest.quaternion.setFromEuler(_e.set(g('sp')*.5,g('sy')*.55-g('hw')*.5,g('sr')*.5,'YXZ'));
    B.neck.quaternion.setFromEuler(_e.set(g('np')*.4,g('ny')*.4-g('sy')*.5,0,'YXZ'));B.head.quaternion.setFromEuler(_e.set(g('np')*.6-g('sp')*.4,g('ny')*.6-g('sy')*.4,0,'YXZ'));
    for(const s of'LR'){B['thigh'+s].quaternion.setFromEuler(_e.set(g('t'+s+'x'),0,g('t'+s+'z'),'XZY'));B['shin'+s].quaternion.setFromEuler(_e.set(g('k'+s),0,0));B['foot'+s].quaternion.setFromEuler(_e.set(-g('t'+s+'x')-g('k'+s)-g('f'+s)*-1,0,0));if(this.state=='kneel'||this.state=='dead'||this.state=='jump')B['foot'+s].quaternion.setFromEuler(_e.set(-g('f'+s),0,0));
      _a.set(g('a'+s+'x'),g('a'+s+'y'),g('a'+s+'z')).normalize();_b.set(g('e'+s+'x'),g('e'+s+'y'),g('e'+s+'z')).normalize();_q.setFromUnitVectors(this.r['a'+s],_a);B['arm'+s].quaternion.copy(_q);_c.copy(this.r['e'+s]).applyQuaternion(_q);_q2.setFromUnitVectors(_c,_b).multiply(_q);B['fore'+s].quaternion.copy(_q3.copy(_q).invert().multiply(_q2));
      const f=s=='L'?g('fg'):g('fgR'),ax=_c.set(0,0,1).cross(this.r['e'+s]).normalize(),sg=s=='L'?-1:1;_c.set(0,0,1);B['fa'+s].quaternion.setFromAxisAngle(_c,sg*f*.75);B['fb'+s].quaternion.setFromAxisAngle(_c,sg*f*1.0)}
    if(this.gun&&this.gun.visible){ // alinear el arma con el antebrazo
      B.handR.updateWorldMatrix(true,false);const h=B.handR;_q.setFromRotationMatrix(h.matrixWorld).invert();if(this.aim>0){_e.set(-this.pitch,this.yaw,0,'YXZ');_q2.setFromEuler(_e)}else{_a.copy(this.r.eR).applyQuaternion(h.getWorldQuaternion(_q3));_q2.setFromUnitVectors(_c.set(0,0,1),_a)}this.gun.quaternion.copy(_q.multiply(_q2));_a.copy(this.r.eR).multiplyScalar(.085);this.gun.position.copy(_a);if(this.aim>0){_a.set(0,.035,0).applyQuaternion(this.gun.quaternion);this.gun.position.add(_a)}}
  }
  place(x,y,z,yaw){this.root.position.set(x,y,z);this.yaw=yaw;this.root.rotation.y=yaw;const d=this.state=='dead'?1:0;this.fall=(this.fall||0)+(d-(this.fall||0))*.13;if(!d&&this.fall<.02)this.fall=0;this.body.rotation.x=-this.fall*1.5*(this.dv?1:-1);this.body.position.y=this.fall*.13;if(this.fall>.01)this.B.hips.position.y=lerp(this.B.hips.position.y,this.hipY,1)}
  headPos(o=new V){return this.B.head.getWorldPosition(o)}
  dispose(){this.scene.remove(this.root);this.sk.dispose()}
}
