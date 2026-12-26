// Arranque, bucle principal, calidad y menús.
import {THREE,Q,U,clamp,loading,loadTextures} from './core.js';
import * as W from './world.js';
import * as EN from './env.js';
import {G,P,C,initGame,playerUpdate,actorsUpdate,population,carsUpdate,cameraUpdate,pickupsUpdate,setW,teleport,exitCar,useCar,spawnCar,actor,removeActor} from './game.js';
import {I,initInput,poll,took} from './input.js';
import {initAudio,sfx,engine,loops,music,setVol,A,M} from './audio.js';
import {ui,$,initUI,hud,drawMap,mapClick,advance} from './ui.js';
import {Human} from './chars.js';
import * as MI from './missions.js';
const coarse=matchMedia('(pointer:coarse)').matches,test=location.hash=='#test';
let opt={q:coarse?((navigator.deviceMemory||4)>4?1:0):(navigator.hardwareConcurrency||4)>4?2:1,s:1,v:.8,m:1};try{Object.assign(opt,JSON.parse(localStorage.getItem('infiltrato-opt')||'{}'))}catch{}
const keep=()=>{try{localStorage.setItem('infiltrato-opt',JSON.stringify(opt))}catch{}};
const LV=[{shadow:1024,ao:false,post:false,dpr:1,npc:6,cars:4,det:75},{shadow:2048,ao:false,post:true,dpr:1.25,npc:11,cars:7,det:120},{shadow:4096,ao:true,post:true,dpr:1.5,npc:16,cars:10,det:210}];
const setQ=l=>{Q.level=l;Object.assign(Q,LV[l])};setQ(opt.q);
let ren;try{ren=new THREE.WebGLRenderer({canvas:$('cv'),antialias:!Q.post,powerPreference:'high-performance'})}catch(e){$('beta').textContent='Este navegador no puede mostrar gráficos 3D (WebGL2). Prueba con Chrome, Edge, Firefox o Safari actualizados.';throw e}
ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(55,1,.1,2600);G.scene=scene;G.cam=cam;let sc=1;
function size(){const d=Math.min(devicePixelRatio||1,Q.dpr)*sc;ren.setPixelRatio(d);ren.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();EN.resizePost(innerWidth,innerHeight,d)}
addEventListener('resize',()=>{size();if(ui.mode=='map')drawMap()});
function applyQ(l){setQ(l);scene.traverse(o=>{if(o.isDirectionalLight&&o.castShadow){o.shadow.mapSize.setScalar(Q.shadow);o.shadow.map?.dispose();o.shadow.map=null}});EN.initPost(cam);size();segs()}
const segs=()=>{for(const b of $('qual').children)b.classList.toggle('on',+b.dataset.q==Q.level);for(const b of $('mus').children)b.classList.toggle('on',+b.dataset.m==+A.music)};
const bar=v=>$('load').firstElementChild.style.width=v*100+'%';
loading.onProgress=(u,a,b)=>bar(.1+.85*a/b);
const nap=()=>new Promise(r=>setTimeout(r,20));
async function boot(){bar(.08);await nap();const ready=new Promise(r=>loading.onLoad=r);loadTextures(Math.min(Q.level>1?8:4,ren.capabilities.getMaxAnisotropy()));await nap();W.buildWorld(scene);await nap();EN.initEnv(scene,ren);size();EN.initPost(cam);initGame(scene,cam);initUI();MI.initMissions(scene);initInput($('cv'),ui);
  I.sens=opt.s;setVol(opt.v);A.music=!!opt.m;$('sens').value=opt.s;$('vol').value=opt.v;segs();P.pos.set(-20,.14,-30);const warm=['hero2','hero3','don','capo','mafia','rival','police','civm1','civm2','civf1','vitale'].map((k,i)=>{const h=new Human(scene,k);h.place(-34+i*1.2,.14,-24,0);h.update(.01);return h});await Promise.race([ready,new Promise(r=>setTimeout(r,20000))]);
  titleCam(0);EN.updEnv(.3,cam,{x:-24,y:0,z:-32});EN.render(cam);await nap();warm.forEach(h=>h.dispose());
  bar(1);$('load').style.display='none';$('menu').style.display='';if(MI.hasSave()){$('cont').style.display='';$('new').classList.remove('red');$('new').textContent='Nueva partida'}window.ready=1;
  if(test)window.T={THREE,G,P,C,I,W,MI,ui,cam,scene,ren,EN,Q,step,applyQ,spawnCar,actor,advance,render:()=>EN.render(cam)};else{last=performance.now();requestAnimationFrame(loop)}
  if(test)window.T.watch=watch,window.T.bright=bright,window.T.plan=()=>safe}
let last=0,ft=16,acc=0,hT=0,saveT=0,safeT=0,bellH=-1,ang=0;
function titleCam(dt){ang+=dt*.018;const a=.32+Math.sin(ang)*.5;cam.position.set(-22+Math.sin(a)*24,5.5+Math.sin(ang*1.7)*1.5,-31+Math.cos(a)*22);cam.lookAt(-34,11,-55);cam.fov=54;cam.updateProjectionMatrix();P.h.root.visible=false}
function step(dt,draw=true){U.time.value+=dt;poll();
  if(ui.mode=='title'){G.time+=dt;titleCam(dt);C.yaw=Math.PI;population(dt);actorsUpdate(dt);carsUpdate(dt);if(P.h)P.h.root.visible=false}
  else if(ui.mode=='play'){G.time+=dt;
    if(took('pause')){ui.pause();return}if(took('map')&&!G.cut){openMap();return}if(G.cut&&(I.hit.jump||I.hit.use||I.hit.ok)){I.hit={};advance()}
    G.nc=!P.car&&!P.dead?useCar():null;
    // pasos fijos para que la física no dependa de los fps
    let r=dt;while(r>1e-4){const d=Math.min(r,.034);r-=d;playerUpdate(d);actorsUpdate(d);carsUpdate(d)}
    MI.tick(dt);pickupsUpdate(dt);population(dt);G.parts.update(dt);cameraUpdate(dt);
    const c=P.car;if(c&&c.hp<=0){ui.toast('El motor se rindió. Busca otro coche');c.locked=true;c.keep=0;exitCar()}
    safeT-=dt;if(safeT<0){safeT=.8;const y=W.groundH(P.pos.x,P.pos.z);if(y>-.3&&(P.ground||P.car))P.safe={x:P.pos.x,z:P.pos.z,yaw:P.yaw}}
    if(!G.freezeHour&&!G.cut){hT+=dt;if(hT>.6){EN.setHour(EN.env.hour+hT/(EN.env.night>.6?38:80));hT=0}}
    const bh=Math.floor(EN.env.hour);if(bh!=bellH){if(bellH>=0)sfx('bell',clamp(1-Math.hypot(P.pos.x+20,P.pos.z+58)/260)*.7);bellH=bh}
    saveT+=dt;if(saveT>25){saveT=0;if(MI.S.done.length&&!MI.active())MI.save()}
    engine(c?c.v:0,G.thr||0,!!c&&!G.cut,c?.s.bike);loops(clamp((P.pos.z-40)/140),W.inTown(P.pos.x,P.pos.z)?1:.2,c?Math.abs(c.lat)*(Math.abs(c.v)>4?1:0):0,G.siren||0);M.mood=M.mood=='menu'?'calm':M.mood;
    if(draw)hud(dt);$('b-fire').textContent=P.w=='puños'?'Golpe':'Disparar'}
  else{engine(0,0,false);loops(0,.3,0,0)}
  const det=LV[Q.level].det;for(const k of W.world.chunks)k.det.visible=(k.x-cam.position.x)**2+(k.z-cam.position.z)**2<det*det;
  for(const f of W.anim)f(dt,U.time.value,cam.position);const ty=ui.mode=='title';EN.updEnv(dt,cam,ty?{x:-24,y:0,z:-32}:C.cine?C.cine.t:{x:P.pos.x+Math.sin(C.yaw)*20,y:P.pos.y,z:P.pos.z+Math.cos(C.yaw)*20})}
let slow=0;
// ---------- vigilante: si la imagen sale negra, quita efectos hasta que se vea
let safe=0,blackN=0,wT=1;
function bright(){const g=ren.getContext(),w=g.drawingBufferWidth,h=g.drawingBufferHeight,a=new Uint8Array(8*8*4);g.bindFramebuffer(g.FRAMEBUFFER,null);let m=0;for(let i=1;i<6;i++)for(let j=1;j<5;j++){g.readPixels(w*i/6|0,h*j/5|0,8,8,g.RGBA,g.UNSIGNED_BYTE,a);for(let k=0;k<a.length;k++)if(k%4<3&&a[k]>m)m=a[k]}return m}
function plan(n){safe=n;if(n==1){LV[Q.level].ao=false;applyQ(Q.level)}else if(n==2){for(const l of LV)l.ao=l.post=false;applyQ(Q.level)}else if(n==3){EN.env.noEnv=true;scene.environment=null}else if(n==4){ren.shadowMap.enabled=false;scene.traverse(o=>{if(o.material)for(const m of[].concat(o.material))m.needsUpdate=true})}
  if(n>4){const g=ren.getContext(),x=g.getExtension('WEBGL_debug_renderer_info');ui.toast('No se pueden mostrar los gráficos 3D. Haz una captura de este aviso: '+(x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):'GPU desconocida')+', error '+g.getError(),60)}}
function watch(dt){if(safe>4)return;wT-=dt;if(wT>0)return;wT=blackN?.25:2;if(bright()<14){if(++blackN>=3){blackN=0;plan(safe+1)}}else blackN=0}
$('cv').addEventListener('webglcontextlost',e=>{e.preventDefault();opt.q=Math.max(0,Q.level-1);opt.fix=1;keep();if(ui.mode=='play')ui.pause();$('beta').textContent='Se agotó la memoria gráfica. Recarga la página: se abrirá con menos calidad.';const h=$('pause').querySelector('h2');if(h)h.textContent='Se agotó la memoria gráfica. Recarga la página.'});
function loop(t){requestAnimationFrame(loop);const raw=t-last;last=t;if(document.hidden)return;const dt=clamp(raw/1000,.001,.1);step(dt);music();EN.render(cam);watch(raw/1000);
  // resolución dinámica
  if(raw<250){ft=ft*.96+raw*.04;acc+=raw;if(acc>1800){acc=0;if(ft>24&&sc>.62){sc=Math.max(.6,sc*.86);size();slow=0}else if(ft>33&&sc<=.62&&++slow>2&&Q.level>0&&!opt.fix){slow=0;sc=.85;applyQ(Q.level-1);ui.toast('Calidad ajustada para que vaya fluido')}else if(ft<14&&sc<1){sc=Math.min(1,sc*1.1);size()}}}}
// ---------- menús
const lock=()=>{if(I.touch)return;try{const p=$('cv').requestPointerLock?.();p?.catch?.(()=>{I.nolock=true})}catch{I.nolock=true}};
ui.pause=()=>{if(ui.mode!='play')return;ui.mode='pause';I.hit={};I.k={};I.fire=I.aim=false;document.exitPointerLock?.();$('restart').style.display=MI.active()&&MI.S.done.length?'':'none';
  const K=I.touch?[['Izquierda','Joystick: moverte o girar. A fondo, corres'],['Derecha','Deslizar para mirar'],['Apuntar','Se queda activo; vuelve a tocarlo para soltar'],['Botón central','Hablar, entrar, subir al coche']]:[['WASD','Moverte y conducir'],['Ratón','Mirar'],['Shift','Correr'],['Espacio','Saltar, freno de mano'],['C','Agacharte'],['E','Hablar, entrar, noquear'],['F','Subir y bajar del coche'],['Clic izquierdo','Golpear, disparar'],['Clic derecho','Apuntar'],['Q','Cambiar de arma'],['R','Recargar'],['M','Mapa'],['H','Claxon'],['Esc','Pausa']];$('keys').innerHTML='';for(const [a,b] of K){const x=document.createElement('dt'),y=document.createElement('dd');x.textContent=a;y.textContent=b;$('keys').append(x,y)}$('pause').style.display=''};
const resume=()=>{$('pause').style.display='none';$('mapv').style.display='none';ui.mode='play';I.hit={};lock()};
$('resume').onclick=resume;$('restart').onclick=()=>{resume();MI.fail('La dejaste a medias')};
$('qual').onclick=e=>{const q=e.target.dataset.q;if(q!=null){opt.q=+q;opt.fix=1;keep();sc=1;applyQ(+q)}};$('mus').onclick=e=>{const m=e.target.dataset.m;if(m!=null){A.music=!!+m;opt.m=+m;keep();segs()}};
$('sens').oninput=e=>{I.sens=opt.s=+e.target.value;keep()};$('vol').oninput=e=>{opt.v=+e.target.value;setVol(opt.v);keep()};
function openMap(){ui.mode='map';document.exitPointerLock?.();$('mapv').style.display='';drawMap()}$('mapx').onclick=resume;$('bigmap').onclick=mapClick;
addEventListener('keydown',e=>{if(e.repeat)return;if(ui.mode=='map'&&/KeyM|Escape|KeyJ/.test(e.code)){resume();e.stopImmediatePropagation()}else if(ui.mode=='pause'&&/Escape|KeyP/.test(e.code)){resume();e.stopImmediatePropagation()}else if(ui.mode=='menu'&&e.code=='Escape'&&$('shop').style.display=='')ui.closeShop?.()},true);
addEventListener('pointerdown',e=>{if(ui.mode=='play'&&G.cut)advance()});
for(const ev of['click','touchstart'])$('prompt').addEventListener(ev,e=>{e.preventDefault();e.stopPropagation();I.hit[$('prompt').dataset.k]=1},{passive:false});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(MI.S.done.length&&!MI.active())MI.save();ui.pause()}});
G.onDeath=()=>MI.respawn(false);G.onBust=()=>{if(!G.busy&&!P.dead){G.freeze=true;MI.respawn(true).then(()=>G.freeze=false)}};
G.onWater=()=>{if(G.wet)return;G.wet=true;ui.fade(1,300).then(()=>{const s=P.safe||{x:-8,z:-22,yaw:0},c=P.car;if(c){c.pos.set(s.x,W.groundH(s.x,s.z),s.z);c.yaw=s.yaw;c.v=c.lat=0;c.hp=Math.max(5,c.hp-12)}else teleport(s.x,s.z,s.yaw);C.snap=true;ui.toast('Marco no trajo bañador');G.wet=false;return ui.fade(0,400)})};
function play(cont){initAudio();sfx('ok');if(coarse){try{document.documentElement.requestFullscreen?.()?.then?.(()=>screen.orientation?.lock?.('landscape')?.catch?.(()=>{}))?.catch?.(()=>{})}catch{}}lock();
  if(!cont){MI.wipe()}else MI.load();if(cont&&MI.S.outfit!='hero1')P.h.set(MI.S.outfit);EN.setHour(cont?EN.env.hour:17.2,true);$('title').classList.add('off');document.body.classList.remove('title');ui.mode='play';P.h.root.visible=true;MI.placeEvidence();MI.refresh();M.mood='calm';
  for(const a of G.actors.slice())if(!a.incar)removeActor(a);
  if(cont){teleport(-8,-22,Math.PI);if(G.inv.pistola)setW('pistola');const n=MI.next();ui.toast(n?'Siguiente misión: '+n.n:'Has terminado la historia. Explora la ciudad',5)}else MI.begin()}
$('new').onclick=()=>play(false);$('cont').onclick=()=>play(true);
boot().catch(e=>{console.error(e);$('beta').textContent='No se pudo cargar el juego: '+e.message});
