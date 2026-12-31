// node foto.cjs modulo salida t1 t2 ...  -> fotogramas de control
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),ty={'.html':'text/html','.js':'text/javascript','.json':'application/json'};
(async()=>{const s=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':ty[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('console',m=>/error/i.test(m.type())&&console.log(m.text()));p.on('pageerror',e=>console.log(e.stack));
const[m,o,...ts]=process.argv.slice(2);await p.goto(`http://localhost:${s.address().port}/pagina.html?m=${m}`);await p.waitForFunction('window.ready||window.err',null,{timeout:120000});const er=await p.evaluate('window.err');if(er)console.log(er);
else for(const t of ts){const[d,u]=await p.evaluate(t=>go(+t),t);console.log(t,Math.round(d)+'ms');fs.writeFileSync(`${o}_${String(t).padStart(5,'0')}.jpg`,Buffer.from(u.split(',')[1],'base64'))}
await b.close();s.close()})()
