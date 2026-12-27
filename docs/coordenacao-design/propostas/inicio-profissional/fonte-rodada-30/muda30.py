#!/usr/bin/env python3
"""Rodada 30 (27/12/2026, pedidos do Aaron): parte do r29.js/r29.css e reorganiza a pista de Minhas estatísticas.
Cada parada vira um canteiro (um bloco só, com placa de título e legenda em cada número), todos na mesma linha e
só em grama livre; sai o botão "Escolher a matéria" das boas-vindas. Roda uma vez sobre a cópia (r30.js, r30.css)."""
import os
AQUI = os.path.dirname(os.path.abspath(__file__))


def abre(n):
    return open(os.path.join(AQUI, n), encoding='utf-8').read()


def grava(n, s):
    open(os.path.join(AQUI, n), 'w', encoding='utf-8').write(s)


s = abre('r30.js')


def tr(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:90])
    s = s.replace(a, b)


tr("// Rodada 29 (27/12/2026, pedidos do Aaron)", "// Rodada 30 (27/12/2026): a pista em canteiros, um por parada, e as boas-vindas sem botão. Base: a rodada 29.\n// Rodada 29 (27/12/2026, pedidos do Aaron)")

# --- paradas: a ordem acompanha os canteiros ao longo da pista
a = s.index("  const PARADAS = [")
b = s.index("  ];", a) + len("  ];")
s = s[:a] + """  const PARADAS = [
    { nome: 'Largada', g: 0, cam: [0, 0] },
    { nome: 'Matérias', p: [1130, 445], cam: [500, 400] },
    { nome: 'Onde você erra', p: [1560, 430], cam: [1040, 1300] },
    { nome: 'Simulados', p: [2108, 408], cam: [W, 1640] },
    { nome: 'Chegada', g: GT, cam: [W, W] },
  ];""" + s[b:]

# --- a tela: os canteiros
a = s.index("    const placar = `<div class=\"pl29 placar rv29\"")
b = s.index("    return `<div class=\"es29\" data-rota28=\"estatisticas\">")
s = s[:a] + r"""    // um canteiro por parada: todos começam na mesma linha (y 26) e ficam só em grama livre (medido na ilustração)
    const canteiro = (cls, da, x, w, h, titulo, dentro) => `<section class="pc30 ${cls} rv29" data-rv data-da="${da}" style="left:${x}px;top:26px;width:${w}px;height:${h}px" aria-label="${titulo}"><h2>${titulo}</h2>${dentro}</section>`;
    const placar = canteiro('pq30', 0, 548, 222, 190, 'Seu placar', `<p><b data-sobe29="${q}">${nf(q)}</b><span>questões</span></p><p><b>${pct(GERAL.acerto)}</b><span>de acerto</span></p><p><b data-sobe29="${dias}">${dias}</b><span>${dias === 1 ? 'dia seguido' : 'dias seguidos'}</span></p>`);
    const totens = canteiro('mt30', 1, 800, 476, 190, 'Acerto por matéria', MAT.map(([id, nome, obj, n], i) => { const a = i < 5, x = a ? 12 + 92 * i : 58 + 92 * (i - 5), y = a ? 20 : 104;
      return `<button type="button" class="tt29 m-${id}" data-mat="${id}" style="left:${x}px;top:${y}px" aria-expanded="false" aria-label="${nome}: ${novo ? 'nenhuma questão respondida' : n + '% de acerto'}"><span class="c"><img src="pro/${obj}.webp" alt="" width="54" height="54" draggable="false"><b>${pct(n)}</b></span></button>`; }).join(''));
    const pior = NIVEIS.reduce((a, b) => (b[1] < a[1] ? b : a));
    const erra = canteiro('er30', 2, 1306, 524, 190, 'Onde você erra', `<div><h3>Acerto por nível</h3><ul class="nv30">${NIVEIS.map((n) => `<li${n === pior && !novo ? ' class="pior"' : ''}><span>${n[0]}</span><b>${pct(n[1])}</b><i><u style="--w:${novo ? 0 : n[1]}%"></u></i></li>`).join('')}</ul></div>
      <div><h3>Conteúdos com menos acerto</h3>${novo ? '<p class="vazio29">Responda questões e eles aparecem aqui, cada um com o botão de treinar.</p>'
      : `<div class="ec30">${ERRA.map(([m, t, nome, n]) => `<button type="button" data-vai="t/${m}/${t}"><b>${n}%</b><span>${nome}</span><em>Treinar</em></button>`).join('')}</div>`}</div>`);
    const dif = S.length > 1 ? S[S.length - 1].n - S[0].n : 0;
    const simB = canteiro('sm30', 3, 1866, 500, 120, 'Seus simulados', !S.length ? '<p class="vazio29">Você ainda não fez nenhum simulado. Cada um que você fizer vira uma bandeira aqui, com o seu acerto.</p>'
      : `<div class="res30">${S.length < 2 ? `<b class="g">${S[0].n}%</b><p>no seu primeiro simulado</p>` : `<b class="g">${dif > 0 ? '+' + dif : dif < 0 ? '−' + (-dif) : '0'} ${Math.abs(dif) === 1 ? 'ponto' : 'pontos'}</b><p>desde o primeiro simulado</p>`}</div>
      <div><h3>Acerto em cada simulado</h3><div class="bfs30">${S.map((s) => `<button type="button" class="bf30${s.melhor ? ' melhor' : ''}" data-res="${esc(s.i)}" aria-label="${s.n}% de acerto, ${esc(s.nome)}${s.melhor ? ', a sua melhor nota' : ''}. Ver o resultado" title="${esc(s.nome)}${s.melhor ? ', a sua melhor nota' : ''}"><span class="ps"><span class="pano"><span data-sobe29="${s.n}">${s.n}</span><small>%</small></span></span><span class="c">${esc(s.nome)}</span></button>`).join('')}</div></div>`);
    const cheg = canteiro('cg30', 4, 2386, 168, 76, 'Chegada', `<strong>${esc(prova)}</strong><span><b data-sobe29="${temas}">${temas}</b> de ${GERAL.total} temas vistos</span>`);
    const band = '', niveis = '';
""" + s[b:]

# --- as peças: agora são os canteiros
tr("const PECAS = $$('[data-rv]', el).map((x) => (x.classList.contains('bd29') ? { el: x, x0: x.offsetLeft - 10, x1: x.offsetLeft + 122, on: false, viu: false } : { el: x, x0: x.offsetLeft, x1: x.offsetLeft + x.offsetWidth, on: false, viu: false }));",
   "const PECAS = $$('[data-rv]', el).map((x) => ({ el: x, x0: x.offsetLeft, x1: x.offsetLeft + x.offsetWidth, on: false, viu: false }));")
tr("// cada peça com o seu lugar no mundo (a bandeira é um ponto: o pano vai de 10 px antes a 122 px depois do mastro)", "// cada canteiro com o seu lugar no mundo")
tr("if (!dentro && q.el.getAttribute('aria-expanded') === 'true') fechaBal();", "if (!dentro && $('.tt29[aria-expanded=\"true\"]', q.el)) fechaBal();")

# --- o balão: o totem agora mora dentro do canteiro
tr("      const x = b.offsetLeft + b.offsetWidth / 2, l = Math.max(cam + 12, Math.min(cam + vw - 248, x - 118));\n      bal.style.left = l + 'px'; bal.style.top = (b.offsetTop + b.offsetHeight + 14) + 'px';",
   "      const pai = b.closest('.pc30'), x = pai.offsetLeft + b.offsetLeft + b.offsetWidth / 2, l = Math.max(cam + 12, Math.min(cam + vw - 248, x - 118));\n      bal.style.left = l + 'px'; bal.style.top = (pai.offsetTop + b.offsetTop + b.offsetHeight + 12) + 'px';")
tr("const ban = t.closest('.bd29 button'); if (ban) { window.vai14('res/' + ban.dataset.res); return; }", "const ban = t.closest('.bf30'); if (ban) { window.vai14('res/' + ban.dataset.res); return; }")
tr("      const ch = t.closest('[data-parada]'); if (ch) { some(); vaiPara(+ch.dataset.parada); return; }\n", "")
tr("      // clicou numa placa: ele vai até a parada dela", "      // clicou num canteiro: ele vai até a parada dele")

# --- boas-vindas: sem botão (o Aaron pediu para tirar também o "Escolher a matéria")
s = s.replace("  /* ---------- 4. Minhas estatísticas ---------- */", """  /* ---------- 3. boas-vindas sem botão (rodada 30): fica só a mensagem ---------- */
  raiz.classList.add('r30');

  /* ---------- 4. Minhas estatísticas ---------- */""", 1)
grava('r30.js', s)

c = abre('r30.css')
c += r"""

/* =====================================================================================================
   Rodada 30 (27/12/2026, Aaron: "está meio jogado no mapa... tem uma estatística cortando o cone...
   essas porcentagens, 75%, 68%, não dá pra saber o que é").
   Cada parada é um canteiro: um bloco só, da cor da grama clara, com uma plaquinha de madeira com o nome,
   todos começando na mesma linha, só em grama livre (nada em cima de cone, pneu, arbusto ou pista).
   Todo número leva a sua legenda.
   ===================================================================================================== */
html.r29 .pc30 { position: absolute; box-sizing: border-box; margin: 0; padding: 28px 16px 12px; border: 0; border-radius: 24px; color: #2B2722; text-align: left; font: inherit; cursor: default;
  background: linear-gradient(180deg, #FBFCE6, #EFF4C8);
  box-shadow: inset 0 2px 0 rgb(255 255 255 / .9), inset 0 -2px 0 rgb(150 170 40 / .14), 0 5px 0 #B1C44E, 0 22px 18px -12px rgb(55 75 10 / .5); }
html.r29 .es29 .pc30 > h2 { position: absolute; left: 14px; top: -14px; margin: 0 !important; padding: 7px 12px 8px !important; border-radius: 9px; background: linear-gradient(180deg, #8C5D37, #77502F); color: #FFF8E7 !important;
  font: 700 15.5px/1 var(--titulo) !important; letter-spacing: -.005em !important; white-space: nowrap; box-shadow: inset 0 1px 0 rgb(255 255 255 / .22), 0 3px 0 #5A3A20, 0 6px 5px rgb(55 75 10 / .3); }
html.r29 .es29 .pc30 h3 { margin: 0 0 7px !important; padding: 0 !important; font: 600 15px/1.2 var(--fonte) !important; letter-spacing: 0 !important; color: #5A554D; }
html.r29 .pc30 .vazio29 { margin: 2px 0 0; font: 500 15px/1.4 var(--fonte); color: #4C473F; text-wrap: pretty; }

/* largada: o placar */
html.r29 .pq30 { display: grid; align-content: space-evenly; }
html.r29 .pq30 p { display: flex; align-items: baseline; gap: 10px; margin: 0; }
html.r29 .pq30 p > b { flex: none; min-width: 86px; font: 800 30px/1 var(--titulo); letter-spacing: -.035em; text-align: right; font-variant-numeric: tabular-nums; }
html.r29 .pq30 p > span { font: 500 15px/1.15 var(--fonte); color: #4C473F; }

/* matérias: os nove objetos em duas fileiras, dentro do canteiro */
html.r29 .pc30 .tt29 img { width: 54px; height: 54px; }

/* onde você erra: por nível (barras) e os conteúdos para treinar */
html.r29 .er30 { display: grid; grid-template-columns: 204px minmax(0, 1fr); gap: 0 22px; align-content: start; }
html.r29 .nv30 { display: grid; gap: 5px; margin: 0; padding: 0; list-style: none; }
html.r29 .nv30 li { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-content: center; gap: 6px 8px; height: 38px; }
html.r29 .nv30 li > span { font: 600 15px/1 var(--fonte); }
html.r29 .nv30 li > b { font: 800 17px/1 var(--titulo); letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
html.r29 .nv30 li > i { grid-column: 1 / -1; display: block; height: 9px; border-radius: 99px; background: rgb(43 39 34 / .11); overflow: hidden; }
html.r29 .nv30 li > i > u { display: block; height: 100%; width: var(--w, 0%); border-radius: 99px; background: #9DB90F; transition: width .8s cubic-bezier(.2, .8, .2, 1) .2s; }
html.r29 .nv30 li.pior > i > u { background: #EFA91A; }
html.r29 .pc30:not(.on) .nv30 li > i > u { width: 0; }
html.r29 .ec30 { display: grid; gap: 5px; }
html.r29 .ec30 button { display: grid; grid-template-columns: 44px minmax(0, 1fr) auto; align-items: center; gap: 8px; box-sizing: border-box; width: 100%; height: 38px; padding: 0 5px 0 9px; border: 0; border-radius: 11px; background: rgb(43 39 34 / .065); color: #2B2722; text-align: left; font: inherit; cursor: pointer;
  transition: background .15s ease, transform .2s cubic-bezier(.3, 1.4, .5, 1); }
html.r29 .ec30 button:hover { background: rgb(43 39 34 / .11); transform: translateY(-2px); }
html.r29 .ec30 button:focus-visible { outline: 3px solid #2B2722; outline-offset: 1px; }
html.r29 .ec30 b { font: 800 19px/1 var(--titulo); letter-spacing: -.03em; font-variant-numeric: tabular-nums; }
html.r29 .ec30 span { font: 600 15px/1.08 var(--fonte); text-wrap: balance; }
html.r29 .ec30 em { padding: 6px 10px 7px; border-radius: 9px; background: #C9E43B; box-shadow: 0 2px 0 #8FA60B; font: 700 15px/1 var(--fonte); font-style: normal; color: #17181C; }

/* simulados: quanto subiu e uma bandeira por simulado, cada uma com o nome da prova embaixo */
html.r29 .sm30 { display: grid; grid-template-columns: 148px minmax(0, 1fr); gap: 0 18px; align-items: center; padding-top: 24px; padding-bottom: 8px; }
html.r29 .sm30 > .vazio29 { grid-column: 1 / -1; }
html.r29 .res30 b.g { display: block; font: 800 27px/1 var(--titulo); letter-spacing: -.035em; white-space: nowrap; }
html.r29 .res30 p { margin: 4px 0 0; font: 500 15px/1.2 var(--fonte); color: #4C473F; }
html.r29 .es29 .sm30 h3 { margin-bottom: 6px !important; }
html.r29 .bfs30 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
html.r29 .bf30 { position: relative; display: block; box-sizing: border-box; width: 100%; padding: 0 0 0 7px; border: 0; border-radius: 6px; background: none; color: #2B2722; text-align: left; font: inherit; cursor: pointer; }
html.r29 .bf30::before { content: ''; position: absolute; left: 0; top: -3px; bottom: 0; width: 5px; border-radius: 3px; background: linear-gradient(90deg, #B58052, #8B5E3C); }
html.r29 .bf30 .ps { display: block; filter: drop-shadow(0 2px 1.5px rgb(60 70 20 / .36)); transition: transform .2s cubic-bezier(.3, 1.4, .5, 1); }
html.r29 .bf30 .pano { display: block; box-sizing: border-box; width: 82px; height: 34px; padding-left: 9px; clip-path: polygon(0 0, 100% 0, 87% 50%, 100% 100%, 0 100%); background: linear-gradient(180deg, #F7EDD3, #E6D7AE);
  font: 800 22px/34px var(--titulo); letter-spacing: -.04em; white-space: nowrap; font-variant-numeric: tabular-nums; }
html.r29 .bf30.melhor .pano { background: linear-gradient(180deg, #D9F04F, #B3CF16); }
html.r29 .bf30 .pano small { margin-left: 1px; font: 800 15px/1 var(--titulo); letter-spacing: 0; }
html.r29 .bf30 .c { display: block; margin-top: 4px; font: 700 15px/1.15 var(--fonte); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
html.r29 .bf30:hover .ps { transform: translateY(-3px); }
html.r29 .bf30:focus-visible { outline: 3px solid #2B2722; outline-offset: 2px; }

/* chegada */
html.r29 .cg30 { padding: 24px 14px 10px; cursor: pointer; }
html.r29 .cg30 strong { display: block; font: 800 22px/1.1 var(--titulo); letter-spacing: -.03em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
html.r29 .cg30 > span { display: block; margin-top: 3px; font: 500 15px/1.2 var(--fonte); color: #4C473F; white-space: nowrap; }
html.r29 .cg30 > span b { font: 800 16px/1 var(--titulo); color: #2B2722; }

@media (prefers-reduced-motion: reduce) {
  html.r29 .ec30 button, html.r29 .bf30 .ps, html.r29 .nv30 li > i > u { transition: none !important; }
  html.r29 .ec30 button:hover, html.r29 .bf30:hover .ps { transform: none; }
}

/* boas-vindas: fica só a mensagem, sem botão */
html.r30 .bv17-bt { display: none !important; }
"""
grava('r30.css', c)
print('ok')
