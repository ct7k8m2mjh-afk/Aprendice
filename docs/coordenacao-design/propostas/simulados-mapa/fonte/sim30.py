#!/usr/bin/env python3
"""Rodada 30 da aba Simulados (27/12/2026, pedidos do Aaron): parte da tela da rodada 25 e muda duas coisas.
1. Títulos: o marca-texto lima fica só no título do mapa ("Encontre sua prova"); os outros três ficam lisos, e o
   "por conteúdo" assume a cor da matéria escolhida. 2. O ingresso de resultado aberto não leva mais contorno preto:
   ele sobe, cresce um pouco e ganha sombra, e os outros dois ficam deitados e mais apagados.
Uso: python3 sim30.py <simulados-mapa-r25.html> <simulados-mapa-r30.html>"""
import sys

ENTRA, SAI = sys.argv[1], sys.argv[2]
s = open(ENTRA, encoding='utf-8').read()


def um(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:80])
    s = s.replace(a, b)


CSS = r"""
/* ===== Rodada 30 (pedido do Aaron, 27/12/2026). Entra por cima da rodada 25 quando a página tem data-r30="1". ===== */

/* 1. Títulos: "todos com esse tracinho verde, todos iguais... um ou dois ok, todos é repetitivo".
   O marca-texto lima fica só no título do mapa, que é o começo da tela. Os outros três ficam lisos, na mesma fonte;
   "por conteúdo" assume a cor da matéria que o aluno escolher (a mesma do botão "Escolher os conteúdos"). */
html[data-r30] :is(#b2, #b3, #b4) .tt .t2 { padding: 0; }
html[data-r30] :is(#b2, #b3, #b4) .tt .t2::before { content: none; }
html[data-r30] #b2 .tt .t2 { transition: color .25s ease; }
html[data-r30] #b2[data-mat] .tt .t2 { color: color-mix(in oklab, var(--mk) 88%, #000); }

/* 2. Ingresso aberto: "não gostei dessa borda preta... mostrar que está selecionado sem precisar colocar borda".
   O aberto fica reto, sobe, cresce um pouco e ganha a sombra de quem saiu da mesa; os outros ficam deitados, com o
   papel um tom abaixo e sombra rasa. A seta do detalhe continua apontando para ele. */
html[data-r30] .r-bi { transition: transform .34s cubic-bezier(.2, .9, .25, 1.15), box-shadow .3s ease, background-color .25s ease; }
html[data-r30] .r-bi[aria-checked='false'] { background: color-mix(in srgb, var(--folha) 45%, var(--papel)); box-shadow: 0 1px 1px rgb(var(--som) / .05), 0 5px 9px -6px rgb(var(--som) / .16); }
html[data-r30] .r-bi[aria-checked='false']:not(.melhor) .r-bn { color: color-mix(in srgb, var(--tinta) 78%, var(--papel)); }
html[data-r30] .r-bi[aria-checked='true'] { z-index: 1; transform: rotate(0deg) translateY(-10px) scale(1.035); border-color: var(--bi-borda);
  box-shadow: 0 2px 2px rgb(var(--som) / .06), 0 18px 24px -12px rgb(var(--som) / .3), 0 46px 56px -30px rgb(var(--som) / .55); }
html[data-r30] .r-bi[aria-checked='true'] .r-bd::before, html[data-r30] .r-bi[aria-checked='true'] .r-bd::after { box-shadow: inset 0 0 0 1px var(--bi-borda); }
html[data-r30] .r-det { margin-top: 30px; }
/* os ingressos das pontas crescem para dentro, sem sair da coluna */
html[data-r30] .r-bi:first-child { transform-origin: left center; }
html[data-r30] .r-bi:last-child { transform-origin: right center; }
/* fechado, o canhoto da melhor nota fica um tom abaixo: quem chama é o ingresso aberto */
html[data-r30] .r-bi.melhor[aria-checked='false'] .r-bd { background: color-mix(in srgb, var(--lima) 48%, var(--folha)); }
html[data-r30] .r-det::before { top: -13px; }
@media (hover: hover) {
  html[data-r30] .r-bi[aria-checked='false']:hover { background: var(--folha); transform: rotate(0deg) translateY(-4px); box-shadow: var(--bi-s2); }
  html[data-r30] .r-bi[aria-checked='true']:hover { transform: rotate(0deg) translateY(-10px) scale(1.035); box-shadow: 0 2px 2px rgb(var(--som) / .06), 0 18px 24px -12px rgb(var(--som) / .3), 0 46px 56px -30px rgb(var(--som) / .55); }
}
@media (prefers-reduced-motion: reduce) { html[data-r30] .r-bi, html[data-r30] #b2 .tt .t2 { transition: none; } }
"""

um('</style>', CSS + '</style>')
um('data-res="1" data-r24="1" data-r25="1"', 'data-res="1" data-r24="1" data-r25="1" data-r30="1"')
um('rodada 25 · proposta</title>', 'rodada 30 · proposta</title>')
open(SAI, 'w', encoding='utf-8').write(s)
print(SAI, len(s.encode()), 'bytes')
