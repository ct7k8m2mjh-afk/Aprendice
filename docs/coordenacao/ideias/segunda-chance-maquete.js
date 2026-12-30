const {abre,URL}=require('./base');
const CSS=`.x-t{font:700 26px/1.2 'Inter Tight',sans-serif;margin:2px 0 0;letter-spacing:-.01em}
.x-q{font:500 15px/1.3 'Familjen Grotesk',sans-serif;color:var(--lapis,#5b5b66);margin:22px 0 10px}
.x-f{position:relative;background:var(--cad-papel,#FBF7EA);border:1px solid var(--cad-borda,#E6DCC0);border-radius:4px;box-shadow:0 12px 26px -14px rgba(20,24,50,.45);padding:26px 16px 22px 38px;font-family:Caveat,cursive;color:var(--cad-tinta,#1C2F74);transform:rotate(-.6deg)}
.x-f:before{content:'';position:absolute;left:26px;top:0;bottom:0;width:1px;background:#E9A9A9}
.x-n{display:flex;justify-content:space-between;font-size:23px;font-weight:500;position:relative}.x-m{position:relative;display:inline-flex;gap:8px;margin:0 9px}
.x-m svg{position:absolute;left:-10px;top:-8px;width:calc(100% + 20px);height:calc(100% + 16px);overflow:visible}
.x-c{display:flex;align-items:center;gap:10px;font-size:30px;margin-top:20px}.x-fr{display:inline-flex;flex-direction:column;align-items:center;line-height:1}.x-fr i{font-style:normal;padding:0 8px}.x-fr i:first-child{border-bottom:2px solid;padding-bottom:4px}.x-fr i:last-child{padding-top:4px}
.x-r{position:relative}.x-r svg{position:absolute;left:-7px;top:0;width:calc(100% + 14px);height:100%;overflow:visible}
.x-d{display:flex;gap:10px;margin:22px 0 0;font:400 17px/1.5 Literata,serif}.x-d svg{flex:none;margin-top:3px}
.x-risca{position:absolute;left:22%;right:22%;top:50%;height:3px;border-radius:2px;background:var(--cad-caneta,#C0392B);transform:rotate(-16deg)}`;
const C='var(--cad-caneta,#C0392B)';
const LAMP='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/></svg>';
const FOLHA=`<p class="x-q">Quem marca A costuma fazer assim</p><div class="x-f"><div class="x-n"><span>15</span><span>16</span><span>13</span><span>15</span><span>16</span><span class="x-m"><span>11</span><span>11</span><svg viewBox="0 0 100 60" preserveAspectRatio="none" fill="none" stroke="${C}" stroke-width="2.6" stroke-linecap="round"><path vector-effect="non-scaling-stroke" d="M28 8C60 -2 98 8 97 31C96 54 52 60 24 53C-4 46 -2 14 40 5"/></svg></span><span>18</span><span>12</span><span>17</span><span>24</span><span>20</span></div>
<div class="x-c"><span class="x-fr"><i>11 + 11</i><i>2</i></span> = <span class="x-r">11<svg viewBox="0 0 100 40" preserveAspectRatio="none" fill="none" stroke="${C}" stroke-width="2.8" stroke-linecap="round"><path vector-effect="non-scaling-stroke" d="M2 30C30 20 60 18 98 8"/></svg></span></div></div>`;
const Q=[['mat','P7f8a7b01','A',FOLHA,'A tabela está na ordem dos anos. O que fazer com os números antes de procurar o meio?'],
['bio','Pfa044d59','A','','A falsa-coral não tem peçonha. Como um predador reage ao ver um animal com as cores de uma cobra peçonhenta?']];
(async()=>{await Promise.all(Q.flatMap(q=>[[1440,900,'claro'],[1366,768,'claro'],[1366,768,'escuro']].map(v=>[q,v])).map(async([[m,id,L,folha,dica],[w,h,t]])=>{const {b,p}=await abre(w,h,undefined,t);
 await p.goto(URL+`#/m/${m}/q/${id}`,{waitUntil:'domcontentloaded'});await p.waitForSelector('.q-resp [role=radio]');await p.waitForTimeout(3000);
 await p.addStyleTag({content:CSS});
 await p.evaluate(({L,folha,dica,LAMP})=>{document.querySelector('#q-lado-corpo').innerHTML=`<h2 class="x-t">Não é a ${L}. Tente mais uma vez.</h2>${folha}<p class="x-d">${LAMP}<span>${dica}</span></p>`;
  const a=[...document.querySelectorAll('.q-resp [role=radio]')].find(x=>x.querySelector('.alt-l').textContent===L);a.style.cssText='position:relative';a.querySelector('.alt-l').style.opacity=.45;const s=document.createElement('span');s.className='x-risca';a.append(s);
  const d=document.querySelector('.q-dica');if(d)d.textContent='Ver a resposta';},{L,folha,dica,LAMP});
 await p.waitForTimeout(600);await p.screenshot({path:`r1-${m}-${w}-${t}.png`});
 console.log(m,w,t,await p.evaluate(()=>{const f=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)};return JSON.stringify({painel:f('#q-lado'),corpo:f('#q-lado-corpo'),t:f('.x-t'),folha:f('.x-f'),dica:f('.x-d'),caret:getComputedStyle(document.querySelector('#q-lado-corpo')).overflowY,sh:document.querySelector('#q-lado-corpo').scrollHeight,ch:document.querySelector('#q-lado-corpo').clientHeight})}));
 await b.close();}));})();
