from kit import *
def mao_lapis(pele=P.pele):
    o=[]; L=eixo(55,335,-40)
    o.append(traco([(8,352),(20,341),(31,350),(43,339),(55,335)],2.2,P.cinza_esc,(.5,.9)))
    # manga e punho da camisa
    o.append(forma([(374,226,1),(420,238),(476,262,1),(470,330),(448,398,1),(392,384),(346,356,1),(366,296)],P.azul,sombra=[(340,350),(380,352),(420,362),(480,330),(470,420),(380,410)],
        dentro=[dobra([(474,300),(446,300),(424,308)]),dobra([(462,352),(440,344),(428,346)]),dobra([(409,250),(424,262),(430,276)])]))
    o.append(forma([(364,214,1),(392,224),(405,230,1),(398,300),(372,366,1),(350,360),(334,350,1),(356,286)],P.azul,sombra=7,dentro=[costura([(397,236),(389,300),(365,360)],cor=P.azul_esc)]))
    # dorso e palma, atras de tudo
    o.append(forma([(262,132),(300,134),(338,168),(372,222,1),(344,352,1),(312,374),(276,366),(240,330),(226,260),(232,170)],pele,sombra=[(262,350),(290,361),(310,369),(326,358),(342,338),(354,312),(360,390),(260,390)],
        dentro=[dobra([(318,146),(330,166),(334,186)],1.3)]))
    o.append(forma([(170,215),(230,150),(296,150),(280,214),(170,275)],escurece(pele,.72),0,esp=0))
    # minimo, anelar, medio: o do fundo primeiro
    for e,w in (([(304,350),(262,338),(228,337),(209,343)],[38,35,34,30]),([(292,326),(240,308),(197,305),(172,312)],[40,38,37,32]),([(276,298),(214,281),(168,277),(141,285)],[40,39,37,32])):
        t=tubo(e,w); o.append(forma(t,pele,sem=[t.base]))
    # indicador
    ei=curva([(294,154),(244,142),(206,152),(177,180),(159,212),(148,243)]); wi=[50,43,45,38,37,28]; ind=tubo(ei,wi)
    dedo=forma(ind,pele,sem=[ind.base])+dobra([(139,225),(147,229),(146,243)],1.2,some=.6); o.append(dedo)
    o+= [dobra([(187,143),(196,146),(201,152)],1.2),dobra([(182,151),(190,154)],1.1)]
    # lapis
    o.append(forma(poli(L(1),L(40,-11),L(40,11)),P.madeira_clara,sombra=3))
    o.append(forma(poli(L(1),L(14,-4),L(14,4)),P.cinza_esc,0,esp=1.2))
    o.append(forma(poli(L(39,-11),L(352,-11),L(352,11),L(39,11)),P.amarelo,sombra=[poli(L(38,4),L(355,4),L(355,12),L(38,12))],dentro=[traco([L(40,-4),L(355,-4)],1,P.ouro,(1,1))]))
    o.append(forma(poli(L(330,-11.5),L(352,-11.5),L(352,11.5),L(330,11.5)),P.aco,3,dentro=[traco([L(k,-12),L(k,12)],1.1,P.cinza_esc,(1,1)) for k in (336,341,346)]))
    o.append(forma(curva([L(352,-10.5,1),L(366,-10),L(373,0),L(366,10),L(352,10.5,1)],True),P.coral,3))
    # ponta do indicador apertando o lapis por cima
    o.append(recorta(poli((110,219),(180,219),(180,272),(110,272)),dedo))
    # polegar por cima do lapis, emendado na palma sem linha
    o.append(forma([(292,190),(256,212),(228,214),(204,224),(178,234),(156,251),(164,270),(196,275),(228,282),(254,306),(284,344),(330,350),(352,296),(330,220)],pele,
        sombra=[[(150,262),(196,264),(236,272),(266,302),(292,344),(260,330),(200,290),(150,280)]],sem=[((284,344),(292,190))]))
    o.append(forma([(163,250),(172,241),(188,238),(196,244),(190,254),(174,258)],clareia(pele,.45),0,esp=1.2))
    o+=[dobra([(222,221),(219,229),(222,237)],1.2),dobra([(230,219),(228,226)],1.1)]
    return o
def frasco():
    o=[]
    fora='M118 104C121 128 122 144 117 156C108 178 62 184 54 224L51 360C51 384 66 392 88 394C130 399 170 399 212 394C234 392 249 384 249 360L246 224C238 184 192 178 183 156C178 144 179 128 182 104Z'
    # rolha por tras do vidro
    o.append(forma(fora,P.vidro,sombra=[(226,182),(242,232),(243,362),(228,386),(200,391),(90,390),(70,384),(70,410),(270,410),(262,190)]))
    o.append(forma('M126 60L175 58L169 132Q150 138 131 132Z',P.madeira_clara,sombra=6,dentro=[ponto(x,y,1.3,P.veio,.9,20) for x,y in ((140,74),(156,69),(163,84),(146,92),(138,108),(158,104),(150,120))]))
    o.append(forma(elipse(150.5,59,24.6,6),clareia(P.madeira_clara,.3),0,esp=1.6))
    # boca de vidro
    boca='M112 92Q111 84 122 85Q150 92 179 84Q189 84 188 92Q188 105 178 106Q150 112 122 107Q112 105 112 92Z'
    o.append(forma(boca,P.vidro_claro,sombra=4)); o.append(brilho([(122,95),(134,98),(146,99)],3.5))
    # liquido com superficie em elipse
    liq='M62 262L60.5 356C60.5 376 72 384 92 385.5C130 390 170 390 208 385.5C228 384 239.5 376 239.5 356L238.5 262Q196 276 150 276Q104 276 62 262Z'
    o.append(forma(liq,P.ceu,sombra=[(228,262),(226,340),(200,374),(60,378),(60,395),(250,400),(250,262)],esp=1.5,sem=[((238.5,262),(62,262))]))
    o.append(forma(elipse(150,262,88.2,13),P.agua,0,esp=1.5))
    for x,y,r in ((112,330,7),(128,306,4),(104,300,3.2),(178,344,5),(190,318,3.4)): o.append(forma(elipse(x,y,r),P.ceu_claro,0,esp=1.2,op=None))
    o.append(brilho([(77,214),(74,250),(74,322)],6.5)); o.append(brilho([(74,340),(75,352)],6)); o.append(brilho([(88,195),(102,186)],5))
    o.append(brilho([(128,112),(129,140),(126,156)],3.6)); 
    return o
def caixa():
    o=[]; F0,F1,L0,L1,R0,R1,B1=(196,394),(196,234),(54,346),(46,198),(350,332),(358,186),(208,154)
    # abas de tras, em pe
    o.append(forma(poli(L1,B1,(172,92),(18,134)),P.papelao,0,dentro=[risco([(40,190),(196,152)],P.veio)]))
    o.append(forma(poli(B1,R1,(396,118),(236,86)),P.papelao_frente,0,dentro=[risco([(212,146),(354,176)],P.veio)]))
    # dentro
    o.append(forma(poli(L1,B1,R1,F1),P.papelao_dentro,sombra=[poli(L1,B1,(208,236),(46,300))],esp=1.6,cor_sombra='#7A5230'))
    o.append(traco([B1,(207,226)],1.6,pontas=(1,.6)))
    # faces
    esq=poli(L1,F1,F0,L0); dir=poli(F1,R1,R0,F0)
    o.append(forma(esq,P.papelao_frente,sombra=[poli((40,190),(200,230),(200,272),(168,292),(18,252))]))
    o.append(forma(dir,P.papelao_lado,sombra=[poli((190,230),(362,180),(362,214),(232,300),(196,270))],dentro=[hachura(300,250,56,90,ang=70,passo=6,cor=P.papelao_dentro,op=.8)]))
    # fita descendo na face da esquerda
    o.append(forma([(108,214,1),(136,221,1),(137,300,1),(131,296),(125,302),(119,295),(110,297,1)],P.madeira_clara,3,esp=1.4))
    # abas da frente, caidas para fora
    o.append(forma(poli(L1,F1,(160,290),(8,250)),P.papelao,sombra=[poli((8,250),(160,290),(163,283),(12,243))]))
    o.append(forma(poli(F1,R1,(400,238),(240,296)),clareia(P.papelao,.12),sombra=[poli((240,296),(400,238),(396,231),(236,288))]))
    o.append(forma(poli((104,212.5),(139,221),(104,275),(67,265.5)),P.madeira_clara,0,esp=1.4,dentro=[risco([(96,226),(84,246)],P.ouro)]))
    o+=[dobra([(300,272),(296,262),(300,252)],1.2,P.tinta2),traco([(66,330),(74,333),(80,331)],1.2,P.tinta2),dobra([F0,(192,372),(194,356)],1.2,P.tinta2)]
    return o
def dardo():
    o=[]; L=eixo(30,112,32); c=lambda *p,f=True:curva([L(*q) for q in p],f)
    # aletas de tras
    aba=lambda k:c((286,3*k,1),(306,34*k),(334,50*k),(384,47*k,1),(398,24*k),(392,2*k,1))
    o.append(forma(aba(-1),P.coral,sombra=[c((290,-3),(392,-3),(400,-20),(340,-14))],dentro=[traco(c((300,-3),(330,-20),(388,-33),f=False),1.2,P.vermelho,(.6,.4))]))
    o.append(forma(aba(1),escurece(P.coral,.93),sombra=[c((300,52),(400,54),(398,30),(350,40),(306,24))],dentro=[traco(c((300,3),(330,20),(388,33),f=False),1.2,P.vermelho,(.6,.4))]))
    # haste
    o.append(forma(tubo([L(196),L(300)],[8,8]),P.creme,2.5)); 
    # aleta da frente, de topo
    o.append(forma(c((280,0,1),(310,-8),(350,-10),(394,-7,1),(396,6,1),(350,9),(310,6)),clareia(P.coral,.25),0))
    # ponta de aco
    o.append(forma(c((0,0,1),(40,-2.2),(84,-4,1),(84,4,1),(40,2.2)),P.aco,0,esp=1.2))
    # corpo com ranhuras
    corpo=c((74,-5,1),(92,-10),(130,-13),(172,-11),(200,-6,1),(200,6,1),(172,11),(130,13),(92,10),(74,5,1))
    o.append(forma(corpo,P.mostarda,sombra=[c((70,3),(130,6),(204,2),(204,20),(70,20))],dentro=[traco(c((s,-14),(s+2.5,0),(s,14),f=False),1.2,P.castanho,(1,1)) for s in (106,113,120,127,134,141,148,155,162)]))
    o.append(brilho(c((92,-5),(100,-6.5),f=False),3)); o.append(brilho(c((170,-6),(186,-4),f=False),3))
    # rastro do voo
    o+=[risco(c((330,-66),(372,-68),(414,-66),f=False),P.cinza,1.6,pontas=(.3,.2)),risco(c((346,66),(386,68),(420,66),f=False),P.cinza,1.6,pontas=(.3,.2))]
    return o
def empunha():
    L=eixo(150,210,68); cabo=forma(tubo([L(-190),L(180)],[24,22,26],ini='redonda'),P.madeira,dentro=[grupo(veio(60,200,380,26,3,cor=P.veio),dx=-100,gira=68,em=(250,213))])
    m,(a,b)=punho(150,210,gira=-14,pele=P.pele_morena,cabo=cabo,largo=22)
    manga=forma([(232,152,1),(300,140),(372,150,1),(384,236,1),(310,240),(250,224,1),(236,190)],P.bege,sombra=[[(236,206),(300,214),(390,200),(390,250),(230,250)]],dentro=[dobra([(374,176),(340,172),(316,180)]),dobra([(330,240),(322,224),(306,214)]),costura([(256,152),(262,186),(274,222)])])
    return [m,manga]
if __name__=='__main__':
    grava('mao.svg',svg(490,420,*mao_lapis(),nome='mao')); grava('frasco.svg',svg(300,420,*frasco(),nome='frasco'))
    grava('punho.svg',svg(400,420,*empunha(),nome='punho')); grava('caixa.svg',svg(416,420,*caixa(),nome='caixa')); grava('dardo.svg',svg(440,420,*dardo(),nome='dardo'))
