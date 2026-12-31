import base64
A='/home/user/Aprendice/app/src/assets/fontes/'
b=lambda f:base64.b64encode(open(A+f,'rb').read()).decode()
ff=''.join(f"@font-face{{font-family:'LivroE';font-weight:{w};size-adjust:97%;ascent-override:105.7%;descent-override:23.2%;line-gap-override:0%;src:url(data:font/woff2;base64,{b(f)}) format('woff2')}}" for w,f in (('400 500','livro-escolar-comum.woff2'),('600 900','livro-escolar-forte.woff2')))
IT="'Inter Tight','Inter Tight Grego','Inter Tight Sinais',sans-serif"; LE="'LivroE','Inter Tight Grego','Inter Tight Sinais','Noto Sinais',serif"
I=lambda **k:';'.join(f"{a.replace('_','-')}:{v}!important" for a,v in k.items())
# papéis comuns às três
TITG='.rm-tp h1,.lv-sum-cab h1,.in2-ing-a h1'
TIT='.titulo-pag h1,.tema-cab h1,.tp-cab-txt h1,.capa-txt h1,.capa-txt h2,.grande-tit,.rg-capa-txt h1,.fl-capa-txt h1,.rv-capa h1,.rg-tit,.in2-des-cab h2,.nv-cont .tt,.s9-tit .tt,.pv-cab .tt,.sbr-b1 .sbr-tt,.sbr-topo .sbr-tt,.sbr-b2 .sbr-tt,.sbr-b4 .sbr-tt,.ne-tit'
BLO='.sec-tit,.tp-h,.vazio h3,.mp-tit,.sbr-b3 .sbr-tt,.cor-tit,.ra-faz,.cor-trilha-faz,.teoria-resumo h3,.cor-pegadinha>b,.es-pegadinha>b,.rs-tit,.bar-cab h2,.sc-grupo legend'
TEX='.cor-valor,.cor-valor *,.res-certa,.cartao-teoria h3'
EXP='.cor-expl,.ra-porque,.cartao-teoria p,.resumo-mod,.rg-p,.rs-p,.es-pegadinha,.cuidado,.cuidado span,li.texto .cad-ponto,.ra-linha .dg-txt,.miolo'
ENU='.tr-e,.tr-c,.tr-d,.alt-t,.alt-t span'
CAD='.lv .fo-folha h1{font-size:calc(32px/var(--k))!important}.lv .fo-prio .fo-folha h2,.lv .fo-folha h2{font-size:calc(18px/var(--k))!important}'
def op(k):
    enu=LE if k=='B' else "'Familjen Grotesk',sans-serif"
    tex=LE if k=='C' else IT
    s=ff+f"""{TITG}{{{I(font_family=IT,font_size='52px',font_weight=800,line_height='1.05')}}}
{TIT}{{{I(font_family=IT,font_size='32px',font_weight=800)}}}
{BLO}{{{I(font_family=IT,font_size='18px',font_weight=700,line_height='1.3',letter_spacing='-.012em')}}}
{EXP}{{{I(font_family=LE,font_size='17px',font_weight=400,line_height='1.6',letter_spacing='0',color='var(--tinta)')}}}
.cor-expl b,.cartao-teoria p b,.rg-p b{{{I(font_family=LE,font_weight=700)}}}
{TEX}{{{I(font_family=tex,font_weight=(700 if k=='C' else 800),line_height='1.25',letter_spacing=('0' if k=='C' else '-.022em'))}}}
.cor-valor,.cor-valor *{{font-size:28px!important}}.cor-valor[data-longo],.cor-valor[data-longo] *{{font-size:23px!important}}.res-certa,.cartao-teoria h3{{font-size:23px!important}}
{ENU}{{{I(font_family=enu,font_size='16px')}}}
.fcard-perg,.fcard-perg *{{{I(font_family=IT,font_weight=800)}}}
{CAD}"""
    if k!='B': s+=f".lv .fo-ex .fo-q,.lv .fo-ex .fo-q *{{{I(font_family=enu)}}}"
    if k!='C': s+=f".lv .fo-cuid b.fo-f{{{I(font_family=IT,font_weight=800,letter_spacing='-.02em')}}}"
    if k=='C': s+=f".lv .fo-regra.fo-txt b.fo-f,.lv .fo-regra.fo-quadro.fo-txt.fo-nome tbody th,.lv .fo-regra .fo-t,.lv .fo-regra.fo-quadro.fo-txt b.fo-f *{{{I(font_family=LE,font_weight=700,letter_spacing='-.01em')}}}.lv .fo-regra.fo-txt b.fo-f,.lv .fo-regra.fo-quadro.fo-txt.fo-nome tbody th{{font-size:min(33px,var(--rt,33px))!important}}"
    if k=='C': s+=f".lv .fo-fich.fo-prio .fo-regra.fo-quadro.fo-txt.fo-nome tbody th{{{I(font_family=LE,font_weight=700,letter_spacing='-.01em')}}}.cor-valor[data-longo],.cor-valor[data-longo] *{{font-size:21px!important}}"
    s+='@media (max-height:760px){.cor-valor,.cor-valor *{font-size:22px!important}.cor-valor[data-longo],.cor-valor[data-longo] *{font-size:18px!important}.cor-tit,.ra-faz,.cor-trilha-faz,.cor-pegadinha>b{font-size:16px!important}.cor-expl,.ra-porque{font-size:16px!important;line-height:1.5!important}}'
    open(f'op{k}.css','w').write(s)
for k in 'ABC': op(k)
