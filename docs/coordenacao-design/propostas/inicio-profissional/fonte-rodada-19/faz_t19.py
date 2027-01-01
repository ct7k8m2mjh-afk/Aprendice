"""Monta t19.cjs a partir dos testes da rodada 18, trocando o que mudou de propósito na rodada 19
e acrescentando os testes novos. Uso: python3 faz_t19.py t18.cjs t19.cjs"""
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


for de, para in [('pro18.html', 'pro19.html'), ('op18-', 'op19-'), ('iprova18', 'iprova19'), ('itela18', 'itela19'), ('r-iop18', 'r-iop19')]:
    assert de in s, de
    s = s.replace(de, para)

troca("// Testes da rodada 18 do Início (ajustes finos sobre a rodada 17;", "// Testes da rodada 19 do Início (novos ajustes sobre a rodada 18;")

# --- o cartão da prova: título e frase verde novos
troca("await txt(p, '#sp17-t') === 'Comece pela sua prova'", "await txt(p, '#sp17-t') === 'Onde você quer passar?'")
troca("await txt(p, '.sp17-c') === 'O que mais cai na sua prova vem primeiro.'", "await txt(p, '.sp17-c') === 'A prova manda no seu estudo.'")
# --- a meta: pergunta mais curta, numa linha só
troca("await txt(p, '.mt17-p') === 'Quantas questões você quer resolver por semana?'", "await txt(p, '.mt17-p') === 'Quantas questões por semana?'")
# --- a Preparação sem prova: a lista aparece travada (embaçada, fora do teclado e do leitor de tela), sem número à vista
linha("t('a mensagem de início não mostra números nem matérias'",
      "    t('a Preparação sem prova mostra a lista travada: embaçada, fora do teclado e do leitor de tela, sem número à vista', await p.evaluate(() => { const l = document.querySelector('.p15 .bq-faltas'), s = getComputedStyle(l); return document.querySelector('.p15 .p15-num').getClientRects().length === 0 && l.getClientRects().length > 0 && /blur/.test(s.filter) && l.inert && l.getAttribute('aria-hidden') === 'true' && s.pointerEvents === 'none' && [...l.querySelectorAll('span b')].every((b) => getComputedStyle(b).color === 'rgba(0, 0, 0, 0)'); }));")
# --- a cápsula do plano: mais longe dos cartões
troca("cap.w < L * .5 && Math.abs(cap.esq) <= 1 && cap.vao === 12, cap);", "cap.w < L * .5 && Math.abs(cap.esq) <= 1 && cap.vao === 20, cap);")

# --- os títulos: agora são os da rodada 19
troca("p = await nova('&prova18=2');", "p = await nova('&prova19=2&verde19=3');")
troca("t('r18: título 2 pelo endereço', await txt(p, '#sp17-t') === 'Para qual prova você estuda?');",
      "t('r19: título 2 e frase verde 3 pelo endereço', await txt(p, '#sp17-t') === 'Qual é a sua prova?' && await txt(p, '.sp17-c') === 'Tudo aqui se ajusta à sua prova.');")
troca("await p.evaluate(() => window.mudaProva18(3));", "await p.evaluate(() => { window.mudaProva19(3); window.mudaVerde19(2); });")
troca("t('r18: título 3 trocado na hora, numa linha só', await txt(p, '#sp17-t') === 'Escolha a sua prova' &&",
      "t('r19: título 3 e frase verde 2 trocados na hora, o título numa linha só', await txt(p, '.sp17-c') === 'Primeiro, o que mais cai na sua prova.' && await txt(p, '#sp17-t') === 'Estude o que cai na sua prova' &&")

# --- o artefato e a comparação
troca("a rodada 18 é a primeira proposta e as anteriores continuam`, await p.evaluate(() => document.querySelector('section').id === 'inicio-r18' && ['inicio-r17',",
      "a rodada 19 é a primeira proposta e as anteriores continuam`, await p.evaluate(() => document.querySelector('section').id === 'inicio-r19' && ['inicio-r18', 'inicio-r17',")
troca("t('artefato: escolher \"Título 2\" troca o título do cartão da prova na janela', await dep.locator('#sp17-t').textContent() === 'Para qual prova você estuda?');",
      "t('artefato: escolher \"Título 2\" troca o título do cartão da prova na janela', await dep.locator('#sp17-t').textContent() === 'Qual é a sua prova?');\n"
      "      await p.locator('input[name=\"iverde19\"][data-v=\"3\"]').check(); await p.waitForTimeout(600);\n"
      "      t('artefato: escolher a frase verde 3 troca a parte verde na janela', await dep.locator('.sp17-c').textContent() === 'Tudo aqui se ajusta à sua prova.');")
troca("=== 'peço mudanças; título 2', await", "=== 'peço mudanças; título 2; verde 3', await")
troca("t('artefato: a rodada 17 continua com a janela e as respostas dela', await p.evaluate(() => !!document.getElementById('op17-quadro') && document.querySelectorAll('input[name=\"itela17\"]').length === 3));",
      "t('artefato: as rodadas 18 e 17 continuam com a janela e as respostas delas', await p.evaluate(() => ['17', '18'].every((n) => !!document.getElementById('op' + n + '-quadro') && document.querySelectorAll('input[name=\"itela' + n + '\"]').length === 3)));")
troca("t('comparação: o depois é a rodada 18 e o antes a rodada 17, os dois no primeiro acesso', await d2.locator('html.r18[data-aluno17=\"novo\"]').count() === 1 && await a2.locator('html.r17:not(.r18)[data-aluno17=\"novo\"]').count() === 1);",
      "t('comparação: o depois é a rodada 19 e o antes a rodada 18, os dois no primeiro acesso', await d2.locator('html.r19[data-aluno17=\"novo\"]').count() === 1 && await a2.locator('html.r18:not(.r19)[data-aluno17=\"novo\"]').count() === 1);")
troca("t('comparação: o botão do título troca o cartão da prova', await d2.locator('#sp17-t').textContent() === 'Escolha a sua prova');",
      "t('comparação: o botão do título troca o cartão da prova', await d2.locator('#sp17-t').textContent() === 'Estude o que cai na sua prova');\n"
      "      await p.locator('#verdet [data-v=\"2\"]').click(); await p.waitForTimeout(400);\n"
      "      t('comparação: o botão da frase verde troca a parte verde', await d2.locator('.sp17-c').textContent() === 'Primeiro, o que mais cai na sua prova.');")
troca("t('comparação: em \"Já estudando\" os botões do título saem (lá o título não existe)', await p.$eval('#provat', (x) => x.getClientRects().length === 0));",
      "t('comparação: em \"Já estudando\" os botões do título e da frase verde saem (lá eles não existem)', await p.evaluate(() => ['provat', 'verdet'].every((g) => document.getElementById(g).getClientRects().length === 0)));")
troca("t('comparação: de volta ao primeiro acesso os botões do título voltam', await p.$eval('#provat', (x) => x.getClientRects().length > 0));",
      "t('comparação: de volta ao primeiro acesso os botões do título e da frase verde voltam', await p.evaluate(() => ['provat', 'verdet'].every((g) => document.getElementById(g).getClientRects().length > 0)));")
troca("t('comparação: \"Recomeçar\" volta ao primeiro acesso, com o título escolhido', await d2.locator('#sp17-t').textContent() === 'Escolha a sua prova' &&",
      "t('comparação: \"Recomeçar\" volta ao primeiro acesso, com o título e a frase verde escolhidos', await d2.locator('.sp17-c').textContent() === 'Primeiro, o que mais cai na sua prova.' && await d2.locator('#sp17-t').textContent() === 'Estude o que cai na sua prova' &&")

# --- os testes novos da rodada 19, por largura
NOVOS = r"""
    /* ---------- R19. os novos ajustes ---------- */
    p = await nova('&aluno=novo');
    // 1. o bilhete: meias-luas dos dois lados, sem tracejado, e a lista da busca continua inteira
    const bil19 = await p.evaluate(() => { const a = document.querySelector('.in2-ing-a'), b = document.querySelector('.in2-ing-b'), fa = getComputedStyle(a, '::before'), sb = getComputedStyle(b), ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      return { fundoNoPreto: /radial-gradient/.test(fa.backgroundImage), recortePreto: /radial-gradient/.test(fa.maskImage || fa.webkitMaskImage), recorteVerde: /radial-gradient/.test(sb.maskImage || sb.webkitMaskImage), semTracejado: getComputedStyle(b, '::before').content === 'none', juntos: Math.abs(ra.right - rb.left) < 1, mesmaAltura: Math.abs(ra.top - rb.top) < 1 && Math.abs(ra.bottom - rb.bottom) < 1 }; });
    t('r19: o preto e o verde formam um bilhete só (mesma altura, recorte dos dois lados, sem tracejado)', Object.values(bil19).every(Boolean), bil19);
    await p.locator('#sp18-campo').fill('u'); await p.waitForTimeout(300);
    t('r19: a lista da busca continua por cima, sem corte', await p.evaluate(() => { const l = document.getElementById('sp18-lista'), u = l.lastElementChild.getBoundingClientRect(); const e = document.elementFromPoint(u.left + 20, u.bottom - 6); return !!e && l.contains(e); }));
    await p.locator('#sp18-campo').fill(''); await p.keyboard.press('Escape');
    // 2. os títulos do plano
    t('r19: a escolha do plano se chama "Monte seu plano de estudos", numa linha só', await txt(p, '#s9a-t') === 'Monte seu plano de estudos' && await p.$eval('#s9a-t', (x) => x.getBoundingClientRect().height < 60));
    t('r19: não sobra "hoje" nos títulos do plano', await p.evaluate(() => !/de hoje|estudar hoje/i.test(document.querySelector('.bp').textContent)));
    // 3. a meta: a tecla fica verde com o mouse por cima
    const antesPassa19 = await p.$eval('.mt17-op[data-n="100"]', (x) => getComputedStyle(x).backgroundImage);
    await p.locator('.mt17-op[data-n="100"]').hover(); await p.waitForTimeout(250);
    const passa19 = await p.$eval('.mt17-op[data-n="100"]', (x) => ({ f: getComputedStyle(x).backgroundImage, c: getComputedStyle(x).color }));
    t('r19: com o mouse por cima a tecla da meta fica verde, com o número escuro', passa19.f !== antesPassa19 && /224, 242, 122/.test(passa19.f) && passa19.c === 'rgb(23, 24, 28)' && contraste('rgb(205, 232, 74)', passa19.c) >= 4.5, passa19);
    await p.mouse.move(5, 5);
    // 4. a meta: o número que o aluno quiser
    const campo19 = p.locator('#mt19-campo'), okBt19 = p.locator('.mt19-ok');
    const cm19 = await p.evaluate(() => { const c = document.getElementById('mt19-campo'), o = document.querySelector('.mt19-ok'), m = document.querySelector('.m15'), f = document.querySelector('.fl15'); return { h: c.getBoundingClientRect().height, ho: o.getBoundingClientRect().height, rot: c.labels.length === 1 && /Outro número/.test(c.labels[0].textContent), dentro: o.getBoundingClientRect().bottom <= m.getBoundingClientRect().bottom - 12, mesma: Math.abs(m.getBoundingClientRect().height - f.getBoundingClientRect().height) <= 1, fs: parseFloat(getComputedStyle(c).fontSize), desligado: o.disabled, nota: document.querySelectorAll('.m15 .mt17-nota').length ? getComputedStyle(document.querySelector('.m15 .mt17-nota')).display : 'none' }; });
    t('r19: a meta tem um campo para outro número (44 px ou mais, com rótulo), dentro da caixa, que continua da altura dos Flashcards', cm19.h >= 44 && cm19.ho >= 44 && cm19.rot && cm19.dentro && cm19.mesma && cm19.fs >= 16 && cm19.desligado && cm19.nota === 'none', cm19);
    await campo19.fill('abc'); t('r19: o campo só aceita algarismos', await campo19.inputValue() === '' && await okBt19.isDisabled());
    await campo19.fill('0'); t('r19: zero não vale', await campo19.inputValue() === '' && await okBt19.isDisabled());
    await campo19.fill('12345'); t('r19: no máximo três algarismos', await campo19.inputValue() === '123' && await okBt19.isEnabled());
    await campo19.fill('75'); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
    const m7519 = await p.evaluate(() => ({ e: window.__aluno17.estado().meta, est: document.querySelector('.m15').dataset.estado17, tot: document.querySelector('.m15 .mp-total').textContent.replace(/\s+/g, ' ').trim(), foco: document.activeElement.classList.contains('mt17-muda'), mesma: Math.abs(document.querySelector('.m15').getBoundingClientRect().height - document.querySelector('.fl15').getBoundingClientRect().height) <= 1 }));
    t('r19: 75 e Enter criam a meta de 75 questões, com o foco em "Mudar"', m7519.e === 75 && m7519.est === 'meta' && /75/.test(m7519.tot) && m7519.foco && m7519.mesma, m7519);
    await p.locator('.mt17-muda').click(); await p.waitForTimeout(300);
    const mud19 = await p.evaluate(() => ({ v: document.getElementById('mt19-campo').value, foco: document.activeElement.id, marcadas: document.querySelectorAll('.mt17-op[aria-pressed="true"]').length, cancela: (() => { const c = document.querySelector('.mt17-cancela').getBoundingClientRect(), m = document.querySelector('.m15').getBoundingClientRect(); return c.height >= 44 && c.top - m.top < 30 && m.right - c.right < 30; })(), ok: !document.querySelector('.mt19-ok').disabled }));
    t('r19: em "Mudar", a meta digitada volta no campo, com o foco nele e "Cancelar" no canto de cima', mud19.v === '75' && mud19.foco === 'mt19-campo' && mud19.marcadas === 0 && mud19.cancela && mud19.ok, mud19);
    await p.locator('.mt17-op[data-n="150"]').click(); await p.waitForTimeout(300);
    t('r19: as teclas continuam valendo depois de uma meta digitada', await p.evaluate(() => window.__aluno17.estado().meta === 150));
    await p.locator('.mt17-muda').click(); await p.waitForTimeout(300);
    t('r19: com meta de tecla, o campo volta vazio e a tecla fica marcada', await p.evaluate(() => document.getElementById('mt19-campo').value === '' && document.querySelector('.mt17-op[aria-pressed="true"]').dataset.n === '150'));
    await p.locator('.mt17-op[data-n="100"]').hover(); await p.waitForTimeout(250);
    const duas19 = await p.evaluate(() => { const e = getComputedStyle(document.querySelector('.mt17-op[data-n="150"]')), m = getComputedStyle(document.querySelector('.mt17-op[data-n="100"]')); return { e: e.backgroundImage, m: m.backgroundImage, aro: /inset/.test(e.boxShadow) && /23, 24, 28/.test(e.boxShadow) }; });
    t('r19: mudando a meta, a tecla sob o mouse não se confunde com a escolhida (tom mais claro; a escolhida tem aro escuro)', duas19.e !== duas19.m && duas19.aro, duas19);
    await p.mouse.move(5, 5);
    t('r19: o campo mostra o limite', /999/.test(await p.$eval('#mt19-campo', (x) => x.placeholder)));
    const bc19 = await p.$eval('#mt19-campo', (x) => getComputedStyle(x).borderTopColor);
    const mis19 = (() => { const n = bc19.match(/[\d.]+/g).map(Number), a = n.length > 3 ? n[3] : 1; return 'rgb(' + [43, 39, 34].map((f, i) => Math.round(n[i] * a + f * (1 - a))).join(', ') + ')'; })();
    t('r19: a borda do campo tem contraste de contorno (3 ou mais)', contraste('rgb(43, 39, 34)', mis19) >= 3, { bc19, mis19 });
    await p.locator('#mt19-campo').fill('999'); await p.locator('.mt19-ok').click(); await p.waitForTimeout(400);
    const m99919 = await p.evaluate(() => { const m = document.querySelector('.m15'), b = m.querySelector('.mp-total b'); return { e: window.__aluno17.estado().meta, cabe: m.scrollWidth <= m.clientWidth + 1 && b.getBoundingClientRect().right <= m.getBoundingClientRect().right - 12 }; });
    t('r19: o botão "Definir" também grava, e 999 cabe na caixa', m99919.e === 999 && m99919.cabe, m99919);
    // 5. a Preparação sem prova
    await p.$eval('.p15', (x) => x.scrollIntoView({ block: 'center' })); await p.waitForTimeout(200);
    const pr19 = await p.evaluate(() => { const c = document.querySelector('.p15 .bq-cartao'), bt = c.querySelector('.pe17-bt'), l = c.querySelector('.bq-faltas'), h = c.querySelector('.p15-h'), rb = bt.getBoundingClientRect(), rl = l.getBoundingClientRect(), rc = c.getBoundingClientRect(), pv = document.querySelector('.pv').getBoundingClientRect();
      const meio = document.elementFromPoint(rb.left + rb.width / 2, rb.top + rb.height / 2);
      return { titNitido: getComputedStyle(h).filter === 'none' && h.getClientRects().length > 0, sobreALista: rb.top >= rl.top && rb.bottom <= rl.bottom, centro: Math.abs((rb.left + rb.right) / 2 - (rc.left + rc.right) / 2) <= 1, h: rb.height, clica: !!meio && bt.contains(meio), cadeado: !!bt.querySelector('svg[aria-hidden="true"]'), nome: bt.textContent.trim(), igualAosResultados: Math.abs(rc.height - pv.height) <= 1, contr: getComputedStyle(bt).color }; });
    t('r19: a Preparação sem prova mostra "Por onde começar" nítido, a lista travada e o botão no meio dela, clicável', pr19.titNitido && pr19.sobreALista && pr19.centro && pr19.h >= 44 && pr19.clica && pr19.cadeado && pr19.nome === 'Escolher a prova' && pr19.igualAosResultados && contraste('rgb(43, 39, 34)', pr19.contr) >= 4.5, pr19);
    const altVazia19 = (await caixa(p, '.p15')).h;
    await p.keyboard.press('Tab');
    t('r19: o teclado não entra na lista travada', await p.evaluate(() => [...document.querySelectorAll('.p15 .bq-faltas button')].every((x) => x.closest('[inert]'))));
    t('r19: "Por onde começar" continua no leitor de tela', await p.$eval('.p15 .p15-h', (x) => !x.hasAttribute('aria-hidden') && !x.inert));
    // as frases verdes quebram só entre grupos de palavras, sem palavra pendurada, e cabem na parte verde
    for (const v of [1, 2, 3]) {
      await p.evaluate((n) => window.mudaVerde19(n), v);
      const fr = await p.$eval('.sp17-c', (x) => { const g = [...x.querySelectorAll('.nq19')]; const c = x.getBoundingClientRect(), pai = x.parentElement.getBoundingClientRect(); return { grupos: g.length, inteiros: g.every((s) => s.getClientRects().length === 1), cabe: c.left >= pai.left + 14 && c.right <= pai.right - 14 }; });
      t('r19: frase verde ' + v + ' quebra só entre grupos de palavras e cabe na parte verde', fr.grupos >= 2 && fr.inteiros && fr.cabe, fr);
    }
    await p.evaluate(() => window.mudaVerde19(1));
    // os furinhos do picote ficam em número inteiro na altura: o primeiro some dentro da meia-lua
    t('r19: os furinhos do picote se repetem em número inteiro (não vazam da meia-lua)', await p.evaluate(() => { const a = getComputedStyle(document.querySelector('.in2-ing-a'), '::before'), b = getComputedStyle(document.querySelector('.in2-ing-b')); return [a, b].every((s) => /round/.test(s.maskRepeat || s.webkitMaskRepeat)); }));
    await axe(p, 'r19, primeiro acesso com meta digitada');
    await p.locator('.sp17-lista button[data-prova="ENEM"]').click(); await p.waitForTimeout(800);
    const cheia19 = await p.evaluate(() => { const l = document.querySelector('.p15 .bq-faltas'); return { nitida: getComputedStyle(l).filter === 'none', livre: !l.inert && !l.hasAttribute('aria-hidden'), numeros: [...l.querySelectorAll('span b')].every((b) => getComputedStyle(b).color !== 'rgba(0, 0, 0, 0)'), semBotao: document.querySelector('.p15 .pe17-bt').getClientRects().length === 0, h: Math.round(document.querySelector('.p15').getBoundingClientRect().height) }; });
    t('r19: com a prova escolhida a lista destrava (nítida, com números e botões) e o cartão não muda de altura', cheia19.nitida && cheia19.livre && cheia19.numeros && cheia19.semBotao && Math.abs(cheia19.h - altVazia19) <= 1, { ...cheia19, altVazia19 });
    // 6. o plano montado: "Plano de estudos" na cápsula, com o objeto dentro dela e os cartões mais longe
    for (const im of [3, 9]) { const mais = p.locator('.bp-mais9 button'); if (await mais.count()) { await mais.click(); await p.waitForTimeout(300); } await p.locator('.s9-m').nth(im).click(); await p.waitForTimeout(350); await p.locator('.s9-t').first().click(); await p.waitForTimeout(700); }
    await p.waitForTimeout(600);
    const cp19 = await p.evaluate(() => { const c = document.querySelector('.pc15-cab'), h = c.querySelector('h3'), rc = c.getBoundingClientRect(), ic = getComputedStyle(h, '::before'), rh = h.getBoundingClientRect(), f = document.querySelector('.bp-fila').getBoundingClientRect();
      return { tit: h.textContent.replace(/\s+/g, ' ').trim(), umaLinha: rh.height <= 46, icone: parseFloat(ic.width), iconeDentro: rh.left - parseFloat(ic.marginLeft || 0) >= rc.left + 8 && parseFloat(ic.height) + parseFloat(ic.marginTop) + parseFloat(ic.marginBottom) <= rc.height - 8, vao: Math.round(f.top - rc.bottom), w: Math.round(rc.width), h: Math.round(rc.height) }; });
    t('r19: a cápsula diz "Plano de estudos", com o objeto dentro dela, 20 px até os cartões e o plano inteiro em até 350 px', (cp19.h + cp19.vao + 272) <= 350 && cp19.tit === 'Plano de estudos' && cp19.umaLinha && cp19.icone <= 44 && cp19.iconeDentro && cp19.vao === 20 && cp19.w < L * .5, cp19);
    t('r19: sem rolagem lateral com tudo preenchido', await semRolagem(p));
    await axe(p, 'r19, prova escolhida e plano montado');
    await p.close();
    // o toque: mudar uma meta digitada não abre o teclado da tela
    {
      const ctxT = await b.newContext({ viewport: { width: W, height: Math.round(W * 900 / 1440) }, hasTouch: true });
      const pt = await ctxT.newPage(); await pt.goto(U + '&aluno=novo', { waitUntil: 'load' }); await pt.waitForTimeout(1200);
      await pt.locator('#mt19-campo').fill('80'); await pt.locator('.mt19-ok').tap(); await pt.waitForTimeout(400);
      await pt.locator('.mt17-muda').tap(); await pt.waitForTimeout(300);
      t('r19 (toque): "Definir" grava com o dedo e, em "Mudar", o foco não vai para o campo', await pt.evaluate(() => window.__aluno17.estado().meta === 80 && document.getElementById('mt19-campo').value === '80' && document.activeElement.id !== 'mt19-campo' && !document.activeElement.classList.contains('mt17-op')));
      await pt.locator('.mt17-op[data-n="50"]').tap(); await pt.waitForTimeout(300);
      t('r19 (toque): a tecla grava com o dedo', await pt.evaluate(() => window.__aluno17.estado().meta === 50));
      await ctxT.close();
    }
"""
MARCA = "    t(`${W}: sem erros no console`, erros.length === 0, erros.slice(0, 5));"
troca(MARCA, NOVOS + MARCA)

open(sys.argv[2], 'w', encoding='utf-8').write(s)
print('salvo', sys.argv[2], len(s.split('\n')), 'linhas')
