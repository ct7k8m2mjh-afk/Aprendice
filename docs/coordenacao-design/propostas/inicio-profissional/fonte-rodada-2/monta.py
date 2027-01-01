import re, pathlib
B=pathlib.Path('/tmp/claude-0/s/103782816177/scratchpad/aaron')
s=(B/'pagina/inicio/corrigido.html').read_text(encoding='utf8')
src=B/'inicio3/src'
m0='<main id="principal" class="conteudo-wrap">'
i=s.index(m0)+len(m0)
cab=s[:i]
j=s.index('</main>'); k=s.index('</nav></div></div>',j)+len('</nav></div></div>')
rabo=s[j:k]
# cartão da prova: o mesmo do site até a chamada escrita; anos e canhoto refeitos
a=s.index('<div class="in2-pasta"'); b=s.index('<div class="in2-anos2"',a)
topo=s[a:b].replace('<div class="in2-ing-a">','<div class="in2-ing-a">'+(src/'mesa.html').read_text(encoding='utf8'),1)
ingresso=topo+(src/'ingresso-fim.html').read_text(encoding='utf8')
main=(src/'main.html').read_text(encoding='utf8').replace('<!--INGRESSO-->',ingresso)
cab=re.sub(r'<title>.*?</title>','<title>Aba Início mais profissional (proposta, não é o site)</title>\n<meta name="claude:search" content="Prévia da aba Início de um site de estudos para vestibular numa versão mais profissional: cartão da prova com objetos 3D, continuar de onde parou, plano de hoje, meta da semana, simulados, desempenho por matéria e preparação para a prova. Dá para clicar nos anos, informar a data da prova, marcar tarefas e trocar o período. É uma proposta de design, não o site.">',cab,count=1,flags=re.S)
cab=cab.replace('</head>','<style>\n'+(src/'pro.css').read_text(encoding='utf8')+'\n</style>\n</head>',1)
html=cab+'<div class="conteudo inicio-novo in2 pz"><div class="in2-fundo" aria-hidden="true"><i></i></div>\n'+main+'\n</div>'+rabo+'\n<script>\n'+(src/'pro.js').read_text(encoding='utf8')+'\n</script>\n</body>\n</html>\n'
(B/'pagina/inicio/pro.html').write_text(html,encoding='utf8')
print(len(html), html.count('<div'), html.count('</div>'))
