// varre.cjs SITE SAIDA.json largura tema ids.json [trabalhadores]
const { chromium } = require('playwright'); const fs=require('fs');
const [,,B,SAI,W,TEMA,IDS,N='8']=process.argv;
const ids=JSON.parse(fs.readFileSync(IDS)); // [{id,gab}]
(async()=>{
 const br=await chromium.launch(); const out=[]; let feitas=0; const fila=[...ids];
 async function conta(k){
  const ctx=await br.newContext({viewport:{width:+W,height:900}}); const p=await ctx.newPage(); p.erros=[];
  p.on('pageerror',e=>p.erros.push(e.message.slice(0,140))); p.on('console',m=>{if(m.type()==='error')p.erros.push(m.text().slice(0,140))});
  await p.goto(B+'#/login'); await p.waitForTimeout(1500);
  await p.fill('#ent-email',`varre${k}x${Date.now()%100000}@x.com`); await p.fill('#ent-senha','123456'); await p.click('.l-botao'); await p.waitForTimeout(1500);
  for(let i=0;i<8&&p.url().includes('boas-vindas');i++){await p.locator('button:has-text("Continuar"), button:has-text("Começar"), button:has-text("Pronto")').last().click().catch(()=>{});await p.waitForTimeout(500);}
  return p;}
 async function trab(k){ let p=await conta(k);
  while(fila.length){ const {id,gab}=fila.shift(); const pr=[]; p.erros.length=0;
   try{
    await p.goto(B+'#/m/geo/q/'+id); await p.evaluate(t=>document.documentElement.setAttribute('data-theme',t),TEMA);
    await p.waitForSelector('.q-bolhas button',{timeout:15000});
    const errada=['A','B','C','D','E'].find(x=>x!==gab);
    await p.locator('.q-bolhas button').nth('ABCDE'.indexOf(errada)).click(); await p.waitForTimeout(100);
    await p.locator('.btn-conf').first().click();
    await p.waitForSelector('.pg-mede [data-peca], .resolucao .cor-bloco',{timeout:8000,state:'attached'}); await p.waitForTimeout(350);
    const r=await p.evaluate(()=>{const um=!document.querySelector('.pg-mede'); if(um)document.querySelectorAll('.resolucao details').forEach(d=>d.open=true); const m=document.querySelector('.pg-mede')||document.querySelector('.resolucao'); const H=um?1e9:document.querySelector('.pg-corpo').clientHeight;
      const t=m.innerText||m.textContent; const pecas=[...m.querySelectorAll(':scope > [data-peca]')];
      const larg=[]; m.querySelectorAll('*').forEach(e=>{if(e.scrollWidth>e.clientWidth+2&&e.clientWidth>40&&getComputedStyle(e).display!=='inline')larg.push(e.className||e.tagName)});
      const imgs=[...document.querySelectorAll('.q-cartao img')].filter(i=>i.complete&&!i.naturalWidth).length;
      return {t,ids:um?[m.querySelector('.cor-errei')&&'errei',m.querySelector('.cor-resposta')&&'resposta',m.querySelector('.cor-passos,.cor-trilha')&&'passo-0',m.querySelector('.cor-outras')&&'outras'].filter(Boolean):pecas.map(e=>e.dataset.peca),altas:pecas.filter(e=>e.getBoundingClientRect().height>H).map(e=>e.dataset.peca+' '+Math.round(e.getBoundingClientRect().height)+'>'+H),larg:[...new Set(larg)].slice(0,4),lat:document.documentElement.scrollWidth>innerWidth,partes:document.querySelectorAll('.pg-ponto').length,imgs}});
    for(const re of [/\*\*/,/~~/,/\bundefined\b/,/\bNaN\b/,/\bnull\b/,/<\/?\w+>/,/\^\{?/,/\bpassos\./,/\\n/,/\[object/])if(re.test(r.t))pr.push('marca crua '+re+': '+r.t.slice(Math.max(0,r.t.search(re)-30),r.t.search(re)+30).replace(/\n/g,' '));
    if(r.altas.length)pr.push('peça mais alta que o painel: '+r.altas); if(r.larg.length)pr.push('largura estourada: '+r.larg); if(r.lat)pr.push('rolagem lateral'); if(r.imgs)pr.push('imagem quebrada');
    if(!r.ids.some(x=>/err/i.test(x)))pr.push('sem "por que eu errei": '+r.ids); if(!r.ids.includes('resposta'))pr.push('sem resposta'); if(!r.ids.includes('passo-0'))pr.push('sem passos'); if(!r.ids.some(x=>x.startsWith('outras')))pr.push('sem outras');
    if(process.env.FOTO)await p.screenshot({path:process.env.FOTO+'/'+id+'-'+W+'.png'});
    if(p.erros.length)pr.push('console: '+p.erros.join(' ; '));
    out.push({id,pr,partes:r.partes,ids:r.ids});
   }catch(e){out.push({id,pr:['FALHOU: '+e.message.slice(0,160)]}); await p.context().close(); p=await conta(k+'r'+feitas);}
   if(++feitas%50===0)fs.writeFileSync(SAI,JSON.stringify(out,null,1)); if(feitas%100===0)console.log(feitas,'de',ids.length,'com problema',out.filter(x=>x.pr.length).length);
  }}
 await Promise.all(Array.from({length:Math.min(+N,ids.length)},(_,k)=>trab(k)));
 fs.writeFileSync(SAI,JSON.stringify(out,null,1)); console.log('FIM',out.length,'com problema',out.filter(x=>x.pr.length).length); await br.close();
})();
