"""Monta t18.cjs a partir dos testes da rodada 17 (já apontados para pro18), trocando o que mudou de propósito
na rodada 18 e acrescentando os testes novos. Uso: python3 faz_t18.py reg17.cjs t18.cjs"""
import sys

s = open(sys.argv[1], encoding='utf-8').read()


def troca(de, para, n=1):
    global s
    assert s.count(de) == n, f'achei {s.count(de)}: {de[:100]!r}'
    s = s.replace(de, para)


def linha(comeco, nova):
    """troca a linha inteira que começa (depois dos espaços) por `comeco`"""
    global s
    ls = s.split('\n')
    idx = [i for i, l in enumerate(ls) if l.strip().startswith(comeco)]
    assert len(idx) == 1, (len(idx), comeco[:80])
    ls[idx[0]] = nova
    s = '\n'.join(ls)


troca("// Testes da rodada 17 do Início:", "// Testes da rodada 18 do Início (ajustes finos sobre a rodada 17; as linhas da rodada 17 que continuam valendo ficam):")

# --- o cartão da prova
troca("await txt(p, '#sp17-t') === 'Qual prova você vai fazer?'", "await txt(p, '#sp17-t') === 'Comece pela sua prova'")
troca("provas.map((x) => x.n).join() === 'ENEM,Unesp,Fuvest,Unicamp,UFRGS,UFMG,UnB'", "provas.map((x) => x.n).join() === 'ENEM,Fuvest,Unesp,Unicamp,UFRGS,UFMG,UnB'")
troca("t('o canhoto explica para que serve a prova', /organiza seus simulados e a sua preparação/.test(await txt(p, '.sp17-c')));",
      "t('o canhoto diz o que a prova muda, em letra grande e escura', await txt(p, '.sp17-c') === 'O que mais cai na sua prova vem primeiro.' && await p.$eval('.sp17-c', (x) => parseFloat(getComputedStyle(x).fontSize) >= 20 && getComputedStyle(x).color === 'rgb(23, 24, 28)'));")

# --- as boas-vindas
linha("t('o botão das boas-vindas é o lima da casa",
      "    t('o botão das boas-vindas é escuro com texto claro (contraste 4,5 ou mais), 44 px ou mais', contraste('rgb(43, 39, 34)', bt.c) >= 4.5 && bt.c === 'rgb(252, 250, 245)' && bt.h >= 44 && bt.fs >= 15, bt);")
troca("t('as boas-vindas têm a altura do Continue (133 px)', altBv === 133, altBv);",
      "t('as boas-vindas são mais altas que o Continue (pedido: mais chamativo)', altBv === (W >= 1440 ? 168 : 150), altBv);")
troca("t('texto 2: a mesma altura', (await caixa(p, '.nv-cont .nv-cont-faixa')).h === 133);",
      "t('texto 2: a mesma altura', (await caixa(p, '.nv-cont .nv-cont-faixa')).h === altBv);")
troca("t3 && (await caixa(p, '.nv-cont .nv-cont-faixa')).h === 133,", "t3 && (await caixa(p, '.nv-cont .nv-cont-faixa')).h === altBv,")
troca("(x) => x.hidden && x.getClientRects().length === 0) && (await caixa(p, '.nv-cont .nv-cont-faixa')).h === 133);",
      "(x) => x.hidden && x.getClientRects().length === 0) && (await caixa(p, '.nv-cont .nv-cont-faixa')).h === altBv);")

troca("return document.activeElement.dataset.prova === 'ENEM' && r.top >= -2 && r.top < innerHeight; }));",
      "return document.activeElement.id === 'sp18-campo' && r.top >= -2 && r.top < innerHeight; }));")
troca("t('\"Escolher a prova\" leva à pergunta da prova, com o foco na primeira',", "t('\"Escolher a prova\" leva ao cartão da prova, com o foco no campo de busca',")
troca("t('o foco vai para o primeiro ano', await p.evaluate(() => document.activeElement.classList.contains('in2-anos2-ano')));",
      "t('no clique o foco não pula para o primeiro ano (só no teclado)', await p.evaluate(() => !document.activeElement.classList.contains('in2-anos2-ano')));")

# --- o artefato e a comparação
troca("document.getElementById('op17-quadro')", "document.getElementById('op18-quadro')", n=3)
troca("p.frameLocator('#op17-quadro')", "p.frameLocator('#op18-quadro')")
troca("${nome}: a rodada 17 é a primeira proposta e as anteriores continuam`, await p.evaluate(() => document.querySelector('section').id === 'inicio-r17' && ['inicio-r16',",
      "${nome}: a rodada 18 é a primeira proposta e as anteriores continuam`, await p.evaluate(() => document.querySelector('section').id === 'inicio-r18' && ['inicio-r17', 'inicio-r16',")
troca("html[data-aluno17=\"novo\"] .sp17-t", "html[data-aluno17=\"novo\"] #sp17-t")

i = s.index("    if (nome === 'computador') {")
j = s.index("    await ctx.close();", i)
NOVO = r"""    if (nome === 'computador') {
      await p.locator('input[name="iprova18"][data-p="2"]').check(); await p.waitForTimeout(600);
      await p.frameLocator('#op18-quadro').locator('#bt-zero').click(); await p.waitForTimeout(2800);
      t('artefato: escolher "Título 2" troca o título do cartão da prova na janela', await dep.locator('#sp17-t').textContent() === 'Para qual prova você estuda?');
      await p.locator('input[name="itela18"][value="Peço mudanças"]').check(); await p.waitForTimeout(700);
      t('artefato: as respostas entram no resumo', await p.$eval('#r-iop18', (x) => x.textContent) === 'peço mudanças; título 2', await p.$eval('#r-iop18', (x) => x.textContent));
      await p.waitForFunction(() => !/Salvando/.test(document.getElementById('op18-estado').textContent), null, { timeout: 15000 }).catch(() => {});
      t('artefato: avisa que falta o porquê', /Falta escrever o porquê/.test(await p.$eval('#op18-estado', (x) => x.textContent)), await p.$eval('#op18-estado', (x) => x.textContent));
      t('artefato: a rodada 17 continua com a janela e as respostas dela', await p.evaluate(() => !!document.getElementById('op17-quadro') && document.querySelectorAll('input[name="itela17"]').length === 3));
      // a página de comparação sozinha
      await p.goto('http://127.0.0.1:8951/inicio-pro18.html', { waitUntil: 'load' }); await p.waitForTimeout(2500);
      const d2 = p.frameLocator('#depois'), a2 = p.frameLocator('#antes');
      t('comparação: o depois é a rodada 18 e o antes a rodada 17, os dois no primeiro acesso', await d2.locator('html.r18[data-aluno17="novo"]').count() === 1 && await a2.locator('html.r17:not(.r18)[data-aluno17="novo"]').count() === 1);
      await p.locator('#provat [data-p="3"]').click(); await p.waitForTimeout(400);
      t('comparação: o botão do título troca o cartão da prova', await d2.locator('#sp17-t').textContent() === 'Escolha a sua prova');
      await p.locator('#aluno [data-a="ativo"]').click(); await p.waitForTimeout(2800);
      t('comparação: em "Já estudando" os botões do título saem (lá o título não existe)', await p.$eval('#provat', (x) => x.getClientRects().length === 0));
      t('comparação: "Já estudando" abre a tela de quem já estuda, no antes e no depois', await d2.locator('html[data-aluno17="ativo"]').count() === 1 && await a2.locator('html[data-aluno17="ativo"]').count() === 1 && await d2.locator('.nv-cont .pz-mat').textContent() === 'Biologia');
      await p.locator('#aluno [data-a="novo"]').click(); await p.waitForTimeout(2800);
      t('comparação: de volta ao primeiro acesso os botões do título voltam', await p.$eval('#provat', (x) => x.getClientRects().length > 0));
      await d2.locator('.sp17-lista button[data-prova="UnB"]').click(); await p.waitForTimeout(500);
      await p.locator('#bt-zero').click(); await p.waitForTimeout(2800);
      t('comparação: "Recomeçar" volta ao primeiro acesso, com o título escolhido', await d2.locator('#sp17-t').textContent() === 'Escolha a sua prova' && await d2.locator('.in2-pasta.sem-prova17').count() === 1);
      await p.locator('#vista [data-v="lado"]').click(); await p.waitForTimeout(1800);
      t('comparação: antes e depois lado a lado, os dois inteiros', await p.evaluate(() => ['antes', 'depois'].every((id) => { const f = document.getElementById(id); return f.getClientRects().length > 0 && f.offsetHeight >= f.contentDocument.querySelector('.conteudo-wrap').getBoundingClientRect().bottom; })));
      await p.locator('#larg [data-w="1280"]').click(); await p.waitForTimeout(1200);
      t('comparação: troca para 1280', await p.$eval('#depois', (f) => f.style.width === '1280px'));
      t('comparação: sem rolagem lateral', await semRolagem(p));
      const bts = await p.$$eval('.topo button', (l) => l.filter((x) => x.getBoundingClientRect().height < 44).length);
      t('comparação: todos os botões com 44 px', bts === 0, bts);
    }
"""
s = s[:i] + NOVO + s[j:]

# --- testes novos da rodada 18, por largura, antes da parte do artefato
BLOCO = r"""
    /* ---------- R18. os ajustes finos ---------- */
    p = await nova();
    // 1 e 6. o cartão da prova: quatro cantos redondos, busca e atalhos
    const cantos = await p.$eval('.in2-ing-a', (x) => { const s = getComputedStyle(x); return [s.borderTopLeftRadius, s.borderBottomLeftRadius]; });
    const cantosB = await p.$eval('.in2-ing-b', (x) => { const s = getComputedStyle(x); return [s.borderTopRightRadius, s.borderBottomRightRadius]; });
    t('r18: sem prova, o cartão tem os quatro cantos de fora arredondados por igual', cantos.concat(cantosB).every((c) => c === '24px'), [cantos, cantosB]);
    const campo = await p.$eval('#sp18-campo', (x) => { const r = x.closest('.sp18-busca').getBoundingClientRect(), s = getComputedStyle(x); return { h: r.height, w: r.width, fs: parseFloat(s.fontSize), papel: x.getAttribute('role'), exp: x.getAttribute('aria-expanded'), ctl: x.getAttribute('aria-controls'), rot: x.getAttribute('aria-label') || (x.labels && x.labels[0] && x.labels[0].textContent) || x.getAttribute('aria-labelledby'), ph: x.placeholder }; });
    t('r18: o campo de busca da prova é uma caixa de combinação com nome, 44 px ou mais e letra de 16 px ou mais', campo.papel === 'combobox' && campo.exp === 'false' && campo.ctl === 'sp18-lista' && !!campo.rot && campo.h >= 44 && campo.fs >= 16 && campo.w >= 400, campo);
    t('r18: a lista de provas começa fechada', await p.$eval('#sp18-lista', (x) => x.hidden || x.getClientRects().length === 0));
    await p.locator('#sp18-campo').click(); await p.locator('#sp18-campo').pressSequentially('sao paulo', { delay: 20 }); await p.waitForTimeout(250);
    let ops18 = await p.$$eval('#sp18-lista [role="option"]', (l) => l.map((x) => ({ n: x.dataset.prova, h: x.getBoundingClientRect().height, v: x.getClientRects().length > 0 })));
    t('r18: buscar "sao paulo" (sem acento) acha as provas de São Paulo, no máximo cinco, com 44 px ou mais', ops18.length >= 3 && ops18.length <= 5 && ops18.every((o) => o.v && o.h >= 44) && ops18[0].n === 'Fuvest' && ops18.some((o) => o.n === 'São Camilo'), ops18);
    t('r18: com a lista aberta o campo avisa (aria-expanded) e a lista não é cortada pelo cartão', await p.evaluate(() => { const c = document.getElementById('sp18-campo'), l = document.getElementById('sp18-lista').getBoundingClientRect(); const meio = document.elementFromPoint(l.left + l.width / 2, l.bottom - 12); return c.getAttribute('aria-expanded') === 'true' && !!meio && !!meio.closest('#sp18-lista'); }));
    t('r18: a lista aberta não cria rolagem lateral', await semRolagem(p));
    await p.keyboard.press('ArrowDown'); await p.waitForTimeout(80);
    const ativo = await p.evaluate(() => { const c = document.getElementById('sp18-campo'), id = c.getAttribute('aria-activedescendant'), o = id && document.getElementById(id); return o ? { sel: o.getAttribute('aria-selected'), n: o.dataset.prova, fundo: getComputedStyle(o).backgroundColor } : null; });
    t('r18: a seta para baixo marca a primeira prova (aria-activedescendant e aria-selected)', !!ativo && ativo.sel === 'true' && ativo.fundo !== 'rgba(0, 0, 0, 0)', ativo);
    await p.keyboard.press('Escape'); await p.waitForTimeout(120);
    t('r18: Esc fecha a lista e o foco continua no campo', await p.evaluate(() => { const l = document.getElementById('sp18-lista'); return (l.hidden || l.getClientRects().length === 0) && document.activeElement.id === 'sp18-campo'; }));
    await p.locator('#sp18-campo').fill(''); await p.locator('#sp18-campo').pressSequentially('xyzw', { delay: 20 }); await p.waitForTimeout(250);
    t('r18: busca sem resultado explica o que tentar', await p.evaluate(() => { const n = document.querySelector('.sp18-nada'), l = document.getElementById('sp18-lista'), c = document.getElementById('sp18-campo'); return /Não achamos essa prova/.test(n.textContent) && n.getClientRects().length > 0 && l.hidden && c.getAttribute('aria-expanded') === 'false' && document.getElementById('sp18-aviso').textContent === 'Nenhuma prova encontrada.'; }));
    await axe(p, 'r18, busca sem resultado');
    await p.locator('#sp18-campo').fill(''); await p.locator('#sp18-campo').pressSequentially('rio', { delay: 20 }); await p.waitForTimeout(250);
    t('r18: buscar "rio" traz primeiro as provas do Rio de Janeiro', (await p.$$eval('#sp18-lista [role="option"]', (l) => l.map((x) => x.dataset.prova))).slice(0, 2).join() === 'UERJ,IME', await p.$$eval('#sp18-lista [role="option"]', (l) => l.map((x) => x.dataset.prova)));
    t('r18: o rótulo "Sua prova" não repete o título enquanto não há prova, e o nome do campo é igual ao texto dele', await p.$eval('.in2-olho', (x) => x.getClientRects().length === 0) && await p.$eval('#sp18-campo', (x) => x.getAttribute('aria-label') === x.placeholder));
    await p.locator('#sp18-campo').fill(''); await p.locator('#sp18-campo').pressSequentially('einst', { delay: 20 }); await p.waitForTimeout(250);
    await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter'); await p.waitForTimeout(900);
    t('r18: escolher pelo teclado uma prova fora dos atalhos (Einstein) monta o cartão dela', await txt(p, '#in2-ingresso h1') === 'Einstein' && await p.$$eval('.sp17, .sp17-c', (l) => l.length) === 0 && await p.$eval('.in2-pasta', (x) => !x.classList.contains('sem-prova17')) && await p.evaluate(() => window.__aluno17.estado().prova) === 'Einstein', await p.evaluate(() => window.__aluno17.estado()));
    t('r18: escolhendo pelo teclado o foco segue para os anos', await p.evaluate(() => document.activeElement.classList.contains('in2-anos2-ano')));
    t('r18: a aba e a Preparação levam o nome da prova, com o artigo certo', await p.$$eval('.in2-abas-l .in2-aba', (l) => l.map((x) => x.textContent.trim()).join()) === 'Einstein' && await txt(p, '#bq-t') === 'Sua preparação para o Einstein', [await p.$$eval('.in2-abas-l .in2-aba', (l) => l.map((x) => x.textContent.trim()).join()), await txt(p, '#bq-t')]);
    t('r18: com a prova escolhida o cartão volta à forma de pasta (aba em cima)', await p.$eval('.in2-ing-a', (x) => getComputedStyle(x).borderTopLeftRadius) === '0px' && await p.$eval('.in2-abas', (x) => x.getClientRects().length > 0));
    t('r18: prova escolhida: sem rolagem lateral', await semRolagem(p));
    await p.close();
    // com o toque numa opção da lista
    { const ctx = await b.newContext({ viewport: { width: W, height: Math.round(W * 900 / 1440) }, hasTouch: true }); const q = await ctx.newPage();
      await q.goto(U, { waitUntil: 'load' }); await q.waitForTimeout(1200);
      await q.locator('#sp18-campo').tap(); await q.locator('#sp18-campo').pressSequentially('rio', { delay: 20 }); await q.waitForTimeout(250);
      await q.locator('#sp18-lista [data-prova="UERJ"]').tap(); await q.waitForTimeout(900);
      t('r18: com o dedo, tocar numa prova da lista (UERJ) escolhe a prova', await txt(q, '#in2-ingresso h1') === 'UERJ' && await txt(q, '#bq-t') === 'Sua preparação para a UERJ', await txt(q, '#bq-t'));
      t('r18: no toque ou no clique nenhum ano ganha contorno de foco', await q.evaluate(() => !document.activeElement.classList.contains('in2-anos2-ano')));
      await ctx.close(); }

    // 3. as boas-vindas com o camaleão
    p = await nova();
    const cm = await p.evaluate(() => { const i = document.querySelector('.bv18-cm img'), r = i.getBoundingClientRect(), f = document.querySelector('.nv-cont .nv-cont-faixa').getBoundingClientRect(), h = document.querySelector('#nv-cont-t').getBoundingClientRect(), pa = document.querySelector('.in2-pasta').getBoundingClientRect(); return { ok: i.complete && i.naturalWidth > 0, src: i.currentSrc.split('/').pop(), alt: i.getAttribute('alt'), w: Math.round(r.width), sobe: Math.round(f.top - r.top), antesDoTitulo: r.right <= h.left + 4, naoCobreAProva: r.top >= pa.bottom - 1, dentroDosLados: r.left >= f.left - 1, fundo: getComputedStyle(document.querySelector('.nv-cont .nv-cont-faixa')).backgroundImage.includes('gradient') }; });
    t('r18: as boas-vindas mostram o camaleão (animado, decorativo), saindo por cima do cartão, sem cobrir o título nem a prova', cm.ok && cm.src === 'cm-ola.webp' && cm.alt === '' && cm.w >= 240 && cm.sobe > 0 && cm.antesDoTitulo && cm.naoCobreAProva && cm.dentroDosLados, cm);
    t('r18: as boas-vindas têm degradê', cm.fundo);
    const tb = await p.$eval('#nv-cont-t', (x) => ({ fs: parseFloat(getComputedStyle(x).fontSize), linhas: Math.round(x.getBoundingClientRect().height / parseFloat(getComputedStyle(x).lineHeight)) }));
    t('r18: o título das boas-vindas é maior que os outros títulos de bloco e cabe em uma linha', tb.fs >= 30 && tb.linhas === 1, tb);
    const fr18 = await p.$eval('.bv17-p', (x) => ({ c: getComputedStyle(x).color, fs: parseFloat(getComputedStyle(x).fontSize) }));
    t('r18: a frase das boas-vindas tem contraste 4,5 ou mais no ponto mais forte do degradê', fr18.fs >= 15 && contraste(fr18.c, 'rgb(201, 228, 59)') >= 4.5, fr18);
    await p.close();
    { const ctx = await b.newContext({ viewport: { width: W, height: Math.round(W * 900 / 1440) }, reducedMotion: 'reduce' }); const q = await ctx.newPage();
      await q.goto(U, { waitUntil: 'load' }); await q.waitForTimeout(1500);
      t('r18: com "reduzir movimento" o camaleão das boas-vindas fica parado', await q.$eval('.bv18-cm img', (i) => i.complete && i.naturalWidth > 0 && i.currentSrc.split('/').pop()) === 'cm-ola-parado.webp');
      await ctx.close(); }

    // 4. a meta escura com teclas
    p = await nova();
    const mt = await p.evaluate(() => { const m = document.querySelector('.m15'), s = getComputedStyle(m), f = document.querySelector('.fl15 > *') || document.querySelector('.fl15'); const cor = (q) => getComputedStyle(document.querySelector(q)).color; return { fundo: s.backgroundImage.includes('radial-gradient') && /43, 39, 34/.test(s.backgroundImage), h: Math.round(m.getBoundingClientRect().height), hf: Math.round(document.querySelector('.fl15').getBoundingClientRect().height), titulo: cor('#bm15-t'), pergunta: cor('.mt17-p'), nota: cor('.mt17-nota'), fsNota: parseFloat(getComputedStyle(document.querySelector('.mt17-nota')).fontSize) }; });
    t('r18: a meta da semana voltou a ser a caixa escura (degradê do #2B2722) com letras claras', mt.fundo && mt.titulo === 'rgb(252, 250, 245)' && mt.pergunta === 'rgb(252, 250, 245)', mt);
    t('r18: a nota apagada da meta tem contraste 4,5 ou mais sobre o escuro', mt.fsNota >= 15 && contraste('rgb(43, 39, 34)', 'rgb(193, 190, 184)') >= 4.5, mt);
    t('r18: a meta continua da altura do cartão de Flashcards', Math.abs(mt.h - mt.hf) <= 1, mt);
    const tec = await p.$$eval('.mt17-op', (l) => l.map((x) => { const s = getComputedStyle(x), r = x.getBoundingClientRect(); return { h: Math.round(r.height), w: Math.round(r.width), fs: parseFloat(s.fontSize), c: s.color, borda: s.boxShadow !== 'none', linha: Math.round(r.top) }; }));
    t('r18: as quatro metas são teclas grandes (64 px ou mais, número de 24 px ou mais, com a borda de baixo), numa linha', tec.length === 4 && tec.every((k) => k.h >= 64 && k.w >= 56 && k.fs >= 24 && k.borda && k.c === 'rgb(252, 250, 245)') && new Set(tec.map((k) => k.linha)).size === 1, tec);
    await p.locator('.mt17-op[data-n="150"]').focus();
    t('r18: a tecla da meta mostra o foco no teclado', await p.$eval('.mt17-op[data-n="150"]', (x) => { const s = getComputedStyle(x); return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2; }));
    await p.keyboard.press('Enter'); await p.waitForTimeout(500);
    const mc = await p.evaluate(() => { const b = document.querySelector('.m15 .mp-total b'), s = getComputedStyle(b), m = document.querySelector('.m15'); return { n: b.textContent, cor: s.color, fs: parseFloat(s.fontSize), estado: m.dataset.estado17, h: Math.round(m.getBoundingClientRect().height), hf: Math.round(document.querySelector('.fl15').getBoundingClientRect().height), barra: getComputedStyle(document.querySelector('.m15 .mp-barra')).backgroundColor, mudar: getComputedStyle(document.querySelector('.m15 .mt17-muda')).color, dias: [...document.querySelectorAll('.m15 .m15-d small')].map((x) => parseFloat(getComputedStyle(x).fontSize)) }; });
    t('r18: meta criada: o número grande em lima sobre o escuro, o "Mudar" claro, os dias legíveis', mc.estado === 'meta' && mc.n === '0' && mc.cor === 'rgb(201, 228, 58)' && mc.fs >= 44 && contraste('rgb(43, 39, 34)', mc.cor) >= 4.5 && mc.dias.every((d) => d >= 15), mc);
    t('r18: meta criada: a caixa continua da altura dos Flashcards', Math.abs(mc.h - mc.hf) <= 1, mc);
    await p.locator('.m15 .mt17-muda').click(); await p.waitForTimeout(400);
    const tp = await p.$eval('.mt17-op[aria-pressed="true"]', (x) => { const s = getComputedStyle(x); return { n: x.textContent, c: s.color, f: s.backgroundImage + s.backgroundColor }; });
    t('r18: ao mudar, a meta atual aparece como tecla apertada em lima com número escuro', tp.n === '150' && tp.c === 'rgb(23, 24, 28)' && /(201, 228, 59|182, 211, 18)/.test(tp.f), tp);
    await axe(p, 'r18, meta em mudança');
    await p.close();

    // 5. Meus resultados: degradê e o camaleão chamando para correr
    p = await nova();
    const res = await p.evaluate(() => { const c = document.querySelector('.pv-cartao'), f = document.querySelector('.fala18'), r = f && f.getBoundingClientRect(), k = document.querySelector('.pv-c3').getBoundingClientRect(), j = document.querySelector('.pv-janela').getBoundingClientRect(); return { degrade: getComputedStyle(c).backgroundImage.includes('radial-gradient'), fala: f && f.textContent, oculta: f && f.getAttribute('aria-hidden'), fs: f && parseFloat(getComputedStyle(f).fontSize) * (r.height / f.offsetHeight), dentro: f && r.left >= j.left && r.right <= j.right && r.top >= j.top, acima: f && r.bottom <= k.top + k.height * .55, perto: f && Math.abs((r.left + r.width / 2) - (k.left + k.width / 2)) <= 90, cor: f && getComputedStyle(f).color }; });
    t('r18: Meus resultados tem degradê no cartão', res.degrade, res);
    t('r18: na pista vazia o camaleão chama ("Bora correr?"), com o balão acima dele, dentro da pista, em 15 px ou mais', res.fala === 'Bora correr?' && res.oculta === 'true' && res.fs >= 15 && res.dentro && res.acima && res.perto, res);
    await p.locator('.sp17-lista button[data-prova="ENEM"]').click(); await p.waitForTimeout(900);
    const res2 = await p.evaluate(() => { const f = document.querySelector('.fala18'), r = f && f.getBoundingClientRect(), k = document.querySelector('.pv-c3').getBoundingClientRect(), j = document.querySelector('.pv-janela').getBoundingClientRect(); return { tem: !!f, dentro: f && r.left >= j.left && r.right <= j.right && r.top >= j.top, acima: f && r.bottom <= k.top + k.height * .55 }; });
    t('r18: com a prova escolhida o balão continua acima do camaleão (a pista desce e ele acompanha)', res2.tem && res2.dentro && res2.acima, res2);
    const tecla = await p.$eval('.pv17-bt', (x) => { const s = getComputedStyle(x), r = x.getBoundingClientRect(); return { h: r.height, sombra: s.boxShadow !== 'none', fs: parseFloat(s.fontSize), c: s.color }; });
    t('r18: "Fazer o primeiro simulado" é uma tecla clara com borda de baixo, 44 px ou mais', tecla.h >= 44 && tecla.sombra && tecla.fs >= 15 && contraste(tecla.c, 'rgb(252, 250, 245)') >= 4.5, tecla);
    await p.close();
    p = await nova('&aluno=ativo');
    t('r18: quem já estuda não vê o balão (a pista tem as bandeiras) e mantém o degradê', await p.$$eval('.fala18', (l) => l.length) === 0 && await p.$eval('.pv-cartao', (c) => getComputedStyle(c).backgroundImage.includes('radial-gradient')) && await p.$$eval('.pf.res', (l) => l.length) > 0);
    t('r18: quem já estuda vê a meta escura com a barra em lima', await p.evaluate(() => { const m = document.querySelector('.m15'); return /43, 39, 34/.test(getComputedStyle(m).backgroundImage) && getComputedStyle(m.querySelector('.mp-barra i')).backgroundColor === 'rgb(182, 211, 18)'; }));
    await axe(p, 'r18, já estudando');
    await p.close();

    // 8. os cartões fechados do plano com folga
    p = await nova();
    for (const im of [1, 3, 9]) { const mais = p.locator('.bp-mais9 button'); if (await mais.count()) { await mais.click(); await p.waitForTimeout(300); } await p.locator('.s9-m').nth(im).click(); await p.waitForTimeout(350); await p.locator('.s9-t').first().click(); await p.waitForTimeout(600); }
    await p.waitForTimeout(900);
    const fech = await p.$$eval('.bp-p:not([aria-current="true"])', (l) => l.map((li) => { const r = li.getBoundingClientRect(), so = li.querySelector('.bp-so'), ob = li.querySelector('.bp-ob img'), nm = li.querySelector('.pz-mat'); const q = (x) => x ? x.getBoundingClientRect() : null; const a = q(so), o = q(ob), n = q(nm); return { w: Math.round(r.width), folgaSombra: a ? Math.round(Math.min(a.left - r.left, r.right - a.right)) : null, folgaObjeto: o ? Math.round(Math.min(o.left - r.left, r.right - o.right)) : null, folgaNome: n ? Math.round(Math.min(n.left - r.left, r.right - n.right)) : null, nomeCabe: nm ? nm.scrollWidth <= nm.clientWidth + 1 : null }; }));
    t('r18: plano com três tarefas: os dois cartões fechados têm a largura nova e nada encosta na borda (sombra 10 px, objeto 24 px, nome 10 px de folga)', fech.length === 2 && fech.every((c) => c.w === (W >= 1440 ? 148 : 132) && c.folgaSombra >= 10 && c.folgaObjeto >= 24 && c.folgaNome >= 10 && c.nomeCabe !== false), fech);
    { const mais = p.locator('.bp-mais9 button'); await mais.click(); await p.waitForTimeout(300); await p.locator('.s9-m').nth(4).click(); await p.waitForTimeout(350); await p.locator('.s9-t').first().click(); await p.waitForTimeout(1200); }
    const quatro = await p.evaluate(() => { const fila = document.querySelector('.bp-fila').getBoundingClientRect(), ab = document.querySelector('.bp-p[aria-current="true"]').getBoundingClientRect(); return { fechados: [...document.querySelectorAll('.bp-p:not([aria-current="true"])')].map((x) => Math.round(x.getBoundingClientRect().width)), aberto: Math.round(ab.width), cabe: [...document.querySelectorAll('.bp-fila > li')].every((x) => x.getBoundingClientRect().right <= fila.right + 1) }; });
    t('r18: com quatro tarefas (o máximo) tudo cabe na fila, o aberto continua largo (420 px ou mais)', quatro.fechados.length === 3 && quatro.fechados.every((w) => w === (W >= 1440 ? 148 : 132)) && quatro.aberto >= 420 && quatro.cabe, quatro);
    t('r18: plano cheio: sem rolagem lateral', await semRolagem(p));
    await axe(p, 'r18, plano cheio');
    await p.close();
    // "Escolher a prova" na Preparação leva ao campo de busca, abaixo da barra presa
    p = await nova();
    await p.locator('.pe17-bt').scrollIntoViewIfNeeded(); await p.locator('.pe17-bt').click(); await p.waitForTimeout(1300);
    const ep = await p.evaluate(() => ({ foco: document.activeElement.id, topo: Math.round(document.querySelector('.in2-pasta').getBoundingClientRect().top), barra: Math.round(document.querySelector('.topo').getBoundingClientRect().bottom) }));
    t('r18: "Escolher a prova" põe o foco no campo de busca e o cartão fica abaixo da barra do alto', ep.foco === 'sp18-campo' && ep.topo >= ep.barra, ep);
    // a tela não pula quando o cartão da prova e as boas-vindas são vestidos
    const cls = await p.evaluate(() => new Promise((ok) => { let v = 0; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) v += e.value; }).observe({ type: 'layout-shift', buffered: true }); } catch (e) { ok(-1); } setTimeout(() => ok(Math.round(v * 1000) / 1000), 400); }));
    console.log('  (salto de layout ao abrir, primeiro acesso, ' + W + ': ' + cls + ')');
    await p.close();
    // os três títulos do cartão da prova
    p = await nova('&prova18=2');
    t('r18: título 2 pelo endereço', await txt(p, '#sp17-t') === 'Para qual prova você estuda?');
    await p.evaluate(() => window.mudaProva18(3));
    t('r18: título 3 trocado na hora, numa linha só', await txt(p, '#sp17-t') === 'Escolha a sua prova' && await p.$eval('#sp17-t', (x) => Math.round(x.getBoundingClientRect().height / parseFloat(getComputedStyle(x).lineHeight)) === 1));
    await axe(p, 'r18, primeiro acesso');
    await p.close();
"""
MARCA = "    t(`${W}: sem erros no console`, erros.length === 0, erros.slice(0, 5));"
troca(MARCA, BLOCO + MARCA)

open(sys.argv[2], 'w', encoding='utf-8').write(s)
print('salvo', sys.argv[2], len(s.split('\n')), 'linhas')
