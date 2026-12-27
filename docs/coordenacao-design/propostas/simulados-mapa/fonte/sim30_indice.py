#!/usr/bin/env python3
"""Põe a proposta da rodada 30 no topo do artefato "Alterações simulado aron" (pedido do Aaron, 27/12/2026).
Uso: python3 sim30_indice.py <index no ar> <index novo>
Nada sai da página: a proposta da rodada 25 continua logo abaixo (a tela dela passa a carregar só quando aparece)."""
import re
import sys

ENTRA, SAI = sys.argv[1], sys.argv[2]
s = open(ENTRA, encoding='utf-8').read()
assert 'aj-r30' not in s, 'a proposta já está na página'


def um(t, a, b, n=1):
    assert t.count(a) == n, (t.count(a), a[:80])
    return t.replace(a, b)


# 1. regras: as mesmas da rodada 25, para a seção nova
regras = [l for l in s.split('\n') if l.startswith('  #aj-r25 ')]
assert len(regras) >= 15, len(regras)
ultima = regras[-1]
s = um(s, ultima + '\n', ultima + '\n  /* rodada 30 (27/12/2026) */\n' + '\n'.join(l.replace('#aj-r25', '#aj-r30') for l in regras) + '\n')

# 2. a seção
secao = """<section id="aj-r30">
    <h2>Simulados: títulos sem o risco verde repetido e ingresso aberto sem borda</h2>
    <p class="sub">O marca-texto verde fica só em “Encontre sua prova”; “por conteúdo” ganha a cor da matéria escolhida. O ingresso aberto não tem mais contorno preto: ele sobe e ganha sombra, e os outros ficam mais apagados.</p>
    <div class="ferr">
      <div class="seg" role="group" aria-label="O que ver" id="r30-vista"><button type="button" data-v="depois" aria-pressed="true">Depois</button><button type="button" data-v="antes" aria-pressed="false">Antes</button><button type="button" data-v="lado" aria-pressed="false">Lado a lado</button></div>
      <div class="seg" role="group" aria-label="Largura da tela" id="r30-larg"><button type="button" data-w="1440" aria-pressed="true">1440</button><button type="button" data-w="1280" aria-pressed="false">1280</button></div>
    </div>
    <div class="ferr">
      <span class="par"><span class="rot" id="r30-mostra-r">Mostrar</span>
      <div class="seg" role="group" aria-labelledby="r30-mostra-r" id="r30-mostra"><button type="button" data-m="titulos" aria-pressed="false">Títulos</button><button type="button" data-m="ingressos" aria-pressed="false">Ingresso aberto</button></div></span>
      <span class="par"><span class="rot" id="r30-aluno-r">Aluno</span>
      <div class="seg" role="group" aria-labelledby="r30-aluno-r" id="r30-aluno"><button type="button" data-a="ativo" aria-pressed="true">Já fez simulados</button><button type="button" data-a="novo" aria-pressed="false">Aluno novo</button></div></span>
    </div>
    <div class="lado so-um" id="r30-lado">
      <div id="r30-antes" hidden><h3><b>Antes</b> · como está na proposta anterior (dá para usar)</h3><div class="tela" id="r30-antes-caixa"><iframe id="r30-quadro-a" src="simulados-mapa-r25.html?inteira=1" title="Aba Simulados antes desta rodada" scrolling="no" loading="lazy"></iframe></div></div>
      <div id="r30-depois"><h3><b>Depois</b> · títulos e ingresso novos (dá para usar)</h3><div class="tela" id="r30-depois-caixa"><iframe id="r30-quadro" src="simulados-mapa-r30.html?inteira=1" title="Aba Simulados com os títulos e o ingresso novos" scrolling="no"></iframe></div></div>
    </div>
    <div class="textos">
      <div class="op"><div class="op-txt"><span class="frase">Aprovo</span><label class="marcar"><input type="radio" name="r30" value="Aprovo"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Peço mudanças</span><p>Escreva embaixo o que mudar.</p><label class="marcar"><input type="radio" name="r30" value="Peço mudanças"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Recuso</span><p>Escreva embaixo o porquê.</p><label class="marcar"><input type="radio" name="r30" value="Recuso"> Escolher</label></div></div>
    </div>
    <div class="comentario">
      <textarea id="r30-obs" placeholder="Comentário sobre esta proposta (obrigatório em Peço mudanças e Recuso)" aria-label="Comentário sobre os títulos e o ingresso aberto na aba Simulados"></textarea>
      <button type="button" id="r30-salvar">Salvar minha resposta</button>
      <p class="aviso" id="r30-estado" role="status"></p>
    </div>
  </section>

  """
s = um(s, '<section id="aj-r25">', secao + '<section id="aj-r25">')
# a tela da rodada 25 deixa de carregar junto com a página
s = um(s, '<iframe id="r25-quadro" src="simulados-mapa-r25.html?inteira=1" title="Aba Simulados com o camaleão novo e os ingressos" scrolling="no"></iframe>',
       '<iframe id="r25-quadro" src="simulados-mapa-r25.html?inteira=1" title="Aba Simulados com o camaleão novo e os ingressos" scrolling="no" loading="lazy"></iframe>')

# 3. o programa: o da rodada 25, com os botões desta rodada
k = s.index("document.getElementById('r25-lado')")
i = s.rindex('\n  (() => {', 0, k) + 1
f = s.index("document.getElementById('r25-salvar').addEventListener('click', grava);", k)
f = s.index('\n  })();\n', f) + len('\n  })();\n')
rot = s[i:f]
assert 'r30' not in rot and 'r24' not in rot
rot = rot.replace('r25', 'r30').replace('vezC', 'vezD')
rot = um(rot, "ajustes-25'", "ajustes-30'", 2)
rot = um(rot, 'rodada: 25', 'rodada: 30')
a = rot.index("      const m = b.dataset.m; marca('r30-mostra', 'm', m);\n")
b = rot.index("    }));\n", a)
rot = rot[:a] + """      const m = b.dataset.m; marca('r30-mostra', 'm', m);
      poeAluno('ativo');
      pares.forEach(([, quadro]) => { try { quadro.contentWindow.__mapa21.brasil(); } catch (e) { /* tela não carregada */ } });
      setTimeout(() => { mede(); rola(m === 'titulos' ? '.l2' : '#b4'); }, 140);
""" + rot[b:]
s = s[:f] + rot + s[f:]
# o programa novo vai antes do da rodada 25 na página? não importa: cada um cuida dos seus botões

# 4. a linha do alto
s = um(s, '<div class="barra"><div>Camaleão e ingressos: <b id="r-r25">sem resposta</b>', '<div class="barra"><div>Títulos e ingresso: <b id="r-r30">sem resposta</b> · Camaleão e ingressos: <b id="r-r25">sem resposta</b>')
open(SAI, 'w', encoding='utf-8').write(s)
print('ok', len(s.encode('utf-8')), 'seções com título:', len(re.findall(r'<section[^>]*>\s*<h2', s)))
