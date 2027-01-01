const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const RAIZ=path.join(__dirname,'art');
const TIPO={'.html':'text/html; charset=utf-8','.mp4':'video/mp4','.jpg':'image/jpeg'};
exports.sobe=()=>new Promise(ok=>{const s=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]),f=path.join(RAIZ,u==='/'?'index.html':u);fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end();}const R=/bytes=(\d+)-(\d*)/.exec(q.headers.range||'');const h={'content-type':TIPO[path.extname(f)]||'application/octet-stream','accept-ranges':'bytes'};if(R){const a=+R[1],b=R[2]?+R[2]:d.length-1;r.writeHead(206,{...h,'content-range':`bytes ${a}-${b}/${d.length}`,'content-length':b-a+1});r.end(d.subarray(a,b+1));}else{r.writeHead(200,h);r.end(d);}});}).listen(0,'127.0.0.1',()=>ok({s,url:'http://127.0.0.1:'+s.address().port+'/'}));});
exports.chromium=chromium;
// banco de mentira: guarda na memória e avisa quem escuta
exports.banco=(ini)=>{const m=new Map(Object.entries(ini));let ouv=[];const snap=()=>({docs:[...m].map(([id,v])=>({id,data:()=>v}))});const avisa=()=>ouv.forEach(f=>f(snap()));
 const db={collection:()=>({onSnapshot:f=>{ouv.push(f);setTimeout(()=>f(snap()),60);},doc:id=>({set:async v=>{m.set(id,v);window.__salvas=[...m];setTimeout(avisa,30);},delete:async()=>{m.delete(id);setTimeout(avisa,30);}})})};
 window.claude={use:async n=>n==='db'?db:n==='assets'?{upload:async()=>({id:'0'.repeat(32)})}:null};};
exports.RESP=Object.fromEntries(['assistir','vaso','fim-capitulo','pouco-tempo','casas','regra'].map((k,i)=>['rev-ideia-'+k,{status:'sim',texto:'',em:1798418679684+i,...(k==='regra'?{escolha:'i6C'}:{})}]));
