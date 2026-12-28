// rec.cjs modo(prev|full) ancho alto tomas... → cuadros JPG
process.chdir(__dirname);const {open}=require('./t12.cjs'),fs=require('fs'),[,,mode,W,H_,...list]=process.argv;const OUTD=process.env.OUTD||mode;const FPS=30,BEAT=60/152;(async()=>{let cur=-1,B=null;for(const n of list){
 const src=fs.readFileSync('shots.js','utf8');const t=+src.match(new RegExp('\\b'+n+':\\{t:(\\d)'))[1];
 if(t!==cur||n==='podio'){if(B)await B.end();B=await open({vp:{width:+W,height:+H_},cfg:{gfx:'high'}});const p=B.p;await p.waitForFunction(()=>!LOAD.on,null,{timeout:60000,polling:100});await p.evaluate(()=>{const f=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=g=>f(()=>{if(g.name==='loop'&&window.__stop)return;g(performance.now())})});
  await p.evaluate(t=>{start(t===0?'career':'quick',t,4,t===0?{rain:false,tyre:1,grid:3}:{})},t);await p.waitForFunction(()=>state==='race'&&!LOAD.on,null,{timeout:90000,polling:100});await p.evaluate(()=>{count=-2;WX.step=()=>{};FX.setScale&&FX.setScale(1);radio=()=>{}}).catch(()=>{});await p.addScriptTag({content:src});cur=t;
  if(n==='podio')await p.evaluate(()=>SHOTS.podio.pre());
  await p.evaluate(()=>{window.__stop=1;const s=document.createElement('style');s.textContent='body>*:not(canvas){display:none!important}*{transition:none!important}';document.head.append(s);let T=performance.now();window.__adv=ms=>{T+=ms};performance.now=()=>T});}
 const p=B.p,s=await p.evaluate(n=>({n:SHOTS[n].n,b:SHOTS[n].b}),n),N=s.n||Math.round(s.b*BEAT*FPS)+1;fs.mkdirSync(OUTD+'/'+n,{recursive:true});
 await p.evaluate(n=>shotStart(n),n);const want=mode==='prev'?(process.env.Q||'.08,.5,.92').split(',').map(q=>Math.round(q*(N-1))):null;const T0=Date.now();
 for(let i=0;i<N;i++){const see=!want||want.includes(i);await p.evaluate(([n,k,dt,T,see])=>{__adv(1000*dt);const o=FX.draw;if(!see)FX.draw=()=>{};try{shotFrame(n,k,dt,T)}finally{FX.draw=o}},[n,N>1?i/(N-1):0,1/FPS,i/FPS+3,see]);if(see)await p.screenshot({path:`${OUTD}/${n}/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:96})}
 console.log(n,N,'cuadros',((Date.now()-T0)/1000).toFixed(1)+'s');await p.evaluate(n=>SHOTS[n].out&&SHOTS[n].out(),n)}
 console.log([...new Set(B.errs)].slice(0,3));await B.end()})().catch(e=>{console.log('FALLO',e.message.slice(0,500));process.exit(1)})
