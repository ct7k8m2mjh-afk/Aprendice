"""Põe a proposta da rodada 25 no topo do artefato "Alterações simulado aron" (pedido do Aaron, 24/12/2026).
Uso: python3 r25_indice.py <index no ar> <index novo>
Nada sai da página: a proposta da rodada 24 continua logo abaixo (a tela dela passa a carregar só quando aparece)."""
import re
import sys

ENTRA, SAI = sys.argv[1], sys.argv[2]
s = open(ENTRA, encoding='utf-8').read()
assert 'aj-r25' not in s, 'a proposta já está na página'


def um(t, a, b, n=1):
    assert t.count(a) == n, (t.count(a), a[:80])
    return t.replace(a, b)


# 1. regras: as mesmas da rodada 24, para a seção nova
regras = [l for l in s.split('\n') if l.startswith('  #aj-r24 ')]
assert len(regras) >= 20, len(regras)
ultima = regras[-1]
s = um(s, ultima + '\n', ultima + '\n  /* rodada 25 (24/12/2026) */\n' + '\n'.join(l.replace('#aj-r24', '#aj-r25') for l in regras if '.qual' not in l) + '\n')

# 2. a seção
secao = """<section id="aj-r25">
    <h2>Simulados: camaleão com pescoço e resultados em ingressos</h2>
    <p class="sub">O camaleão do cartão vazio agora aparece com o pescoço, num cartão com balão de fala; e "Meus resultados" volta a ser os 3 ingressos. Toque num ingresso para ver as matérias daquele simulado.</p>
    <div class="ferr">
      <div class="seg" role="group" aria-label="O que ver" id="r25-vista"><button type="button" data-v="depois" aria-pressed="true">Depois</button><button type="button" data-v="antes" aria-pressed="false">Antes</button><button type="button" data-v="lado" aria-pressed="false">Lado a lado</button></div>
      <div class="seg" role="group" aria-label="Largura da tela" id="r25-larg"><button type="button" data-w="1440" aria-pressed="true">1440</button><button type="button" data-w="1280" aria-pressed="false">1280</button></div>
    </div>
    <div class="ferr">
      <span class="par"><span class="rot" id="r25-mostra-r">Mostrar</span>
      <div class="seg" role="group" aria-labelledby="r25-mostra-r" id="r25-mostra"><button type="button" data-m="camaleao" aria-pressed="false">Camaleão no cartão vazio</button><button type="button" data-m="ingressos" aria-pressed="false">Ingressos de resultado</button></div></span>
      <span class="par"><span class="rot" id="r25-aluno-r">Aluno</span>
      <div class="seg" role="group" aria-labelledby="r25-aluno-r" id="r25-aluno"><button type="button" data-a="ativo" aria-pressed="true">Já fez simulados</button><button type="button" data-a="novo" aria-pressed="false">Aluno novo</button></div></span>
      <span class="par"><span class="rot" id="r25-cartoes-r">Visual dos cartões</span>
      <div class="seg" role="group" aria-labelledby="r25-cartoes-r" id="r25-cartoes"><button type="button" data-c="1" aria-pressed="true">1 · Degradê</button><button type="button" data-c="2" aria-pressed="false">2 · Borda</button><button type="button" data-c="3" aria-pressed="false">3 · Os dois</button></div></span>
    </div>
    <div class="lado so-um" id="r25-lado">
      <div id="r25-antes" hidden><h3><b>Antes</b> · como está na proposta anterior (dá para usar)</h3><div class="tela" id="r25-antes-caixa"><iframe id="r25-quadro-a" src="simulados-mapa-r24.html?inteira=1" title="Aba Simulados antes desta rodada" scrolling="no" loading="lazy"></iframe></div></div>
      <div id="r25-depois"><h3><b>Depois</b> · camaleão com pescoço e resultados em ingressos (dá para usar)</h3><div class="tela" id="r25-depois-caixa"><iframe id="r25-quadro" src="simulados-mapa-r25.html?inteira=1" title="Aba Simulados com o camaleão novo e os ingressos" scrolling="no"></iframe></div></div>
    </div>
    <div class="textos">
      <div class="op"><div class="op-txt"><span class="frase">Aprovo</span><label class="marcar"><input type="radio" name="r25" value="Aprovo"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Peço mudanças</span><p>Escreva embaixo o que mudar.</p><label class="marcar"><input type="radio" name="r25" value="Peço mudanças"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Recuso</span><p>Escreva embaixo o porquê.</p><label class="marcar"><input type="radio" name="r25" value="Recuso"> Escolher</label></div></div>
    </div>
    <div class="comentario">
      <textarea id="r25-obs" placeholder="Comentário sobre esta proposta (obrigatório em Peço mudanças e Recuso)" aria-label="Comentário sobre o camaleão e os ingressos na aba Simulados"></textarea>
      <button type="button" id="r25-salvar">Salvar minha resposta</button>
      <p class="aviso" id="r25-estado" role="status"></p>
    </div>
  </section>

  """
s = um(s, '<section id="aj-r24">', secao + '<section id="aj-r24">')
# a tela da rodada 24 deixa de carregar junto com a página
s = um(s, '<iframe id="r24-quadro" src="simulados-mapa-r24.html?inteira=1" title="Aba Simulados com os três ajustes" scrolling="no"></iframe>',
       '<iframe id="r24-quadro" src="simulados-mapa-r24.html?inteira=1" title="Aba Simulados com os três ajustes" scrolling="no" loading="lazy"></iframe>')

# 3. o programa: o da rodada 24, com os botões desta rodada
k = s.index("document.getElementById('r24-lado')")
i = s.rindex('\n  (() => {', 0, k) + 1
f = s.index("document.getElementById('r24-salvar').addEventListener('click', grava);", k)
f = s.index('\n  })();\n', f) + len('\n  })();\n')
rot = s[i:f]
assert 'r25' not in rot and 'r23' not in rot
rot = rot.replace('r24', 'r25').replace('vezA', 'vezC')
rot = um(rot, "ajustes-24'", "ajustes-25'", 2)
rot = um(rot, 'rodada: 24', 'rodada: 25')
# os dois quadros têm os três visuais de cartão (o antes é a tela da rodada 24)
rot = um(rot, "if (quadro === novo) { try { quadro.contentWindow.__mapa21.cartoes(cartoes); } catch (e) { /* fica a opção 1 */ } }", "try { quadro.contentWindow.__mapa21.cartoes(cartoes); } catch (e) { /* fica a opção 1 */ }")
rot = um(rot, "    // visual dos cartões: só a tela nova tem as três opções\n    const poeCartoes = (c) => { cartoes = c; marca('r25-cartoes', 'c', c); try { novo.contentWindow.__mapa21.cartoes(c); } catch (e) { /* recebe ao carregar */ } };",
         "    // visual dos cartões: vale nas duas telas\n    const poeCartoes = (c) => { cartoes = c; marca('r25-cartoes', 'c', c); pares.forEach(([, quadro]) => { try { quadro.contentWindow.__mapa21.cartoes(c); } catch (e) { /* recebe ao carregar */ } }); };")
a = rot.index("      const m = b.dataset.m; marca('r25-mostra', 'm', m);\n")
b = rot.index("    }));\n", a)
rot = rot[:a] + """      const m = b.dataset.m; marca('r25-mostra', 'm', m);
      poeAluno(m === 'camaleao' ? 'novo' : 'ativo');
      pares.forEach(([, quadro]) => { try { quadro.contentWindow.__mapa21.brasil(); } catch (e) { /* tela não carregada */ } });
      setTimeout(() => { mede(); rola(m === 'camaleao' ? '.l2' : '#b4'); }, 140);
""" + rot[b:]
# resposta: sem a pergunta do visual dos cartões (ela é da rodada 24)
rot = um(rot, "const rs = [...document.querySelectorAll('input[name=r25]')], cs = [...document.querySelectorAll('input[name=r25c]')], ob =", "const rs = [...document.querySelectorAll('input[name=r25]')], ob =")
rot = um(rot, "({ resposta: (rs.find((x) => x.checked) || {}).value || '', cartoes: (cs.find((x) => x.checked) || {}).value || '', comentario:", "({ resposta: (rs.find((x) => x.checked) || {}).value || '', comentario:")
rot = um(rot, "document.getElementById('r-r25').textContent = (d.resposta ? d.resposta.toLowerCase() : 'sem resposta') + (d.cartoes ? (d.cartoes === 'nenhum' ? ', nenhum visual' : ', visual ' + d.cartoes) : '');", "document.getElementById('r-r25').textContent = d.resposta ? d.resposta.toLowerCase() : 'sem resposta';")
rot = um(rot, "    cs.forEach((r) => r.addEventListener('change', () => { if (r.value !== 'nenhum') poeCartoes(r.value); grava(); }));\n", "")
rot = um(rot, " cs.forEach((x) => { x.checked = x.value === String(d.cartoes || ''); }); if (['1', '2', '3'].includes(String(d.cartoes))) poeCartoes(String(d.cartoes));", "")
assert 'cs.' not in rot and 'r25c' not in rot
s = s[:f] + rot + s[f:]

# 4. a linha do alto
s = um(s, '<div class="barra"><div>Ajustes: <b id="r-r24">sem resposta</b>', '<div class="barra"><div>Camaleão e ingressos: <b id="r-r25">sem resposta</b> · Ajustes: <b id="r-r24">sem resposta</b>')
open(SAI, 'w', encoding='utf-8').write(s)
print('ok', len(s), 'seções com título:', len(re.findall(r'<section[^>]*>\s*<h2', s)))
