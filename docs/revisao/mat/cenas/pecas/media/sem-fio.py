# Tira o fio claro só onde outra peça passa por baixo: na gola (o pescoço) e no alto do balcão (as mãos e os livros). No resto ele fica: é ele
# que solta o contorno no tema escuro. Rodar uma vez, depois de pecas2.py, desta pasta: python3 sem-fio.py
import numpy as np
from PIL import Image
SAI = '../../../../../../app/public/ilustracoes/cenas/media/'
def abre(n): return np.array(Image.open(SAI + n + '.webp').convert('RGBA'))
def grava(A, n): Image.fromarray(A).save(SAI + n + '.webp', 'WEBP', quality=94, method=6, alpha_quality=100)
for n in ['tronco%d' % i for i in range(1, 6)] + ['balcao']:
    A = abre(n); cheio = A[..., 3] > 200; topo = np.where(cheio.any(0), cheio.argmax(0), 10 ** 6); y0 = topo.min(); reto = np.nonzero(topo <= y0 + 2)[0]
    x0, x1 = (reto.min(), reto.max()) if n != 'balcao' else (0, A.shape[1] - 1)
    faixa = A[:y0 + 1 if n != 'balcao' else y0 + 4, x0:x1 + 1]; fio = (faixa[..., 3] < 200) & (faixa[..., :3].min(-1) > 150); faixa[..., 3][fio] = 0
    print(n, A.shape, 'alto', y0, 'gola', x0, x1, 'apagados', int(fio.sum())); grava(A, n)
