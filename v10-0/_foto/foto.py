# Мягкая цветокоррекция: один рецепт на все размеры одного кадра, оригиналы не меняются
import os, pathlib
import numpy as np
from multiprocessing import Pool
from PIL import Image
from col import lab, rgb
E_ = '04bf8ca6 2677-3 2677-4 ebe06db4'.split(); O_ = '2667-1 2667-5 2673-1 2673-2'.split(); T = {'d': (49, 1.3, 3.0), 'e': (44, .7, 3.5), 'o': (55, .4, .8)}
TG = '2529-1 2529-2 2529-6 2529-9 2562-4 2667-1 2667-5 2673-1 2673-2 2677-3 2677-4'.split(); CS = '04bf8ca6 1184c498 156a9182 5a2c43e6 90d21421 a5a069d9 abb4f539 b43143da ebe06db4'.split()
def one(a):
    f, out, n = a; t = T['e' if n in E_ else 'o' if n in O_ else 'd']; i = Image.open(f).convert('RGB'); L = lab(i).astype(np.float32); k0 = max(1, min(i.size) // 220)
    s = L[::k0, ::k0]; l = s[..., 0]; m = (l > 20) & (l < 92); ch = np.hypot(s[..., 1], s[..., 2]); k = m & (ch < np.percentile(ch[m], 45)); med = np.median(l)
    d = np.clip((np.array(t[1:]) - np.array([np.median(s[..., 1][k]), np.median(s[..., 2][k])])) * .55, -3.5, 3.5)
    tl = med + np.clip((t[0] - med) * .55, -6, 9); g = np.log(tl / 100) / np.log(med / 100); L[..., 0] = 100 * (np.clip(L[..., 0], 0, 100) / 100) ** g
    w = 1 - np.clip((L[..., 0] - 88) / 12, 0, 1) * .6; L[..., 1] += d[0] * w; L[..., 2] += d[1] * w
    A, B = L[..., 1], L[..., 2]; c = np.hypot(A, B); h = np.degrees(np.arctan2(B, A)) % 360
    bell = lambda x, c0, wd: np.exp(-(((x - c0 + 180) % 360 - 180) / wd) ** 2)
    q = .86 - .26 * bell(h, 118, 32) - .2 * bell(h, 262, 34) - .08 * bell(h, 55, 25); r = np.where(c > 16, 16 + (c - 16) * q, c) / np.maximum(c, 1e-3); L[..., 1] *= r; L[..., 2] *= r
    os.makedirs(os.path.dirname(out), exist_ok=True); Image.fromarray(np.clip(rgb(L), 0, 255).round().astype('uint8')).save(out, quality=83, optimize=True, progressive=True); return out
def run(R, O):
    J = [(R / 'v8/img/tg' / f'{n}.jpg', O / 'tg' / f'{n}.jpg', n) for n in TG]
    for d, k in (('v7/img/cases', 'cases'), ('v7/img/cases/w800', 'w800'), ('v7/img/cases/w1600', 'w1600'), ('v9-0/img/t', 't')): J += [(R / d / f'{n}.jpg', O / k / f'{n}.jpg', n) for n in CS]
    J = [(str(a), str(b), n) for a, b, n in J if pathlib.Path(a).is_file()]
    with Pool(4) as p: print(len(list(p.imap_unordered(one, J))), 'фото')
if __name__ == '__main__':   # заново: python3 v10-0/_foto/foto.py
    V = pathlib.Path(__file__).resolve().parents[1]; run(V.parent, V / 'img/cc')
