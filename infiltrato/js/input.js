// Entrada unificada: teclado + ratón, táctil y mando.
export const I={mx:0,my:0,lx:0,ly:0,k:{},hit:{},touch:false,aim:false,fire:false,run:false,gas:0,brake:0,hand:false,locked:false,drag:false,sens:1,enabled:true};
const MAP={KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:'jump',ShiftLeft:'run',ShiftRight:'run',KeyC:'crouch',ControlLeft:'crouch',KeyE:'use',KeyF:'enter',KeyR:'reload',KeyQ:'weapon',KeyM:'map',KeyJ:'map',Escape:'pause',KeyP:'pause',Enter:'ok',KeyH:'horn'};
const press=n=>{I.k[n]=1;I.hit[n]=1},rel=n=>{I.k[n]=0};
export const took=n=>{const v=I.hit[n];I.hit[n]=0;return v};
export const flush=()=>{I.hit={};};
export function initInput(cv,ui){
  addEventListener('keydown',e=>{const n=MAP[e.code];if(n){if(!e.repeat)press(n);if(!/pause/.test(n))e.preventDefault();setTouch(false)}});
  addEventListener('keyup',e=>{const n=MAP[e.code];if(n)rel(n)});addEventListener('blur',()=>{I.k={};I.fire=I.aim=false});
  cv.addEventListener('mousedown',e=>{if(I.touch)return;if(!I.locked&&ui.playing()){try{const p=cv.requestPointerLock?.();p?.catch?.(()=>{I.nolock=true})}catch{I.nolock=true}}if(e.button==0){if(I.locked||I.nolock)I.fire=true;I.drag=true}if(e.button==2)I.aim=true});
  addEventListener('mouseup',e=>{if(e.button==0){I.fire=false;I.drag=false}if(e.button==2)I.aim=false});cv.addEventListener('contextmenu',e=>e.preventDefault());
  document.addEventListener('pointerlockchange',()=>{const w=I.locked;I.locked=document.pointerLockElement===cv;if(w&&!I.locked&&ui.playing())ui.pause()});document.addEventListener('pointerlockerror',()=>I.nolock=true);
  addEventListener('mousemove',e=>{if(I.touch)return;I.ex=e.clientX/innerWidth;if(I.locked||I.drag||(I.nolock&&ui.playing())){I.lx+=e.movementX*.0023*I.sens;I.ly+=e.movementY*.0023*I.sens}});
  addEventListener('wheel',()=>{if(ui.playing())I.hit.weapon=1},{passive:true});
  // táctil
  const joy=document.getElementById('joy'),nub=joy.firstElementChild;let jid=null,jx,jy,cid=null,cx,cy;
  const setTouch=t=>{if(I.touch!==t){I.touch=t;document.body.classList.toggle('touch',t)}};I.setTouch=setTouch;if(matchMedia('(pointer:coarse)').matches)setTouch(true);
  addEventListener('touchstart',()=>setTouch(true),{passive:true});
  cv.addEventListener('touchstart',e=>{e.preventDefault();for(const t of e.changedTouches){if(t.clientX<innerWidth*.45&&jid===null){jid=t.identifier;jx=t.clientX;jy=t.clientY;joy.style.left=jx+'px';joy.style.top=jy+'px';joy.classList.add('on')}else if(cid===null){cid=t.identifier;cx=t.clientX;cy=t.clientY}}},{passive:false});
  cv.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches){if(t.identifier===jid){let dx=t.clientX-jx,dy=t.clientY-jy;const l=Math.hypot(dx,dy),R=56;if(l>R){dx*=R/l;dy*=R/l}nub.style.transform=`translate(${dx}px,${dy}px)`;I.tx=dx/R;I.ty=-dy/R}else if(t.identifier===cid){I.lx+=(t.clientX-cx)*.0062*I.sens;I.ly+=(t.clientY-cy)*.0052*I.sens;cx=t.clientX;cy=t.clientY}}},{passive:false});
  const end=e=>{for(const t of e.changedTouches){if(t.identifier===jid){jid=null;I.tx=I.ty=0;nub.style.transform='';joy.classList.remove('on')}if(t.identifier===cid)cid=null}};cv.addEventListener('touchend',end);cv.addEventListener('touchcancel',end);
  for(const b of document.querySelectorAll('[data-k]')){const n=b.dataset.k;let id=null,px,py;const dn=e=>{e.preventDefault();b.classList.add('on');if(e.changedTouches){id=e.changedTouches[0].identifier;px=e.changedTouches[0].clientX;py=e.changedTouches[0].clientY}if(n=='fire')I.fire=true;else if(n=='aim')I.taim=!I.taim,b.classList.toggle('lock',I.taim);else press(n)},up=e=>{e.preventDefault();b.classList.remove('on');if(n=='fire')I.fire=false;else rel(n)};
    b.addEventListener('touchstart',dn,{passive:false});b.addEventListener('touchend',up,{passive:false});b.addEventListener('touchcancel',up,{passive:false});b.addEventListener('mousedown',dn);b.addEventListener('mouseup',up);
    if(n=='fire'||n=='aim')b.addEventListener('touchmove',e=>{for(const t of e.changedTouches)if(t.identifier===id){I.lx+=(t.clientX-px)*.0055*I.sens;I.ly+=(t.clientY-py)*.0045*I.sens;px=t.clientX;py=t.clientY}},{passive:false})}
}
let gpB={};
export function poll(){const k=I.k;I.mx=(k.right?1:0)-(k.left?1:0)+(I.tx||0);I.my=(k.up?1:0)-(k.down?1:0)+(I.ty||0);I.run=!!k.run;I.gfire=false;I.gaim=false;
  const g=navigator.getGamepads?.()[0];if(g){const z=v=>Math.abs(v)<.16?0:v;I.mx+=z(g.axes[0]);I.my-=z(g.axes[1]);I.lx+=z(g.axes[2])*.045;I.ly+=z(g.axes[3])*.032;const B=(i,n)=>{const p=g.buttons[i]?.pressed;if(p&&!gpB[i])press(n);if(!p&&gpB[i])rel(n);gpB[i]=p};B(0,'jump');B(1,'crouch');B(2,'use');B(3,'enter');B(5,'weapon');B(9,'pause');B(8,'map');B(10,'run');I.gfire=g.buttons[7]?.pressed;I.gaim=g.buttons[6]?.pressed;I.gt=g.buttons[7]?.value||0;I.gb=g.buttons[6]?.value||0}else I.gt=I.gb=0;
  if(I.nolock&&!I.locked&&!I.touch){if(I.ex<.05)I.lx-=.03;if(I.ex>.95)I.lx+=.03}
  const l=Math.hypot(I.mx,I.my);if(l>1){I.mx/=l;I.my/=l}I.firing=I.fire||I.gfire;I.aiming=I.aim||I.taim||I.gaim}
