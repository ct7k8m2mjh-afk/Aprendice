#!/usr/bin/env python3
"""Rodada 34 do Início: os textos do ingresso no primeiro acesso (título, campo de busca, frase do canhoto e o aviso
de busca sem resultado), em três versões mais diretas e formais. A tela é a da rodada 33 (inicio/pro33.html) com os
textos novos; nada mais muda. inicio/pro34.html?jeito=a&aluno=novo&texto34=a|b|c|0 (0 = os textos de antes).
Na tela: window.mudaTexto34(v). Uso: python3 r34.py <pasta da página>"""
import json, os, sys
PAG = sys.argv[1]
s = open(os.path.join(PAG, 'inicio', 'pro33.html'), encoding='utf-8').read()

TEXTOS = {
    'a': {'titulo': 'Selecione seu vestibular', 'campo': 'Digite o nome do vestibular ou da universidade',
          'verde': ['O estudo segue', 'o vestibular', 'selecionado.'], 'nada': 'Nenhum vestibular encontrado. Tente o nome da universidade ou da cidade.'},
    'b': {'titulo': 'Selecione sua prova', 'campo': 'Digite o nome da prova ou da universidade',
          'verde': ['O conteúdo', 'é priorizado', 'conforme a prova.'], 'nada': 'Nenhuma prova encontrada. Tente o nome da universidade ou da cidade.'},
    'c': {'titulo': 'Defina sua prova-alvo', 'campo': 'Pesquise por prova ou universidade',
          'verde': ['Questões', 'e simulados', 'seguem a prova.'], 'nada': 'Nenhuma prova encontrada. Tente o nome da universidade ou da cidade.'},
}
js = lambda x: json.dumps(x, ensure_ascii=False)


def troca(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)


troca("const TITULOS = { 1: 'Onde você quer passar?', 2: 'Qual é a sua prova?', 3: 'Estude o que cai na sua prova' };",
      "const TITULOS = { 1: 'Onde você quer passar?', 2: 'Qual é a sua prova?', 3: 'Estude o que cai na sua prova', "
      + ', '.join(f"{k}: {js(v['titulo'])}" for k, v in TEXTOS.items()) + ' };')
troca("3: ['Tudo aqui', 'se ajusta', 'à sua prova.'] };", "3: ['Tudo aqui', 'se ajusta', 'à sua prova.'], "
      + ', '.join(f"{k}: {js(v['verde'])}" for k, v in TEXTOS.items()) + ' };')
# o campo de busca e o aviso de busca sem resultado acompanham a versão escolhida
troca("    if (v && (v.textContent !== VERDES[verde] || !v.querySelector('.nq19'))) v.innerHTML = GRUPOS[verde].map((g) => '<span class=\"nq19\">' + g + '</span>').join(' ');\n",
      "    if (v && (v.textContent !== VERDES[verde] || !v.querySelector('.nq19'))) v.innerHTML = GRUPOS[verde].map((g) => '<span class=\"nq19\">' + g + '</span>').join(' ');\n"
      "    const c34 = $('#sp18-campo', pasta), n34 = $('.sp18-nada', pasta);\n"
      "    if (c34 && c34.placeholder !== CAMPO34[texto34]) { c34.placeholder = CAMPO34[texto34]; c34.setAttribute('aria-label', CAMPO34[texto34]); }\n"
      "    if (n34 && n34.textContent !== NADA34[texto34]) n34.textContent = NADA34[texto34];\n")
troca("  let titulo = TITULOS[q.get('prova19')] ? q.get('prova19') : '1';\n",
      "  /* rodada 34: três versões dos textos do ingresso no primeiro acesso ('0' = os textos de antes) */\n"
      "  const CAMPO34 = { 0: 'Busque a prova ou a universidade', " + ', '.join(f"{k}: {js(v['campo'])}" for k, v in TEXTOS.items()) + " };\n"
      "  const NADA34 = { 0: 'Não achamos essa prova. Tente o nome da universidade ou da cidade.', " + ', '.join(f"{k}: {js(v['nada'])}" for k, v in TEXTOS.items()) + " };\n"
      "  let texto34 = CAMPO34[q.get('texto34')] ? q.get('texto34') : 'a';\n"
      "  document.documentElement.dataset.texto34 = texto34;\n"
      "  let titulo = texto34 === '0' ? '1' : texto34;\n")
troca("  let verde = VERDES[q.get('verde19')] ? q.get('verde19') : '1';\n", "  let verde = texto34 === '0' ? '1' : texto34;\n")
troca("  window.mudaVerde19 = (v) => { if (!VERDES[v]) return; verde = String(v); escreve(); fora(); };\n",
      "  window.mudaVerde19 = (v) => { if (!VERDES[v]) return; verde = String(v); escreve(); fora(); };\n"
      "  window.mudaTexto34 = (v) => { texto34 = CAMPO34[v] ? String(v) : '0'; document.documentElement.dataset.texto34 = texto34; titulo = verde = texto34 === '0' ? '1' : texto34; escreve(); fora(); };\n")
open(os.path.join(PAG, 'inicio', 'pro34.html'), 'w', encoding='utf-8').write(s)
print('pro34.html', len(s.encode('utf-8')))
