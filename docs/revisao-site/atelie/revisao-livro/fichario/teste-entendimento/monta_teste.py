# Monta e confere o teste de entendimento da lição M10.4 (Ciclo trigonométrico e arcos).
# Lê a lição e o geral.json (só leitura) e grava teste.json, teste-aluno.json e aluno-licao.json
# (a lição com o Confira sem "certa" e sem "porque", para o Confira ser cego) nesta pasta.
# Confere: (1) cada citação é literal no campo indicado; (2) cada passo tem citação;
# (3) as contas das respostas esperadas; (4) fração nunca em linha e sinal de menos "−".
import json, math, os, re, sys
from fractions import Fraction as Fr

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = "/home/user/Aprendice"
LICAO = json.load(open(f"{RAIZ}/docs/revisao/mat/licoes/M10.4.json", encoding="utf-8"))
GERAL = json.load(open(f"{RAIZ}/docs/revisao/mat/geral.json", encoding="utf-8"))

def acha_topico(o, alvo):
    if isinstance(o, dict):
        if o.get("id") == alvo and "pontos" in o:
            return o
        for v in o.values():
            r = acha_topico(v, alvo)
            if r: return r
    elif isinstance(o, list):
        for v in o:
            r = acha_topico(v, alvo)
            if r: return r
    return None

ANTES = {t["id"]: acha_topico(GERAL, t["id"]) for t in LICAO["antes"]}
BLOCOS = LICAO["blocos"]

def fr(a, b): return "$\\frac{%s}{%s}$" % (a, b)
def rq(n): return "\\sqrt{%s}" % n
M = "−"  # sinal de menos U+2212

# ---- citação ----------------------------------------------------------------
def C(passo, parada, campo, citacao, linha=None, coluna=None):
    c = {"passo": passo, "parada": parada, "campo": campo, "citacao": citacao}
    if linha is not None: c["linha"] = linha
    if coluna is not None: c["coluna"] = coluna
    return c

def texto_do_campo(c):
    p, campo = c["parada"], c["campo"]
    if isinstance(p, str) and p.startswith("antes:"):
        top = ANTES[p.split(":", 1)[1]]
        m = re.fullmatch(r"pontos\[(\d+)\]", campo)
        if m: return top["pontos"][int(m.group(1))]
        if campo == "pegadinha": return top["pegadinha"]
        raise KeyError(campo)
    b = BLOCOS[p - 1]
    m = re.fullmatch(r"texto\[(\d+)\]", campo)
    if m: return b["texto"][int(m.group(1))]
    m = re.fullmatch(r"exemplo\.passos\[(\d+)\]\.(faz|conta)", campo)
    if m: return b["exemplo"]["passos"][int(m.group(1))][m.group(2)]
    if campo in ("guarde", "cuidado", "formula", "pergunta"): return b[campo]
    if campo in ("exemplo.enunciado", "exemplo.resposta"): return b["exemplo"][campo.split(".")[1]]
    if campo == "tabela":
        t = b["tabela"]
        col = t["cab"].index(c["coluna"])
        for lin in t["lin"]:
            if lin[0] == c["linha"]: return lin[col]
        raise KeyError(c["linha"])
    raise KeyError(campo)

# ---- os itens ---------------------------------------------------------------
P = []  # lista de {parada, itens}

def item(id_, tipo, enunciado, resposta, passos, onde, **extra):
    d = {"id": id_, "tipo": tipo, "enunciado": enunciado, "resposta_esperada": resposta,
         "passos_esperados": passos, "onde_ensina": onde}
    d.update(extra)
    return d

# Parada 1 — Por que existe o ciclo
P.append({"parada": 1, "itens": [
 item("p1a", "pergunta",
  "No triângulo retângulo, entre quais valores fica o ângulo? E, para existir sen 150°, o ângulo passa a ser o quê?",
  "Entre 0° e 90°. O ângulo passa a ser um giro: um ponto que anda sobre uma circunferência, o ciclo trigonométrico.",
  ["No triângulo retângulo o ângulo fica sempre entre 0° e 90°; 150° não cabe ali.",
   "O ângulo deixa de ser o canto do triângulo e vira um giro: um ponto andando sobre uma circunferência.",
   "Essa circunferência é o ciclo trigonométrico."],
  [C(1, 1, "texto[0]", "e o ângulo fica sempre entre 0° e 90°."),
   C(2, 1, "texto[1]", "o ângulo deixa de ser o canto de um triângulo e passa a ser um **giro**: o quanto um ponto P anda sobre uma circunferência"),
   C(3, 1, "texto[2]", "Essa circunferência é o **ciclo trigonométrico**.")]),
 item("p1b", "aplicacao",
  "Num triângulo retângulo, o ângulo usado para calcular seno e cosseno pode medir 40°? E 130°? Para o que não pode, o que é preciso usar?",
  "40° pode; 130° não, porque passa de 90°. Para 130° é preciso o ciclo trigonométrico (o ângulo vira giro).",
  ["No triângulo o ângulo fica entre 0° e 90°: 40° cabe, 130° não.",
   "Para 130°, o ângulo vira giro no ciclo trigonométrico, que calcula seno e cosseno de qualquer giro."],
  [C(1, 1, "texto[0]", "e o ângulo fica sempre entre 0° e 90°."),
   C(2, 1, "texto[1]", "passa a ser um **giro**: o quanto um ponto P anda sobre uma circunferência"),
   C(2, 1, "guarde", "O ciclo calcula seno e cosseno de qualquer giro.")]),
 item("p1c", "cuidado",
  "Verdadeiro ou falso: dentro do ciclo trigonométrico, o que você sabe de seno e cosseno no triângulo retângulo deixa de valer.",
  "Falso. Tudo o que vale no triângulo continua valendo dentro do ciclo.",
  ["O ciclo não troca as regras do triângulo: elas continuam valendo dentro dele."],
  [C(1, 1, "texto[2]", "Seno, cosseno e Pitágoras continuam valendo dentro dele")],
  resposta_errada_tipica="Verdadeiro (achar que o ciclo é uma regra nova, separada do triângulo)."),
]})

# Parada 2 — Grau e radiano
P.append({"parada": 2, "itens": [
 item("p2a", "pergunta",
  "O que é 1 radiano? E por que π rad vale 180°?",
  "1 radiano é o ângulo central cujo arco tem o mesmo comprimento do raio. A volta inteira mede 2π raios, então a volta vale 2π rad (que são 360°) e meia volta vale π rad (que são 180°).",
  ["1 rad é o ângulo central cujo arco mede o mesmo que o raio.",
   "A circunferência mede 2πr, isto é, 2π raios: a volta inteira vale 2π rad.",
   "A volta inteira tem 360°; meia volta tem 180° e vale π rad. Logo π rad = 180°."],
  [C(1, 2, "texto[0]", "1 radiano é o ângulo, no centro, que abre um arco (pedaço da circunferência) do mesmo comprimento do raio."),
   C(2, 2, "texto[1]", "A volta inteira mede 2π · r (r é o raio), isto é, 2π raios; cada raio de arco vale 1 rad, então a volta (360°) vale 2π rad"),
   C(2, "antes:M08.3", "pontos[0]", "Comprimento: $C=2\\pi r$"),
   C(3, 2, "texto[0]", "O **grau** divide a volta em 360 partes."),
   C(3, 2, "texto[1]", "e meia volta (180°), π rad."),
   C(3, 2, "texto[2]", "use sempre **π rad = 180°**.")]),
 item("p2b", "aplicacao",
  "Escreva " + fr("5π", "4") + " rad em graus.",
  "225°",
  ["De radiano para grau, troque π por 180°: " + fr("5 · 180°", "4") + " = " + fr("900°", "4") + " = 225°."],
  [C(1, 2, "texto[2]", "De radiano para grau, troque π por 180°"),
   C(1, 2, "cuidado", "Confira trocando π por 180°: " + fr("180°", "6") + " = 30°.")]),
 item("p2c", "cuidado",
  "Sem olhar a tabela: " + fr("π", "3") + " rad é 30° ou 60°? Mostre a conferência.",
  "60°, porque trocando π por 180° fica " + fr("180°", "3") + " = 60°.",
  ["Troque π por 180°: " + fr("180°", "3") + " = 60°. (30° é " + fr("π", "6") + ": " + fr("180°", "6") + " = 30°.)"],
  [C(1, 2, "cuidado", fr("π", "6") + " é 30°, não 60°. Confira trocando π por 180°: " + fr("180°", "6") + " = 30°."),
   C(1, 2, "texto[2]", "De radiano para grau, troque π por 180°")],
  resposta_errada_tipica="30° (trocar " + fr("π", "3") + " com " + fr("π", "6") + ")."),
]})

# Parada 3 — Comprimento do arco
P.append({"parada": 3, "itens": [
 item("p3a", "pergunta",
  "Qual é a fórmula do comprimento L do arco, num círculo de raio r? Em que unidade o ângulo θ tem de estar?",
  "L = θ · r, com θ em radianos.",
  ["θ radianos correspondem a um arco de θ raios: L = θ · r.",
   "O ângulo θ tem de estar em radianos."],
  [C(1, 3, "texto[0]", "então um ângulo de θ radianos (θ, lê-se teta, é a medida do ângulo) corresponde a um arco de θ raios, isto é, θ vezes o raio."),
   C(1, 3, "texto[1]", "Daí a fórmula **L = θ · r** (L é o comprimento do arco e r, o raio)"),
   C(2, 3, "texto[1]", "com θ sempre em radianos.")]),
 item("p3b", "aplicacao",
  "Uma roda de raio 10 cm gira 45°. Quanto mede o arco que um ponto da borda percorre? Deixe a resposta com π.",
  fr("5π", "2") + " cm (cerca de 7,85 cm).",
  ["Passe o ângulo para radianos: 45° = " + fr("π", "4") + " rad.",
   "Multiplique pelo raio: L = " + fr("π", "4") + " · 10 = " + fr("10π", "4") + ".",
   "Simplifique 10 e 4 por 2: L = " + fr("5π", "2") + " cm."],
  [C(1, 3, "exemplo.passos[0].faz", "Passe o ângulo para radianos: multiplique por π sobre 180°"),
   C(1, 2, "tabela", fr("π", "4"), linha="radianos", coluna="45°"),
   C(2, 3, "exemplo.passos[1].faz", "Multiplique pelo raio"),
   C(2, 3, "formula", "L = θ · r"),
   C(3, 2, "exemplo.passos[1].faz", "Simplifique 210 e 180 por 30."),
   C(3, 3, "exemplo.passos[1].faz", "e simplifique 12 e 3 por 3.")]),
 item("p3c", "cuidado",
  "Para achar o arco de 60° num círculo de raio 3 cm, um aluno fez 60 · 3 = 180 cm. Qual foi o erro, e qual é o comprimento certo?",
  "Ele usou o ângulo em graus, e na fórmula ele tem de estar em radianos. 60° = " + fr("π", "3") + " rad, então L = " + fr("π", "3") + " · 3 = π cm (cerca de 3,14 cm).",
  ["Na fórmula L = θ · r o ângulo tem de estar em radianos: pôr 60 direto está errado.",
   "60° = " + fr("π", "3") + " rad.",
   "L = " + fr("π", "3") + " · 3 = π cm ≈ 3,14 cm."],
  [C(1, 3, "cuidado", "o ângulo tem de estar em radianos."),
   C(1, 3, "guarde", "L = θ · r só funciona com θ em radianos."),
   C(2, 2, "tabela", fr("π", "3"), linha="radianos", coluna="60°"),
   C(3, 3, "formula", "L = θ · r"),
   C(3, 3, "exemplo.passos[2].faz", "use π ≈ 3,14.")],
  resposta_errada_tipica="180 cm (ângulo em graus direto na fórmula)."),
]})

# Parada 4 — Como o ciclo é montado
P.append({"parada": 4, "itens": [
 item("p4a", "pergunta",
  "Em que ponto começa todo arco do ciclo? Girar em qual sentido dá arco positivo?",
  "Todo arco começa em A(1, 0). O sentido anti-horário dá arco positivo (o horário dá negativo).",
  ["Todo arco sai do ponto A(1, 0).",
   "Anti-horário é positivo; horário é negativo."],
  [C(1, 4, "texto[1]", "Todo arco começa no ponto **A(1, 0)**"),
   C(2, 4, "texto[1]", "Girando no sentido **anti-horário** (o contrário do giro dos ponteiros do relógio), o arco é positivo; no sentido horário, negativo")]),
 item("p4b", "aplicacao",
  "Em que quadrante termina o arco de 260°?",
  "No 3.º quadrante.",
  ["O 3.º quadrante vai de 180° a 270°, e 260° está entre eles."],
  [C(1, 4, "texto[2]", "3.º entre 180° e 270°")]),
 item("p4c", "cuidado",
  "O arco de 180° termina no 2.º ou no 3.º quadrante?",
  "Em nenhum dos dois: o ponto de 180° fica em cima de um eixo, não dentro de um quadrante.",
  ["Os pontos de 0°, 90°, 180° e 270° ficam em cima dos eixos, entre dois quadrantes."],
  [C(1, 4, "texto[2]", "os pontos de 0° (o mesmo de 360°), 90°, 180° e 270° ficam sobre os eixos, fora dos quadrantes.")],
  resposta_errada_tipica="2.º quadrante (porque o texto diz \"2.º de 90° a 180°\")."),
]})

# Parada 5 — Seno e cosseno são coordenadas
P.append({"parada": 5, "itens": [
 item("p5a", "pergunta",
  "O arco θ termina no ponto P do ciclo. Escreva as coordenadas de P usando seno e cosseno. Em que eixo se lê o seno?",
  "P = (cos θ, sen θ). O seno é lido no eixo vertical (o cosseno, no horizontal).",
  ["No triângulo de hipotenusa 1, cos θ = x e sen θ = y.",
   "Logo P = (cos θ, sen θ): o cosseno no eixo horizontal, o seno no eixo vertical."],
  [C(1, 5, "texto[0]", "forma-se um triângulo retângulo de hipotenusa 1 (o raio), com o cateto deitado medindo x e o cateto em pé medindo y."),
   C(1, 5, "texto[1]", "cos θ = " + fr("cateto adjacente", "hipotenusa") + " = " + fr("x", "1") + " = x"),
   C(1, 5, "texto[1]", "sen θ = " + fr("cateto oposto", "hipotenusa") + " = " + fr("y", "1") + " = y."),
   C(2, 5, "texto[2]", "Então **P = (cos θ, sen θ)**: o cosseno vem primeiro e é lido no eixo horizontal, o deitado (é o x); o seno, no vertical, o em pé (é o y).")]),
 # R22 (rodada 2): só cos θ e sen θ, que é o que a parada 5 ensina; o sinal da tangente é da parada 6.
 item("p5b", "aplicacao",
  "O arco θ termina no ponto P = (" + M + fr(rq(2), "2") + ", " + fr(rq(2), "2") + "). Quanto valem cos θ e sen θ?",
  "cos θ = " + M + fr(rq(2), "2") + "; sen θ = " + fr(rq(2), "2") + ".",
  ["cos θ é a 1.ª coordenada, com o sinal: " + M + fr(rq(2), "2") + ".",
   "sen θ é a 2.ª coordenada: " + fr(rq(2), "2") + "."],
  [C(1, 5, "texto[2]", "**P = (cos θ, sen θ)**"),
   C(1, 5, "texto[2]", "o cosseno vem primeiro"),
   C(1, 5, "texto[2]", "Nos outros quadrantes também é assim, com o sinal da coordenada de P."),
   C(2, 5, "texto[2]", "o seno, no vertical, o em pé (é o y).")]),
 item("p5c", "cuidado",
  "Quanto vale tg 90°?",
  "Não existe: tg θ = sen θ dividido por cos θ, e cos 90° = 0.",
  ["tg θ = " + fr("sen θ", "cos θ") + ".",
   "Em 90° o cosseno é 0, então a tangente não existe."],
  [C(1, 5, "texto[3]", "tg θ = " + fr("sen θ", "cos θ")),
   C(2, 5, "texto[3]", "Ela não existe quando cos θ = 0 (não se divide por zero): em 90° e em 270°, P está no eixo vertical, onde x = 0.")],
  resposta_errada_tipica="0 ou 1 (ou \"infinito\")."),
]})

# Parada 6 — O sinal em cada quadrante
P.append({"parada": 6, "itens": [
 item("p6a", "pergunta",
  "Em quais quadrantes o seno é negativo? Em quais o cosseno é negativo?",
  "Seno negativo: 3.º e 4.º quadrantes. Cosseno negativo: 2.º e 3.º quadrantes.",
  ["O seno é a coordenada vertical: abaixo do eixo horizontal (3.º e 4.º) é negativo.",
   "O cosseno é a coordenada horizontal: à esquerda do eixo vertical (2.º e 3.º) é negativo."],
  [C(1, 6, "texto[0]", "O sinal é o da coordenada: o seno tem o sinal do y de P; o cosseno tem o sinal do x."),
   C(1, 6, "texto[0]", "abaixo, negativo (3.º e 4.º)."),
   C(2, 6, "texto[1]", "à esquerda, negativo (2.º e 3.º).")]),
 item("p6b", "aplicacao",
  "Qual é o sinal de sen 110°, de cos 110° e de tg 110°?",
  "sen 110° é positivo; cos 110° é negativo; tg 110° é negativa.",
  ["110° está no 2.º quadrante (de 90° a 180°).",
   "No 2.º quadrante o seno é positivo e o cosseno é negativo.",
   "Seno e cosseno com sinais diferentes: a tangente é negativa."],
  [C(1, 4, "texto[2]", "2.º entre 90° e 180°"),
   C(2, 6, "texto[0]", "Acima do eixo horizontal o seno é positivo (1.º e 2.º quadrantes)"),
   C(2, 6, "texto[1]", "à esquerda, negativo (2.º e 3.º)."),
   C(3, 6, "texto[2]", "e negativa quando têm sinais diferentes (2.º e 4.º)."),
   C(3, 6, "tabela", M, linha="tg", coluna="2.º")]),
 item("p6c", "cuidado",
  "Um ângulo θ tem sen θ negativo e cos θ negativo. A tangente de θ é positiva ou negativa?",
  "Positiva: seno e cosseno têm o mesmo sinal (θ está no 3.º quadrante).",
  ["Seno e cosseno negativos: θ está no 3.º quadrante.",
   "A tangente é positiva quando seno e cosseno têm o mesmo sinal."],
  [C(1, 6, "texto[0]", "abaixo, negativo (3.º e 4.º)."),
   C(1, 6, "texto[1]", "à esquerda, negativo (2.º e 3.º)."),
   C(2, 6, "texto[2]", "A tangente é positiva quando seno e cosseno têm o mesmo sinal (1.º e 3.º quadrantes)"),
   C(2, 6, "tabela", "+", linha="tg", coluna="3.º")],
  resposta_errada_tipica="Negativa (achar que \"tudo negativo\" dá tangente negativa)."),
]})

# Parada 7 — Os ângulos que você precisa saber de cor
P.append({"parada": 7, "itens": [
 item("p7a", "pergunta",
  "Sem calcular, escreva sen 30°, sen 45° e sen 60°. Depois, cos 30°, cos 45° e cos 60°.",
  "sen 30° = " + fr("1", "2") + ", sen 45° = " + fr(rq(2), "2") + ", sen 60° = " + fr(rq(3), "2") + ". cos 30° = " + fr(rq(3), "2") + ", cos 45° = " + fr(rq(2), "2") + ", cos 60° = " + fr("1", "2") + ".",
  ["Seno de 30°, 45° e 60°: " + fr("1", "2") + ", " + fr(rq(2), "2") + ", " + fr(rq(3), "2") + ".",
   "Cosseno: a mesma lista de trás para a frente."],
  [C(1, 7, "guarde", "Seno de 30°, 45° e 60°: " + fr("1", "2") + ", " + fr(rq(2), "2") + ", " + fr(rq(3), "2") + "."),
   C(1, 7, "texto[0]", "Na tabela, o seno aumenta quando o ângulo vai de 30° a 60°"),
   C(2, 7, "guarde", "Cosseno: a mesma lista de trás para a frente."),
   C(2, 7, "texto[0]", "o cosseno tem os mesmos valores, de trás para a frente.")]),
 item("p7b", "aplicacao",
  "Calcule sen 30° + cos 180°.",
  M + fr("1", "2"),
  ["sen 30° = " + fr("1", "2") + ".",
   "180° é o ponto (" + M + "1, 0), e o cosseno é a 1.ª coordenada: cos 180° = " + M + "1. Soma: " + fr("1", "2") + " + (" + M + "1) = " + M + fr("1", "2") + "."],
  [C(1, 7, "tabela", fr("1", "2"), linha="sen", coluna="30°"),
   C(2, 7, "texto[1]", "180° é (−1, 0)"),
   C(2, 7, "texto[1]", "leia direto as coordenadas (cos, sen)"),
   C(2, 5, "texto[2]", "**P = (cos θ, sen θ)**: o cosseno vem primeiro"),
   C(2, "antes:M01.1", "pontos[0]", "some com denominador comum (MMC)")]),
 item("p7c", "cuidado",
  "Um aluno escreveu cos 60° = " + fr(rq(3), "2") + ". Está certo? Quanto vale cos 60°?",
  "Não. cos 60° = " + fr("1", "2") + " (" + fr(rq(3), "2") + " é sen 60°).",
  ["O cosseno é a lista do seno de trás para a frente: em 60° o cosseno é " + fr("1", "2") + "; " + fr(rq(3), "2") + " é o seno de 60°."],
  [C(1, 7, "guarde", "Cosseno: a mesma lista de trás para a frente."),
   C(1, 7, "tabela", fr("1", "2"), linha="cos", coluna="60°"),
   C(1, 7, "tabela", fr(rq(3), "2"), linha="sen", coluna="60°")],
  resposta_errada_tipica="Sim (trocar a lista do seno com a do cosseno)."),
]})

# Parada 8 — Redução ao 1.º quadrante
P.append({"parada": 8, "itens": [
 item("p8a", "pergunta",
  "Calcule sen 150° e cos 210°. Para cada um, diga o ângulo espelho e o sinal.",
  "sen 150° = " + fr("1", "2") + " (espelho 30°, seno positivo no 2.º quadrante). cos 210° = " + M + fr(rq(3), "2") + " (espelho 30°, cosseno negativo no 3.º quadrante).",
  ["150° está no 2.º quadrante; espelho 180° − 150° = 30°.",
   "No 2.º quadrante o seno é positivo: sen 150° = sen 30° = " + fr("1", "2") + ".",
   "210° está no 3.º quadrante; espelho 210° − 180° = 30°.",
   "No 3.º quadrante o cosseno é negativo: cos 210° = " + M + "cos 30° = " + M + fr(rq(3), "2") + "."],
  [C(1, 4, "texto[2]", "2.º entre 90° e 180°"),
   C(1, 8, "texto[1]", "no 2.º quadrante, α = 180° − θ"),
   C(1, 8, "exemplo.passos[0].faz", "150° está no 2.º quadrante: espelho 180° − 150° = 30°; seno positivo."),
   C(2, 8, "texto[0]", "Sem contar o sinal, os dois pontos têm o mesmo seno, o mesmo cosseno e a mesma tangente: para sen 150°, use sen 30°. Só o sinal pode mudar, conforme o quadrante de P (tabela da parada 6)."),
   C(2, 6, "texto[0]", "Acima do eixo horizontal o seno é positivo (1.º e 2.º quadrantes)"),
   C(2, 7, "tabela", fr("1", "2"), linha="sen", coluna="30°"),
   C(3, 4, "texto[2]", "3.º entre 180° e 270°"),
   C(3, 8, "texto[1]", "no 3.º, α = θ − 180°"),
   C(3, 8, "exemplo.passos[1].faz", "210° está no 3.º quadrante: espelho 210° − 180° = 30°; cosseno negativo."),
   C(4, 6, "texto[1]", "à esquerda, negativo (2.º e 3.º)."),
   C(4, 7, "tabela", fr(rq(3), "2"), linha="cos", coluna="30°")]),
 item("p8b", "aplicacao",
  "Calcule cos 135° e tg 330°.",
  "cos 135° = " + M + fr(rq(2), "2") + "; tg 330° = " + M + fr(rq(3), "3") + ".",
  ["135° está no 2.º quadrante; espelho 180° − 135° = 45°.",
   "cos 45° = " + fr(rq(2), "2") + ", e no 2.º quadrante o cosseno é negativo: cos 135° = " + M + fr(rq(2), "2") + ".",
   "330° está no 4.º quadrante; espelho 360° − 330° = 30°.",
   "tg 30° = " + fr(rq(3), "3") + ", e no 4.º quadrante a tangente é negativa: tg 330° = " + M + fr(rq(3), "3") + "."],
  [C(1, 4, "texto[2]", "2.º entre 90° e 180°"),
   C(1, 8, "texto[1]", "no 2.º quadrante, α = 180° − θ"),
   C(2, 7, "tabela", fr(rq(2), "2"), linha="cos", coluna="45°"),
   C(2, 6, "texto[1]", "à esquerda, negativo (2.º e 3.º)."),
   C(2, 8, "texto[2]", "depois, ponha o sinal que o seno, o cosseno ou a tangente tem no quadrante de P."),
   C(3, 4, "texto[2]", "4.º entre 270° e 360°"),
   C(3, 8, "texto[1]", "no 4.º, α = 360° − θ."),
   C(4, 7, "tabela", fr(rq(3), "3"), linha="tg", coluna="30°"),
   C(4, 6, "tabela", M, linha="tg", coluna="4.º"),
   C(4, 8, "texto[2]", "o seno, o cosseno ou a tangente")]),
 item("p8c", "cuidado",
  "Para achar sen 120°, um aluno fez 120° − 90° = 30° e respondeu " + fr("1", "2") + ". Qual é o ângulo espelho certo, e quanto vale sen 120°?",
  "O espelho é 180° − 120° = 60°, e sen 120° = " + fr(rq(3), "2") + ".",
  ["O espelho é medido até o eixo horizontal: no 2.º quadrante, 180° − 120° = 60° (nunca até 90°).",
   "sen 60° = " + fr(rq(3), "2") + ", e no 2.º quadrante o seno é positivo: sen 120° = " + fr(rq(3), "2") + "."],
  [C(1, 8, "cuidado", "O espelho é medido até o eixo horizontal (180° ou 360°), nunca até 90° ou 270°."),
   C(1, 8, "texto[1]", "no 2.º quadrante, α = 180° − θ"),
   C(2, 7, "tabela", fr(rq(3), "2"), linha="sen", coluna="60°"),
   C(2, 6, "texto[0]", "Acima do eixo horizontal o seno é positivo (1.º e 2.º quadrantes)")],
  resposta_errada_tipica=fr("1", "2") + " (espelho medido até 90°)."),
 # R57 (rodada 2): o caminho inverso, cego. Caso diferente do exemplo da lição (cos θ = −√2 sobre 2)
 # e do Confira 4 (cos x = −1 sobre 2): seno negativo, que cai no 3.º e no 4.º quadrantes.
 item("p8d", "aplicacao",
  "Se sen θ = " + M + fr(rq(3), "2") + " e θ está na primeira volta (de 0° até antes de 360°), quais são os valores de θ? Dê a resposta em graus e em radianos.",
  "θ = 240° ou θ = 300°, isto é, " + fr("4π", "3") + " ou " + fr("5π", "3") + " rad.",
  ["Seno negativo: θ está no 3.º ou no 4.º quadrante.",
   "Sem o sinal, o valor é " + fr(rq(3), "2") + "; na linha do seno da tabela, α = 60°.",
   "No 3.º quadrante, θ = 180° + 60° = 240°; no 4.º, θ = 360° − 60° = 300°.",
   "Em radianos, converta no fim: 240° · " + fr("π", "180°") + " = " + fr("240π", "180") + " = " + fr("4π", "3")
   + " e 300° · " + fr("π", "180°") + " = " + fr("300π", "180") + " = " + fr("5π", "3") + "."],
  [C(1, 8, "texto[3]", "Pelo sinal, ache os quadrantes na tabela da parada 6"),
   C(1, 6, "texto[0]", "abaixo, negativo (3.º e 4.º)."),
   C(2, 8, "texto[3]", "Sem o sinal, procure o valor na tabela da parada 7, na linha do que a prova deu"),
   C(2, 7, "tabela", fr(rq(3), "2"), linha="sen", coluna="60°"),
   C(3, 8, "texto[3]", "no 3.º, θ = 180° + α; no 4.º, θ = 360° − α."),
   C(3, 8, "texto[3]", "entre 0° e 360°, θ = 180° − 45° = 135° ou θ = 180° + 45° = 225°."),
   C(4, 8, "texto[4]", "Para radianos, converta no fim (parada 2)"),
   C(4, 2, "texto[2]", "De grau para radiano, multiplique por " + fr("π", "180°") + " (o π vai em cima)."),
   C(4, 2, "exemplo.passos[0].conta", "210° · " + fr("π", "180°") + " = " + fr("210π", "180")),
   C(4, 2, "exemplo.passos[1].faz", "Simplifique 210 e 180 por 30.")],
  tema="caminho inverso (cego: a lição não resolve este caso)",
  resposta_errada_tipica="60° e 120° (ignorar o sinal: são os ângulos de seno positivo)."),
]})

# Parada 9 — Arcos de mais de uma volta
P.append({"parada": 9, "itens": [
 item("p9a", "pergunta",
  "Calcule sen 1 110°.",
  fr("1", "2"),
  ["Tire as voltas inteiras: 1 110° = 3 · 360° + 30°.",
   "Arcos que terminam no mesmo ponto têm o mesmo seno: sen 1 110° = sen 30° = " + fr("1", "2") + "."],
  [C(1, 9, "texto[1]", "é o **resto da divisão por 360°**, o que sobra ao tirar as voltas inteiras que cabem."),
   C(1, 9, "exemplo.passos[0].faz", "Veja quantas voltas inteiras cabem em 1\u202f110°: 3 · 360° = 1\u202f080°"),
   C(1, 9, "exemplo.passos[0].conta", "1\u202f110° = 3 · 360° + 30°"),
   C(2, 9, "texto[0]", "Arcos que terminam no mesmo ponto são **côngruos** e têm o mesmo seno, cosseno e tangente"),
   C(2, 7, "tabela", fr("1", "2"), linha="sen", coluna="30°")]),
 item("p9b", "aplicacao",
  "Calcule cos 1 200°.",
  M + fr("1", "2"),
  ["Tire as voltas: 1 200° = 3 · 360° + 120°, então cos 1 200° = cos 120°.",
   "120° está no 2.º quadrante; espelho 180° − 120° = 60°.",
   "cos 60° = " + fr("1", "2") + ", e no 2.º quadrante o cosseno é negativo: cos 1 200° = " + M + fr("1", "2") + "."],
  [C(1, 9, "texto[1]", "é o **resto da divisão por 360°**, o que sobra ao tirar as voltas inteiras que cabem."),
   C(1, 9, "texto[0]", "Arcos que terminam no mesmo ponto são **côngruos** e têm o mesmo seno, cosseno e tangente"),
   C(1, 9, "exemplo.passos[1].faz", "Fique com o resto: 1\u202f110° − 1\u202f080° = 30°."),
   C(2, 4, "texto[2]", "2.º entre 90° e 180°"),
   C(2, 8, "texto[1]", "no 2.º quadrante, α = 180° − θ"),
   C(3, 7, "tabela", fr("1", "2"), linha="cos", coluna="60°"),
   C(3, 6, "texto[1]", "à esquerda, negativo (2.º e 3.º)."),
   C(3, 8, "guarde", "Valor do ângulo espelho, sinal do quadrante.")]),
 item("p9c", "cuidado",
  "Quanto vale sen (" + M + "30°)?",
  M + fr("1", "2"),
  ["Arco negativo: some 360°: " + M + "30° + 360° = 330°.",
   "330° está no 4.º quadrante; espelho 360° − 330° = 30°.",
   "sen 30° = " + fr("1", "2") + ", e no 4.º quadrante o seno é negativo: sen (" + M + "30°) = " + M + fr("1", "2") + "."],
  [C(1, 9, "texto[2]", "Arco negativo: some 360° até ele deixar de ser negativo."),
   C(2, 4, "texto[2]", "4.º entre 270° e 360°"),
   C(2, 8, "texto[1]", "no 4.º, α = 360° − θ."),
   C(3, 7, "tabela", fr("1", "2"), linha="sen", coluna="30°"),
   C(3, 6, "texto[0]", "abaixo, negativo (3.º e 4.º).")],
  resposta_errada_tipica=fr("1", "2") + " (ignorar o sinal do arco negativo)."),
]})

# Parada 10 — A relação fundamental
P.append({"parada": 10, "itens": [
 item("p10a", "pergunta",
  "Qual relação liga o seno e o cosseno de qualquer ângulo? E, depois de achar cos² x, o que decide se cos x é positivo ou negativo?",
  "sen² θ + cos² θ = 1. Quem decide o sinal é o quadrante do ângulo.",
  ["Pitágoras no triângulo de hipotenusa 1 do ciclo dá sen² θ + cos² θ = 1.",
   "A conta dá dois valores (um positivo e um negativo); o quadrante escolhe o sinal."],
  [C(1, 10, "texto[0]", "os catetos são o cosseno (o deitado) e o seno (o em pé), sem o sinal. Ao elevar ao quadrado, o sinal some; então Pitágoras (cateto² + cateto² = 1²) dá:"),
   C(1, 10, "texto[1]", "**sen² θ + cos² θ = 1**, para qualquer ângulo;"),
   C(1, "antes:M09.1", "pontos[0]", "Triângulo retângulo: $a^2=b^2+c^2$ ($a$ hipotenusa)"),
   C(2, 10, "texto[2]", "O sinal você decide pelo quadrante que o enunciado informa."),
   C(2, 10, "cuidado", "Quem escolhe é o quadrante, não a conta.")]),
 item("p10b", "aplicacao",
  "Sabendo que cos x = " + M + fr("5", "13") + " e que x está no 3.º quadrante, calcule sen x e tg x.",
  "sen x = " + M + fr("12", "13") + " e tg x = " + fr("12", "5") + ".",
  ["Substitua na relação: sen² x + " + fr("25", "169") + " = 1 (ao elevar ao quadrado, o sinal some).",
   "Isole: sen² x = 1 − " + fr("25", "169") + " = " + fr("144", "169") + ".",
   "sen x pode ser " + fr("12", "13") + " ou " + M + fr("12", "13") + "; no 3.º quadrante o seno é negativo: sen x = " + M + fr("12", "13") + ".",
   "tg x = " + fr("sen x", "cos x") + ": multiplique pelo inverso: " + M + fr("12", "13") + " · (" + M + fr("13", "5") + ") = " + fr("12", "5") + "."],
  [C(1, 10, "exemplo.passos[0].faz", "Substitua o seno na relação fundamental: (" + fr("3", "5") + ")² = " + fr("3²", "5²") + " = " + fr("9", "25") + "."),
   C(1, 10, "texto[0]", "Ao elevar ao quadrado, o sinal some"),
   C(1, 10, "formula", "sen² θ + cos² θ = 1"),
   C(2, 10, "exemplo.passos[1].faz", "Isole cos² x."),
   C(2, 10, "exemplo.passos[1].conta", "cos² x = 1 − " + fr("9", "25") + " = " + fr("25", "25") + " − " + fr("9", "25") + " = " + fr("16", "25")),
   C(2, "antes:M04.1", "pontos[1]", "Passe termos trocando o sinal"),
   C(2, "antes:M01.1", "pontos[0]", "some com denominador comum (MMC)"),
   C(3, 10, "exemplo.passos[2].faz", "Tire a raiz de cima e de baixo ($" + rq("16") + "$ = 4 e $" + rq("25") + "$ = 5): cos x pode ser " + fr("4", "5") + " ou −" + fr("4", "5") + "."),
   C(3, "antes:M09.1", "pontos[2]", "Ternas: 3-4-5, 5-12-13, 8-15-17"),
   C(3, 6, "texto[0]", "abaixo, negativo (3.º e 4.º)."),
   C(4, 5, "texto[3]", "tg θ = " + fr("sen θ", "cos θ")),
   C(4, 10, "exemplo.passos[3].faz", "Divida seno por cosseno: multiplique pelo inverso."),
   C(4, "antes:M01.1", "pontos[2]", "Dividir: repita a primeira e multiplique pelo inverso da segunda"),
   C(4, 6, "texto[2]", "A tangente é positiva quando seno e cosseno têm o mesmo sinal (1.º e 3.º quadrantes)")]),
 item("p10c", "cuidado",
  "Sabendo que cos x = " + fr("8", "17") + " e que x está no 4.º quadrante, um aluno achou sen x = " + fr("15", "17") + ". Está certo? Quanto vale sen x?",
  "Não. sen² x = " + fr("225", "289") + " tem duas soluções, " + fr("15", "17") + " e " + M + fr("15", "17") + "; no 4.º quadrante o seno é negativo: sen x = " + M + fr("15", "17") + ".",
  ["sen² x = 1 − " + fr("64", "289") + " = " + fr("225", "289") + ".",
   "Duas soluções: " + fr("15", "17") + " e " + M + fr("15", "17") + "; quem escolhe é o quadrante.",
   "No 4.º quadrante o seno é negativo: sen x = " + M + fr("15", "17") + "."],
  [C(1, 10, "texto[1]", "**sen² θ + cos² θ = 1**"),
   C(1, 10, "exemplo.passos[1].faz", "Isole cos² x."),
   C(1, "antes:M04.1", "pontos[1]", "Passe termos trocando o sinal"),
   C(2, 10, "cuidado", "tem duas soluções: " + fr("4", "5") + " e −" + fr("4", "5") + ". Quem escolhe é o quadrante, não a conta."),
   C(2, "antes:M09.1", "pontos[2]", "Ternas: 3-4-5, 5-12-13, 8-15-17"),
   C(3, 6, "texto[0]", "abaixo, negativo (3.º e 4.º).")],
  resposta_errada_tipica="Sim, " + fr("15", "17") + " (esquecer a solução negativa)."),
]})

# Confira se entendeu (as 4 perguntas da lição, pedidas como resposta curta)
def conf(i):
    q = LICAO["confira"][i]
    return q, {"alternativas_no_site": q["alts"], "certa_no_site": q["alts"][q["certa"]], "bloco": q["bloco"]}

q0, e0 = conf(0); q1, e1 = conf(1); q2, e2 = conf(2); q3, e3 = conf(3)
P.append({"parada": "confira", "itens": [
 item("cf1", "confira", q0["p"],
  fr("7π", "6") + " rad",
  ["De grau para radiano, multiplique por " + fr("π", "180°") + ": 210° · " + fr("π", "180°") + " = " + fr("210π", "180") + ".",
   "Simplifique 210 e 180 por 30: " + fr("7π", "6") + "."],
  [C(1, 2, "texto[2]", "De grau para radiano, multiplique por " + fr("π", "180°") + " (o π vai em cima)."),
   C(1, 2, "exemplo.passos[0].faz", "Multiplique por π sobre 180°. O símbolo de grau sai da conta, porque aparece em cima e embaixo."),
   C(1, 2, "exemplo.passos[0].conta", "210° · " + fr("π", "180°") + " = " + fr("210π", "180")),
   C(2, 2, "exemplo.passos[1].faz", "Simplifique 210 e 180 por 30."),
   C(2, 2, "exemplo.passos[1].conta", fr("210π", "180") + " = " + fr("7π", "6"))], **e0),
 item("cf2", "confira", q1["p"],
  fr("1", "2"),
  ["150° está no 2.º quadrante; espelho 180° − 150° = 30°.",
   "No 2.º quadrante o seno é positivo: sen 150° = sen 30° = " + fr("1", "2") + "."],
  [C(1, 8, "texto[1]", "no 2.º quadrante, α = 180° − θ"),
   C(1, 8, "exemplo.passos[0].faz", "150° está no 2.º quadrante: espelho 180° − 150° = 30°; seno positivo."),
   C(2, 8, "exemplo.passos[0].conta", "sen 150° = sen 30° = " + fr("1", "2")),
   C(2, 6, "texto[0]", "Acima do eixo horizontal o seno é positivo (1.º e 2.º quadrantes)")], **e1),
 item("cf3", "confira", q2["p"],
  "280°",
  ["Divida por 360°: cabem 2 voltas (720°).",
   "Fique com o resto: 1 000° − 720° = 280°, ou seja, 1 000° = 2 · 360° + 280°."],
  [C(1, 9, "exemplo.passos[0].faz", "Veja quantas voltas inteiras cabem em 1\u202f110°: 3 · 360° = 1\u202f080°"),
   C(1, 9, "texto[1]", "O arco côngruo que fica entre 0° e 360° (o 0° conta; o 360°, não) se chama **1.ª determinação positiva**: é o **resto da divisão por 360°**"),
   C(2, 9, "texto[1]", "o que sobra ao tirar as voltas inteiras que cabem."),
   C(2, 9, "exemplo.passos[1].faz", "Fique com o resto: 1\u202f110° − 1\u202f080° = 30°.")], **e2),
 item("cf4", "confira", q3["p"],
  fr("2π", "3") + " e " + fr("4π", "3"),
  ["Cosseno negativo: 2.º e 3.º quadrantes.",
   "O ângulo espelho tem cosseno " + fr("1", "2") + ": é 60°.",
   "Caminho de volta: 180° − 60° = 120° (2.º quadrante) e 180° + 60° = 240° (3.º quadrante).",
   "Em radianos: 120° = " + fr("2π", "3") + " e 240° = " + fr("4π", "3") + " (os dois estão entre 0 e 2π)."],
  [C(1, 6, "texto[1]", "à esquerda, negativo (2.º e 3.º)."),
   C(2, 7, "tabela", fr("1", "2"), linha="cos", coluna="60°"),
   C(1, 8, "texto[3]", "Pelo sinal, ache os quadrantes na tabela da parada 6"),
   C(2, 8, "texto[3]", "Sem o sinal, procure o valor na tabela da parada 7, na linha do que a prova deu"),
   C(3, 8, "texto[3]", "no 2.º, θ = 180° − α; no 3.º, θ = 180° + α"),
   C(4, 8, "texto[4]", "Para radianos, converta no fim (parada 2)"),
   C(4, 2, "texto[2]", "De grau para radiano, multiplique por " + fr("π", "180°") + " (o π vai em cima)."),
   C(4, 2, "texto[1]", "então a volta (360°) vale 2π rad")], **e3),
]})

# ---- conferência 1: citações literais e passos cobertos ---------------------
erros = []
for g in P:
    for it in g["itens"]:
        n = len(it["passos_esperados"])
        cobertos = set()
        for c in it["onde_ensina"]:
            try:
                alvo = texto_do_campo(c)
            except Exception as e:
                erros.append(f"{it['id']}: campo inválido {c['parada']} {c['campo']} ({e})"); continue
            if c["campo"] == "tabela":
                if alvo != c["citacao"]:
                    erros.append(f"{it['id']}: célula {c['linha']}/{c['coluna']} da parada {c['parada']} é {alvo!r}, não {c['citacao']!r}")
            elif c["citacao"] not in alvo:
                erros.append(f"{it['id']}: citação não literal em parada {c['parada']} {c['campo']}: {c['citacao']!r}")
            if isinstance(c["parada"], int) and g["parada"] != "confira" and c["parada"] > g["parada"]:
                erros.append(f"{it['id']}: cita a parada {c['parada']}, que vem depois da {g['parada']}")
            if not (1 <= c["passo"] <= n):
                erros.append(f"{it['id']}: passo {c['passo']} fora de 1..{n}")
            cobertos.add(c["passo"])
        falta = set(range(1, n + 1)) - cobertos
        if falta: erros.append(f"{it['id']}: passo(s) sem frase que ensine: {sorted(falta)}")

# ---- conferência 2: escrita (fração empilhada, menos U+2212) -----------------
def fora_de_latex(s): return re.sub(r"\$[^$]*\$", "", s)
for g in P:
    for it in g["itens"]:
        textos = [it["enunciado"], it["resposta_esperada"], *it["passos_esperados"], it.get("resposta_errada_tipica", "")]
        for s in textos:
            f = fora_de_latex(s)
            if re.search(r"\d\s*/\s*\d", f): erros.append(f"{it['id']}: fração em linha: {s!r}")
            if re.search(r"(?<![\w-])-(?=[\d$(])|(?<=[\s(])-(?=\s?\d)", s): erros.append(f"{it['id']}: hífen no lugar de menos: {s!r}")
            if s.count("$") % 2: erros.append(f"{it['id']}: $ desbalanceado: {s!r}")

# ---- conferência 3: as contas ------------------------------------------------
rad = math.radians
def perto(a, b): return abs(a - b) < 1e-9
def teste(nome, cond):
    if not cond: erros.append("conta errada: " + nome)
s2, s3 = math.sqrt(2), math.sqrt(3)
# p1b: 40° cabe no triângulo, 130° não
teste("p1b 40 entre 0 e 90", 0 < 40 < 90); teste("p1b 130 fora", not (0 < 130 < 90))
# p2a: volta 2π rad = 360°, meia volta π rad = 180°
teste("p2a meia volta", perto(math.degrees(math.pi), 180) and perto(math.degrees(2 * math.pi), 360))
# p2b: 5π/4 rad = 225°
teste("p2b 5*180/4", Fr(5 * 180, 4) == 225 and Fr(900, 4) == 225 and perto(math.degrees(5 * math.pi / 4), 225))
# p2c: π/3 = 60°, π/6 = 30°
teste("p2c", Fr(180, 3) == 60 and Fr(180, 6) == 30)
# p3b: 45° = π/4; L = π/4·10 = 10π/4 = 5π/2 ≈ 7,85
teste("p3b 45°=π/4", perto(rad(45), math.pi / 4))
teste("p3b L", Fr(1, 4) * 10 == Fr(10, 4) == Fr(5, 2) and perto(rad(45) * 10, 5 * math.pi / 2))
teste("p3b ≈7,85", round(5 * 3.14 / 2, 2) == 7.85)
# p3c: errado 60·3 = 180; certo π/3·3 = π ≈ 3,14
teste("p3c errado", 60 * 3 == 180); teste("p3c certo", perto(rad(60) * 3, math.pi))
# p4b: 260° no 3.º Q
teste("p4b", 180 < 260 < 270)
# p5b: P = (−√2/2, √2/2) -> cos θ = −√2/2, sen θ = √2/2 (é o ponto de 135°); sem tangente desde a R22
teste("p5b ponto no ciclo", perto((-s2 / 2) ** 2 + (s2 / 2) ** 2, 1))
teste("p5b é 135°", perto(math.cos(rad(135)), -s2 / 2) and perto(math.sin(rad(135)), s2 / 2))
teste("p5b sem tangente", "tg" not in next(it for g in P for it in g["itens"] if it["id"] == "p5b")["enunciado"])
# p5c: cos 90° = 0
teste("p5c cos90", abs(math.cos(rad(90))) < 1e-12)
# p6b: 110° — sen +, cos −, tg −
teste("p6b", math.sin(rad(110)) > 0 and math.cos(rad(110)) < 0 and math.tan(rad(110)) < 0 and 90 < 110 < 180)
# p6c: sen<0 e cos<0 -> tg>0 (ex.: 200°)
teste("p6c", math.sin(rad(200)) < 0 and math.cos(rad(200)) < 0 and math.tan(rad(200)) > 0)
# p7a: tabela
teste("p7a sen", perto(math.sin(rad(30)), .5) and perto(math.sin(rad(45)), s2 / 2) and perto(math.sin(rad(60)), s3 / 2))
teste("p7a cos", perto(math.cos(rad(30)), s3 / 2) and perto(math.cos(rad(45)), s2 / 2) and perto(math.cos(rad(60)), .5))
# p7b: sen 30° + cos 180° = −1/2
teste("p7b", perto(math.sin(rad(30)) + math.cos(rad(180)), -0.5))
# p7c: cos 60° = 1/2 ≠ √3/2; √3/2 = sen 60°
teste("p7c", perto(math.cos(rad(60)), .5) and perto(math.sin(rad(60)), s3 / 2))
# p8a
teste("p8a sen150", perto(math.sin(rad(150)), .5) and 180 - 150 == 30)
teste("p8a cos210", perto(math.cos(rad(210)), -s3 / 2) and 210 - 180 == 30)
# p8b
teste("p8b cos135", perto(math.cos(rad(135)), -s2 / 2) and 180 - 135 == 45)
teste("p8b tg330", perto(math.tan(rad(330)), -s3 / 3) and 360 - 330 == 30 and perto(math.tan(rad(30)), s3 / 3))
# p8c: espelho de 120° é 60°; sen 120° = √3/2 (e não 1/2)
teste("p8c", 180 - 120 == 60 and perto(math.sin(rad(120)), s3 / 2) and not perto(math.sin(rad(120)), .5))
# p8d: sen θ = −√3/2 na primeira volta -> só 240° e 300° (4π/3 e 5π/3); α = 60°
teste("p8d α", perto(math.sin(rad(60)), s3 / 2))
teste("p8d quadrantes", 180 + 60 == 240 and 360 - 60 == 300 and 180 < 240 < 270 and 270 < 300 < 360)
sol8 = sorted(t for t in range(0, 360) if perto(math.sin(rad(t)), -s3 / 2))
teste("p8d soluções (graus inteiros)", sol8 == [240, 300])
sol8r = sorted(x for x in (math.pi + math.asin(s3 / 2), 2 * math.pi - math.asin(s3 / 2)) if 0 <= x < 2 * math.pi)
teste("p8d soluções reais", len(sol8r) == 2 and all(perto(math.sin(x), -s3 / 2) for x in sol8r)
      and perto(sol8r[0], rad(240)) and perto(sol8r[1], rad(300)))
teste("p8d radianos", Fr(240, 180) == Fr(4, 3) and Fr(300, 180) == Fr(5, 3)
      and perto(rad(240), 4 * math.pi / 3) and perto(rad(300), 5 * math.pi / 3))
teste("p8d erro típico", sorted(t for t in range(0, 360) if perto(math.sin(rad(t)), s3 / 2)) == [60, 120])
teste("p8d diferente do exemplo e do Confira 4", "cos θ = −" + fr(rq(2), "2") in BLOCOS[7]["texto"][3]
      and "cos x = −" + fr("1", "2") in LICAO["confira"][3]["p"])
# p9a
teste("p9a", 1110 == 3 * 360 + 30 and 1110 % 360 == 30 and perto(math.sin(rad(1110)), .5))
# p9b
teste("p9b", 1200 == 3 * 360 + 120 and 1200 % 360 == 120 and 180 - 120 == 60 and perto(math.cos(rad(1200)), -0.5))
# p9c
teste("p9c", -30 + 360 == 330 and 360 - 330 == 30 and perto(math.sin(rad(-30)), -0.5))
# p10b: cos x = −5/13, 3.º Q
c = Fr(-5, 13); s2x = 1 - c * c
teste("p10b sen²", c * c == Fr(25, 169) and s2x == Fr(144, 169) and Fr(12, 13) ** 2 == s2x)
sx = -Fr(12, 13)
teste("p10b tg", sx / c == Fr(12, 5) and sx * (1 / c) == Fr(12, 5) and 1 / c == Fr(-13, 5))
x = math.pi + math.acos(5 / 13)  # ângulo do 3.º quadrante com cos = −5/13
teste("p10b ângulo real", perto(math.cos(x), -5 / 13) and perto(math.sin(x), -12 / 13) and perto(math.tan(x), 12 / 5) and math.pi < x < 1.5 * math.pi)
# p10c: cos x = 8/17, 4.º Q
c = Fr(8, 17)
teste("p10c", 1 - c * c == Fr(225, 289) and Fr(15, 17) ** 2 == Fr(225, 289) and c * c == Fr(64, 289))
x = 2 * math.pi - math.acos(8 / 17)
teste("p10c ângulo real", perto(math.cos(x), 8 / 17) and perto(math.sin(x), -15 / 17) and 1.5 * math.pi < x < 2 * math.pi)
# confira
teste("cf1", Fr(210, 180) == Fr(7, 6) and perto(rad(210), 7 * math.pi / 6))
teste("cf1 = certa", e0["certa_no_site"] == fr("7π", "6"))
teste("cf2", perto(math.sin(rad(150)), .5) and e1["certa_no_site"] == fr("1", "2"))
teste("cf3", 1000 % 360 == 280 and 1000 == 2 * 360 + 280 and 2 * 360 == 720 and e2["certa_no_site"] == "280°")
sol = sorted(t for t in range(0, 360) if perto(math.cos(rad(t)), -0.5))
teste("cf4 soluções", sol == [120, 240] and perto(rad(120), 2 * math.pi / 3) and perto(rad(240), 4 * math.pi / 3))
teste("cf4 = certa", e3["certa_no_site"] == fr("2π", "3") + " e " + fr("4π", "3"))

# ---- estrutura ---------------------------------------------------------------
ids = [it["id"] for g in P for it in g["itens"]]
teste("ids únicos", len(ids) == len(set(ids)))
# cada parada tem pergunta, aplicação e cuidado; a parada 8 tem ainda o p8d (caminho inverso, R57)
teste("10 paradas com 3 itens (a 8 com 4)", len(P) == 11 and all(
    len(g["itens"]) == (4 if g["parada"] == 8 else 3) for g in P if g["parada"] != "confira"))
teste("tipos por parada", all([it["tipo"] for it in g["itens"]][:3] == ["pergunta", "aplicacao", "cuidado"] for g in P if g["parada"] != "confira"))
teste("p8d no fim da parada 8", [it["id"] for it in P[7]["itens"]] == ["p8a", "p8b", "p8c", "p8d"])
teste("confira com 4", len(P[-1]["itens"]) == 4 and len(LICAO["confira"]) == 4)

# ---- a lição que os alunos leem: o Confira sem a certa e sem o porquê (R57) ---
ALUNO_LICAO = json.loads(json.dumps(LICAO))
for q in ALUNO_LICAO["confira"]:
    q.pop("certa", None); q.pop("porque", None)
teste("aluno-licao: confira cego", all("certa" not in q and "porque" not in q for q in ALUNO_LICAO["confira"]))
_sem = lambda d: {**d, "confira": [{k: v for k, v in q.items() if k not in ("certa", "porque")} for q in d["confira"]]}
teste("aluno-licao: o resto igual à lição", _sem(LICAO) == ALUNO_LICAO and LICAO["confira"][0].get("certa") is not None)
# a cópia mantém o texto do arquivo da lição como ele é: só saem as linhas "certa" e "porque" do Confira
TEXTO_LICAO = open(f"{RAIZ}/docs/revisao/mat/licoes/M10.4.json", encoding="utf-8").read()
_i = TEXTO_LICAO.index('\n "confira":')
TEXTO_ALUNO = TEXTO_LICAO[:_i] + re.sub(r'\n\s*"(?:certa|porque)": (?:\d+|"(?:[^"\\]|\\.)*"),', "", TEXTO_LICAO[_i:])
teste("aluno-licao: o texto, sem certa e porque, é a lição", json.loads(TEXTO_ALUNO) == ALUNO_LICAO)

if erros:
    print("ERROS:"); [print(" -", e) for e in erros]; sys.exit(1)

open(os.path.join(AQUI, "aluno-licao.json"), "w", encoding="utf-8").write(TEXTO_ALUNO)

json.dump(P, open(os.path.join(AQUI, "teste.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
aluno = [{"parada": g["parada"], "itens": [{k: it[k] for k in ("id", "tipo", "enunciado")} for it in g["itens"]]} for g in P]
# o aluno lê com a parada como numeração: id e parada repetidos no item para facilitar a correção
for g in aluno:
    for it in g["itens"]: it["parada"] = g["parada"]
aluno = [{"parada": g["parada"], "itens": [{"parada": it["parada"], "id": it["id"], "tipo": it["tipo"], "enunciado": it["enunciado"]} for it in g["itens"]]} for g in aluno]
json.dump(aluno, open(os.path.join(AQUI, "teste-aluno.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
n_cit = sum(len(it["onde_ensina"]) for g in P for it in g["itens"])
print(f"OK: {len(ids)} itens, {n_cit} citações literais conferidas, todas as contas certas.")
