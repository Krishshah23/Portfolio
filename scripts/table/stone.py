"""
The seamless stone the kitchen is laid on, as a pair of maps:
  stone-color.avif  RGB colour      stone-shape.avif  RG surface direction, B gloss
Run: py -3 scripts/table/stone.py <out-dir>
"""
import sys
import numpy as np
from PIL import Image

OUT = sys.argv[1]
N = 1536
a = ((np.arange(N) + 0.5) / N).astype(np.float32)
X, Y = np.meshgrid(a, a)

def ss(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t)

def noise(fx, fy, seed):
    """Periodic value noise with fx by fy cells across the tile."""
    g = np.random.default_rng(seed).random((fy, fx), np.float32); x, y = X * fx, Y * fy
    i, j = x.astype(int), y.astype(int); u, v = x - i, y - j; u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v)
    i, j = i % fx, j % fy; i1, j1 = (i + 1) % fx, (j + 1) % fy
    return (g[j, i] * (1 - u) + g[j, i1] * u) * (1 - v) + (g[j1, i] * (1 - u) + g[j1, i1] * u) * v

def fbm(fx, fy, seed, octaves=5, gain=0.5):
    s = t = 0; k = 1.0
    for o in range(octaves): s = s + k * noise(fx << o, fy << o, seed + o); t += k; k *= gain
    return s / t

def save(name, col, h, gloss, strength):
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * N / 2 * strength; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * N / 2 * strength
    l = np.sqrt(gx * gx + gy * gy + 1); lin = np.clip(col, 0, 1)
    s = np.where(lin < 0.0031308, lin * 12.92, 1.055 * np.power(np.maximum(lin, 1e-9), 1 / 2.4) - 0.055)
    u8 = lambda v: (np.clip(v, 0, 1) * 255 + 0.5).astype(np.uint8)
    Image.fromarray(u8(s)).save(f"{OUT}/{name}-color.avif", quality=66, subsampling="4:4:4", speed=5)
    Image.fromarray(np.dstack([u8(-gx / l * .5 + .5), u8(-gy / l * .5 + .5), u8(np.broadcast_to(gloss, h.shape))])).save(f"{OUT}/{name}-shape.avif", quality=66, subsampling="4:4:4", speed=5)

def stone():
    # Kadappa: near-black limestone, split by hand, so it breaks in soft terraces
    warp = fbm(3, 3, 1, 4); t = fbm(4, 4, 11, 6) + 0.35 * warp
    steps = 7.0; f = t * steps % 1; terrace = (np.floor(t * steps) + ss(0.0, 0.22, f)) / steps
    fine = fbm(48, 48, 21, 4, 0.6); h = terrace * 0.020 + fbm(9, 9, 31, 5) * 0.010 + fine * 0.0016
    tone = 0.60 + 0.55 * fbm(5, 5, 41, 5) + 0.35 * (fine - 0.5); rust = ss(0.60, 0.78, fbm(3, 3, 51, 5))
    fleck = (np.random.default_rng(3).random((N, N)) > 0.9985) * 0.05
    base = np.stack([0.030 * tone, 0.033 * tone, 0.038 * tone], -1) + fleck[..., None]
    base = base * (1 - 0.55 * rust[..., None]) + 0.55 * rust[..., None] * np.array([0.060, 0.034, 0.018]) * tone[..., None]
    save("stone", base, h, 0.30 + 0.25 * (1 - fine), 1.0)

stone()
