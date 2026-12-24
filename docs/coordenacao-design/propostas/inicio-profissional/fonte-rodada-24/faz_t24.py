"""Rodada 24: os testes da rodada 20 (t20.cjs e reg16.cjs) adaptados ao que mudou: a tela é inicio/pro24.html, os vídeos do
camaleão têm 60 quadros por segundo e nomes novos, a entrada é mais curta, e o artefato ganhou a seção da rodada 24.
Uso: python3 faz_t24.py <t20.cjs> <reg16.cjs> <t24.cjs> <reg24.cjs>"""
import sys

t20, reg16, t24, reg24 = sys.argv[1:5]
s = open(t20, encoding='utf-8').read()


def troca(de, para, vezes=1):
    global s
    assert s.count(de) == vezes, f'achei {s.count(de)}: {de[:100]!r}'
    s = s.replace(de, para)


troca('http://127.0.0.1:8951/', 'http://127.0.0.1:8971/', 3)
# o motor 3D da pista agora espera a entrada do camaleão acabar: os testes das outras partes pedem o motor na hora ("pista24=ja");
# o teste da entrada (R20, parte A) abre a tela como o aluno abre, e confere a espera
troca("inicio/pro20.html?jeito=a'", "inicio/pro24.html?jeito=a&pista24=ja'")
troca("""      await q.goto(U + '&aluno=novo', { waitUntil: 'load' });
      await q.waitForFunction(() => window.__cm20 && window.__cm20.estado().viva, null, { timeout: 8000 });""",
      """      await q.goto(U.replace('&pista24=ja', '') + '&aluno=novo', { waitUntil: 'commit' });
      await q.waitForFunction(() => window.__cm20 && window.__cm20.estado().viva, null, { timeout: 8000, polling: 'raf' });""")
troca("""      const ordem = am.f.filter((x, i) => i === 0 || x !== am.f[i - 1]).join(',');""",
      """      const ordem = am.f.filter((x, i) => i === 0 || x !== am.f[i - 1]).join(',');
      { // rodada 24: o motor 3D da pista não começa durante a entrada (antes ele segurava a tela bem nessa hora)
        const vez = await q.evaluate(() => ({ vez: window.__vez24 || '', c3: !!document.querySelector('.pv-c3') }));
        t('r24: durante a entrada, o aceno e o começo do laço o motor 3D da pista ainda não começou', vez.vez === '' && !vez.c3, vez);
        const maior = am.t.reduce((m, x, i) => (i ? Math.max(m, x - am.t[i - 1]) : m), 0);
        t('r24: nenhuma parada da tela acima de 0,2 s da entrada até o laço parado', maior <= 200, Math.round(maior));
      }""")
troca('// Testes da rodada 20 do Início (', '// Testes da rodada 24 do Início (o camaleão mais fluido e mais rápido, sobre a rodada 20). Vieram dos testes da rodada 20 (')

# --- a entrada ficou curta: a página é olhada assim que o desenho aparece, sem esperar o resto carregar (troca acima)
troca("(cedo.e.fase === 'surge' && cedo.e.frente <= 0.12)", "(cedo.e.fase === 'surge' && cedo.e.frente <= 0.2)")
# --- a pista chega perto da tela: aí o motor 3D entra
troca("""      await q.evaluate(() => scrollTo(0, 0)); await q.waitForTimeout(900);
      const acorda =""",
      """      const perto = await q.waitForFunction(() => !!document.querySelector('.pv-c3'), null, { timeout: 25000 }).then(() => true, () => false);
      t('r24: quando a pista chega perto da tela o motor 3D entra e o camaleão da pista aparece', perto && /^perto /.test(await q.evaluate(() => window.__vez24 || '')), await q.evaluate(() => window.__vez24 || ''));
      await q.evaluate(() => scrollTo(0, 0)); await q.waitForTimeout(900);
      const acorda =""")
# --- fluidez: 60 quadros por segundo
troca("t('r20: o aceno corre sem travar (15 quadros por segundo ou mais, nenhuma espera acima de 350 ms)', fa.porSegundo >= 15 && fa.maiorEspera <= 350 && fa.dur >= 2500, fa);",
      "t('r24: o aceno corre sem travar (45 quadros por segundo ou mais, nenhuma espera acima de 120 ms)', fa.porSegundo >= 45 && fa.maiorEspera <= 120 && fa.dur >= 2500, fa);")
troca("t('r20: o laço parado corre sem travar', fp.porSegundo >= 15 && fp.maiorEspera <= 350, fp);",
      "t('r24: o laço parado corre sem travar (45 quadros por segundo ou mais, nenhuma espera acima de 120 ms)', fp.porSegundo >= 45 && fp.maiorEspera <= 120, fp);")
troca("t('r20: no laço parado ele pinta no ritmo do vídeo (24 por segundo), não a cada quadro da tela', (c1.pinturas - c0) / 2 >= 15 && (c1.pinturas - c0) / 2 <= 32, (c1.pinturas - c0) / 2);",
      "t('r24: no laço parado ele pinta no ritmo do vídeo (60 por segundo), pela placa de vídeo', (c1.pinturas - c0) / 2 >= 50 && (c1.pinturas - c0) / 2 <= 64 && c1.motor === 'gl', [(c1.pinturas - c0) / 2, c1.motor]);")
# --- a entrada mais rápida (medida na entrada repetida, com a página assentada)
troca("""      t('r20: "Ver de novo" repete a entrada',""",
      """      { // rodada 24: quanto tempo ele leva para sair do invisível e começar a acenar
        await q.waitForFunction(() => window.__cm20.estado().fase === 'parado', null, { timeout: 12000 }).catch(() => {});
        await q.evaluate(() => { const a = window.__ent = { f: [], t: [], q: [], fim: false }; const laco = (agora) => { const e = window.__cm20.estado(); a.f.push(e.fase); a.t.push(agora); a.q.push(e.fonte === 'aceno' ? e.tempo : -1); if (!a.fim) requestAnimationFrame(laco); }; window.reveCamaleao20(); requestAnimationFrame(laco); });
        await q.waitForFunction(() => window.__cm20.estado().fase === 'aceno' && window.__cm20.estado().tempo > 1.2, null, { timeout: 12000 });
        const en = await q.evaluate(() => { const a = window.__ent; a.fim = true; const i0 = a.f.findIndex((x) => x === 'espera' || x === 'camuflado'), t0 = a.t[i0]; const q = (c) => { const k = a.t.findIndex((_, j) => j >= i0 && c(j)); return k < 0 ? -1 : Math.round(a.t[k] - t0); };
          return { cor: q((j) => a.f[j] === 'surge'), pata: q((j) => a.q[j] >= window.__cm20.medidas.pata), inteiro: q((j) => a.f[j] === 'aceno') }; });
        t('r24: camuflado por cerca de meio segundo, e não mais (a cor começa a voltar entre 0,3 e 0,7 s)', en.cor >= 300 && en.cor <= 700, en);
        t('r24: a pata começa a subir entre 1 s e 1,3 s depois de ele aparecer', en.pata >= 950 && en.pata <= 1300, en);
        t('r24: a cor está inteira em menos de 1,6 s', en.inteiro > en.cor && en.inteiro <= 1600, en);
        await q.waitForFunction(() => window.__cm20.estado().fase === 'parado', null, { timeout: 12000 }).catch(() => {});
      }
      t('r20: "Ver de novo" repete a entrada',""")
# --- os vídeos novos
troca("[['só WebM', /cm-(aceno|parado)\\.mp4/], ['sem vídeo', /cm-(aceno|parado)\\.(mp4|webm)/]]", "[['só WebM', /cm24-(aceno|parado)\\.mp4/], ['sem vídeo', /cm24-(aceno|parado)\\.(mp4|webm)/]]")
troca("e.video === 'cm-parado.webm'", "e.video === 'cm24-parado.webm'")

# --- o artefato: a seção da rodada 24 é a primeira
a = s.index("  /* ---------- 9. a página de comparação e a seção nova do artefato")
cab, nove = s[:a], s[a:]
assert nove.count('op20-quadro') >= 6
nove = nove.replace('op20-quadro', 'op24-quadro')
de = "t(`${nome}: a rodada 20 é a primeira proposta e as anteriores continuam`, await p.evaluate(() => document.querySelector('section').id === 'inicio-r20' && ['inicio-r19',"
assert nove.count(de) == 1
nove = nove.replace(de, "t(`${nome}: a rodada 24 é a primeira proposta e as anteriores continuam`, await p.evaluate(() => document.querySelector('section').id === 'inicio-r24' && ['inicio-r20', 'inicio-r19',")
i = nove.index("    if (nome === 'computador') {"); j = nove.index("    await ctx.close();")
NOVO = r"""    if (nome === 'computador') {
      const dentro = (id) => p.evaluate((id) => { try { const w = document.getElementById('op24-quadro').contentDocument.getElementById(id).contentWindow; return w.__cm20 ? { ...w.__cm20.estado(), classe: w.document.documentElement.className } : null; } catch (e) { return null; } }, id);
      await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300);
      await p.frameLocator('#op24-quadro').locator('#bt-cm').click(); await p.waitForFunction(() => { try { return document.getElementById('op24-quadro').contentDocument.getElementById('depois').contentWindow.__cm20.estado().visivel; } catch (e) { return false; } }, null, { timeout: 25000 }).catch(() => {}); await p.waitForTimeout(1500);
      const eD = await dentro('depois');
      t('artefato: "Ver o camaleão de novo" volta ao primeiro acesso e a entrada toca, no camaleão novo', await dep.locator('html.r24[data-aluno17="novo"] .cm20').count() === 1 && !!eD && ['camuflado', 'surge', 'aceno', 'parado'].includes(eD.fase) && eD.rodada === 24 && (eD.video === '' || /^cm24-/.test(eD.video)), eD);
      const yCm = await yDe('.nv-cont'), yB3 = await barra();
      t('artefato: o banner do camaleão fica à vista, abaixo da barra presa', yCm >= yB3 && yCm <= vh - 150, [yCm, yB3]);
      await p.locator('input[name="icm24"][value="Peço mudanças"]').check(); await p.waitForTimeout(700);
      t('artefato: a resposta entra no resumo', await p.$eval('#r-iop24', (x) => x.textContent) === 'camaleão: peço mudanças', await p.$eval('#r-iop24', (x) => x.textContent));
      await p.waitForFunction(() => !/Salvando/.test(document.getElementById('op24-estado').textContent), null, { timeout: 15000 }).catch(() => {});
      t('artefato: avisa que falta o porquê', /Falta escrever o porquê/.test(await p.$eval('#op24-estado', (x) => x.textContent)), await p.$eval('#op24-estado', (x) => x.textContent));
      await p.locator('#op24-obs').fill('teste'); await p.locator('#op24-salvar').click(); await p.waitForTimeout(600);
      await p.waitForFunction(() => !/Salvando/.test(document.getElementById('op24-estado').textContent), null, { timeout: 15000 }).catch(() => {});
      t('artefato: com o porquê escrito o aviso some', !/Falta escrever/.test(await p.$eval('#op24-estado', (x) => x.textContent)), await p.$eval('#op24-estado', (x) => x.textContent));
      t('artefato: a rodada 20 continua com a janela e as duas respostas dela; as 19, 18 e 17 também', await p.evaluate(() => !!document.getElementById('op20-quadro') && document.querySelectorAll('input[name="icm20"]').length === 3 && document.querySelectorAll('input[name="iins20"]').length === 3 && !!document.getElementById('op20-salvar') && ['17', '18', '19'].every((n) => !!document.getElementById('op' + n + '-quadro') && document.querySelectorAll('input[name="itela' + n + '"]').length === 3)));
      t('artefato: os textos da proposta têm título e no máximo duas frases', await p.$eval('#inicio-r24 .sub', (x) => x.textContent.split(/[.!?](?:\s|$)/).filter((f) => f.trim()).length <= 2));
      t('artefato: nenhuma palavra "publicado" na proposta nova', !/publicad/i.test(await p.$eval('#inicio-r24', (x) => x.textContent)));
      // a página de comparação sozinha
      await p.goto('http://127.0.0.1:8971/inicio-pro24.html', { waitUntil: 'load' }); await p.waitForTimeout(2500);
      const d2 = p.frameLocator('#depois'), a2 = p.frameLocator('#antes');
      const quadro = (id) => p.evaluate((id) => { try { const f = document.getElementById(id), w = f.contentWindow; return { vista: f.getClientRects().length > 0, pagina: w.location.pathname.split('/').pop(), cm: w.__cm20 ? w.__cm20.estado() : null, classe: w.document.documentElement.className }; } catch (e) { return { erro: String(e) }; } }, id);
      let qa = await quadro('antes'), qd = await quadro('depois');
      t('comparação: abre só com o depois (a rodada 24); o antes fica vazio, sem gastar processador', qd.vista && qd.pagina === 'pro24.html' && / r24$/.test(qd.classe) && qd.cm && qd.cm.rodada === 24 && !qa.vista && qa.pagina === 'blank', { qa, qd });
      await p.locator('#vista [data-v="antes"]').click(); await p.waitForFunction(() => { try { return document.getElementById('antes').contentWindow.__cm20.estado().viva; } catch (e) { return false; } }, null, { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(800);
      qa = await quadro('antes'); qd = await quadro('depois');
      t('comparação: "Só o antes" mostra o camaleão de hoje (rodada 20) e esvazia o depois', qa.vista && qa.pagina === 'pro20.html' && / r20$/.test(qa.classe) && qa.cm && qa.cm.rodada === undefined && !qd.vista && qd.pagina === 'blank', { qa, qd });
      await p.waitForFunction(() => { try { return document.getElementById('antes').contentWindow.__cm20.estado().fase === 'parado'; } catch (e) { return false; } }, null, { timeout: 25000 }).catch(() => {});
      t('comparação: o antes usa os vídeos de antes (24 quadros por segundo), intactos', (await quadro('antes')).cm.video === 'cm-parado.mp4', await quadro('antes'));
      await p.locator('#bt-cm').click(); await p.waitForTimeout(250);
      t('comparação: "Ver o camaleão de novo" repete a entrada do antes', ['some', 'espera', 'camuflado'].includes((await quadro('antes')).cm.fase), await quadro('antes'));
      await p.locator('#vista [data-v="lado"]').click(); await p.waitForFunction(() => { try { return ['antes', 'depois'].every((id) => document.getElementById(id).contentWindow.__cm20.estado().fase === 'parado'); } catch (e) { return false; } }, null, { timeout: 40000 }).catch(() => {}); await p.waitForTimeout(1200);
      t('comparação: antes e depois lado a lado, os dois inteiros', await p.evaluate(() => ['antes', 'depois'].every((id) => { const f = document.getElementById(id); return f.getClientRects().length > 0 && f.offsetHeight >= f.contentDocument.querySelector('.conteudo-wrap').getBoundingClientRect().bottom; })));
      await p.locator('#bt-cm').click(); await p.waitForTimeout(250);
      qa = await quadro('antes'); qd = await quadro('depois');
      t('comparação: lado a lado, "Ver o camaleão de novo" repete a entrada dos dois ao mesmo tempo', ['some', 'espera', 'camuflado'].includes(qa.cm.fase) && ['some', 'espera', 'camuflado', 'surge'].includes(qd.cm.fase), { a: qa.cm.fase, d: qd.cm.fase });
      await p.waitForFunction(() => { try { return document.getElementById('depois').contentWindow.__cm20.estado().fase === 'aceno' && ['camuflado', 'surge', 'espera'].includes(document.getElementById('antes').contentWindow.__cm20.estado().fase); } catch (e) { return false; } }, null, { timeout: 8000, polling: 50 }).then(() => t('comparação: o depois já está acenando quando o antes ainda está saindo da camuflagem', true), () => t('comparação: o depois já está acenando quando o antes ainda está saindo da camuflagem', false));
      await p.locator('#vista [data-v="depois"]').click(); await p.waitForTimeout(900);
      qa = await quadro('antes'); qd = await quadro('depois');
      t('comparação: "Só o depois" esvazia o antes e mantém o depois', qd.vista && qd.pagina === 'pro24.html' && !qa.vista && qa.pagina === 'blank', { qa, qd });
      await p.locator('#larg [data-w="1280"]').click(); await p.waitForTimeout(1200);
      t('comparação: troca para 1280', await p.$eval('#depois', (f) => f.style.width === '1280px'));
      t('comparação: sem rolagem lateral', await semRolagem(p));
      const bts = await p.$$eval('.topo button', (l) => l.filter((x) => x.getBoundingClientRect().height < 44).length);
      t('comparação: todos os botões com 44 px', bts === 0, bts);
      t('comparação: sem erros', erros.length === 0, erros.slice(0, 4));
    }
"""
nove = nove[:i] + NOVO + nove[j:]
s = cab + nove
open(t24, 'w', encoding='utf-8').write(s)

r = open(reg16, encoding='utf-8').read()
n = r.count('8951') + r.count('pro20.html')
r = r.replace('127.0.0.1:8951', '127.0.0.1:8971').replace('pro20.html', 'pro24.html')
open(reg24, 'w', encoding='utf-8').write(r)
print('t24.cjs', len(s), '· reg24.cjs', len(r), 'trocas', n)
