"""Rodada 16 do Início (22/12/2026): nasce da página da rodada 15 e leva só as mudanças pedidas pelo Aaron.
Uso: python3 r16.py <pro15.html> <r16.css> <pro16.html>"""
import sys

origem, estilo, destino = sys.argv[1], sys.argv[2], sys.argv[3]
s = open(origem, encoding='utf-8').read()


def troca(de, para):
    global s
    assert s.count(de) == 1, f'achei {s.count(de)}: {de[:80]!r}'
    s = s.replace(de, para)


# a marca da rodada no <html>, para as regras novas valerem só aqui
troca('class="grade-texto r15"', 'class="grade-texto r15 r16"')

# a página avisa o quadro de fora sempre que muda de altura (plano montado, cartão tirado, outra tela),
# porque agora a prévia mostra a página inteira, sem rolagem de dentro
troca("window.mudaPista15(q.get('pista15') || 'caixa');",
      """window.mudaPista15(q.get('pista15') || 'caixa');
  try {
    let quadro = 0; const avisa = () => { cancelAnimationFrame(quadro); quadro = requestAnimationFrame(() => { try { parent.ajustaQuadros && parent.ajustaQuadros(); } catch (e) { /* aberta sozinha */ } }); };
    const alvo = document.querySelector('.conteudo-wrap') || document.body;
    new ResizeObserver(avisa).observe(alvo); new MutationObserver(avisa).observe(alvo, { childList: true, subtree: true });
  } catch (e) { /* navegador sem os observadores: o quadro de fora confere sozinho */ }""")

css = open(estilo, encoding='utf-8').read()
i = s.rindex('</style>')
s = s[:i] + '\n' + css + s[i:]

open(destino, 'w', encoding='utf-8').write(s)
print('salvo', destino, len(s))
