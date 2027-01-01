
    /* ---------- R20. o camaleão que acena e a inscrição ---------- */
    // A. a entrada: camuflado na caixa, ganha cor a partir do olho, acena e fica no laço parado
    {
      const q = await b.newPage({ viewport: { width: W, height: Math.round(W * 900 / 1440) } });
      q.on('pageerror', (e) => erros.push('ERRO ' + e.message));
      await q.goto(U + '&aluno=novo', { waitUntil: 'load' });
      await q.waitForFunction(() => window.__cm20 && window.__cm20.estado().viva, null, { timeout: 8000 });
      const cedo = await q.evaluate(() => ({ e: window.__cm20.estado(), corpo: window.__cm20.ponto(380, 170), olho: window.__cm20.ponto(533, 135), fora: window.__cm20.ponto(20, 20), velha: getComputedStyle(document.querySelector('.bv18-cm')).display }));
      const mistura = (c) => 'rgb(' + [216, 236, 107].map((f, i) => Math.round(f + (c[i] - f) * c[3] / 255)).join(', ') + ')';
      t('r20: o camaleão começa camuflado (meio transparente, na cor da caixa, quase sem contraste), só com o olho à vista', (['espera', 'camuflado'].includes(cedo.e.fase) || (cedo.e.fase === 'surge' && cedo.e.frente <= 0.12)) && cedo.corpo[3] >= 100 && cedo.corpo[3] <= 150 && contraste(mistura(cedo.corpo), 'rgb(216, 236, 107)') < 1.3 && cedo.olho[3] >= 200 && cedo.fora[3] === 0 && cedo.velha === 'none', cedo);
      await q.evaluate(() => { const a = window.__am = { f: [], t: [], q: [], alfa: [], fim: false }; const laco = (agora) => { const e = window.__cm20.estado(); a.f.push(e.fase); a.t.push(agora); a.q.push(e.fonte + ':' + e.tempo); a.alfa.push(window.__cm20.ponto(380, 170)[3]); if (!a.fim) requestAnimationFrame(laco); }; requestAnimationFrame(laco); });
      await q.waitForFunction(() => window.__cm20.estado().fase === 'parado', null, { timeout: 20000 });
      await q.waitForTimeout(1800);
      const am = await q.evaluate(() => { const a = window.__am; a.fim = true; return a; });
      const ordem = am.f.filter((x, i) => i === 0 || x !== am.f[i - 1]).join(',');
      t('r20: a entrada passa por camuflado, surge, aceno e parado, nessa ordem e uma vez só', /^(espera,)?(camuflado,)?surge,aceno,parado$/.test(ordem) || /^(espera,)?camuflado,surge,aceno,parado$/.test(ordem), ordem);
      const trecho = (fase) => { const i = am.f.map((x, k) => (x === fase ? k : -1)).filter((k) => k >= 0); return { i, dur: i.length ? am.t[i[i.length - 1]] - am.t[i[0]] : 0 }; };
      const fluido = (fase) => { const { i, dur } = trecho(fase); let trocas = 0, maior = 0, ult = am.t[i[0]]; for (let k = 1; k < i.length; k++) { if (am.q[i[k]] !== am.q[i[k - 1]]) { trocas++; maior = Math.max(maior, am.t[i[k]] - ult); ult = am.t[i[k]]; } } return { porSegundo: Math.round(trocas / (dur / 1000)), maiorEspera: Math.round(maior), dur: Math.round(dur) }; };
      const fa = fluido('aceno'), fp = fluido('parado');
      t('r20: o aceno corre sem travar (15 quadros por segundo ou mais, nenhuma espera acima de 350 ms)', fa.porSegundo >= 15 && fa.maiorEspera <= 350 && fa.dur >= 2500, fa);
      t('r20: o laço parado corre sem travar', fp.porSegundo >= 15 && fp.maiorEspera <= 350, fp);
      const depois = am.alfa.filter((x, k) => am.f[k] === 'aceno' || am.f[k] === 'parado');
      t('r20: depois de aparecer ele fica inteiro o tempo todo (sem piscar na passagem do aceno para o laço)', depois.length > 30 && Math.min(...depois) >= 250 && Math.min(...am.alfa) >= 100, { min: Math.min(...depois), minTudo: Math.min(...am.alfa) });
      const alfas = am.alfa.filter((x, k) => am.f[k] === 'surge'); let volta = 0; for (let k = 1; k < alfas.length; k++) if (alfas[k] < alfas[k - 1] - 2) volta++;
      t('r20: a cor chega aos poucos e nunca volta atrás', volta === 0 && alfas.length > 20, { volta, n: alfas.length });
      // o lugar: o corpo novo fica onde estava o da imagem anterior, e a mão do aceno não chega ao título
      const lugar = await q.evaluate(() => { const c = document.querySelector('.cm20 canvas').getBoundingClientRect(), f = document.querySelector('.nv-cont-faixa'), rf = f.getBoundingClientRect(), u = (innerWidth >= 1360 ? 340 : 304) / 640, cu = c.width / 704, e = 640 / 840;
        const velho = { esq: rf.left + f.clientLeft + 2 + 65 * e * u, dir: rf.left + f.clientLeft + 2 + 753 * e * u, pe: rf.bottom - f.clientTop - 2 - (444 - 396) * e * u }, novo = { esq: c.left + 92 * cu, dir: c.left + 615 * cu, pe: c.bottom - (352 - 318) * cu };
        const tit = document.querySelector('#nv-cont-t').getBoundingClientRect(), bt = document.querySelector('.cm20-bt').getBoundingClientRect(), pa = document.querySelector('.in2-pasta').getBoundingClientRect(), vai = document.querySelector('.bv17-vai').getBoundingClientRect();
        return { d: [novo.esq - velho.esq, novo.dir - velho.dir, novo.pe - velho.pe].map((x) => Math.round(x * 10) / 10), mao: Math.round(c.left + 689 * cu), titulo: Math.round(tit.left), bt: [Math.round(bt.width), Math.round(bt.height)], btLivre: bt.right <= tit.left && bt.top >= pa.bottom - 1 && bt.right <= vai.left, rotulo: document.querySelector('.cm20-bt').getAttribute('aria-label') }; });
      t('r20: o camaleão novo fica no lugar e do tamanho do que já estava (até 2,5 px)', lugar.d.every((x) => Math.abs(x) <= 2.5), lugar);
      t('r20: a mão do aceno fica a 16 px ou mais do título', lugar.titulo - lugar.mao >= 16, lugar);
      t('r20: a área de toque do camaleão tem nome, 44 px ou mais e não cobre o título, o botão nem o cartão da prova', lugar.bt[0] >= 44 && lugar.bt[1] >= 44 && lugar.btLivre && /acenar/.test(lugar.rotulo), lugar);
      // fora da tela ele dorme; de volta, continua de onde estava, sem repetir a entrada
      await q.evaluate(() => scrollTo(0, 2400)); await q.waitForTimeout(700);
      const dorme = await q.evaluate(() => ({ e: window.__cm20.estado(), parados: [...document.querySelectorAll('.cm20 video')].every((v) => v.paused) }));
      await q.evaluate(() => scrollTo(0, 0)); await q.waitForTimeout(900);
      const acorda = await q.evaluate(() => ({ e: window.__cm20.estado(), toca: [...document.querySelectorAll('.cm20 video')].some((v) => !v.paused) }));
      t('r20: fora da tela os vídeos param; de volta, o laço continua e a entrada não se repete', !dorme.e.visivel && dorme.parados && acorda.e.fase === 'parado' && acorda.toca && acorda.e.acenos === 0, { dorme, acorda });
      // o toque: acena de novo, uma vez por vez
      await q.locator('.cm20-bt').click(); await q.waitForTimeout(500);
      const toque1 = await q.evaluate(() => window.__cm20.estado());
      await q.locator('.cm20-bt').click(); await q.waitForTimeout(300);
      const toque2 = await q.evaluate(() => window.__cm20.estado());
      t('r20: um toque no camaleão faz ele acenar de novo; outro toque no meio do aceno não recomeça', toque1.fase === 'aceno' && toque1.acenos === 1 && toque1.fonte === 'aceno' && toque2.acenos === 1 && toque2.tempo > toque1.tempo, { toque1, toque2 });
      await q.waitForFunction(() => window.__cm20.estado().fase === 'parado', null, { timeout: 15000 });
      await q.locator('.cm20-bt').focus(); await q.keyboard.press('Enter'); await q.waitForTimeout(400);
      const tecla = await q.evaluate(() => ({ e: window.__cm20.estado(), foco: document.activeElement.classList.contains('cm20-bt'), aro: getComputedStyle(document.activeElement).outlineStyle }));
      t('r20: pelo teclado (Enter) ele também acena, com o foco à vista', tecla.e.acenos === 2 && tecla.e.fase === 'aceno' && tecla.foco && tecla.aro !== 'none', tecla);
      { // da revisão: custo do laço, descanso, mouse que acorda, toque no fim do laço
        await q.waitForFunction(() => window.__cm20.estado().fase === 'parado', null, { timeout: 12000 }).catch(() => {});
        const c0 = await q.evaluate(() => window.__cm20.estado().pinturas); await q.waitForTimeout(2000);
        const c1 = await q.evaluate(() => window.__cm20.estado());
        t('r20: no laço parado ele pinta no ritmo do vídeo (24 por segundo), não a cada quadro da tela', (c1.pinturas - c0) / 2 >= 15 && (c1.pinturas - c0) / 2 <= 32, (c1.pinturas - c0) / 2);
        const desc = await q.waitForFunction(() => window.__cm20.estado().descansa, null, { timeout: 22000 }).then(() => true, () => false);
        const d0 = await q.evaluate(() => window.__cm20.estado()); await q.waitForTimeout(1200); const d1 = await q.evaluate(() => window.__cm20.estado());
        t('r20: depois de três voltas do laço sem ninguém mexer ele descansa (nenhuma pintura), parado no começo do laço', desc && d0.voltas === 3 && d1.pinturas === d0.pinturas && d1.tempo < 0.2 && d1.fase === 'parado', [d0, d1]);
        await q.mouse.move(5, 5); await q.locator('.nv-cont').hover({ position: { x: 600, y: 20 } }); await q.waitForTimeout(700);
        const ac = await q.evaluate(() => window.__cm20.estado());
        t('r20: o mouse em cima do banner acorda o laço', ac.descansa === false && ac.tempo > 0.2, ac);
        const noFim = await q.waitForFunction(() => { const e = window.__cm20.estado(); return e.fase === 'parado' && e.fonte === 'parado' && e.tempo >= 3.8 && e.tempo <= 4.6; }, null, { timeout: 12000, polling: 30 }).then(() => true, () => false);
        const antesT = await q.evaluate(() => { const a = window.__cm20.estado().acenos; document.querySelector('.cm20-bt').click(); return { a, e: window.__cm20.estado(), t: performance.now() }; });
        const veio = await q.waitForFunction(() => window.__cm20.estado().fase === 'aceno', null, { timeout: 3000, polling: 20 }).then(() => true, () => false);
        const depoisT = await q.evaluate(() => ({ e: window.__cm20.estado(), t: performance.now() }));
        t('r20: toque no fim do laço: o laço fecha depressa e só então ele acena (sem fundir duas poses), em menos de 0,7 s', noFim && antesT.e.pedido === true && antesT.e.fase === 'parado' && veio && depoisT.e.acenos === antesT.a + 1 && depoisT.t - antesT.t < 700, [antesT.e, Math.round(depoisT.t - antesT.t)]);
        await q.waitForFunction(() => window.__cm20.estado().fase === 'parado', null, { timeout: 12000 }).catch(() => {});
      }
      t('r20: "Ver de novo" repete a entrada', await q.evaluate(() => window.reveCamaleao20()) === true && await q.evaluate(() => ['some', 'espera', 'camuflado'].includes(window.__cm20.estado().fase)) && await q.waitForFunction(() => ['camuflado', 'surge'].includes(window.__cm20.estado().fase) && window.__cm20.estado().frente <= 0.2, null, { timeout: 6000 }).then(() => true, () => false));
      await q.waitForFunction(() => window.__cm20.estado().fase === 'parado', null, { timeout: 20000 });
      t('r20: sem rolagem lateral com o camaleão', await semRolagem(q));
      await q.close();
    }
    // B. onde o MP4 não toca entra o WebM; sem vídeo nenhum, ele aparece do mesmo jeito e fica parado
    for (const [nome, padrao] of [['só WebM', /cm-(aceno|parado)\.mp4/], ['sem vídeo', /cm-(aceno|parado)\.(mp4|webm)/]]) {
      const ctxV = await b.newContext({ viewport: { width: W, height: Math.round(W * 900 / 1440) } }); const q = await ctxV.newPage();
      await q.route(padrao, (r) => r.abort());
      await q.goto(U + '&aluno=novo', { waitUntil: 'load' });
      await q.waitForFunction(() => window.__cm20 && window.__cm20.estado().fase === 'parado', null, { timeout: 25000 }).catch(() => {});
      await q.waitForTimeout(500);
      const e = await q.evaluate(() => ({ ...window.__cm20.estado(), corpo: window.__cm20.ponto(380, 170)[3] }));
      if (nome === 'só WebM') t('r20 (só WebM): toca o WebM até o laço parado', e.fase === 'parado' && e.video === 'cm-parado.webm' && !e.semVideo && e.corpo === 255, e);
      else t('r20 (sem vídeo): a cor chega do mesmo jeito e ele fica parado, inteiro', e.fase === 'parado' && e.semVideo && e.fonte === 'imagem' && e.corpo === 255, e);
      await ctxV.close();
    }
    // C. quem já estuda não tem boas-vindas: o camaleão não entra; a inscrição aparece com a prova dele
    p = await nova('&aluno=ativo');
    const ativo20 = await p.evaluate(() => { const l = document.getElementById('ins20'); return { cm: document.querySelector('.cm20'), prova: document.querySelector('h1[data-item="prova-nome"]').textContent.trim(), site: l && l.getClientRects().length ? document.getElementById('ins20-site').textContent : '', href: l ? l.href : '', rotulo: l ? l.textContent : '' }; });
    t('r20: para quem já estuda o camaleão não entra, e a parte verde traz a inscrição da prova dele', ativo20.cm === null && ativo20.site === 'vunesp.com.br' && /^https:\/\/www\.vunesp\.com\.br/.test(ativo20.href) && ativo20.rotulo === 'Inscrição pela Vunespvunesp.com.br(Unesp, abre em outra aba)', ativo20);
    await p.close();
    // D. a inscrição na parte verde
    p = await nova('&aluno=novo');
    const tab20 = await p.evaluate(() => Object.entries(window.__r20.inscricao).map(([k, v]) => ({ k, site: v[0], url: v[1], org: v[2] || '' })));
    t('r20: 19 provas com site de inscrição, todos https, e o endereço escrito é o do link', tab20.length === 19 && tab20.every((x) => /^https:\/\//.test(x.url) && new URL(x.url).hostname.replace(/^www\./, '') === x.site), tab20.filter((x) => !/^https:\/\//.test(x.url) || new URL(x.url).hostname.replace(/^www\./, '') !== x.site));
    t('r20: sem prova escolhida não há inscrição', await p.evaluate(() => { const l = document.getElementById('ins20'); return (!l || l.getClientRects().length === 0) && !document.querySelector('.pz-canhoto.com-ins20'); }));
    await p.close();
    const mede20 = (pg) => pg.evaluate(() => { const c = document.querySelector('.pz-canhoto'), r = c.getBoundingClientRect(), l = document.getElementById('ins20'), rl = l.getBoundingClientRect(), d = c.querySelector('.pz-data'), rd = d.getBoundingClientRect(), meio = document.elementFromPoint(rl.left + rl.width / 2, rl.top + rl.height / 2);
      const filhos = [...d.querySelectorAll('*')].filter((x) => x.getClientRects().length).map((x) => x.getBoundingClientRect());
      return { h: Math.round(r.height), w: Math.round(r.width), link: [Math.round(rl.left - r.left), Math.round(r.bottom - rl.bottom), Math.round(rl.width), Math.round(rl.height)], cabe: filhos.every((f) => f.bottom <= rl.top + .5 && f.top >= r.top - .5 && f.left >= r.left - .5 && f.right <= r.right + .5), clica: !!meio && l.contains(meio),
        site: document.getElementById('ins20-site').textContent, href: l.href, alvo: l.target, rel: l.rel, rotulo: l.textContent, semRotulo: !l.hasAttribute('aria-label'), fs: [...l.querySelectorAll('b, span')].map((x) => parseFloat(getComputedStyle(x).fontSize)), cores: [...l.querySelectorAll('b, span')].map((x) => getComputedStyle(x).color), svg: l.querySelector('svg').getAttribute('aria-hidden') }; });
    for (const [prova, site, org] of [['ENEM', 'enem.inep.gov.br', ''], ['Fuvest', 'fuvest.br', ''], ['Unesp', 'vunesp.com.br', 'Vunesp'], ['Unicamp', 'comvest.unicamp.br', ''], ['UFRGS', 'vestibular.ufrgs.br', ''], ['UFMG', 'ufmg.br', ''], ['UnB', 'cebraspe.org.br', 'Cebraspe']]) {
      p = await nova('&aluno=novo');
      await p.locator('.sp17-lista button[data-prova="' + prova + '"]').click(); await p.waitForTimeout(700);
      const i20 = await mede20(p);
      t('r20: ' + prova + ' mostra a inscrição em ' + site + ', no pé da parte verde, sem mudar a altura do cartão', i20.site === site && new URL(i20.href).hostname.replace(/^www\./, '') === site && i20.h === 296 && i20.link[0] === 0 && i20.link[1] <= 1 && i20.link[2] === i20.w && i20.link[3] >= 44 && i20.cabe && i20.clica, i20);
      t('r20: ' + prova + ': o link abre em outra aba, com nome completo para o leitor de tela', i20.alvo === '_blank' && /noopener/.test(i20.rel) && /noreferrer/.test(i20.rel) && i20.svg === 'true' && i20.semRotulo && i20.rotulo === 'Inscrição' + (org ? (org === 'Cebraspe' ? ' pelo ' : ' pela ') + org : '') + site + '(' + prova + ', abre em outra aba)', i20.rotulo);
      if (prova === 'Fuvest') {
        t('r20: os textos da inscrição têm 15 px ou mais e contraste 4,5 ou mais sobre o verde, também com o mouse por cima', i20.fs.every((x) => x >= 15) && i20.cores.every((c) => contraste(c, 'rgb(167, 193, 19)') >= 4.5 && contraste(c, 'rgb(156, 180, 20)') >= 4.5), { fs: i20.fs, cores: i20.cores });
        const f0 = await p.$eval('#ins20', (x) => getComputedStyle(x).backgroundColor);
        await p.locator('#ins20').hover(); await p.waitForTimeout(300);
        t('r20: com o mouse por cima a faixa da inscrição escurece', await p.$eval('#ins20', (x) => getComputedStyle(x).backgroundColor) !== f0);
        await p.mouse.move(5, 5);
        await p.locator('#pz-data-bt').focus(); await p.keyboard.press('Tab');
        const foco20 = await p.evaluate(() => ({ id: document.activeElement.id, aro: getComputedStyle(document.activeElement, '::after').borderTopStyle, w: getComputedStyle(document.activeElement, '::after').borderTopWidth, cor: getComputedStyle(document.activeElement, '::after').borderTopColor, raio: getComputedStyle(document.activeElement).borderTopLeftRadius }));
        t('r20: o teclado chega na inscrição logo depois da data, com o foco à vista', foco20.id === 'ins20' && foco20.aro === 'solid' && parseFloat(foco20.w) >= 2 && foco20.cor === 'rgb(23, 24, 28)', foco20);
        await p.locator('#pz-data-bt').click(); await p.waitForTimeout(300);
        const form20 = await mede20(p);
        t('r20: com o campo da data aberto a inscrição continua e o cartão não cresce', form20.h === 296 && form20.cabe && form20.link[3] >= 44 && form20.clica, form20);
        await p.locator('#pz-data-campo').fill('2027-11-14'); await p.locator('#pz-data-form button[type=submit]').click(); await p.waitForTimeout(500);
        const data20 = await mede20(p);
        t('r20: com a data informada (número, frase, selo e botão) tudo cabe acima da inscrição e o cartão não cresce', data20.h === 296 && data20.cabe && data20.link[3] >= 44 && data20.clica && data20.site === 'fuvest.br', data20);
        t('r20: o número das semanas continua grande (56 px ou mais) e a frase com 15 px ou mais', await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.pz-data-v.num')).fontSize) >= 56 && parseFloat(getComputedStyle(document.querySelector('.pz-data-s')).fontSize) >= 15));
        // outra prova na pasta: a inscrição acompanha a aba
        await p.locator('.in2-aba.mais').click(); await p.waitForTimeout(400);
        await p.locator('.pr14 button', { hasText: 'UFRGS' }).click(); await p.waitForTimeout(800);
        const abas20 = await p.$$eval('.in2-abas-l .in2-aba', (l) => l.map((x) => x.textContent.trim()));
        if (await p.$eval('h1[data-item="prova-nome"]', (x) => x.textContent.trim()) !== 'UFRGS') { await p.locator('.in2-abas-l .in2-aba', { hasText: 'UFRGS' }).click(); await p.waitForTimeout(700); }
        t('r20: com a aba da UFRGS a inscrição passa a ser a da UFRGS', await txt(p, '#ins20-site') === 'vestibular.ufrgs.br' && /vestibular\.ufrgs\.br/.test(await p.$eval('#ins20', (x) => x.href)), abas20);
        await p.locator('.in2-abas-l .in2-aba', { hasText: 'Fuvest' }).click(); await p.waitForTimeout(700);
        t('r20: de volta à aba da Fuvest a inscrição volta a ser a da Fuvest', await txt(p, '#ins20-site') === 'fuvest.br');
        t('r20: sem rolagem lateral com a inscrição', await semRolagem(p));
        await axe(p, 'r20, prova escolhida com data e inscrição');
      }
      await p.close();
    }
