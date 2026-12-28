import {init,chars,M,G,at,piso,scene,cam,sun,componer,out,etiqueta,R,THREE} from './motor.js';
await init();scene.background=new THREE.Color('#58b8ff');scene.add(piso(60,60,'#4fc24f','#5fd45f'));
sun.position.set(8,18,14);
const ps=[chars.richi(),chars.mama('Comandante Mamá'),chars.abuela(),chars.vecino()];
ps.forEach((p,i)=>{p.pos((i-1.5)*3.6,0,0,.2);p.cara(['feliz','n','n','izq'][i],['D','-','s','t'][i],[0,1,0,-1][i]);p.fin(1,i);scene.add(p.g)});
const s=M('sueter');ps[0].t.add(s);s.visible=false;
scene.add(at(M('patrulla'),-4,0,-9,.5),at(M('sirena_r'),-4,0,-9,.5),at(M('sirena_a'),-4,0,-9,.5),at(M('tendedero'),-4,0,-9,.5),at(M('sueter'),5,2,5,-.2),at(M('chancla'),0,2,5,.4),at(M('cohete'),0,2,5,.4),at(M('sillon'),5,0,-6,-.4),at(M('arbol'),11,0,-14),at(M('farol'),-9,0,-10),at(M('olla'),-3,0,5),at(M('taco'),-5,0,5,.6),at(M('telefono'),3,0,6),at(M('auricular'),3,.6,6),at(M('plato'),-1.4,.6,7));
scene.getObjectByName('chancla').rotation.x=1;scene.getObjectByName('cohete').rotation.x=1;
cam.position.set(0,6,30);cam.lookAt(0,3.4,0);window.go=()=>{const t=performance.now();componer();ps.forEach(p=>etiqueta(p));const d=out.toDataURL('image/jpeg',.9);return [performance.now()-t,d]};window.ready=1;
