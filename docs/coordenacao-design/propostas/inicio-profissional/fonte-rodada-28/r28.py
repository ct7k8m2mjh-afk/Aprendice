#!/usr/bin/env python3
"""Rodada 28 da aba Início (27/12/2026, pedido do Aaron): todo botão com destino, e opções para a Meta da semana.
Lê inicio/pro25.html e grava inicio/pro28.html. Uso: python3 r28.py <pasta da página>"""
import json, os, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
PAG = sys.argv[1]
s = open(os.path.join(PAG, 'inicio', 'pro25.html'), encoding='utf-8').read()
css = open(os.path.join(AQUI, 'r28.css'), encoding='utf-8').read()
js = open(os.path.join(AQUI, 'r28.js'), encoding='utf-8').read()
anos = json.load(open(os.path.join(AQUI, 'anos.json'), encoding='utf-8'))
assert js.count('/*ANOS*/{}') == 1
js = js.replace('/*ANOS*/{}', json.dumps(anos, ensure_ascii=False, separators=(',', ':')))
assert '</script' not in js


def troca(velho, novo, n=1):
    global s
    assert s.count(velho) == n, (s.count(velho), velho[:90])
    s = s.replace(velho, novo)


# classe da rodada, estilos e programa
troca('class="grade-texto r15 r16 r17 r18 r19 r20 r24 r25"', 'class="grade-texto r15 r16 r17 r18 r19 r20 r24 r25 r28"')
troca('</style><div class="casca">', css + '</style><div class="casca">')
troca('</body>', '<script>' + js + '</script>\n</body>')

# menu lateral: a aba Flashcards, depois de Revisão, como no site
troca('<span class="rotulo">Revisão</span></a></nav>',
      '<span class="rotulo">Revisão</span></a><a title="Flashcards" class="item-nav" href="#/flashcards"><svg class="ic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h12a2 2 0 0 1 2 2v12M3 7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path></svg><span class="rotulo">Flashcards</span></a></nav>')

# os anos: o clique leva direto ao destino (nada abre embaixo); existem os anos de 2027 a 2020 e só aparecem os da prova
i = s.index("  [2026, 2025, 2024, 2023, 2022, 2021, 2020].forEach((ano) => {\n    const b = el('button', 'in2-anos2-ano', String(ano));")
f = s.index("    trilho.appendChild(b);\n  });", i)
velho = s[i:f]
assert "area.innerHTML = '<div class=\"in2-anos2-dentro\">" in velho and len(velho) < 1700, len(velho)
s = s[:i] + ("  [2027, 2026, 2025, 2024, 2023, 2022, 2021, 2020].forEach((ano) => {\n"
             "    const b = el('button', 'in2-anos2-ano', String(ano));\n"
             "    b.type = 'button'; b.dataset.ano = ano;\n"
             "    // rodada 28: o ano leva direto ao destino\n"
             "    b.addEventListener('click', () => { if (window.ano28) window.ano28(ano); });\n") + s[f:]

# a troca de tela: Simulados e todos os outros destinos são telas simples "Aqui será…"
troca("if (!r || r === 'inicio' || r === 'simulados') {", "if (!r || r === 'inicio') {")
troca("if (r === 'simulados') yInicio = 0;", "")
troca("const at = $('.item-nav.ativo'); if (at && (eraDestino || r === 'simulados' || !eraInicio)) at.focus({ preventScroll: true });",
      "const at = (eraDestino && window.foco28 && window.foco28()) || $('.item-nav.ativo'); if (at && (eraDestino || r === 'simulados' || !eraInicio)) at.focus({ preventScroll: true });")
troca("const t = TELAS14[tipo] && TELAS14[tipo](...resto); if (!t) return false;", "const t = window.tela28 ? window.tela28(r) : null; if (!t) return false;")
troca("const v = $('.s9-volta', destino); if (v) v.focus({ preventScroll: true });", "const v = $('.t28-volta', destino); if (v) v.focus({ preventScroll: true });")
troca("window.vai14 = vai14; window.__rota14 = () => rota14;",
      "window.__d28 = { CAT8, IT8, CONT14, get prova() { return prova14; } };\n  window.vai14 = vai14; window.__rota14 = () => rota14;")

# bandeira da pista: o resultado daquele simulado; "Ver todos": Simulados, em Meus resultados
troca("if (e.target.closest('.pv-todos, .pf.res')) vai14('simulados');",
      "const ban = e.target.closest('.pf.res'); if (ban) { vai14('res/' + (ban.dataset.i || 0)); return; }\n    if (e.target.closest('.pv-todos')) vai14('simulados/resultados');")
# "Fazer o primeiro simulado": a aba Simulados, como no site
troca("bt.addEventListener('click', () => { irPara(pasta); const a = $('.sp17-lista button, .in2-anos2-ano', pasta); if (a) a.focus({ preventScroll: true }); });",
      "bt.addEventListener('click', () => { window.vai14('simulados'); });")

# a prova muda: os anos acompanham
troca("if (window.provaPista14) window.provaPista14(nome);\n  };", "if (window.provaPista14) window.provaPista14(nome);\n    if (window.acertaAnos28) window.acertaAnos28();\n  };")

# busca: só os anos que a prova tem
troca("linhaB('sim/2024', prova14 + ' 2024', 'prova')", "(window.anoSug28(prova14) ? linhaB('sim/' + window.anoSug28(prova14), prova14 + ' ' + window.anoSug28(prova14), 'prova') : '')")
troca("[2026, 2025, 2024, 2023, 2022, 2021, 2020].forEach((a) => { if (ts.every(", "window.anos28(prova14).forEach((a) => { if (ts.every(")

# data da prova: Salvar sem data (ou com data que não serve) avisa
troca("if (!campo.value) return;", "if (!campo.value) { if (window.avisoData28) window.avisoData28('Escolha a data da prova.'); return; }")
troca("if (faltam < 0 || campo.validity.rangeOverflow) return;", "if (faltam < 0 || campo.validity.rangeOverflow) { if (window.avisoData28) window.avisoData28(faltam < 0 ? 'Escolha uma data de hoje em diante.' : 'Escolha uma data nos próximos 5 anos.'); return; }")

# provas rápidas: as mesmas do site (rodada 27). A UFMG sai: não está no catálogo do site. A UFU entra.
troca("['ENEM', 'Fuvest', 'Unicamp', 'UFRGS', 'UFMG', 'UnB'].map((n) =>", "['ENEM', 'Fuvest', 'Unicamp', 'UFPR', 'UFU', 'UERJ'].map((n) =>")
troca("const PROVAS = ['ENEM', 'Unesp', 'Fuvest', 'Unicamp', 'UFRGS', 'UFMG', 'UnB'];", "const PROVAS = ['ENEM', 'Unesp', 'Fuvest', 'Unicamp', 'UFPR', 'UFU', 'UERJ'];")
troca("const RAPIDAS = ['ENEM', 'Fuvest', 'Unesp', 'Unicamp', 'UFRGS', 'UFMG', 'UnB'];", "const RAPIDAS = ['ENEM', 'Fuvest', 'Unesp', 'Unicamp', 'UFPR', 'UFU', 'UERJ'];")
troca("    { n: 'UFMG', d: 'Belo Horizonte, Minas Gerais', k: 'federal' },\n", "    { n: 'UFU', d: 'Uberlândia, Minas Gerais', k: 'federal de uberlandia' },\n")
troca("    'UFMG': ['ufmg.br', 'https://www.ufmg.br/cursos/formas-de-ingresso/ingresso-em-graduacao/'],\n", "    'UFU': ['portalselecao.ufu.br', 'https://www.portalselecao.ufu.br'],\n")

open(os.path.join(PAG, 'inicio', 'pro28.html'), 'w', encoding='utf-8').write(s)
print('pro28.html', len(s))
