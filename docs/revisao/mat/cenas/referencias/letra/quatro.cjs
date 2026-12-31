// node quatro.cjs <LxA> <tema> <sufixo> <letras...>  → 3 páginas por letra
const P=require('/home/user/Aprendice/ferramentas/revisao-cenas/pagina.cjs'),{foto}=require('./let.cjs');const [,,l,tm,suf,...ks]=process.argv;
(async()=>{const b=await P.navegador(),j=[];for(const k of ks)for(const [n,r] of [['log','M06.3?p=2'],['mover','M05.3?p=3'],['razao','M02.2?p=1']])j.push([k,n,r]);
await Promise.all([1,2,3,4].map(async()=>{while(j.length){const [k,n,r]=j.shift();const {p,erros}=await foto(b,r,l,tm,k,`t/${n}-${k}${suf}.png`);
 const m=await p.evaluate(()=>{const v=[];for(const f of document.querySelectorAll('.fo-fich .fo-folha')){const R=f.getBoundingClientRect(),bt=f.querySelector('.fo-bt-ir')?.getBoundingClientRect();
   const w=document.createTreeWalker(f,NodeFilter.SHOW_TEXT);while(w.nextNode()){const n=w.currentNode;if(!n.textContent.trim())continue;const g=document.createRange();g.selectNodeContents(n);for(const q of g.getClientRects()){if(!q.width)continue;const e=n.parentElement;if(+getComputedStyle(e).opacity===0)continue;const t=n.textContent.trim().slice(0,22);
     if(q.right>R.right+1||q.left<R.left-1||q.bottom>R.bottom+1)v.push('fora: '+t);if(bt&&!e.closest('.fo-bt-ir,.fo-bt-2,.fo-pe')&&q.bottom>bt.top+2&&q.left<bt.right+200&&q.right>bt.left)v.push('no botão: '+t);}}
   for(const li of f.querySelectorAll('.fo-ex li')){const L=li.getBoundingClientRect();for(const x of li.children){const q=x.getBoundingClientRect();if(q.top<L.top-3||q.bottom>L.bottom+3)v.push('linha: '+x.textContent.slice(0,22)+' '+Math.round(q.height-L.height));}}
   for(const g of f.querySelectorAll('.fo-g,td,th'))if(g.scrollWidth>g.clientWidth+2)v.push('largo: '+g.textContent.slice(0,20));}
  const cinza=[...document.querySelectorAll('.fo-fich *')].filter(e=>[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())&&e.getClientRects().length).map(e=>{const c=getComputedStyle(e),x=e instanceof SVGElement?c.fill:c.color;return [e.textContent.trim().slice(0,24),x,c.fontFamily.split(',')[0],c.opacity]});
  return {v,cores:[...new Set(cinza.filter(c=>!/Letra|Inter|Kalam/.test(c[2])).map(c=>c[0]+c[1]+' '+c[2]))]}});
 console.log(k,n,l,tm,JSON.stringify(m),erros.join('|').slice(0,200)); await p.context().close();}}));await b.close();})();
