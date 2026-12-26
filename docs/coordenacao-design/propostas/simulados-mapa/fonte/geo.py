"""Mapa do Brasil para a proposta "Simulados no mapa": lê o contorno dos estados (GeoJSON), projeta, simplifica e
grava um arquivo pequeno de dados (um desenho por estado, o ponto do rótulo e a caixa de cada um).

Fonte do contorno: brazil-states.geojson do projeto Click That Hood (Code for America / Code for Germany), feito da
malha de estados do IBGE. O arquivo baixado é dado, não programa: este script só lê as coordenadas.

Uso: python3 -I geo.py <brazil-states.geojson> <saida mapa-dados.js>
"""
import json
import math
import sys

origem, destino = sys.argv[1], sys.argv[2]
LARGURA = 1000.0          # largura do Brasil no desenho, em unidades do mapa
FI0 = math.radians(-15)   # paralelo do meio do país: a projeção é a equirretangular com esse paralelo padrão
TOL = 0.16                # quanto o contorno pode se afastar do original, em unidades do mapa
AREA_MIN = 3.0            # ilhas menores que isso saem

d = json.load(open(origem, encoding='utf-8'))
assert len(d['features']) == 27, len(d['features'])


def aneis(geo):
    if geo['type'] == 'Polygon':
        return [geo['coordinates'][0]]
    assert geo['type'] == 'MultiPolygon', geo['type']
    return [p[0] for p in geo['coordinates']]   # só o contorno de fora de cada pedaço


lons = [pt[0] for f in d['features'] for a in aneis(f['geometry']) for pt in a]
lats = [pt[1] for f in d['features'] for a in aneis(f['geometry']) for pt in a]
LON0, LAT0 = min(lons), max(lats)
K = LARGURA / ((max(lons) - LON0) * math.cos(FI0))
ALTURA = (LAT0 - min(lats)) * K


def proj(lon, lat):
    return ((lon - LON0) * math.cos(FI0) * K, (LAT0 - lat) * K)


def area(p):
    return sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p))) / 2.0


def centro(p):
    a = area(p)
    cx = sum((p[i][0] + p[(i + 1) % len(p)][0]) * (p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1]) for i in range(len(p))) / (6 * a)
    cy = sum((p[i][1] + p[(i + 1) % len(p)][1]) * (p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1]) for i in range(len(p))) / (6 * a)
    return cx, cy


def simplifica(p, tol):
    """Douglas-Peucker sem recursão, num anel fechado (parte em dois pelo ponto mais distante do primeiro)."""
    if len(p) < 8:
        return p
    longe = max(range(len(p)), key=lambda i: (p[i][0] - p[0][0]) ** 2 + (p[i][1] - p[0][1]) ** 2)

    def linha(q):
        fica = [False] * len(q)
        fica[0] = fica[-1] = True
        pilha = [(0, len(q) - 1)]
        while pilha:
            a, b = pilha.pop()
            if b <= a + 1:
                continue
            ax, ay = q[a]
            bx, by = q[b]
            dx, dy = bx - ax, by - ay
            n = math.hypot(dx, dy) or 1e-12
            maior, onde = -1.0, -1
            for i in range(a + 1, b):
                dist = abs((q[i][0] - ax) * dy - (q[i][1] - ay) * dx) / n
                if dist > maior:
                    maior, onde = dist, i
            if maior > tol:
                fica[onde] = True
                pilha += [(a, onde), (onde, b)]
        return [q[i] for i in range(len(q)) if fica[i]]

    return linha(p[:longe + 1])[:-1] + linha(p[longe:] + [p[0]])[:-1]


def dentro(pt, p):
    x, y = pt
    r = False
    for i in range(len(p)):
        x1, y1 = p[i]
        x2, y2 = p[(i + 1) % len(p)]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            r = not r
    return r


def rotulo(p):
    """Ponto para o rótulo: o centro do pedaço maior; se cair fora (estado em forma de meia-lua), o ponto de dentro mais longe da borda numa grade."""
    c = centro(p)
    if dentro(c, p):
        return c
    xs, ys = [q[0] for q in p], [q[1] for q in p]
    melhor, onde = -1.0, c
    passos = 24
    for i in range(1, passos):
        for j in range(1, passos):
            pt = (min(xs) + (max(xs) - min(xs)) * i / passos, min(ys) + (max(ys) - min(ys)) * j / passos)
            if not dentro(pt, p):
                continue
            dist = min(math.hypot(pt[0] - q[0], pt[1] - q[1]) for q in p[::3])
            if dist > melhor:
                melhor, onde = dist, pt
    return onde


def n1(v):
    t = '%.1f' % v
    return t[:-2] if t.endswith('.0') else t


estados, pontos = {}, 0
for f in d['features']:
    pr = f['properties']
    pedacos = [[proj(*pt[:2]) for pt in a] for a in aneis(f['geometry'])]
    pedacos = [p[:-1] if p[0] == p[-1] else p for p in pedacos]
    pedacos.sort(key=lambda p: -abs(area(p)))
    fica = [pedacos[0]] + [p for p in pedacos[1:] if abs(area(p)) >= AREA_MIN]
    simples = [simplifica(p, TOL) for p in fica]
    simples = [p for p in simples if len(p) >= 3]
    pontos += sum(len(p) for p in simples)
    caminho = ''.join('M' + 'L'.join(n1(x) + ' ' + n1(y) for x, y in p) + 'Z' for p in simples)
    xs = [q[0] for q in simples[0]]
    ys = [q[1] for q in simples[0]]
    c = rotulo(simples[0])
    estados[pr['sigla']] = dict(n=pr['name'], d=caminho, c=[round(c[0], 1), round(c[1], 1)],
                                b=[round(min(xs), 1), round(min(ys), 1), round(max(xs), 1), round(max(ys), 1)])

saida = dict(w=LARGURA, h=round(ALTURA, 1), lon0=LON0, lat0=LAT0, k=round(K, 5), cos=round(math.cos(FI0), 6), uf=estados)
texto = '/* Contorno dos estados: malha do IBGE, pelo arquivo brazil-states.geojson do projeto Click That Hood. Projetado e simplificado por geo.py. */\nwindow.MAPA = ' + json.dumps(saida, ensure_ascii=False, separators=(',', ':')) + ';\n'
open(destino, 'w', encoding='utf-8').write(texto)
print('estados: %d; pontos: %d; arquivo: %d bytes; desenho %d x %d' % (len(estados), pontos, len(texto.encode()), LARGURA, ALTURA))
print(' '.join('%s(%s)' % (s, e['n']) for s, e in sorted(estados.items())))
