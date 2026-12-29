const { chromium } = require('playwright');
const BASE='http://127.0.0.1:8998/inicio/pro37.html';
async function abre(opts={}){
  const {w=1440,h=900,aluno='ativo',jeito='a',extra='',init=null,tema=null,browser:br}=opts;
  const browser = br || await chromium.launch();
  const ctx = await browser.newContext({viewport:{width:w,height:h}});
  const page = await ctx.newPage();
  const log={pageerror:[],console:[],reqfail:[],http:[]};
  page.on('pageerror',e=>log.pageerror.push(String(e&&e.stack||e)));
  page.on('console',m=>{ if(['error','warning'].includes(m.type())) log.console.push(m.type()+': '+m.text()+' @'+(m.location().url||'')); });
  page.on('requestfailed',r=>log.reqfail.push(r.url()+' '+(r.failure()&&r.failure().errorText)));
  page.on('response',r=>{ if(r.status()>=400) log.http.push(r.status()+' '+r.url()); });
  if(init) await page.addInitScript(init);
  const url = opts.url || (BASE+'?jeito='+jeito+'&aluno='+aluno+extra);
  await page.goto(url,{waitUntil:'load'});
  await page.waitForTimeout(opts.espera||1500);
  return {browser,ctx,page,log};
}
module.exports={abre,BASE,chromium};
