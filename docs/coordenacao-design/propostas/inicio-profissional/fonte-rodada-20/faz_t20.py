"""Monta t20.cjs a partir dos testes da rodada 19, trocando o que mudou de propósito na rodada 20
e acrescentando os testes novos. Uso: python3 faz_t20.py t19.cjs t20.cjs"""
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


def tira(comeco, fim):
    """tira as linhas que vão da que começa por `comeco` até a que começa por `fim` (as duas incluídas)"""
    global s
    ls = s.split('\n')
    a = [i for i, l in enumerate(ls) if l.strip().startswith(comeco)]
    assert len(a) == 1, (len(a), comeco[:80])
    b = [i for i, l in enumerate(ls) if i >= a[0] and l.strip().startswith(fim)]
    assert b, fim[:80]
    del ls[a[0]:b[0] + 1]
    s = '\n'.join(ls)


for de, para in [('pro19.html', 'pro20.html'), ('op19-', 'op20-')]:
    assert de in s, de
    s = s.replace(de, para)

troca("// Testes da rodada 19 do Início (novos ajustes sobre a rodada 18;", "// Testes da rodada 20 do Início (o camaleão que acena e a inscrição, sobre a rodada 19;")

# --- o camaleão das boas-vindas: a imagem antiga saiu de cena; quem aparece é o novo, no mesmo lugar
linha("const cm = await p.evaluate(() => { const i = document.querySelector('.bv18-cm img')",
      "    await p.waitForFunction(() => window.__cm20.estado().fase === 'parado', null, { timeout: 15000 });\n"
      "    const cm = await p.evaluate(() => { const i = document.querySelector('.cm20 canvas'), m = window.__cm20.medidas, c0 = i.getBoundingClientRect(), u = c0.width / m.w, r = { left: c0.left + CX[0] * u, right: c0.left + CX[2] * u, top: c0.top + CX[1] * u, width: (CX[2] - CX[0]) * u }, "
      "f = document.querySelector('.nv-cont .nv-cont-faixa').getBoundingClientRect(), h = document.querySelector('#nv-cont-t').getBoundingClientRect(), pa = document.querySelector('.in2-pasta').getBoundingClientRect(); "
      "return { ok: document.querySelector('.cm20').classList.contains('cm20-viva') && getComputedStyle(i).display === 'block', velha: getComputedStyle(document.querySelector('.bv18-cm')).display, alt: document.querySelector('.cm20 img').getAttribute('alt'), "
      "w: Math.round(r.width), sobe: Math.round(f.top - r.top), antesDoTitulo: r.right <= h.left + 4, naoCobreAProva: r.top >= pa.bottom - 1, dentroDosLados: r.left >= f.left - 1, "
      "fundo: getComputedStyle(document.querySelector('.nv-cont .nv-cont-faixa')).backgroundImage.includes('gradient') }; });".replace('CX', '[92, 27, 615, 318]'))
troca("cm.ok && cm.src === 'cm-ola.webp' && cm.alt === '' && cm.w >= 240 &&", "cm.ok && cm.velha === 'none' && cm.alt === '' && cm.w >= 240 &&")
linha("t('r18: com \"reduzir movimento\" o camaleão das boas-vindas fica parado'",
      "      const rm = await q.evaluate(() => { const c = document.querySelector('.cm20'), i = c.querySelector('img'), e = window.__cm20.estado(); const ri = i.getBoundingClientRect(), rc = c.getBoundingClientRect(); return { img: i.complete && i.naturalWidth > 0 && getComputedStyle(i).display === 'block', larg: [Math.round(ri.width), Math.round(rc.width)], filtro: getComputedStyle(i).filter, pre: [...c.querySelectorAll('video')].map((v) => v.preload).join(), tela: getComputedStyle(c.querySelector('canvas')).display, "
      "videos: [...c.querySelectorAll('video')].every((v) => v.paused), fase: e.fase, bt: c.querySelector('button').getClientRects().length }; });\n"
      "      t('r20: com \"reduzir movimento\" o camaleão fica parado, inteiro e em cor, sem botão e sem vídeo tocando', rm.img && rm.tela === 'none' && rm.videos && rm.fase === 'espera' && rm.bt === 0, rm);\n"
      "      t('r20: com \"reduzir movimento\" a imagem parada tem o tamanho do camaleão (não encolhe), sem filtro, e os vídeos não são baixados', rm.larg[0] === rm.larg[1] && rm.larg[0] >= 300 && rm.filtro === 'none' && rm.pre === 'none,none', rm);")

# --- o artefato e a comparação
troca("a rodada 19 é a primeira proposta e as anteriores continuam`, await p.evaluate(() => document.querySelector('section').id === 'inicio-r19' && ['inicio-r18',",
      "a rodada 20 é a primeira proposta e as anteriores continuam`, await p.evaluate(() => document.querySelector('section').id === 'inicio-r20' && ['inicio-r19', 'inicio-r18',")
tira("await p.locator('input[name=\"iprova19\"][data-p=\"2\"]').check();", "t('artefato: as rodadas 18 e 17 continuam")
ARTEFATO = r"""      await p.frameLocator('#op20-quadro').locator('#provat [data-p="2"]').click(); await p.waitForTimeout(600);
      t('artefato: o botão "Título 2" da janela troca o título do cartão da prova', await dep.locator('#sp17-t').count() === 0 || await dep.locator('#sp17-t').textContent() === 'Qual é a sua prova?');
      await p.frameLocator('#op20-quadro').locator('#bt-cm').click(); await p.waitForFunction(() => { try { return document.getElementById('op20-quadro').contentDocument.getElementById('depois').contentWindow.__cm20.estado().visivel; } catch (e) { return false; } }, null, { timeout: 25000 }).catch(() => {}); await p.waitForTimeout(1200);
      t('artefato: "Ver o camaleão de novo" volta ao primeiro acesso e a entrada toca', await dep.locator('html[data-aluno17="novo"] .cm20').count() === 1 && await p.evaluate(() => { const d = document.getElementById('op20-quadro').contentDocument.getElementById('depois').contentWindow; return ['camuflado', 'surge', 'aceno', 'parado'].includes(d.__cm20.estado().fase); }), await p.evaluate(() => document.getElementById('op20-quadro').contentDocument.getElementById('depois').contentWindow.__cm20.estado()));
      const yCm = await yDe('.nv-cont'), yB3 = await barra();
      t('artefato: o banner do camaleão fica à vista, abaixo da barra presa', yCm >= yB3 && yCm <= vh - 150, [yCm, yB3]);
      await p.locator('input[name="icm20"][value="Peço mudanças"]').check(); await p.waitForTimeout(500);
      await p.locator('input[name="iins20"][value="Aprovo"]').check(); await p.waitForTimeout(700);
      t('artefato: as respostas entram no resumo', await p.$eval('#r-iop20', (x) => x.textContent) === 'camaleão: peço mudanças; inscrição: aprovo', await p.$eval('#r-iop20', (x) => x.textContent));
      await p.waitForFunction(() => !/Salvando/.test(document.getElementById('op20-estado').textContent), null, { timeout: 15000 }).catch(() => {});
      t('artefato: avisa que falta o porquê', /Falta escrever o porquê/.test(await p.$eval('#op20-estado', (x) => x.textContent)), await p.$eval('#op20-estado', (x) => x.textContent));
      t('artefato: as rodadas 19, 18 e 17 continuam com a janela e as respostas delas', await p.evaluate(() => ['17', '18', '19'].every((n) => !!document.getElementById('op' + n + '-quadro') && document.querySelectorAll('input[name="itela' + n + '"]').length === 3)));
      t('artefato: os textos da proposta têm título e no máximo duas frases', await p.$eval('#inicio-r20 .sub', (x) => x.textContent.split(/[.!?](?:\s|$)/).filter((f) => f.trim()).length <= 2));"""
troca("      // a página de comparação sozinha\n", ARTEFATO + "\n      // a página de comparação sozinha\n")
troca("t('comparação: o depois é a rodada 19 e o antes a rodada 18, os dois no primeiro acesso', await d2.locator('html.r19[data-aluno17=\"novo\"]').count() === 1 && await a2.locator('html.r18:not(.r19)[data-aluno17=\"novo\"]').count() === 1);",
      "t('comparação: o depois é a rodada 20 e o antes a rodada 19, os dois no primeiro acesso', await d2.locator('html.r20[data-aluno17=\"novo\"]').count() === 1 && await a2.locator('html.r19:not(.r20)[data-aluno17=\"novo\"]').count() === 1);\n"
      "      t('comparação: o antes continua com o camaleão de antes e sem inscrição', await a2.locator('.cm20').count() === 0 && await a2.locator('#ins20').count() === 0 && await a2.locator('.bv18-cm img').count() === 1);")

# --- para rodar em partes (cada parte cabe num comando): SO=1440, SO=1280 ou SO=artefato
troca("for (const W of [1440, 1280]) {", "for (const W of [1440, 1280].filter((w) => !process.env.SO || process.env.SO === String(w))) {")
troca("['computador', 1500, 1000]]) {", "['computador', 1500, 1000]].filter(() => !process.env.SO || process.env.SO === 'artefato')) {")

# --- os testes novos da rodada 20, por largura
NOVOS = open(sys.argv[3], encoding='utf-8').read()
MARCA = "    t(`${W}: sem erros no console`, erros.length === 0, erros.slice(0, 5));"
troca(MARCA, NOVOS + MARCA)

open(sys.argv[2], 'w', encoding='utf-8').write(s)
print('salvo', sys.argv[2], len(s.split('\n')), 'linhas')
