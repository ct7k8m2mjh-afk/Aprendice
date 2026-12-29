#!/usr/bin/env python3
"""Rodada 38 do Início: correções de função, foco e toque, SEM mudar o visual (ordem do designer, 29/12/2026).
A tela é a da rodada 37 mais r38.css, r38.js e as trocas exatas abaixo, cada uma com o número da correção (C1, C2…).
Uso: python3 r38.py [pasta da página]   (lê inicio/pro37.html e grava inicio/pro38.html; rodar de novo dá o mesmo arquivo)"""
import os, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
PAG = sys.argv[1] if len(sys.argv) > 1 else os.path.join(AQUI, '..', '..', 'pagina')
s = open(os.path.join(PAG, 'inicio', 'pro37.html'), encoding='utf-8').read()
css = open(os.path.join(AQUI, 'r38.css'), encoding='utf-8').read()
js = open(os.path.join(AQUI, 'r38.js'), encoding='utf-8').read()


def troca(a, b):
    """troca por texto exato: o trecho antigo tem de existir exatamente 1 vez"""
    global s
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)


# ---------------------------------------------------------------- o plano de estudos (programa principal)
# C1: a largura do miolo do cartão aberto (--bp-l) sai de uma conta que ignora a largura mínima dos cartões fechados e
# a do "Adicionar"; com 3 e 4 tarefas o miolo ficava mais largo que o cartão e o "x" (no canto do miolo) ficava cortado.
# A conta antiga continua igual (os cartões fechados não mudam em nada); quando o miolo passaria do cartão aberto, mede()
# grava também a largura real em --bp-l38, e o r38.css usa esse valor só no cartão aberto. Com 1 e 2 tarefas nada muda.
troca("""      const mede = () => { const g = parseFloat(getComputedStyle(fila).columnGap) || 14, cresce = parseFloat(getComputedStyle(fila).getPropertyValue('--bp-g')) || 4.6; fila.style.setProperty('--bp-l', Math.floor((fila.clientWidth - g * (COLS - 1)) * cresce / (cresce + COLS - 1)) + 'px'); };""",
      """      let liga38 = () => {}, toque38 = false, naTela38 = true;   // C4/C14: ver o laço da passagem automática, mais abaixo
      const mede = () => {
        const g = parseFloat(getComputedStyle(fila).columnGap) || 14, cresce = parseFloat(getComputedStyle(fila).getPropertyValue('--bp-g')) || 4.6;
        const l = Math.floor((fila.clientWidth - g * (COLS - 1)) * cresce / (cresce + COLS - 1));
        fila.style.setProperty('--bp-l', l + 'px');
        // C1: a largura real do cartão aberto = o que sobra da fileira depois dos vãos, do "Adicionar" e dos cartões fechados (com a largura mínima deles)
        let l38 = 0;
        const fechado = ps.find((p, k) => k !== atual), min = fechado ? parseFloat(getComputedStyle(fechado).minWidth) || 0 : 0;
        const maisLi = $('.bp-mais9', fila), mcs = maisLi && getComputedStyle(maisLi);
        if (A && (!maisLi || parseFloat(mcs.flexGrow) === 0)) {   // só no jeito a (o jeito b continua como estava)
          const livre = fila.clientWidth - g * (COLS - 1) - (maisLi ? parseFloat(mcs.flexBasis) || 0 : 0);
          const real = livre - (NT - 1) * Math.max(min, livre / (cresce + NT - 1));
          if (l > Math.floor(real)) l38 = Math.floor(real) - 2;   // só quando o miolo passava do cartão; 2 px são as bordas
        }
        if (l38) fila.style.setProperty('--bp-l38', l38 + 'px'); else fila.style.removeProperty('--bp-l38');
      };""")

# C14: a passagem automática só pede quadros enquanto anda; cada coisa que a destrava chama liga38()
troca("""pausaB.setAttribute('aria-label', sim ? 'Voltar a passar as tarefas sozinhas' : 'Pausar a passagem automática'); };""",
      """pausaB.setAttribute('aria-label', sim ? 'Voltar a passar as tarefas sozinhas' : 'Pausar a passagem automática'); liga38(); };""")
troca("""      fila.addEventListener('pointerleave', () => { dentro = false; fila.classList.remove('parada'); });""",
      """      fila.addEventListener('pointerleave', () => { dentro = false; fila.classList.remove('parada'); liga38(); });""")
troca("""comFoco = !!f && fila.contains(f) && f.matches(':focus-visible'); };""",
      """comFoco = !!f && fila.contains(f) && f.matches(':focus-visible'); liga38(); };""")
troca("""$('.bp-fim', sec).hidden = feitas.size < NT; pausaB.disabled = feitas.size >= NT || NT < 2;""",
      """$('.bp-fim', sec).hidden = feitas.size < NT; pausaB.disabled = feitas.size >= NT || NT < 2; liga38();""")

# C2: 1,5 s depois de "Marcar como feita" o cartão troca; o foco só acompanha se ainda estiver no botão clicado ou dentro
# do mesmo cartão. Se o aluno já foi para outro lugar (um campo, a busca), o foco fica onde ele está. Vale também no modo calmo.
troca("""if (on) { const j = proxima(i); if (j >= 0) setTimeout(() => { if (vivo && atual === i) { vai(j, false); $('.pz-feito', ps[j]).focus({ preventScroll: true }); } }, calmo ? 0 : 1500); }""",
      """if (on) { const j = proxima(i); if (j >= 0) setTimeout(() => { if (vivo && atual === i) { const f38 = document.activeElement, meu38 = !!f38 && (f38 === bf || p.contains(f38)); vai(j, false); if (meu38) $('.pz-feito', ps[j]).focus({ preventScroll: true }); } }, calmo ? 0 : 1500); }""")

# C4 e C14: o laço da passagem automática
troca("""      const quadro = (agora) => {
        if (!vivo) return;
        const dt = Math.min(120, agora - ultimo); ultimo = agora;
        if (!(pausado || dentro || comFoco || document.hidden || feitas.size >= NT || NT < 2)) {
          prog += dt / DUR9;
          if (prog >= 1) { const j = proxima(atual); vai(j < 0 ? atual + 1 : j, false); } else $('.bp-tempo', ps[atual]).style.setProperty('--prog', prog.toFixed(4));
        }
        requestAnimationFrame(quadro);
      };
      pinta(); requestAnimationFrame((t) => { ultimo = t; requestAnimationFrame(quadro); });""",
      """      // C14: o laço para de pedir quadros quando a passagem está parada (pausa, mouse em cima, foco dentro, dedo na tela,
      // plano fora da tela, Início escondido, aba do navegador escondida, plano completo) e volta sozinho quando destrava.
      // C4c: com o Início escondido (uma tela de destino aberta) a fileira não está na tela, então a passagem não anda.
      let rodando38 = false;
      const anda38 = () => vivo && !(pausado || dentro || comFoco || toque38 || !naTela38 || document.hidden || feitas.size >= NT || NT < 2);
      const quadro = (agora) => {
        if (!anda38()) { rodando38 = false; return; }
        const dt = Math.min(120, agora - ultimo); ultimo = agora;
        prog += dt / DUR9;
        // C4b: a hora da troca automática fica anotada; o toque que chega logo depois dela não vale (r38.js)
        if (prog >= 1) { const j = proxima(atual); vai(j < 0 ? atual + 1 : j, false); fila.dataset.auto38 = String(Date.now()); } else $('.bp-tempo', ps[atual]).style.setProperty('--prog', prog.toFixed(4));
        requestAnimationFrame(quadro);
      };
      liga38 = () => { if (rodando38 || !anda38()) return; rodando38 = true; requestAnimationFrame((t) => { ultimo = t; requestAnimationFrame(quadro); }); };
      document.addEventListener('visibilitychange', liga38); solta.push(() => document.removeEventListener('visibilitychange', liga38));
      if (window.IntersectionObserver) { const io38 = new IntersectionObserver((es) => { naTela38 = es[es.length - 1].isIntersecting; liga38(); }); io38.observe(fila); solta.push(() => io38.disconnect()); }
      // C4a: no toque não existe "mouse em cima": o dedo em qualquer ponto da fileira zera a contagem e segura a passagem até soltar
      const eDedo38 = (e) => e.pointerType === 'touch' || e.pointerType === 'pen';
      const desce38 = (e) => { if (!eDedo38(e)) return; toque38 = true; prog = 0; $('.bp-tempo', ps[atual]).style.setProperty('--prog', '0'); };
      const sobe38 = (e) => { if (!toque38 || !eDedo38(e)) return; toque38 = false; liga38(); };
      fila.addEventListener('pointerdown', desce38); addEventListener('pointerup', sobe38, true); addEventListener('pointercancel', sobe38, true);
      solta.push(() => { removeEventListener('pointerup', sobe38, true); removeEventListener('pointercancel', sobe38, true); });
      // C4d: "reduzir movimento" ligado com a tela já aberta também pausa a passagem (ao abrir a tela ela já começa pausada)
      const mq38 = matchMedia('(prefers-reduced-motion: reduce)'), aoMq38 = () => { if (mq38.matches) poePausa(true); };
      if (mq38.addEventListener) { mq38.addEventListener('change', aoMq38); solta.push(() => mq38.removeEventListener('change', aoMq38)); }
      window.__laco38 = () => ({ rodando: rodando38, naTela: naTela38, toque: toque38 });
      pinta(); liga38();""")

# C10: ?op=a e ?op=c pediam uma montagem que não existe mais e a tela ficava vazia, com dois erros; agora cai na montagem da tela
troca("""  mostra(inicial);""", """  mostra(inicial) || mostra('b');   // C10: opção que não existe mais abre a tela normal""")

# ---------------------------------------------------------------- as telas de destino, a busca e os painéis (programa principal)
# C5a: voltar da tela "Simulados" não devolvia o foco nem a rolagem (a rota era tratada como se ainda fosse a tela antiga de simulados)
troca("""const eraInicio = !rota14, eraDestino = !!rota14 && rota14 !== 'simulados';""",
      """const eraInicio = !rota14, eraDestino = !!rota14;   // C5a: 'simulados' também é tela de destino""")
# C5b: r38.js precisa fechar o painel do perfil e a lista do "+" quando o foco sai deles
troca("""  window.vai14 = vai14; window.__rota14 = () => rota14;""",
      """  window.vai14 = vai14; window.__rota14 = () => rota14;
  window.__fecha38 = { perfil: () => fechaPerfil14(), provas: () => fechaProvas14() };   // C5b""")
# C7: a busca do topo também acha as outras provas e as abas do site (as linhas vêm de r38.js; o desenho da linha é o mesmo)
troca("""    resB.innerHTML = ach.length ? ach.slice(0, 9)""",
      """    if (window.extras38) { window.extras38(ts, prova14).forEach((x) => ach.push([x[0], linhaB(x[1], x[2], x[3])])); ach.sort((a, b) => a[0] - b[0]); }   // C7
    resB.innerHTML = ach.length ? ach.slice(0, 9)""")
# C12: com a busca aberta (aria-modal) o resto da página fica travado para o teclado e o leitor de tela; ao fechar, volta
troca("""  const abreBusca14 = () => { indoB = false; focoAntesB = document.activeElement; busca14.hidden = false;""",
      """  const abreBusca14 = () => { indoB = false; focoAntesB = document.activeElement; busca14.hidden = false;
    [...document.body.children].forEach((n) => { if (n !== busca14 && !n.inert && !/^(SCRIPT|STYLE)$/.test(n.tagName)) { n.inert = true; n.dataset.inerte38 = '1'; } });   /* C12 */""")
troca("""  function fechaBusca14() { if (busca14.hidden) return; busca14.hidden = true;""",
      """  function fechaBusca14() { if (busca14.hidden) return; busca14.hidden = true;
    document.querySelectorAll('[data-inerte38]').forEach((n) => { n.inert = false; delete n.dataset.inerte38; });   /* C12 */""")

# ---------------------------------------------------------------- a pista (rodada 13)
# C11: a pista tem bandeiras clicáveis dentro; com role="img" o leitor de tela não chega nelas. Vira um grupo, com o mesmo nome.
troca("""role="img" aria-label="Pista de corrida com os seus resultados""", """role="group" aria-label="Pista de corrida com os seus resultados""")

# ---------------------------------------------------------------- a meta da semana (rodadas 17 e 19)
# C8: singular quando a meta é de 1 questão e quando falta 1; "uns 1 por dia" não existe
troca("""<span>de ${n} questões</span>""", """<span>de ${n} ${n === 1 ? 'questão' : 'questões'}</span>""")
troca("""    const frase = novo ? `Dá uns <b>${Math.ceil(n / 7)} por dia</b>.` : falta ? `Faltam <b>${falta}</b>: uns <b>${Math.ceil(falta / 3)} por dia</b> até domingo.` : 'Meta da semana batida.';""",
      """    const pd38 = novo ? Math.ceil(n / 7) : Math.ceil(falta / 3), uns38 = pd38 === 1 ? '' : 'uns ';   // C8
    const frase = novo ? `Dá ${uns38}<b>${pd38} por dia</b>.` : falta ? `${falta === 1 ? 'Falta' : 'Faltam'} <b>${falta}</b>: ${uns38}<b>${pd38} por dia</b> até domingo.` : 'Meta da semana batida.';""")
troca("""`Meta de ${n} questões por semana. Nenhuma questão feita ainda.`""", """`Meta de ${n} ${n === 1 ? 'questão' : 'questões'} por semana. Nenhuma questão feita ainda.`""")
troca("""desenhaMeta(`Meta de ${E.meta} questões por semana.`)""", """desenhaMeta(`Meta de ${E.meta} ${E.meta === 1 ? 'questão' : 'questões'} por semana.`)""")
# C8: o campo "Outro" consertava o número sozinho ("1000" virava 100, "1.5" virava 15, "-5" virava 5). Agora o que foi
# digitado fica como está e, se não for um número inteiro de 1 a 999, o "Definir" continua desligado, como com o campo vazio.
troca("""inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off\"""", """inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="off\"""")
troca("""      const limpo = campo.value.replace(/\\D/g, '').replace(/^0+/, '').slice(0, 3);""",
      """      const limpo = campo.value;   // C8: nada de consertar o número escondido""")

# ---------------------------------------------------------------- a escolha da prova no 1º acesso (rodada 18)
# C5c: pelo teclado o foco ia para o primeiro ano da lista, mesmo quando ele está escondido (prova sem 2027); agora vai para o primeiro que aparece
troca("""if (peloTeclado) { const ano = $('.in2-anos2-ano', pasta); if (ano) ano.focus({ preventScroll: true }); }""",
      """if (peloTeclado) { const ano = $$('.in2-anos2-ano', pasta).find((b) => !b.hidden) || $('.in2-aba.on', pasta); if (ano) ano.focus({ preventScroll: true }); }""")

# ---------------------------------------------------------------- as bandeiras pelo teclado (rodada 28)
# C14: a conferência das bandeiras a cada 1,2 s só roda com a pista na tela
troca("""  bandeiras(); setInterval(bandeiras, 1200);""",
      """  bandeiras();
  { let t38 = 0; const pv38 = $('.pv'), liga38 = (on) => { if (on && !t38) { bandeiras(); t38 = setInterval(bandeiras, 1200); } else if (!on && t38) { clearInterval(t38); t38 = 0; } };
    if (pv38 && window.IntersectionObserver) new IntersectionObserver((es) => liga38(es[es.length - 1].isIntersecting)).observe(pv38); else liga38(true);
    window.__band38 = () => !!t38; }""")

# ---------------------------------------------------------------- o "Continue de onde parou" guardado (rodada 36)
# C15: a chave do que foi estudado era a mesma para todas as propostas da página de aprovação, e uma mudava a outra.
# Agora a chave leva o arquivo da tela e o quadro em que ela está (fora de um quadro continua funcionando).
troca("""  const CHAVE = 'aprendice-onde36-' + (new URLSearchParams(location.search).get('aluno') || 'ativo');""",
      """  const CHAVE = 'aprendice-onde36-' + (new URLSearchParams(location.search).get('aluno') || 'ativo') + (() => {
    let arq = '', q1 = '', q2 = '';
    try { arq = location.pathname; } catch (e) { arq = ''; }
    try { q1 = (frameElement && frameElement.id) || ''; } catch (e) { q1 = ''; }
    try { q2 = (parent !== window && parent.frameElement && parent.frameElement.id) || ''; } catch (e) { q2 = ''; }
    return '|' + arq + '|' + q1 + '|' + q2;
  })();""")
troca("""    try { if (parent !== window) parent.__estado36 = t; } catch (e) { /* aberta sozinha */ }""",
      """    try { if (parent !== window) (parent.__estados38 = parent.__estados38 || {})[CHAVE] = t; } catch (e) { /* aberta sozinha */ }""")
troca("""    if (!t) { try { if (parent !== window) t = parent.__estado36 || null; } catch (e) { t = null; } }""",
      """    if (!t) { try { if (parent !== window) t = (parent.__estados38 || {})[CHAVE] || null; } catch (e) { t = null; } }""")

# ---------------------------------------------------------------- o CSS e o programa novos
# a classe entra antes de a tela ser desenhada
# (no pro37 o fim do estilo já vem seguido do programa da classe r37; o r38 entra logo depois dele)
R37 = "</style><script>document.documentElement.classList.add('r37');</script><div class=\"casca\">"
troca(R37, css + "</style><script>document.documentElement.classList.add('r37');</script><script>document.documentElement.classList.add('r38');</script><div class=\"casca\">")
troca('</body>', '<script>\n' + js + '</script>\n</body>')
open(os.path.join(PAG, 'inicio', 'pro38.html'), 'w', encoding='utf-8').write(s)
print('pro38.html', len(s.encode('utf-8')))
