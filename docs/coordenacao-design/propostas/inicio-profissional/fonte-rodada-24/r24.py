"""Rodada 24 do Início: monta inicio/pro24.html a partir de inicio/pro20.html (o que está no ar), trocando só o
programa do camaleão das boas-vindas (r24.js). Nada mais da página muda.

Uso: python3 r24.py <pro20.html> <r24.js> <pro24.html>
"""
import re
import sys

origem, programa, destino = sys.argv[1:4]
s = open(origem, encoding='utf-8').read()
novo = open(programa, encoding='utf-8').read()

# as medidas do camaleão são as mesmas da rodada 20 (o desenho e o lugar dele não mudam)
m = re.search(r'const M = (\{"w": 704.*?\});\n', s)
assert m, 'não achei as medidas do camaleão'
assert novo.count('/*CM20*/null/*FIM-CM20*/') == 1
novo = novo.replace('/*CM20*/null/*FIM-CM20*/', m.group(1))

ini = '  /* ---------- 2. o camaleão: camuflado, aparece e acena ---------- */\n'
assert s.count(ini) == 1, s.count(ini)
a = s.index(ini)
fim = "    medidas: M,\n  };\n})();\n"
assert s.count(fim) == 1, s.count(fim)
b = s.index(fim) + len(fim)
assert a < b
s = s[:a] + novo + s[b:]

# o motor 3D da pista de "Meus resultados" (3,4 MB de programa) começava junto com a página e segurava a tela bem na
# hora da entrada do camaleão das boas-vindas (medido: 0,65 s de programa, mais o que a placa de vídeo leva). Agora ele
# espera o camaleão das boas-vindas acenar e descansar (parado, sem movimento, uma parada da tela não aparece), ou a pista
# chegar perto da tela, o que vier primeiro. A pista em si não muda.
antes_motor = "  const pegaMotor = () => {\n    if (motor) return motor;\n    motor = (async () => {\n"
assert s.count(antes_motor) == 1, s.count(antes_motor)
vez = r"""  // Rodada 24: o motor 3D espera o camaleão das boas-vindas acenar e descansar, ou a pista chegar perto da tela (o que vier
  // primeiro); antes ele começava junto com a página e segurava a tela bem na hora da entrada.
  const vez24 = () => new Promise((ok) => {
    let feito = false, io = null;
    const vai = (porque) => { if (feito) return; feito = true; window.__vez24 = porque + ' ' + Math.round(performance.now()); if (io) io.disconnect(); ok(); };
    if (/[?&]pista24=ja(&|$)/.test(location.search)) { vai('pedido'); return; }   // para os testes das outras partes da tela
    const pista = document.querySelector('.pv');
    try { if (pista) { io = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) vai('perto'); }, { rootMargin: '0px 0px 100px 0px' }); io.observe(pista); } } catch (e) { io = null; }
    const t0 = performance.now();
    const olha = () => {
      if (feito) return;
      const c = window.__cm20, e = c && c.estado(), dt = performance.now() - t0;
      // sem a entrada (aluno que já estuda, movimento reduzido, banner fora da tela) não há o que esperar
      const semEntrada = dt > 600 && (!document.querySelector('.cm20') || matchMedia('(prefers-reduced-motion: reduce)').matches || (e && !e.visivel));
      if (semEntrada) vai('sem entrada'); else if (e && e.fase === 'parado' && (e.descansa || e.semVideo)) vai('descansou'); else if (dt > 40000) vai('tempo'); else setTimeout(olha, 150);
    };
    setTimeout(olha, 150);
  });
"""
s = s.replace(antes_motor, vez + antes_motor + "      await vez24();\n")

velha = 'class="grade-texto r15 r16 r17 r18 r19 r20"'
assert s.count(velha) == 1
s = s.replace(velha, 'class="grade-texto r15 r16 r17 r18 r19 r20 r24"')

# a imagem antiga do banner fica escondida atrás do camaleão novo: aponta para a mesma imagem parada, para o navegador não baixar duas
guardada = '<picture class="bv18-cm"><img src="pista/cm-inicio.webp"'
assert s.count(guardada) == 1
s = s.replace(guardada, '<picture class="bv18-cm"><img src="pista/cm24-inicio.webp"')
assert 'pista/cm-aceno' not in s and 'pista/cm-parado' not in s and 'pista/cm-inicio' not in s
open(destino, 'w', encoding='utf-8').write(s)
print('pro24.html: %d bytes (pro20: %d)' % (len(s.encode('utf-8')), len(open(origem, 'rb').read())))
