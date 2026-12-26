"""Rodada 15 da aba Início (22/12/2026, pedido do Aaron): monta inicio/pro15.html a partir da rodada 14 (pro14.html).
Uso: python3 r15.py <pro14.html> <r15.css> <pro15.html>
Cada troca confere que o trecho de origem existe uma vez só; se a rodada 14 mudar, o programa para e diz qual trecho faltou."""
import sys

origem, folha, destino = sys.argv[1], sys.argv[2], sys.argv[3]
s = open(origem, encoding='utf-8').read()
css = open(folha, encoding='utf-8').read()


def troca(de, para, vezes=1):
    global s
    n = s.count(de)
    assert n == vezes, f'esperava {vezes} e achei {n}: {de[:90]!r}'
    s = s.replace(de, para)


# ---------- a página ----------
troca('<html lang="pt-BR" data-theme="light" class="grade-texto">', '<html lang="pt-BR" data-theme="light" class="grade-texto r15">')
troca('<title>', '<!-- rodada 15 --><title>')

# ---------- 1. o plano: depois de escolher, voltam os cartões que se alternam, agora dentro da caixa ----------
troca("      if (jeito9 === 'a') return caixaPlano(focar);\n", '')
troca("""      sec.innerHTML = cab(`${A ? '' : '<button type="button" class="bp-editar">Editar plano</button>'}<button type="button" class="op-pausa" aria-pressed="false" aria-label="Pausar a passagem automática">${IC.pausa}</button><p class="pz-plano-conta" aria-live="polite"><b data-conta>${feitas.size}</b> de ${NT} ${NT === 1 ? 'feita' : 'feitas'}</p>`)
        + `<ol class="bp-fila">""",
      """      const DIR15 = `${A ? '' : '<button type="button" class="bp-editar">Editar plano</button>'}<button type="button" class="op-pausa" aria-pressed="false" aria-label="Pausar a passagem automática">${IC.pausa}</button><p class="pz-plano-conta" aria-live="polite"><b data-conta>${feitas.size}</b> de ${NT} ${NT === 1 ? 'feita' : 'feitas'}</p>`;
      sec.innerHTML = (A ? `<div class="bp-caixa9 pc15"><header class="pc15-cab"><h3 class="tt" id="bp-t">Plano <span class="t2">de hoje</span></h3><div class="op-cab-d">${DIR15}</div></header>` : cab(DIR15))
        + `<ol class="bp-fila">""")
troca("""      <p class="bp-fim"${feitas.size < NT ? ' hidden' : ''}>Plano de hoje completo.</p>`;
      const ed = $('.bp-editar', sec);""",
      """      <p class="bp-fim"${feitas.size < NT ? ' hidden' : ''}>Plano de hoje completo.</p>${A ? '</div>' : ''}`;
      const caixa15 = $('.pc15', sec);
      const ed = $('.bp-editar', sec);""")
# a barra dos dois lados da caixa leva a cor da tarefa da vez (como a barra azul do Treino geral de Matemática)
troca("""      const pinta = () => ps.forEach((p, k) => { const on = k === atual; p.setAttribute('aria-current', String(on)); $('.bp-corpo', p).inert = !on; $('.bp-tempo', p).style.setProperty('--prog', '0'); });""",
      """      const pinta = () => { ps.forEach((p, k) => { const on = k === atual; p.setAttribute('aria-current', String(on)); $('.bp-corpo', p).inert = !on; $('.bp-tempo', p).style.setProperty('--prog', '0'); });
        if (caixa15) caixa15.style.setProperty('--bar', its[atual].casa ? '#B6D312' : (getComputedStyle(ps[atual]).getPropertyValue('--p').trim() || getComputedStyle(ps[atual]).getPropertyValue('--c').trim())); };""")

# grave 1 da revisão: o botão principal do cartão (Começar, Revisar) leva à tela de passagem, como na rodada 14
troca("""        const bf = $('.pz-feito', p);
        bf.addEventListener('click', () => {""",
      """        $('.pz-tecla', p).addEventListener('click', () => { if (window.vai14) window.vai14('q/' + k); });
        const bf = $('.pz-feito', p);
        bf.addEventListener('click', () => {""")
# a ordem do Tab segue a da tela: primeiro o botão principal, depois "Marcar como feita"
troca("""    const botoes9 = (t, ok) => '<button type="button" class="pz-feito" aria-pressed="' + ok + '"><i>' + IC.ok + '</i><span>' + (ok ? 'Feita' : 'Marcar como feita') + '</span></button>'
      + '<button type="button" class="pz-tecla ' + (t.casa ? '' : 'pz-tecla-mat ') + 'pz-tecla-g"' + (ok ? ' disabled' : '') + '>' + t.acao + '</button>';""",
      """    const botoes9 = (t, ok) => '<button type="button" class="pz-tecla ' + (t.casa ? '' : 'pz-tecla-mat ') + 'pz-tecla-g"' + (ok ? ' disabled' : '') + '>' + t.acao + '</button>'
      + '<button type="button" class="pz-feito" aria-pressed="' + ok + '"><i>' + IC.ok + '</i><span>' + (ok ? 'Feita' : 'Marcar como feita') + '</span></button>';""")
# plano completo: a linha do tempo zera
troca("""        $('.bp-fim', sec).hidden = feitas.size < NT; pausaB.disabled = feitas.size >= NT || NT < 2;
      };""",
      """        $('.bp-fim', sec).hidden = feitas.size < NT; pausaB.disabled = feitas.size >= NT || NT < 2;
        if (feitas.size >= NT) { prog = 0; ps.forEach((x) => $('.bp-tempo', x).style.setProperty('--prog', '0')); }
      };""")

# ---------- 2. as linhas em par: Flashcards + Meta da semana; Meus resultados + Sua preparação ----------
FLASH = [
    ('bio', 'Biologia', 'Qual organela produz a maior parte do ATP da célula?'),
    ('qui', 'Química', 'Como se chama a ligação entre um metal e um ametal?'),
    ('his', 'História', 'Qual tratado dividiu as terras da América entre Portugal e Espanha?'),
    ('fis', 'Física', 'Qual grandeza mede a oposição à passagem da corrente elétrica?'),
]
LAPIS = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M11 2.5l2.5 2.5L5.5 13H3v-2.5z"/></svg>'
previas = ''.join(
    f'<span class="fp-cartao m-{i}" style="--i:{k}"><span class="fp-tema"><i></i>{n}</span><span class="fp-frente">{p}</span><span class="fp-resp">{LAPIS}Sua resposta</span></span>'
    for k, (i, n, p) in enumerate(FLASH))
LINHA1 = f"""
    <div class="op-sec r15-duo r15-l1">
      <a class="grande-item fl15" href="#/flashcards" data-bloco="flashcards">
        <span class="grande-txt"><b class="grande-tit tt"><span class="t2">Flashcards</span></b><span class="grande-p">Responda com suas palavras e memorize cada conteúdo.</span>
          <span class="grande-pe"><span class="grande-seta" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg></span><span class="grande-num">24 para revisar hoje</span></span></span>
        <span class="grande-palco fp-palco" aria-hidden="true">{previas}</span>
      </a>
      <section class="m15" aria-labelledby="bm15-t" data-bloco="meta15">
        <h2 class="tt mp-tit" id="bm15-t">Meta <span class="t2">da semana</span></h2>
        <p class="mp-total"><b data-sobe="${{FEITO}}">${{FEITO}}</b><span>de ${{META}} questões</span></p>
        <div class="mp-barra" aria-hidden="true"><i style="--w:${{Math.round(FEITO / META * 100)}}%"></i></div>
        <p class="m15-frase">Faltam <b>${{META - FEITO}}</b>: uns <b>${{RITMO}} por dia</b> até domingo.</p>
        <div class="m15-dias" role="img" aria-label="Segunda 22, terça 18, quarta 25 e hoje 27 questões. De sexta a domingo, a marca é de 20 por dia.">${{DIAS.map(([dia, n], k) => `<div class="m15-d${{dia === 'hoje' ? ' hoje' : ''}}${{n == null ? ' falta' : ''}}" style="--k:${{k}}"><b>${{n == null ? '' : n}}</b><span class="m15-col"><i style="--h:${{n == null ? 0 : Math.round(n / 30 * 100)}}%"></i></span><small>${{dia}}</small></div>`).join('')}}</div>
      </section>
    </div>
"""
troca("""    <div class="op-sec bd">
      <section class="bm" aria-labelledby="bm-t" data-bloco="meta">""", LINHA1 + """
    <div class="op-sec bd">
      <section class="bm" aria-labelledby="bm-t" data-bloco="meta">""")

# Sua preparação: a caixa estreita ao lado dos resultados (a rosca pequena, o número e as três matérias onde falta mais)
ini = s.index('    <section class="op-sec bq" aria-labelledby="bq-t" data-bloco="preparacao">')
fim = s.index('    </section>`;', ini)
s = s[:ini] + """    <div class="op-sec r15-duo r15-l2">
    <section class="bq p15" aria-labelledby="bq-t" data-bloco="preparacao">
      <div class="bq-cartao">
        <h2 id="bq-t" class="tt mp-tit">Sua preparação <span class="t2">para a Unesp</span></h2>
        <div class="p15-topo">
          <div class="bq-rosca" role="img" aria-label="${PREP_OK} de ${PREP_T} temas treinados. ${PREP.map((p) => p[1] + ' ' + p[2] + ' de ' + p[3]).join(', ')}."><svg viewBox="0 0 240 240" aria-hidden="true">${arcos}</svg></div>
          <p class="p15-num"><b data-sobe="${PREP_OK}">${PREP_OK}</b><span>de ${PREP_T} temas que mais caem</span></p>
        </div>
        <h3 id="bq-ft" class="p15-h">Onde falta mais</h3>
        <ul class="bq-faltas" aria-labelledby="bq-ft">${porFalta.slice(0, 3).map(([id, nome, ok, total]) => `<li class="m-${id}" data-id="${id}"><p><b class="pz-mat">${nome}</b><span>faltam <b>${total - ok}</b> de ${total} temas</span></p><button type="button" class="pz-tecla pz-tecla-mat bq-tecla" aria-label="Treinar ${nome}">Treinar</button></li>`).join('')}</ul>
      </div>
    </section>
    </div>`;""" + s[fim + len('    </section>`;'):]

troca("""    esperaSobe($('.bm', palcoOp)); esperaSobe($('.br', palcoOp)); esperaSobe($('.bq-rosca', $('.bq', palcoOp)));""",
      """    esperaSobe($('.bm', palcoOp)); esperaSobe($('.br', palcoOp)); esperaSobe($('.bq', palcoOp)); esperaSobe($('.m15', palcoOp));
    aoVer($('.m15', palcoOp), () => { $('.m15', palcoOp).classList.add('vivo'); sobeTodos($('.m15', palcoOp)); }, .4);""")
troca("""    aoVer($('.bq-cartao', bq), () => { bq.classList.add('vivo'); sobeTodos($('.bq-rosca', bq)); }, .35);""",
      """    aoVer($('.bq-cartao', bq), () => { bq.classList.add('vivo'); sobeTodos(bq); }, .35);""")

# a tela de passagem dos Flashcards (todo botão leva a algum lugar)
troca("""    revisao: () => ({ menu: '#/revisao', titulo: 'Revisão',""",
      """    flashcards: () => ({ menu: '#/', titulo: 'Flashcards', html: `<div class="d14 pz-da-casa">${cabD('<div><h1>Flashcards</h1><p class="d14-sub">24 cartões para revisar hoje, de todas as matérias.</p></div>')}
      <div class="d14-caixa"><p class="d14-linha">Para revisar hoje<span>24</span></p><p class="d14-linha">Cartões novos<span>12</span></p>
        <div class="d14-acoes"><button type="button" class="pz-tecla pz-tecla-g" data-vai="">Voltar ao Início</button></div></div>${passagem('a aba Flashcards, com os cartões de verdade')}</div>` }),
    revisao: () => ({ menu: '#/revisao', titulo: 'Revisão',""")

# ---------- 3. os títulos: o marca-texto continua o padrão (ordem do Aaron, 22/12); o liso do site fica em ?tit=app ----------
troca("window.mudaTitulo(q.get('tit') || 'marca');",
      """window.mudaTitulo(q.get('tit') || 'marca');
  // rodada 15, teste do Aaron: a pista dentro da caixa ou recortada, solta sobre o fundo
  window.mudaPista15 = (v) => { raiz.dataset.pista15 = v === 'solta' ? 'solta' : 'caixa'; try { parent.ajustaQuadros && parent.ajustaQuadros(); } catch (e) { /* aberta sozinha */ } };
  window.mudaPista15(q.get('pista15') || 'caixa');""")

# ---------- 4. a pista: mora na segunda linha, ao lado da preparação; as letras não encolhem junto ----------
troca("  op.querySelector('.bp').after(sec);", "  op.querySelector('.r15-l2').prepend(sec);")
troca("const mede = () => { const k = jan.clientWidth / VW; palco.style.transform = `scale(${k})`; jan.style.height = Math.round(cena.H * k) + 'px'; };",
      "const mede = () => { const k = jan.clientWidth / VW; if (!k) return; palco.style.transform = `scale(${k})`; palco.style.setProperty('--k', k.toFixed(4)); jan.style.height = Math.round(cena.H * k) + 'px'; jan.style.setProperty('--h15', Math.round(cena.H * k) + 'px'); };")
# a bandeira mostra a nota e a data; o nome do simulado aparece ao parar o mouse (e está na descrição da pista)
troca("const dadosB = (r, i) => ({ tipo: 'res', i, nome: r.nome, det: r.quando + (r.melhor ? ' · a sua melhor' : ''), n: r.n, melhor: r.melhor });",
      "const dadosB = (r, i) => ({ tipo: 'res', i, nome: r.nome, det: r.quando, n: r.n, melhor: r.melhor });")
troca("""style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px"${o.i != null ? ` data-i="${o.i}"` : ''}>""",
      """style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px"${o.i != null ? ` data-i="${o.i}" title="${esc(o.nome)}: ${o.n}%${o.melhor ? ', a sua melhor nota' : ''}"` : ''}>""")

# ---------- o estilo da rodada 15 entra por último ----------
i = s.rindex('</style>')
s = s[:i] + '</style>\n<style>\n' + css + '\n</style>' + s[i + len('</style>'):]
open(destino, 'w', encoding='utf-8').write(s)
print('salvo', destino, len(s))
