/** foto de páginas inteiras (figura pronta, reduzir movimento): node foto.cjs <LARGxALT> <claro|escuro> <ID?p=N> […] → quadros/pag-….png */
const { navegador, abre } = require('./pagina.cjs'), [, , tam, tema, ...rotas] = process.argv;
(async () => { const b = await navegador(); await Promise.all(rotas.map(async (r) => { const { p, erros } = await abre(b, r, tam.split('x').map(Number), tema), f = `${__dirname}/saida/pag-${r.replace(/\W+/g, '-')}-${tam}-${tema}.png`; await p.waitForTimeout(300); await p.screenshot({ path: f }); console.log(f, erros.join(' ')); })); await b.close(); })();
