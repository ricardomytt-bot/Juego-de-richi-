// node render.cjs dir_fotogramas parte partes  — 30 fps, reanudable
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),ty={'.html':'text/html','.js':'text/javascript'};const[dir,k,n]=[process.argv[2],+process.argv[3],+process.argv[4]];
(async()=>{fs.mkdirSync(dir,{recursive:true});const s=http.createServer((q,r)=>fs.readFile(path.join(root,q.url.split('?')[0]),(e,d)=>{r.writeHead(e?404:200,{'content-type':ty[path.extname(q.url.split('?')[0])]||'application/octet-stream'});r.end(d)})).listen(0);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('pageerror',e=>{console.log(e.stack);process.exit(1)});
await p.goto(`http://localhost:${s.address().port}/pagina.html`);await p.waitForFunction('window.ready||window.err',null,{timeout:120000});const N=Math.round(await p.evaluate('fin_')*30);
const w=(f,u)=>{fs.writeFileSync(f+'.t',Buffer.from(u.split(',')[1],'base64'));fs.renameSync(f+'.t',f)};
if(!k)w(dir+'/portada.jpeg',(await p.evaluate('portada()'))[1]);
for(let i=k;i<N;i+=n){const f=`${dir}/${String(i).padStart(5,'0')}.jpg`;if(fs.existsSync(f))continue;w(f,(await p.evaluate(t=>go(t),i/30))[1]);if((i-k)/n%50===0)console.log(i,'/',N)}
console.log('listo',N);await b.close();s.close()})()
