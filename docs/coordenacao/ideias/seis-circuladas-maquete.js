const {abre,URL}=require('./base');const e=require('../quarenta-dias/estado.js');
const S=[38,40,47,72,79,89], S2=[24,43,53,60,65,86];
const CERTA={38:'C',40:'D',47:'C',72:'D',79:'D',89:'C'};
(async()=>{await Promise.all([[1440,900,'claro',0],[1366,768,'claro',0],[1366,768,'escuro',0],[1440,900,'claro',1],[1366,768,'claro',2]].map(async([w,h,t,fase])=>{const {b,p}=await abre(w,h,e,t);
 await p.goto(URL+'#/simulado/resultado/'+e.simuladosFeitos[1].ts,{waitUntil:'domcontentloaded'});await p.waitForSelector('.gabarito-grade .gq');await p.waitForTimeout(2500);
 if(fase!==2){
 await p.addStyleTag({content:`.x-cab{display:flex;align-items:center;gap:14px;margin-bottom:18px}.x-cab .x-tx{flex:1}.x-cab h2{font:800 28px/1.15 'Inter Tight',sans-serif;margin:0;letter-spacing:-.015em}.x-cab p{margin:4px 0 0;font-size:15px;color:var(--lapis)}
 .x-apaga{opacity:.42}.x-cir{position:relative;overflow:visible!important}.x-cir svg{position:absolute;left:-8px;top:-6px;width:calc(100% + 16px);height:calc(100% + 12px);overflow:visible;z-index:3}
 .gabarito-grade{grid-template-columns:repeat(18,1fr)!important;gap:14px 12px!important}`});
 await p.evaluate(({S,S2,CERTA,fase})=>{
  const secs=[...document.querySelectorAll('.conteudo section.secao')];const pm=secs[0],qs=secs[1];
  document.querySelector('.res-sim p.fraco').remove();
  pm.before(qs);
  const cab=qs.querySelector('.cab-sec');const chips=cab.querySelector('.chips');
  cab.className='x-cab';cab.innerHTML='<div class="x-tx"><h2>'+(fase?'Agora, as próximas seis':'Comece pelas seis circuladas')+'</h2><p>As mais fáceis que você não acertou.</p></div>';cab.append(chips);
  const bt=document.querySelector('.sr-refazer');bt.textContent='Refazer estas seis';bt.className='btn';cab.append(bt);
  const o=[...document.querySelectorAll('.sr-acoes a')].pop();o.className='btn sec';
  const alvo=fase?S2:S;
  for(const x of qs.querySelectorAll('.gq')){const n=+x.querySelector('.num')?.textContent;
   if(fase&&S.includes(n)){x.classList.remove('err');x.classList.add('ok');x.querySelector('b').textContent=CERTA[n];x.dataset.feita=1;}
   if(x.dataset.feita){x.style.position='relative';x.insertAdjacentHTML('beforeend','<svg viewBox="0 0 24 24" fill="none" stroke="var(--cad-caneta,#C0392B)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="position:absolute;right:-9px;top:-10px;width:26px;height:26px"><path d="M4 13C6 15 8 18 9 20C11 14 15 7 21 3"/></svg>');continue;}if(!alvo.includes(n)){x.classList.add('x-apaga');continue;}
   x.classList.add('x-cir');const r=(n%3-1)*3;
   x.insertAdjacentHTML('beforeend',`<svg viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" stroke="var(--cad-caneta,#C0392B)" stroke-width="3" stroke-linecap="round" style="transform:rotate(${r}deg)"><path vector-effect="non-scaling-stroke" d="M34 5C70 -5 101 16 98 52C95 90 58 101 30 95C-3 88 -4 26 48 2"/></svg>`);}
 },{S,S2,CERTA,fase});}
 await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(500);await p.screenshot({path:`r2-${w}-${t}-${['novo','depois','hoje'][fase]}.png`});
 console.log(w,t,fase,await p.evaluate(()=>{const f=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)};return JSON.stringify({res:f('.res-sim'),cab:f('.x-cab'),grade:f('.gabarito-grade'),bt:f('.x-cab .btn')||f('.sr-refazer')})}));
 await b.close();}));})();
