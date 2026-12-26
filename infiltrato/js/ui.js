// HUD, minimapa, diálogos, tiendas y menús.
import {THREE,clamp,lerp,Q,U} from './core.js';
import * as W from './world.js';
import {G,P,C,WP,hitmark,route} from './game.js';
import {I,took} from './input.js';
import {sfx,A,setVol} from './audio.js';
import {env} from './env.js';
export const $=i=>document.getElementById(i);const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
let map,mctx,MS=2,MX=-360,MZ=-420,mk;const MW=640,MH=690;
export const ui={mode:'title',playing:()=>ui.mode=='play',target:null,icons:[],way:null};G.ui=ui;
export function initUI(){mk=$('mini');mctx=mk.getContext('2d');map=document.createElement('canvas');map.width=MW*MS;map.height=MH*MS;const c=map.getContext('2d');c.scale(MS,MS);c.translate(-MX,-MZ);
  c.fillStyle='#8d9468';c.fillRect(MX,MZ,MW,MH);for(let x=MX;x<MX+MW;x+=5)for(let z=MZ;z<MZ+MH;z+=5){const h=W.terrainH(x,z);if(W.inTown(x,z))continue;if(h<-1){c.fillStyle='#6f98a3';c.fillRect(x,z,5.3,5.3)}else if(z>125&&Math.abs(x)>205){c.fillStyle='#d9c99b';c.fillRect(x,z,5.3,5.3)}else if(h>6){c.fillStyle=`rgba(60,58,38,${clamp(h/90,.05,.6)})`;c.fillRect(x,z,5.3,5.3)}}
  c.fillStyle='#f3ead4';c.fillRect(-212,-157,424,314);c.fillStyle='#cdbf9f';c.fillRect(-230,154,300,18);c.fillRect(70,154,144,64);c.fillRect(-206,172,8,70);
  c.lineCap='round';c.strokeStyle='#f3ead4';for(const p of W.paths){c.lineWidth=p.w*2;c.beginPath();p.pts.forEach((q,i)=>i?c.lineTo(q.x,q.z):c.moveTo(q.x,q.z));c.stroke()}
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){c.fillStyle=(i==4&&j==2)?'#a9b77c':(i==2&&j==1||i==1&&j==2)?'#dccba4':'#d6c6a4';c.fillRect(W.X[i]+4.3,W.Z[j]+4.3,W.X[i+1]-W.X[i]-8.6,W.Z[j+1]-W.Z[j]-8.6)}
  c.fillStyle='#b58a62';for(const b of W.boxes)if(b.h>4&&b.x1-b.x0>3&&b.z1-b.z0>3)c.fillRect(b.x0,b.z0,b.x1-b.x0,b.z1-b.z0);ui.map=map}
const ICON={main:['M','#b3201f'],side:['?','#c98a1f'],arm:['A','#3a3a3a'],suit:['S','#24503a'],car:['G','#2b4a68'],cafe:['C','#6a4326'],safe:['P','#1d3a78'],you:['','#fff']};
function blip(c,x,y,k,s){const [t,col]=ICON[k]||['','#b3201f'];c.fillStyle='#fff8e6';c.beginPath();c.arc(x,y,s+1.6,0,7);c.fill();c.fillStyle=col;c.beginPath();c.arc(x,y,s,0,7);c.fill();if(t){c.fillStyle='#fff8e6';c.font=`700 ${s*1.35}px Barlow,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y+.5)}}
let rT=0,rt=[];
export function hud(dt){const p=P,S=mk.width,z=p.car?1.25:1.9,c=mctx,h=S/2;const tgt=ui.target?(typeof ui.target=='function'?ui.target():ui.target):ui.way;
  rT-=dt;if(rT<0){rT=1;rt=tgt?[{x:p.pos.x,z:p.pos.z},...(Math.hypot(tgt.x-p.pos.x,tgt.z-p.pos.z)>45?route(p.pos,tgt):[]),tgt]:[]}
  c.save();c.clearRect(0,0,S,S);c.beginPath();c.arc(h,h,h-3,0,7);c.clip();c.fillStyle='#6f98a3';c.fillRect(0,0,S,S);c.translate(h,h);c.rotate(C.yaw+Math.PI);c.scale(z,z);c.translate(-p.pos.x,-p.pos.z);c.drawImage(map,MX,MZ,MW,MH);
  if(rt.length>1){rt[0]={x:p.pos.x,z:p.pos.z};c.lineJoin='round';c.strokeStyle='rgba(20,10,5,.5)';c.lineWidth=7/z*1.3;c.beginPath();rt.forEach((q,i)=>i?c.lineTo(q.x,q.z):c.moveTo(q.x,q.z));c.stroke();c.strokeStyle='#d8322a';c.lineWidth=5/z*1.3;c.stroke()}c.restore();
  const T=(x,zz,cl)=>{let dx=(x-p.pos.x)*z,dy=(zz-p.pos.z)*z;const a=C.yaw+Math.PI,X=dx*Math.cos(a)-dy*Math.sin(a),Y=dx*Math.sin(a)+dy*Math.cos(a),l=Math.hypot(X,Y),R=h-15;if(l>R){if(!cl)return null;return[h+X/l*R,h+Y/l*R]}return[h+X,h+Y]};
  for(const a of G.actors){if(a.down||a.incar)continue;const col=a.role=='enemy'?'#e02a20':a.role=='cop'?'#2f6bff':a.role=='ally'?'#3da35a':null;if(!col)continue;const q=T(a.pos.x,a.pos.z);if(q){c.fillStyle='#fff';c.beginPath();c.arc(...q,5.4,0,7);c.fill();c.fillStyle=col;c.beginPath();c.arc(...q,4,0,7);c.fill()}}
  for(const k of G.cars)if(k.ai=='cop'||k.foe){const q=T(k.pos.x,k.pos.z,1);if(q){c.fillStyle=k.foe?'#e02a20':Math.sin(G.time*9)>0?'#2f6bff':'#e02a20';c.fillRect(q[0]-5,q[1]-5,10,10)}}
  for(const i of ui.icons){const q=T(i.x,i.z,i.k=='main');if(q)blip(c,...q,i.k,8.5)}if(G.own&&G.own!==p.car){const q=T(G.own.pos.x,G.own.pos.z);if(q)blip(c,...q,'car',7)}
  if(tgt){const q=T(tgt.x,tgt.z,1);c.fillStyle='#fff8e6';c.beginPath();c.arc(...q,8,0,7);c.fill();c.fillStyle='#ffc21a';c.beginPath();c.arc(...q,6,0,7);c.fill()}
  c.save();c.translate(h,h);c.rotate(-(p.yaw-C.yaw));c.fillStyle='#fff';c.strokeStyle='#14110f';c.lineWidth=2.5;c.beginPath();c.moveTo(0,-11);c.lineTo(8,8);c.lineTo(0,4);c.lineTo(-8,8);c.closePath();c.fill();c.stroke();c.restore();
  {const a=C.yaw,nx=h+Math.sin(a)*(h-15),ny=h+Math.cos(a)*(h-15);c.fillStyle='#14110f';c.beginPath();c.arc(nx,ny,9,0,7);c.fill();c.fillStyle='#f2e6cf';c.font='700 12px Barlow,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('N',nx,ny+.5)}
  set('hpb','width',clamp(p.hp)*0+Math.max(0,p.hp)+'%');set('arb','width',p.arm+'%');$('hpb').classList.toggle('low',p.hp<28);
  tx('money','€ '+Math.round(ui.mon=(Math.abs((ui.mon??G.money)-G.money)<1?G.money:lerp(ui.mon??G.money,G.money,.12))).toLocaleString('es'));const hh=Math.floor(env.hour),mm=Math.floor((env.hour%1)*60);tx('clock',String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0'));
  if(p.car){tx('wname',p.car.s.n);tx('ammo',Math.round(Math.abs(p.car.v)*3.6)+' km/h')}else{const w=WP[p.w];tx('wname',w.n);tx('ammo',p.w=='puños'?'':p.rl>0?'Recargando':p.mag[p.w]+' / '+G.inv[w.am])}
  const st=Math.ceil(G.heat);if(ui.st!==st){ui.st=st;$('stars').innerHTML='';for(let i=0;i<4;i++)$('stars').append(el('i',i<st?'on':''));$('stars').classList.toggle('act',st>0)}$('stars').classList.toggle('lose',G.seen>4);
  $('cross').className=p.aim&&!p.car&&!G.cut?(hitmark>0?'hit':'on'):'';const wt=G.watch||0;$('eye').style.opacity=wt>.05&&wt<1&&!G.cut?1:0;$('eye').firstElementChild.style.width=clamp(wt)*100+'%';
  // guía en pantalla
  const w=$('way');if(tgt&&!G.cut){const v=ui._v||(ui._v=new THREE.Vector3()),y=(tgt.y??W.groundH(tgt.x,tgt.z))+2.4;v.set(tgt.x,y,tgt.z).project(G.cam);const d=Math.hypot(tgt.x-p.pos.x,tgt.z-p.pos.z),beh=v.z>1;let x=(beh?-v.x:v.x),yy=beh?-1:v.y;const m=.86;if(beh||Math.abs(x)>m||Math.abs(yy)>.8){x=clamp(x*(beh?9:1),-m,m);yy=clamp(yy,-.55,.7)}w.style.transform=`translate(${(x*.5+.5)*innerWidth}px,${(-yy*.5+.5)*innerHeight}px)`;w.style.opacity=d<3?0:1;w.lastElementChild.textContent=d>999?(d/1000).toFixed(1)+' km':Math.round(d)+' m'}else w.style.opacity=0;
  document.body.classList.toggle('car',!!p.car);document.body.classList.toggle('armed',p.w!='puños')}
const cache={};const tx=(i,t)=>{if(cache[i]!==t){cache[i]=t;$(i).textContent=t}},set=(i,k,v)=>{if(cache[i+k]!==v){cache[i+k]=v;$(i).style[k]=v}};
ui.stars=()=>{$('stars').classList.remove('pop');void $('stars').offsetWidth;$('stars').classList.add('pop')};
ui.toast=(t,s=2.6)=>{const e=el('p','',t);$('toasts').append(e);while($('toasts').children.length>3)$('toasts').firstChild.remove();setTimeout(()=>e.classList.add('out'),s*1000);setTimeout(()=>e.remove(),s*1000+500)};
ui.obj=t=>{const o=$('obj');if(o.textContent!==(t||'')){o.textContent=t||'';o.classList.remove('new');void o.offsetWidth;o.classList.add('new')}o.style.display=t?'':'none'};
ui.timer=t=>{const e=$('timer');e.style.display=t==null?'none':'';if(t!=null)e.textContent=Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')};
ui.bar=(n,v)=>{const e=$('boss');e.style.display=n?'':'none';if(n){e.firstElementChild.textContent=n;e.lastElementChild.firstElementChild.style.width=clamp(v)*100+'%'}};
ui.prompt=(k,t)=>{const e=$('prompt'),s=t?k+t:'';if(cache.pr===s)return;cache.pr=s;e.style.display=t?'':'none';if(t){e.firstElementChild.textContent=k;e.lastElementChild.textContent=t;e.dataset.k=k=='F'?'enter':'use'}};
ui.banner=(a,b,k='')=>{const e=$('banner');e.className='show '+k;e.children[0].textContent=a;e.children[1].textContent=b||'';clearTimeout(ui.bt);ui.bt=setTimeout(()=>e.className='',k=='big'?4600:3400)};
ui.place=t=>{const e=$('place');e.textContent=t;e.classList.remove('show');void e.offsetWidth;e.classList.add('show')};
ui.tip=t=>{const e=$('tip');e.innerHTML='';if(t)for(const s of t.split(/(\[[^\]]+\])/)){if(s[0]=='[')e.append(el('kbd','',s.slice(1,-1)));else e.append(s)}e.style.display=t?'':'none'};
ui.key=(pc,tc)=>I.touch?tc:pc;
ui.fade=(v,ms=500)=>new Promise(r=>{const f=$('fade');f.style.transition=`opacity ${ms}ms`;f.style.opacity=v;setTimeout(r,ms)});
let dlgSkip=null;export const advance=()=>dlgSkip?.();
ui.line=(who,text)=>new Promise(res=>{const d=$('dlg');d.style.display='';d.children[0].textContent=who||'';const t=d.children[1];let i=0,done=false;t.textContent='';const iv=setInterval(()=>{i+=2;t.textContent=text.slice(0,i);if(i>=text.length){clearInterval(iv);done=true}},22),t0=performance.now();dlgSkip=()=>{if(performance.now()-t0<140)return;if(!done){clearInterval(iv);t.textContent=text;done=true;return}dlgSkip=null;d.style.display='none';res()};ui.kill=()=>{clearInterval(iv);dlgSkip=null;d.style.display='none';res()}});
ui.choice=(q,opts)=>new Promise(res=>{const d=$('choice');d.innerHTML='';d.append(el('h3','',q));document.exitPointerLock?.();ui.mode='menu';opts.forEach((o,i)=>{const b=el('button','',o);b.id='opt'+i;b.onclick=()=>{d.style.display='none';ui.mode='play';sfx('ui');res(i)};d.append(b)});d.style.display=''});
ui.shop=(title,sub,items)=>new Promise(res=>{const d=$('shop');ui.mode='menu';document.exitPointerLock?.();const draw=()=>{d.innerHTML='';const b=el('div','box');b.append(el('h2','',title),el('p','sub',sub));const L=el('ul');items().forEach((it,i)=>{const li=el('li'),t=el('div');t.append(el('b','',it.n),el('span','',it.d));const bt=el('button','',it.own?it.own:it.p?'€ '+it.p.toLocaleString('es'):'Gratis');bt.id='buy'+i;bt.disabled=!!it.off||it.p>G.money;bt.onclick=()=>{G.money-=it.p||0;sfx('coin');it.f();if(it.close)out();else draw()};li.append(t,bt);L.append(li)});b.append(L);const f=el('div','ft');f.append(el('span','','Tienes € '+Math.round(G.money).toLocaleString('es')));const x=el('button','red','Salir');x.id='shopx';x.onclick=out;f.append(x);b.append(f);d.append(b)};const out=()=>{d.style.display='none';ui.mode='play';res()};ui.closeShop=out;draw();d.style.display=''});
// mapa grande
export function drawMap(){const c=$('bigmap'),r=c.getBoundingClientRect(),k=Math.min(2,devicePixelRatio);c.width=r.width*k;c.height=r.height*k;const x=c.getContext('2d'),s=Math.min(c.width/MW,c.height/MH),ox=(c.width-MW*s)/2,oy=(c.height-MH*s)/2;ui.bm={s,ox,oy,k};x.lineJoin='round';x.fillStyle='#1d1916';x.fillRect(0,0,c.width,c.height);x.drawImage(map,ox,oy,MW*s,MH*s);const T=(a,b)=>[ox+(a-MX)*s,oy+(b-MZ)*s];
  x.textAlign='center';x.font=`600 ${13*k}px Antonio,sans-serif`;for(const [n,a,b] of[['PIAZZA DEL DUOMO',-20,-14],['PUERTO',150,228],['VILLA BARONE',60,-385],['ANFITEATRO',-290,-78],['FARO',-202,256],['GIARDINI',120,45],['MERCATO',-95,40]]){const p=T(a,b);x.lineWidth=4*k;x.strokeStyle='rgba(243,234,212,.85)';x.strokeText(n,...p);x.fillStyle='#3a2a1c';x.fillText(n,...p)}
  for(const e of G.found||[]);if(G.save?.hint)for(const e of G.pick)if(e.kind=='evid')blip(x,...T(e.pos.x,e.pos.z),'main',4*k);for(const i of ui.icons)blip(x,...T(i.x,i.z),i.k,9*k);if(G.own)blip(x,...T(G.own.pos.x,G.own.pos.z),'car',7*k);const tg=ui.target?(typeof ui.target=='function'?ui.target():ui.target):null;if(tg||ui.way){const q=T((tg||ui.way).x,(tg||ui.way).z);x.fillStyle='#fff8e6';x.beginPath();x.arc(...q,9*k,0,7);x.fill();x.fillStyle='#ffc21a';x.beginPath();x.arc(...q,6*k,0,7);x.fill()}
  const q=T(P.pos.x,P.pos.z);x.save();x.translate(...q);x.rotate(Math.PI-P.yaw);x.scale(k,k);x.fillStyle='#fff';x.strokeStyle='#14110f';x.lineWidth=3;x.beginPath();x.moveTo(0,-12);x.lineTo(9,9);x.lineTo(0,4);x.lineTo(-9,9);x.closePath();x.stroke();x.fill();x.restore()}
export function mapClick(e){const c=$('bigmap'),r=c.getBoundingClientRect(),b=ui.bm,x=((e.clientX-r.left)*b.k-b.ox)/b.s+MX,z=((e.clientY-r.top)*b.k-b.oy)/b.s+MZ;ui.way=ui.way&&Math.hypot(ui.way.x-x,ui.way.z-z)<14?null:{x,z};rT=0;sfx('ui');drawMap()}
