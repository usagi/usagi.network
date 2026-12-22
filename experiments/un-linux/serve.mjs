import {createServer} from 'node:http';
import {statSync,createReadStream} from 'node:fs';
import {extname} from 'node:path';
const port=4223
const root='.build/phase5-rc5p/candidate'
const mime={'.mp4':'video/mp4','.flac':'audio/flac','.html':'text/html; charset=utf-8','.css':'text/css','.svg':'image/svg+xml','.js':'text/javascript','.mjs':'text/javascript','.mp3':'audio/mpeg','.wasm':'application/wasm','.webp':'image/webp','.woff2':'font/woff2','.jpg':'image/jpeg','.xml':'application/xml','.ico':'image/x-icon','.txt':'text/plain; charset=utf-8','.png':'image/png','.json':'application/json'};
createServer((req,res)=>{
 const fail=code=>res.writeHead(code).end();
 if(req.headers.host!=='127.0.0.1:'+port)return fail(403);
 let path=req.url.split('?')[0];
 if(!/^\/[a-zA-Z0-9_./-]*$/.test(path)||path.includes('..'))return fail(400);
 if(root==='site'&&path==='/')return res.writeHead(302,{Location:'/essay/'}).end();
 if(path.endsWith('/'))path+='index.html';
 const file=root+path;
 const stat=statSync(file,{throwIfNoEntry:false});
 if(stat?.isDirectory())return res.writeHead(301,{Location:path+'/'}).end();
 if(!stat?.isFile())return fail(404);
 const size=stat.size;
 const headers={'Content-Type':path==='/atom.xml'?'application/atom+xml; charset=utf-8':mime[extname(path)]||'application/octet-stream','Cache-Control':'no-cache','Accept-Ranges':'bytes','Cross-Origin-Resource-Policy':'same-origin'};
 let start=0,end=size-1;
 if(req.headers.range){
  const m=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range);
  if(!m)return fail(416);
  start=Number(m[1]);if(m[2])end=Math.min(end,Number(m[2]));
  if(start>end)return fail(416);
  headers['Content-Range']='bytes '+start+'-'+end+'/'+size;
 }
 res.writeHead(req.headers.range?206:200,{...headers,'Content-Length':end-start+1});
 if(req.method==='HEAD')return res.end();
 const stream=createReadStream(file,{start,end});
 res.on('close',()=>stream.destroy());
 stream.on('error',()=>res.destroy()).pipe(res);
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+(root==='site'?'/essay/':'/')));
