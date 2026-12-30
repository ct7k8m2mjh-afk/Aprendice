# rodada 2 (python3 pecas2.py, desta pasta): os cinco amigos (cabeça e tronco separados, para a cabeça virar), o balcão e os dois motoristas
# dentro dos carros. Usa ../vaso/chave.py. As medidas que a cena precisa saem impressas. Unidade = 1 px do desenho; 3 px de arquivo por unidade
import sys; sys.path.insert(0, '../vaso')
from chave import *
SAI = '../../../../../../app/public/ilustracoes/cenas/'
E = 0.29 * 1400 / 2752   # px do desenho por px da folha bruta
G = tira('bruto-gente.webp'); a = G[..., 3] > 110; lab, n = ndimage.label(a)
pecas = sorted([s for s in ndimage.find_objects(lab) if (s[0].stop - s[0].start) > 200], key=lambda s: (s[0].start > 760, s[1].start)); assert len(pecas) == 10
for i, s in enumerate(pecas):
    A = G[s[0].start - 6:s[0].stop + 6, s[1].start - 6:s[1].stop + 6].copy()
    if i >= 5:                       # o tronco perde o pescoço: quem tem pescoço é a cabeça
        al = A[..., 3] > 110; larg = al.sum(1); alto = int(np.argmax(larg > 220)); A = A[max(0, alto - 6):]
        lin = np.nonzero(A[int(A.shape[0] * .92)][:, 3] > 110)[0]; cx = (lin.min() + lin.max()) / 2
    else:                            # o eixo da cabeça é o meio do pescoço
        lin = np.nonzero(A[int(A.shape[0] * .93)][:, 3] > 110)[0]; cx = (lin.min() + lin.max()) / 2
    P = salva(A, A.shape[1] * E, 3, f"{SAI}media/{'cabeca' if i < 5 else 'tronco'}{i % 5 + 1}.webp"); W, H = P.shape[1], P.shape[0]
    print(f"   w {W/3:.2f} h {H/3:.2f} px {(cx * E * 3 + 6) / W:.4f}")
M = tira('bruto-motoristas-e-balcao.webp'); k = 2752 / 1400
r = lambda y0, y1: M[round(y0 * k):round(y1 * k), round(130 * k):round(1270 * k)].copy()
tampo = r(517, 556); frente = r(556, 582); pe = r(710, 742)
B = np.concatenate([tampo, frente, pe]); B = B[:, np.nonzero((B[..., 3] > 110).any(0))[0].min():np.nonzero((B[..., 3] > 110).any(0))[0].max() + 1]
P = salva(B, 412, 3, SAI + 'media/balcao.webp'); print('   balcao', P.shape[1] / 3, P.shape[0] / 3)
# os motoristas: aparecem só onde o vidro da frente é creme
C = np.asarray(Image.open('../carros/bruto-carros.webp').convert('RGB')).copy(); q = 2400 / 2213
def senta(mot, janela, alto, cx):
    x0, y0, x1, y1 = [round(v * q) for v in janela]; J = C[y0:y1, x0:x1].astype(float)
    creme = (J.min(-1) > 170); l, n = ndimage.label(creme); creme = l == (1 + np.argmax(ndimage.sum(creme, l, range(1, n + 1)))); creme = ndimage.binary_dilation(creme, iterations=2)
    im = Image.fromarray(mot); w = round(mot.shape[1] * alto * q / mot.shape[0]); im = np.asarray(im.resize((w, round(alto * q)), Image.LANCZOS)).astype(float)
    T = np.zeros((*J.shape[:2], 4)); X = round((cx - janela[0]) * q - w / 2); Y = J.shape[0] - im.shape[0] + round(14 * q)
    for y in range(max(0, Y), min(J.shape[0], Y + im.shape[0])):
        a0, a1 = max(0, X), min(J.shape[1], X + w); T[y, a0:a1] = im[y - Y, a0 - X:a1 - X]
    p = (T[..., 3:] / 255) * ndimage.gaussian_filter(creme.astype(float), .7)[..., None]; C[y0:y1, x0:x1] = (J * (1 - p) + T[..., :3] * p).round()
c = lambda x0, y0, x1, y1: M[round(y0 * k):round(y1 * k), round(x0 * k):round(x1 * k)].copy()
senta(c(290, 34, 556, 396), (584, 284, 768, 418), 142, 662); senta(c(878, 34, 1118, 396), (1552, 252, 1782, 402), 150, 1692)
Q = tira(Image.fromarray(C)); info = {}
for nome, (y0, y1, x0, x1), larg in (('azul-2', (270, 760, 60, 1280), 86), ('laranja-2', (228, 760, 1350, 2305), 86 * 936 / 1200)):
    A = Q[y0:y1, x0:x1]; b = caixa(A, 0); P = salva(A[b[1]:b[3], b[0]:b[2]].copy(), larg, 3, f'{SAI}carros/{nome}.webp'); print('  ', nome, P.shape[1] / 3, P.shape[0] / 3, 'caixa', x0 + b[0], y0 + b[1])
