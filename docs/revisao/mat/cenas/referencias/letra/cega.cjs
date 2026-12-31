// recortes só do texto pequeno, sem título e sem conta
const P=require('/home/user/Aprendice/ferramentas/revisao-cenas/pagina.cjs'),{foto}=require('./let.cjs');
(async()=>{const b=await P.navegador();for(const [k,s] of process.argv.slice(2).map(k=>[k,k])){let i=0;
 for(const [r,sel] of [['M06.3?p=2','.fo-esq p'],['M02.2?p=1','.fo-esq p'],['M05.3?p=3','.fo-dir p'],['M02.2?p=1','.fo-dir p']]){const {p}=await foto(b,r,'1440x900','claro',k,null,2);
  const c=await p.evaluate((s)=>{const q=[...document.querySelectorAll('.fo-fich '+s)].filter(e=>e.getBoundingClientRect().width>50&&!e.closest('.fo-ex,.fo-regra,.fo-cena-pe'));const e=q.reduce((a,x)=>x.textContent.length>a.textContent.length?x:a),R=e.getBoundingClientRect();return {x:R.left-8,y:R.top+1,width:R.width+16,height:R.height-1}},sel);
  await p.screenshot({path:`cega/${s}-${++i}.png`,clip:c});await p.context().close();}}await b.close();})();
