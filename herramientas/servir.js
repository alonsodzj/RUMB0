// sirve la carpeta aplicando _headers como Cloudflare Pages
const http=require('http'),fs=require('fs'),path=require('path');const [,,D,P,RUTA='/']=process.argv;
const reglas=[];for(const l of fs.readFileSync(D+'/_headers','utf8').split('\n')){if(!l.trim()||l.trim()[0]==='#')continue;if(/^\S/.test(l))reglas.push([new RegExp('^'+l.trim().replace(/[.+?^${}()|[\]\\]/g,'\\$&').replace('*','.*')+'$'),[]]);else reglas.at(-1)[1].push(l.trim())}
const T={html:'text/html; charset=utf-8',js:'application/javascript',css:'text/css; charset=utf-8',svg:'image/svg+xml',woff2:'font/woff2',txt:'text/plain; charset=utf-8'};
http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.startsWith(RUTA))u='/'+u.slice(RUTA.length);const f=path.join(D,u==='/'?'index.html':u);const hay=u!=='/_headers'&&fs.existsSync(f)&&fs.statSync(f).isFile(),h={'Cache-Control':'public, max-age=0, must-revalidate'};
for(const [x,ls] of reglas)if(x.test(u))for(const l of ls){if(l[0]==='!')delete h[l.slice(2)];else{const i=l.indexOf(':'),k=l.slice(0,i),v=l.slice(i+1).trim();h[k]=h[k]?h[k]+', '+v:v}}
const g=hay?f:D+'/404.html';h['Content-Type']=T[g.split('.').pop()]||'application/octet-stream';r.writeHead(hay?200:404,h);r.end(fs.readFileSync(g))}).listen(+P,'127.0.0.1');
