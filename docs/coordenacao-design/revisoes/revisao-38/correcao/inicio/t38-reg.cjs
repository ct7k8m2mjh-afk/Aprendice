// Rodada 38, regressão: os caminhos principais da aba Início no arquivo novo, com cliques de verdade (mouse e teclado),
// em 1440 e 1280. Tem de dar 0 erro de página e 0 erro no console.
module.exports = async (L) => {
  const { nova, T, ativo, plano, rolaAte, NOVO } = L;
  const ok = [], falhou = [], erros = [];
  let ultima = ''; const confere = (n, c, x) => (ultima = n, c ? ok : falhou).push(n + (c || x === undefined ? '' : ' -> ' + JSON.stringify(x).slice(0, 300)));
  const rota = (p) => p.evaluate(() => window.__rota14());
  const volta = async (p) => { await T(p, 450); await p.click('.t28-volta, .conteudo.d14 [data-vai=""]'); await T(p, 450); };
  for (const w of [1440, 1280]) {
    const N = (t) => `${w} ${t}`;
    let p, f, e;
    try {
    /* ---------------- aluno que já estuda ---------------- */
    p = await nova(NOVO, { w });
    confere(N('abre com as dez matérias, o Continuar e sem rolagem lateral'), await p.evaluate(() => document.querySelectorAll('.s9-m').length === 10 && !!document.querySelector('.c33-vai') && document.documentElement.scrollWidth === document.documentElement.clientWidth));
    await p.click('.s9-m[data-mat="mat"]'); await T(p, 600);
    confere(N('matéria abre os temas'), await p.evaluate(() => document.querySelectorAll('.s9-t').length === 17 && document.querySelector('#s9a-t').textContent === 'Matemática'));
    await p.click('.s9-t'); await T(p, 900); e = await plano(p);
    confere(N('tema monta o plano com 1 tarefa'), e.ids.length === 1 && /^mat\|/.test(e.ids[0]) && await p.evaluate(() => document.querySelectorAll('.bp-fila .bp-p').length === 1), e);
    await p.click('.bp-mais9 button'); await T(p, 700); await p.click('.s9-m[data-mat="qui"]'); await T(p, 600); await p.click('.s9-t >> nth=1'); await T(p, 900); e = await plano(p);
    confere(N('"Adicionar" põe a 2ª tarefa e ela fica aberta'), e.ids.length === 2 && e.atual === 1, e);
    await p.click('.bp-p[data-i="0"] .bp-aba'); await T(p, 900); e = await plano(p); f = await ativo(p);
    confere(N('tocar no cartão fechado abre esse cartão'), e.atual === 0, e);
    await p.click('.op-pausa'); await T(p, 200); const pausa1 = (await plano(p)).pausado; await p.click('.op-pausa'); await T(p, 200);
    confere(N('o botão de pausar pausa e volta'), pausa1 === true && (await plano(p)).pausado === false);
    await p.click('.bp-p[aria-current="true"] .pz-feito'); await T(p, 2200); e = await plano(p); f = await ativo(p);
    confere(N('"Marcar como feita" marca, passa para a outra tarefa e o foco acompanha'), e.feitas.length === 1 && e.atual === 1 && /pz-feito/.test(f) && /visivel/.test(f), [e, f]);
    await p.click('.bp-p[data-i="0"] .bp-aba'); await T(p, 900); await p.click('.bp-p[aria-current="true"] .pz-feito'); await T(p, 400); e = await plano(p);
    confere(N('desmarcar a tarefa feita'), e.feitas.length === 0, e);
    await p.click('.bp-p[aria-current="true"] .bp-tira9'); await T(p, 700); e = await plano(p);
    confere(N('o "x" tira a tarefa do plano'), e.ids.length === 1 && /^qui\|/.test(e.ids[0]), e);
    await p.click('.bp-p[aria-current="true"] .pz-tecla-g'); await T(p, 500);
    confere(N('"Começar" abre a tela de questões da tarefa'), /^q\/qui\|/.test(await rota(p)) && await p.evaluate(() => /Química/.test(document.querySelector('.t28').innerText)));
    await p.click('.sim36-bt'); await T(p, 200); await volta(p);
    const cont = await p.evaluate(() => [document.querySelector('.nv-cont .pz-mat').textContent, document.querySelector('.nv-cont-onde').textContent, (document.querySelector('.c33-cab b') || {}).textContent]); f = await ativo(p);
    confere(N('de volta ao Início, o Continuar mostra Química na questão 2 e o foco está no "Começar"'), (await rota(p)) === '' && cont[0] === 'Química' && /^Questão 2 de/.test(cont[1]) && cont[2] === '2' && /pz-tecla-g/.test(f), [cont, f]);
    await p.click('.c33-vai'); await T(p, 500);
    confere(N('"Continuar" abre o estudo do cartão'), /^q\/qui\|/.test(await rota(p)));
    await volta(p); f = await ativo(p); confere(N('volta do Continuar com o foco nele'), /c33-vai/.test(f), f);
    await p.click('.in2-anos2-ano[data-ano="2024"]'); await T(p, 500); confere(N('ano 2024 abre o simulado da Unesp 2024'), (await rota(p)) === 'sim/2024' && await p.evaluate(() => /Unesp 2024/.test(document.querySelector('.t28').innerText)));
    await volta(p); f = await ativo(p); confere(N('volta do ano com o foco no ano'), /in2-anos2-ano/.test(f) && /2024/.test(f), f);
    await p.click('#ins20'); await T(p, 500); confere(N('o link de inscrição mostra para onde leva'), (await rota(p)) === 'fora'); await volta(p);
    await p.click('.fl15'); await T(p, 500); confere(N('Flashcards abre a aba Flashcards'), (await rota(p)) === 'flashcards'); await volta(p); f = await ativo(p); confere(N('volta dos Flashcards com o foco no cartão'), /fl15/.test(f), f);
    await rolaAte(p, '.bq-tecla'); await p.click('.bq-tecla'); await T(p, 500); confere(N('"Treinar" abre a matéria'), /^m\//.test(await rota(p))); await volta(p); f = await ativo(p); confere(N('volta do Treinar com o foco nele'), /bq-tecla/.test(f), f);
    for (const [href, r] of [['#/m/mat', 'm/mat'], ['#/flashcards', 'flashcards'], ['#/revisao', 'revisao'], ['#/simulados', 'simulados'], ['#/config', 'config']]) {
      await p.click(`.lado a[href="${href}"]`); await T(p, 450); const r1 = await rota(p), marcado = await p.evaluate((h) => { const a = document.querySelector(`.lado a[href="${h}"]`); return a.classList.contains('ativo') && a.getAttribute('aria-current') === 'page'; }, href);
      confere(N(`menu ${href} abre ${r} e marca o item`), r1 === r && marcado, [r1, marcado]);
    }
    await p.click('.lado a[href="#/"]'); await T(p, 450); confere(N('o Início do menu volta ao Início'), (await rota(p)) === '' && await p.evaluate(() => !document.querySelector('.conteudo.in2').hidden));
    // estatísticas
    await rolaAte(p, '.pv-todos'); await p.click('.pv-todos'); await T(p, 2600); confere(N('"Ver todas" abre Minhas estatísticas'), (await rota(p)) === 'estatisticas' && await p.evaluate(() => !!document.querySelector('.es29')));
    await p.keyboard.press('ArrowLeft'); await T(p, 600); await p.keyboard.press('End'); await T(p, 600);
    await p.click('.es29-volta'); await T(p, 600); f = await ativo(p); confere(N('volta das estatísticas com o foco em "Ver todas"'), (await rota(p)) === '' && /pv-todos/.test(f), f);
    // busca do topo
    await p.evaluate(() => scrollTo(0, 0)); await p.click('.busca-btn'); await T(p, 250); await p.keyboard.type('gene'); await T(p, 250);
    confere(N('busca do topo: "gene" traz resultados'), await p.evaluate(() => document.querySelectorAll('.b14-res button').length >= 2));
    await p.click('.b14-res button >> nth=0'); await T(p, 500); confere(N('o resultado abre o destino e a busca fecha'), !!(await rota(p)) && await p.evaluate(() => document.querySelector('.b14').hidden && !document.querySelector('.casca').inert)); await volta(p);
    await p.keyboard.press('Control+k'); await T(p, 250); const aberta = await p.evaluate(() => !document.querySelector('.b14').hidden); await p.keyboard.press('Escape'); await T(p, 250);
    confere(N('Ctrl+K abre a busca e Esc fecha'), aberta && await p.evaluate(() => document.querySelector('.b14').hidden));
    // perfil
    await p.click('.perfil-chip'); await T(p, 250); await p.click('.pp14 button'); await T(p, 500); confere(N('Meu perfil → Configurações'), (await rota(p)) === 'config'); await volta(p); f = await ativo(p); confere(N('volta das Configurações com o foco em "Meu perfil"'), /perfil-chip/.test(f), f);
    await p.click('.perfil-chip'); await T(p, 250); { const c = await L.centro(p, '#in2-ingresso h1'); await p.mouse.click(c[0], c[1]); } await T(p, 250); confere(N('clicar fora fecha o painel do perfil'), await p.evaluate(() => !document.querySelector('.pp14')));
    // meta
    await rolaAte(p, '.m15'); await p.click('.mt17-muda'); await T(p, 300); await p.click('.mt17-op >> nth=3'); await T(p, 2500);
    confere(N('meta: Mudar → 200'), await p.evaluate(() => /92\s*de 200 questões/.test(document.querySelector('.m15 .mp-total').innerText)));
    await p.click('.mt17-muda'); await T(p, 300); await p.fill('#mt19-campo', '120'); await p.keyboard.press('Enter'); await T(p, 600);
    confere(N('meta: outro número (120) pelo teclado'), await p.evaluate(() => /de 120 questões/.test(document.querySelector('.m15 .mp-total').innerText) && document.querySelector('.m15-frase').innerText.trim() === 'Faltam 28: uns 10 por dia até domingo.'), await p.evaluate(() => document.querySelector('.m15').innerText.slice(0, 120)));
    await p.click('.mt17-muda'); await T(p, 500); await p.click('.mt17-cancela'); await T(p, 300); confere(N('meta: Cancelar fecha sem mudar'), await p.evaluate(() => /de 120/.test(document.querySelector('.m15 .mp-total').innerText) && !document.querySelector('.mt17-ops')));
    // data
    await p.evaluate(() => scrollTo(0, 0)); await p.click('#pz-data-bt'); await T(p, 450); await p.click('#pz-data-form button[type=submit]'); await T(p, 300);
    confere(N('data: Salvar sem data avisa'), await p.evaluate(() => { const a = document.querySelector('.erro28'); return a && !a.hidden && a.textContent === 'Escolha a data da prova.'; }));
    await p.fill('#pz-data-campo', '2027-11-07'); await p.click('#pz-data-form button[type=submit]'); await T(p, 450);
    confere(N('data: salvar mostra as semanas e "sua data"'), await p.evaluate(() => /semanas para a prova, em 7 de novembro de 2027/.test(document.querySelector('#pz-data').innerText) && !document.querySelector('#pz-data-selo').hidden && document.querySelector('#pz-data-bt').textContent === 'Trocar a data'));
    await p.click('#pz-data-bt'); await T(p, 450); await p.click('#pz-data-cancela'); await T(p, 450); confere(N('data: Trocar → Cancelar mantém a data'), await p.evaluate(() => /7 de novembro/.test(document.querySelector('#pz-data').innerText) && document.querySelector('#pz-data-form').hidden));
    // provas
    await p.click('.in2-aba.mais'); await T(p, 300); await p.click('.pr14 button >> nth=0'); await T(p, 600);
    confere(N('"+" põe a aba ENEM, troca a prova da tela e a data volta a "a definir"'), await p.evaluate(() => document.querySelector('.in2-aba.on').textContent === 'ENEM' && document.querySelector('#in2-ingresso h1').textContent === 'ENEM' && /a definir/.test(document.querySelector('#pz-data').innerText) && [...document.querySelectorAll('.in2-anos2-ano:not([hidden])')].map((b) => b.textContent).join() === '2025,2024,2023,2022,2021,2020'));
    await p.click('#in2-aba-unesp'); await T(p, 500); confere(N('voltar para a aba Unesp traz a data dela'), await p.evaluate(() => document.querySelector('#in2-ingresso h1').textContent === 'Unesp' && /7 de novembro/.test(document.querySelector('#pz-data').innerText)));
    // tema
    const tema0 = await p.evaluate(() => document.documentElement.dataset.theme || 'light'); await p.click('.tema-seg button[aria-label^="Noite"]'); await T(p, 500); const tema1 = await p.evaluate(() => document.documentElement.dataset.theme); await p.click('.tema-seg button[aria-label^="Dia"]'); await T(p, 400);
    confere(N('Dia/Noite troca o tema e volta'), tema1 === 'dark' && (await p.evaluate(() => document.documentElement.dataset.theme || 'light')) === tema0, [tema0, tema1]);
    // teclado: a ordem do Tab nunca cai fora da página
    await p.evaluate(() => { scrollTo(0, 0); document.activeElement.blur(); }); const paradas = []; for (let i = 0; i < 40; i++) { await p.keyboard.press('Tab'); paradas.push(await ativo(p)); }
    // (o fim da página devolve o foco ao começo passando uma vez pelo vazio: isso é do navegador e já era assim)
    confere(N('40 passos de Tab: nenhum em botão escondido e no máximo a volta do fim da página'), paradas.every((x) => x === 'BODY' || /visivel/.test(x)) && paradas.filter((x) => x === 'BODY').length <= 1, paradas.filter((x) => x === 'BODY' || !/visivel/.test(x)));
    await p.keyboard.press('Enter'); await T(p, 400);
    confere(N('sem erro de página nem do console (aluno que já estuda)'), p.erros.length === 0, p.erros); erros.push(...p.erros); await p.fecha();
    } catch (x) { falhou.push(N('TRAVOU (aluno que já estuda): ') + String(x.message).split('\n').slice(0, 2).join(' ') + ' | depois de: ' + ultima); }
    try {
    /* ---------------- primeiro acesso ---------------- */
    p = await nova(NOVO, { w, aluno: 'novo' }); f = '';
    confere(N('1º acesso: abre com as boas-vindas e a pergunta da prova'), await p.evaluate(() => !!document.querySelector('.nv-cont.bv17') && document.querySelectorAll('.sp17-lista button').length === 7));
    await p.evaluate(() => scrollTo(0, 0)); await p.click('.sp17-lista button[data-prova="ENEM"]'); await T(p, 700);
    confere(N('1º acesso: escolher ENEM monta o cartão da prova'), await p.evaluate(() => document.querySelector('#in2-ingresso h1').textContent === 'ENEM' && !document.querySelector('.sp17') && document.querySelectorAll('.in2-anos2-ano:not([hidden])').length === 6));
    await rolaAte(p, '.m15'); await p.click('.mt17-op >> nth=1'); await T(p, 600); confere(N('1º acesso: meta de 100'), await p.evaluate(() => /0\s*de 100 questões/.test(document.querySelector('.m15 .mp-total').innerText) && document.querySelector('.m15-frase').innerText.trim() === 'Dá uns 15 por dia.'), await p.evaluate(() => document.querySelector('.m15').innerText.slice(0, 100)));
    await p.click('.s9-m[data-mat="bio"]'); await T(p, 600); await p.click('.s9-t'); await T(p, 900); await p.click('.bp-p[aria-current="true"] .pz-tecla-g'); await T(p, 500);
    const r = await rota(p); await volta(p);
    confere(N('1º acesso: Começar e voltar faz aparecer o "Continue de onde parou"'), /^q\/bio\|/.test(r) && await p.evaluate(() => !!document.querySelector('.c33-vai') && document.querySelector('.nv-cont .pz-mat').textContent === 'Biologia'));
    await p.evaluate(() => scrollTo(0, 0)); await p.click('.in2-anos2-ano:not([hidden])'); await T(p, 500); confere(N('1º acesso: o primeiro ano do ENEM abre o simulado'), (await rota(p)) === 'sim/2025'); await volta(p);
    confere(N('sem erro de página nem do console (1º acesso)'), p.erros.length === 0, p.erros); erros.push(...p.erros); await p.fecha();
    p = await nova(NOVO, { w, aluno: 'novo' }); await p.click('#sp18-campo'); await p.keyboard.type('ufrgs'); await T(p, 350); await p.click('#sp18-lista li'); await T(p, 700);
    await p.click('.ac28 >> nth=0'); await T(p, 500); confere(N('1º acesso: prova sem simulado → "Ver a prova"'), (await rota(p)) === 'provas/UFRGS'); await volta(p);
    await rolaAte(p, '.pv17-bt'); await p.click('.pv17-bt'); await T(p, 500); confere(N('1º acesso: "Fazer o primeiro simulado" abre Simulados'), (await rota(p)) === 'simulados'); await volta(p); f = await ativo(p); confere(N('e a volta devolve o foco ao botão'), /pv17-bt/.test(f), f);
    confere(N('sem erro de página nem do console (1º acesso, UFRGS)'), p.erros.length === 0, p.erros); erros.push(...p.erros); await p.fecha();
    } catch (x) { falhou.push(N('TRAVOU (1º acesso): ') + String(x.message).split('\n').slice(0, 2).join(' ') + ' | depois de: ' + ultima); }
    try {
    /* ---------------- jeito b (tem de continuar como estava) ---------------- */
    p = await nova(NOVO, { w, jeito: 'b' }); await p.click('.bp-vz-bt'); await T(p, 600); await p.click('.s9-m[data-mat="mat"]'); await T(p, 600); await p.click('.s9-t'); await T(p, 600); await p.click('.t9-pronto'); await T(p, 900);
    const b = await plano(p); confere(N('jeito b: montar o plano na outra tela e voltar'), b.ids.length === 1 && await p.evaluate(() => document.querySelectorAll('.bp-fila .bp-p').length === 1 && !!document.querySelector('.bp-editar')), b);
    confere(N('sem erro de página nem do console (jeito b)'), p.erros.length === 0, p.erros); erros.push(...p.erros); await p.fecha();
    } catch (x) { falhou.push(N('TRAVOU (jeito b): ') + String(x.message).split('\n').slice(0, 2).join(' ') + ' | depois de: ' + ultima); }
  }
  console.log('REGRESSÃO: PASSOU', ok.length, 'de', ok.length + falhou.length); console.log('FALHOU', JSON.stringify(falhou, null, 1)); console.log('ERROS DE PÁGINA E DO CONSOLE:', erros.length, JSON.stringify(erros.slice(0, 8)));
};
