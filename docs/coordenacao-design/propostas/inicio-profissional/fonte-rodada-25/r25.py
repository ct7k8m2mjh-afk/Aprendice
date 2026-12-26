"""Rodada 25 do Início (pedido do Aaron, 24/12/2026): monta inicio/pro25.html a partir de inicio/pro24.html.
Muda só o pé da parte verde do cartão da prova: o link de inscrição ficava a 12 px da borda de baixo do cartão.
O camaleão das boas-vindas (rodada 24) e o resto da página não mudam.

Uso: python3 r25.py <pro24.html> <pro25.html>
"""
import sys

origem, destino = sys.argv[1:3]
s = open(origem, encoding='utf-8').read()

css = """
/* Rodada 25 (24/12/2026, pedido do Aaron): o link de inscrição saía quase em cima da borda de baixo do cartão.
   Medido na rodada 20: 9 px da linha tracejada ao rótulo e 12 px do endereço à borda. Agora: 13 px e 21 px.
   A altura do cartão não muda (296 px): sem data, o bloco de cima só se centraliza no espaço que sobra;
   com a data informada, ele aperta um pouco para caber (o número passa de 70 para 63 px). */
html.r20 .ins20 { gap: 2px; min-height: 76px; padding: 12px 16px 21px; }
html.r20 .ins20:focus-visible::after { inset: 6px 10px 12px 14px; }
html.r20 .nv .pz-canhoto.com-ins20.com-data > .pz-data { padding: 11px 18px 10px; }
html.r20 .nv .pz-canhoto.com-ins20 .pz-data-v.num { font-size: 63px; }
html.r20 .nv .pz-canhoto.com-ins20 .pz-data-s { margin: 2px 0 5px; }
html.r20 .nv .pz-canhoto.com-ins20 .pz-selo { margin: 0 0 6px; }

"""
fim = '</style><div class="casca">'
assert s.count(fim) == 1, s.count(fim)
s = s.replace(fim, css + fim)

velha = 'class="grade-texto r15 r16 r17 r18 r19 r20 r24"'
assert s.count(velha) == 1
s = s.replace(velha, 'class="grade-texto r15 r16 r17 r18 r19 r20 r24 r25"')
open(destino, 'w', encoding='utf-8').write(s)
print('pro25.html: %d bytes (pro24: %d)' % (len(s.encode('utf-8')), len(open(origem, 'rb').read())))
