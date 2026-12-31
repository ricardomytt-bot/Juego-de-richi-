import {init,chars,M,at,piso,scene,cam,sun,componer,out,etiqueta,THREE} from '../../video/src/motor.js';
import {Gal} from './gallina.js';
await init(['gallinas']);scene.background=new THREE.Color('#58b8ff');scene.add(piso(60,60,'#4fc24f','#5fd45f'));sun.position.set(8,18,14);
const ps=[new Gal({nombre:'Mamá',acc:['tubos'],cresta:false,color:'#ffd9ea',color2:'#ff9cc8'}),new Gal({nombre:'Richi',acc:['gorra'],cresta:false,color:'#fff3b8',color2:'#ffd34d'}),new Gal({nombre:'Don Ahorita',acc:['bigote'],color:'#c98a4b',color2:'#8a5428'}),new Gal({nombre:'Gallina'})];
ps.forEach((p,i)=>{p.pos((i-1.5)*3.4,0,2,.3-.2*i);p.idle(i,i);if(i==1)p.furia().aletea(.05);if(i==2)p.pico(1);scene.add(p.g)});
const r=chars.richi();r.pos(-5.4,0,-4,.4);r.cara('feliz','D',1).fin(1);scene.add(r.g,at(M('coche',{azul:'#ff5fa8'}),2,0,-6,.5),at(M('ollota'),6.4,0,-4,0),at(M('micro'),0,1.5,7,0,1.5));
const c=new Gal({});c.pos(2,.95,-6.2,.5);scene.add(c.g);
cam.position.set(0,5,24);cam.lookAt(0,2.6,0);window.go=()=>{const t=performance.now();componer();ps.forEach(p=>etiqueta(p));const d=out.toDataURL('image/jpeg',.9);return [performance.now()-t,d]};window.ready=1;
