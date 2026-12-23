"""A mão do aceno saiu do vídeo gerado com a palma creme, de dedos claros; as patas do mascote são verde-oliva com só
a ponta clara. Aqui a palma creme é levada para o verde-oliva das patas, por programa (sem gerar o vídeo de novo)."""
import numpy as np
from scipy import ndimage as ndi

X_MAO = 572          # a mão levantada fica à direita do focinho
QUADROS = (30, 128)  # quadros em que a mão está fora do chão


def pinta_mao(cor, alfa, k, devolve_mascara=False):
    """cor: (H, W, 3) uint8, sem pré-multiplicar; alfa: (H, W) uint8; k: número do quadro do aceno."""
    cor = np.asarray(cor)
    saida = cor.copy()
    vazio = np.zeros(cor.shape[:2], np.float32)
    if not (QUADROS[0] <= k <= QUADROS[1]):
        return (saida, vazio) if devolve_mascara else saida
    c = cor.astype(np.float32) / 255.0
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    v, mn = c.max(-1), c.min(-1)
    s = np.where(v > 0, (v - mn) / np.maximum(v, 1e-6), 0)
    # creme: vermelho acima do verde (o corpo é sempre mais verde que vermelho), pouco saturado, claro
    creme = (r >= g - 0.015) & (g > b + 0.06) & (s > 0.12) & (s < 0.62) & (v > 0.42) & (alfa > 40)
    creme[:, :X_MAO] = False
    # só o maior pedaço (a palma com os dedos); as beiradas claras do focinho e as unhas soltas ficam como estão
    rot, n = ndi.label(creme)
    if n:
        tam = ndi.sum(creme, rot, np.arange(1, n + 1))
        maior = int(np.argmax(tam))
        creme = (rot == maior + 1) if tam[maior] >= 120 else np.zeros_like(creme)
    m = ndi.gaussian_filter(creme.astype(np.float32), 1.1)
    m = np.clip(m * 1.25, 0, 1)
    # leva para o verde-oliva: mesma luz, o vermelho cede para o verde e o azul cai
    lum = 0.299 * r + 0.587 * g + 0.114 * b
    alvo = np.stack([lum * 0.93, lum * 1.07, lum * 0.50], -1)
    f = (m * 0.9)[..., None]
    saida = np.clip((c * (1 - f) + alvo * f) * 255.0 + 0.5, 0, 255).astype(np.uint8)
    return (saida, m) if devolve_mascara else saida
