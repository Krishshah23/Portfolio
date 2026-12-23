"""
Models what stands on the kitchen table as one height field: the brass thali,
its seven bowls, the rice, and the spices and flowers around it. Writes two maps
the hero's shader lights in real time (src/components/kitchen/table/).

  <mode>-color.avif  RGB colour with contact shading, A = 0 where the bare table shows
  <mode>-shape.avif  RG surface direction, B height, A = shine (1 is metal)

Run: py -3 scripts/table/scene.py <out-dir> [size] [scene|props|dabba]
  scene  the hero. The bowls must match `thaliLayout` in src/data/kitchen.ts.
  props  one spice or flower per cell, 4 x 4, for the rest of the page (cells: table/stage.ts)
  dabba  the pantry's spice box. The bowls must match `dabbaLayout` in Pantry.tsx. The
         blocks on the spices come from src/data/pantryBlocks.json, in the order of the
         pictures in logos.png: 6 to a row, colour and shape (alpha) of what's on top.
         The logos are from Simple Icons, and CatBoost's and SHAP's from their repositories.
"""
import json
import sys
from pathlib import Path
import numpy as np
from PIL import Image

OUT = sys.argv[1]
N = int(sys.argv[2]) if len(sys.argv) > 2 else 1700
MODE = sys.argv[3] if len(sys.argv) > 3 else "scene"
S = 1.12 if MODE == "dabba" else 1.56   # what the maps cover, in plate diameters
HMAX = 0.16       # height that maps to 1.0
rng = np.random.default_rng(11)
PX = S / N
ax = ((np.arange(N) + 0.5) / N - 0.5).astype(np.float32) * S
X, Y = np.meshgrid(ax, ax)
R = np.hypot(X, Y)

def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)

def box(a, r):
    p = np.pad(a, r, mode="edge").astype(np.float64)
    for axis in (0, 1):
        c = np.cumsum(p, axis=axis)
        c = np.concatenate([np.zeros_like(np.take(c, [0], axis)), c], axis)
        n, k = c.shape[axis], 2 * r + 1
        p = (np.take(c, range(k, n), axis) - np.take(c, range(0, n - k), axis)) / k
    return p.astype(np.float32)

def hammer(cell, seed):
    g = np.random.default_rng(seed); m = int(S / cell) + 4
    jx, jy = g.random((m, m), np.float32), g.random((m, m), np.float32)
    gx, gy = ((X + S / 2) / cell).astype(int) + 1, ((Y + S / 2) / cell).astype(int) + 1
    d = np.full_like(X, 9e9)
    for i in (-1, 0, 1):
        for j in (-1, 0, 1):
            a, b = gy + i, gx + j
            d = np.minimum(d, ((b - 1 + jx[a, b]) * cell - X - S / 2) ** 2 + ((a - 1 + jy[a, b]) * cell - Y - S / 2) ** 2)
    return d / cell ** 2

BRASS = (1.0, 0.555, 0.150)
h = np.zeros_like(X); col = np.zeros(X.shape + (3,), np.float32); shine = np.zeros_like(X); mask = np.zeros_like(X)

# ── The thali ──────────────────────────────────────────────────────────────
BOWLS = [(50, 17.5, 22), (75.41, 29.74, 22), (81.69, 57.23, 22), (64.1, 79.28, 22), (35.9, 79.28, 22), (18.8, 57.12, 19.5), (25.1, 30.14, 19.5)]
if MODE == "scene":
    p = 0.008 + 0.040 * ss(0.440, 0.470, R)
    bead = np.clip(1 - ((R - 0.483) / 0.0165) ** 2, 0, 1)
    p = np.where(R > 0.4665, 0.048 + 0.0125 * np.sqrt(bead), p)
    p += (1 - ss(0.425, 0.445, R)) * 0.0021 * np.minimum(hammer(0.034, 3), 0.42)
    p += ss(0.468, 0.474, R) * (1 - ss(0.490, 0.497, R)) * 0.0003 * np.minimum(hammer(0.020, 5), 0.42)
    for r0 in (0.163, 0.171): p -= 0.0010 * np.exp(-((R - r0) / 0.0013) ** 2)
    for bx, by, bs in BOWLS:
        q = np.hypot(X - (bx / 100 - 0.5), Y - (by / 100 - 0.5)) / (bs / 200)
        H = 0.070
        lip = H + 0.0075 * np.sqrt(np.clip(1 - ((q - 0.935) / 0.065) ** 2, 0, 1))
        side = H * np.sqrt(np.clip(1 - ((q - 0.93) / 0.07) ** 2, 0, 1))
        inner = H - 0.022 * ss(0.0, 0.07, 0.885 - q)
        b = np.where(q > 0.935, np.maximum(side, lip), np.where(q > 0.885, lip, inner))
        p = np.where(q < 1, b, p)
    on = R < 0.4993
    h[on] = p[on]; shine[on] = 1; mask[on] = 1; col[on] = BRASS

# ── Stamping small things into the height field ────────────────────────────
def stamp(cx, cy, half, fn, angle=0.0):
    i0, i1 = int((cy - half + S / 2) / PX), int((cy + half + S / 2) / PX) + 1
    j0, j1 = int((cx - half + S / 2) / PX), int((cx + half + S / 2) / PX) + 1
    i0, j0, i1, j1 = max(i0, 0), max(j0, 0), min(i1, N), min(j1, N)
    if i0 >= i1 or j0 >= j1: return
    sl = (slice(i0, i1), slice(j0, j1))
    x, y = X[sl] - cx, Y[sl] - cy
    c, s = np.cos(angle), np.sin(angle)
    z, rgb, g, inside = fn(x * c + y * s, -x * s + y * c)
    m = inside & (z > h[sl])
    h[sl] = np.where(m, z, h[sl]); shine[sl] = np.where(m, g, shine[sl]); mask[sl] = np.where(m, 1, mask[sl])
    for k in range(3):
        a = col[sl + (k,)]; a[m] = np.broadcast_to(rgb[k], z.shape)[m]

dome = lambda e: np.sqrt(np.clip(e, 0, 1))
U = rng.uniform

def grain(x, y, L, W, z, tilt, bend, c):
    v = y + bend * 6 * x * x
    e = 1 - np.abs(x / L) ** 3 - (v / (W * (1 - 0.12 * (x / L) ** 2))) ** 2
    return z + x * tilt + W * 1.5 * dome(e), c, 0.22, e > 0

RR = 0.128
for q in np.sort(rng.random(2600))[::-1] if MODE == "scene" else []:
    rad = RR * np.sqrt(q); th = U(0, 6.283); t = U(0.94, 1); k = rng.random()
    c = (0.95 * t, 0.42 * t, 0.03 * t) if k < 0.07 else (0.96 * t, 0.74 * t, 0.34 * t) if k < 0.16 else (1.0 * t, 0.90 * t, 0.72 * t)
    a = (U(0.0080, 0.0112), U(0.0030, 0.0036), 0.008 + 0.036 * np.sqrt(max(0, 1 - (rad / (RR * 1.08)) ** 2)) + U(0, 0.0045), U(-0.2, 0.2), U(-1, 1), c)
    stamp(rad * np.cos(th), rad * np.sin(th), 0.014, lambda x, y, a=a: grain(x, y, *a), U(0, 3.1416))

# ── Around the thali ───────────────────────────────────────────────────────
def marigold(cx, cy, r, tone, seed):
    g = np.random.default_rng(seed)
    for ring in range(9):
        f = 1 - ring / 9; n = int(9 + 17 * f)
        for k in range(n):
            th = 6.283 * (k + g.uniform(-0.3, 0.3)) / n + ring * 0.7
            d = r * (0.80 * f + 0.02) * g.uniform(0.93, 1.05)
            L, W = r * (0.17 + 0.13 * f), r * (0.13 + 0.09 * f)
            z0 = r * (0.10 + 0.62 * (1 - f ** 1.7)) + g.uniform(0, r * 0.05); ph = g.uniform(0, 6.28); sh = g.uniform(0.82, 1.08)
            def petal(x, y, L=L, W=W, z0=z0, ph=ph, sh=sh, f=f):
                edge = 1 + 0.07 * np.sin(y / W * 9 + ph)                       # ruffled tip
                e = 1 - np.clip(x / (L * edge), -1.6, 9) ** 2 * np.where(x > 0, 1, 0.5) - (y / W) ** 2
                u = np.clip((x / L + 1) / 2, 0, 1)
                z = z0 + r * 0.10 * u ** 2 + r * 0.035 * dome(e) + r * 0.010 * np.sin(y / W * 9 + ph) * u - r * 0.05 * (y / W) ** 2
                lit = sh * (0.50 + 0.62 * u)
                return z, (tone[0] * lit, tone[1] * lit * (0.75 + 0.35 * u), tone[2] * lit), 0.10, e > 0
            stamp(cx + d * np.cos(th), cy + d * np.sin(th), L * 1.7, petal, th)

def chilli(cx, cy, L, W, angle, bend, seed):
    g = np.random.default_rng(seed); a, b, c = g.uniform(0, 6.28, 3); dark = g.uniform(0.75, 1.1)
    def f(x, y):
        t = x / L                                                              # -1 stem … 1 tip
        v = y - bend * L * (t * t - 0.3)
        w = W * np.clip(1 - np.clip(t, -1, 1), 0, 2) ** 0.55 * 0.78 * np.clip((t + 1.02) * 7, 0, 1) ** 0.5 + 1e-6
        e = np.where(np.abs(t) < 1, 1 - (v / w) ** 2, -1)
        wr = 0.10 * np.sin(t * 13 + a + 2 * v / W) + 0.07 * np.sin(t * 27 + b + 3 * v / W) + 0.16 * np.exp(-((v / W + 0.25 * np.sin(t * 4 + c)) / 0.10) ** 2)
        z = w * (1.15 * dome(e) - wr * dome(e) * 0.8) + 0.002
        k = dark * (0.85 + 0.25 * np.sin(t * 5 + b))
        return z, (0.42 * k, 0.022 * k, 0.010 * k), 0.52, e > 0
    stamp(cx, cy, L * 1.25, f, angle)
    ca, sa = np.cos(angle), np.sin(angle); ox, oy = -L * 1.13, bend * L * 0.75
    def stem(x, y):
        w = W * (0.16 + 0.32 * ss(L * 0.02, L * 0.17, x)); e = np.where((x > -L * 0.17) & (x < L * 0.19), 1 - ((y + bend * x * 1.4) / w) ** 2, -1)
        return w * dome(e) + W * 0.35, (0.20, 0.15, 0.035), 0.18, e > 0
    stamp(cx + ox * ca - oy * sa, cy + ox * sa + oy * ca, L * 0.25, stem, angle)

def anise(cx, cy, r, angle):
    for k in range(8):
        th = angle + k * 0.7854 + U(-0.06, 0.06); l = r * U(0.86, 1.06); sh = U(0.8, 1.15)
        def pod(x, y, l=l, sh=sh):
            t = x / l; w = r * 0.17 * np.clip(t * 4.5, 0, 1) ** 0.7 * np.clip((1 - t) * 1.75, 0, 1) ** 0.8 + 1e-6
            e = np.where((t > 0) & (t < 1), 1 - (y / w) ** 2, -1); slot = np.exp(-(y / (w * 0.42)) ** 2) * ss(0.12, 0.3, t) * (1 - ss(0.75, 0.95, t))
            z = r * (0.13 + 0.10 * t) + r * 0.15 * dome(e) - r * 0.11 * slot; k = sh * (1 - 0.45 * slot)
            return z, (0.150 * k, 0.055 * k, 0.018 * k), 0.24, e > 0
        stamp(cx, cy, r * 1.1, pod, th)
        def seed(x, y):
            e = 1 - (x / (r * 0.115)) ** 2 - (y / (r * 0.068)) ** 2
            return r * 0.17 + r * 0.10 * dome(e), (0.200, 0.060, 0.014), 0.75, e > 0
        stamp(cx + r * 0.50 * np.cos(th), cy + r * 0.50 * np.sin(th), r * 0.14, seed, th)

def cardamom(cx, cy, l, angle):
    sh = U(0.85, 1.1)
    def f(x, y):
        t = x / l; w = l * 0.40 * np.clip(1 - np.abs(t) ** 2.3, 0, 1) ** 0.75 + 1e-6; e = np.where(np.abs(t) < 1, 1 - (y / w) ** 2, -1)
        rid = np.cos(np.arcsin(np.clip(y / w, -1, 1)) * 9); k = sh * (0.80 + 0.22 * rid)
        return w * (0.95 * dome(e) + 0.055 * rid * dome(e)) + 0.001, (0.32 * k, 0.40 * k, 0.125 * k), 0.20, e > 0
    stamp(cx, cy, l * 1.05, f, angle)

def ball(cx, cy, r, c, rough=0.0, g=0.2, z=0.0):
    a = U(0, 6.28)
    def f(x, y):
        e = 1 - (x * x + y * y) / (r * r); th = np.arctan2(y, x)
        return z + r * dome(e) * (1 + rough * np.sin(th * 9 + a) * np.sqrt(np.clip(1 - e, 0, 1))) + r * 0.5, c, g, e > 0
    stamp(cx, cy, r * 1.05, f)

def cinnamon(cx, cy, L, W, angle, seed):
    g = np.random.default_rng(seed); a, b = g.uniform(0, 6.28, 2)
    def f(x, y):
        t = x / L; v = y - 0.012 * np.sin(t * 2 + a) * L; end = 1 + 0.025 * np.sin(v / W * 5 + b)
        e = np.where(np.abs(t) < end, 1 - (v / W) ** 2, -1); fold = np.exp(-((v / W + 0.08) / 0.09) ** 2)
        fib = np.sin(v / W * 26 + 2 * np.sin(t * 5 + a)) * 0.5 + np.sin(v / W * 57 + 3 * np.sin(t * 3 + b)) * 0.5; k = 0.92 + 0.16 * fib - 0.45 * fold
        return W * (0.95 * dome(e) - 0.30 * fold + 0.018 * fib) + 0.001, (0.36 * k, 0.140 * k, 0.045 * k), 0.12, e > 0
    stamp(cx, cy, L * 1.1, f, angle)

def bay(cx, cy, L, angle, seed):
    g = np.random.default_rng(seed); a = g.uniform(0, 6.28)
    def f(x, y):
        t = x / L; v = y - 0.10 * L * (t * t - 0.4); w = L * 0.31 * np.clip(1 - np.abs(t) ** 2.1, 0, 1) ** 0.9 * (1 + 0.03 * np.sin(t * 17 + a)) + 1e-6
        e = np.where(np.abs(t) < 1, 1 - (v / w) ** 2, -1); rib = np.exp(-(v / (L * 0.012)) ** 2)
        vein = np.exp(-((((t * 7.5 - np.abs(v) / L * 9) % 1) - 0.5) / 0.09) ** 2); k = 0.85 + 0.25 * rib + 0.16 * vein + 0.12 * np.sin(t * 6 + v / w * 2 + a)
        z = 0.004 + L * (0.085 * (v / w) ** 2 + 0.05 * t * t + 0.02 * np.sin(t * 6 + a) + 0.012 * rib - 0.004 * vein)
        return z, (0.155 * k, 0.175 * k, 0.050 * k), 0.26, e > 0
    stamp(cx, cy, L * 1.05, f, angle)

def loose_petal(cx, cy, l, angle, c):
    def f(x, y):
        e = 1 - (x / l) ** 2 - (y / (l * 0.6)) ** 2; u = np.clip((x / l + 1) / 2, 0, 1)
        return 0.002 + l * (0.24 * (y / l) ** 2 + 0.20 * u ** 2 + 0.02 * np.sin(y / l * 14)) , (c[0] * (0.6 + 0.5 * u), c[1] * (0.6 + 0.5 * u), c[2]), 0.12, e > 0
    stamp(cx, cy, l * 1.05, f, angle)

# Turmeric: a spill of powder, heaped in the middle and dusted at its edge
def turmeric(cx, cy, r, seed):
    g = np.random.default_rng(seed)
    x, y = X - cx, Y - cy; d = np.hypot(x, y * 1.12) / r; th = np.arctan2(y, x)
    d = d * (1 + 0.10 * np.sin(th * 3 + 1) + 0.06 * np.sin(th * 7 + 2) + 0.03 * np.sin(th * 13))
    nz = box(g.random(X.shape, np.float32), 1) - 0.5; big = (box(box(g.random(X.shape, np.float32), 9), 9) - 0.5) * 9
    z = r * 0.42 * np.clip(1 - d, 0, 1) ** 1.15 * (1 + 0.5 * big) + 0.0040 * nz * (d < 1) + 0.0012
    dust = g.random(X.shape) < np.clip((1.38 - d) * 1.1, 0, 1) ** 3 * 0.55
    m = ((d < 0.985 + 0.05 * big) | dust) & (mask == 0); k = 0.92 + 0.5 * nz + 0.18 * big
    h[m] = np.maximum(z, 0.0011)[m]; mask[m] = 1; shine[m] = 0
    for c, v in enumerate((0.88, 0.40, 0.012)): col[..., c][m] = (v * k)[m]

O, G_, D = (1.0, 0.27, 0.010), (1.0, 0.46, 0.015), (0.92, 0.17, 0.006)
if MODE == "scene":
    turmeric(0.575, 0.590, 0.110, 5)
    bay(-0.500, 0.655, 0.105, 0.35, 1); bay(-0.655, 0.480, 0.090, 1.75, 2); bay(0.415, -0.700, 0.085, -0.25, 4)
    cinnamon(0.690, 0.395, 0.105, 0.0175, 1.95, 1); cinnamon(0.728, 0.420, 0.100, 0.0160, 1.72, 2)
    chilli(0.585, -0.560, 0.120, 0.0215, 0.62, 0.16, 1); chilli(0.640, -0.500, 0.115, 0.0200, 1.05, -0.12, 2); chilli(0.520, -0.625, 0.105, 0.0190, 0.18, 0.20, 3)
    marigold(-0.590, -0.575, 0.118, O, 1); marigold(-0.700, -0.395, 0.076, G_, 2); marigold(-0.405, -0.700, 0.066, D, 3)
    anise(-0.590, 0.590, 0.066, 0.2); anise(-0.700, 0.660, 0.050, 0.5); anise(0.700, -0.660, 0.052, 0.1)
    for a in [(-0.470, 0.575, 0.024, 0.7), (-0.665, 0.350, 0.023, 2.0), (-0.440, 0.720, 0.022, 2.7), (0.420, 0.650, 0.023, 0.5), (0.460, 0.700, 0.022, 1.7)]: cardamom(*a)
    for _ in range(46):
        th = U(0, 6.283); rad = U(0.535, 0.77); x, y = rad * np.cos(th), rad * np.sin(th)
        if abs(x) > 0.75 or abs(y) > 0.75: continue
        if rng.random() < 0.55: ball(x, y, U(0.0058, 0.0074), (0.035, 0.024, 0.017), 0.22, 0.30)   # peppercorn
        else: ball(x, y, U(0.0062, 0.0078), (0.42, 0.25, 0.085), 0.10, 0.14)                          # coriander
    for x, y, l, a, c in [(-0.475, -0.560, 0.022, 2.4, O), (-0.560, -0.425, 0.020, 0.4, G_), (-0.735, -0.545, 0.018, 1.2, O), (0.520, 0.470, 0.019, 0.9, O), (-0.300, -0.610, 0.018, 2.9, D), (0.330, 0.690, 0.020, 2.2, G_)]:
        loose_petal(x, y, l, a, c)

elif MODE == "props":
    at = lambda i: ((i % 4 - 1.5) * S / 4, (i // 4 - 1.5) * S / 4)
    x, y = at(0); marigold(x, y, 0.130, O, 1)
    x, y = at(1); marigold(x, y, 0.120, G_, 2)
    x, y = at(2); marigold(x, y, 0.110, D, 3)
    x, y = at(3); chilli(x, y - 0.045, 0.120, 0.0205, 0.35, 0.16, 1); chilli(x + 0.01, y + 0.045, 0.115, 0.0195, -0.12, -0.14, 2)
    x, y = at(4); anise(x, y, 0.115, 0.2)
    x, y = at(5); cardamom(x - 0.05, y - 0.03, 0.050, 0.7); cardamom(x + 0.055, y - 0.045, 0.047, 2.0); cardamom(x + 0.01, y + 0.06, 0.049, 2.8)
    x, y = at(6); cinnamon(x, y - 0.030, 0.150, 0.0210, 0.22, 1); cinnamon(x + 0.004, y + 0.032, 0.142, 0.0195, -0.05, 2)
    x, y = at(7); bay(x - 0.015, y - 0.045, 0.140, 0.30, 1); bay(x + 0.02, y + 0.055, 0.125, -0.25, 2)
    x, y = at(8); turmeric(x, y, 0.120, 5)
    x, y = at(9)
    for _ in range(16): ball(x + U(-0.15, 0.15), y + U(-0.15, 0.15), U(0.010, 0.013), (0.035, 0.024, 0.017), 0.22, 0.30)
    x, y = at(10)
    for k in range(6): loose_petal(x + U(-0.12, 0.12), y + U(-0.12, 0.12), U(0.026, 0.034), U(0, 6.28), (O, G_, D)[k % 3])
    x, y = at(11); chilli(x, y, 0.135, 0.0230, 0.10, 0.18, 3)
    x, y = at(12); anise(x - 0.05, y + 0.02, 0.085, 0.2); cardamom(x + 0.09, y - 0.06, 0.040, 0.9); cardamom(x + 0.08, y + 0.08, 0.040, 2.4)
    x, y = at(13)
    for _ in range(18): ball(x + U(-0.15, 0.15), y + U(-0.15, 0.15), U(0.011, 0.014), (0.42, 0.25, 0.085), 0.10, 0.14)
    x, y = at(14); marigold(x - 0.045, y, 0.090, O, 7); marigold(x + 0.085, y + 0.055, 0.058, G_, 8); loose_petal(x + 0.10, y - 0.08, 0.030, 0.8, O)
    x, y = at(15); bay(x, y, 0.150, 0.12, 4)

elif MODE == "dabba":
    wall = 0.088
    p = 0.010 + (wall - 0.010) * ss(0.462, 0.474, R)
    p = np.where(R > 0.470, wall + 0.010 * np.sqrt(np.clip(1 - ((R - 0.485) / 0.0148) ** 2, 0, 1)), p)
    p += (1 - ss(0.44, 0.46, R)) * 0.0021 * np.minimum(hammer(0.034, 3), 0.42)
    cups = [(0.0, 0.0)] + [(0.303 * np.sin(k * np.pi / 3), -0.303 * np.cos(k * np.pi / 3)) for k in range(6)]
    CR, TOP = 0.143, 0.074
    for bx, by in cups:
        q = np.hypot(X - bx, Y - by) / CR
        lip = TOP + 0.0060 * np.sqrt(np.clip(1 - ((q - 0.94) / 0.06) ** 2, 0, 1))
        side = TOP * np.sqrt(np.clip(1 - ((q - 0.94) / 0.06) ** 2, 0, 1))
        p = np.where(q < 1, np.where(q > 0.94, np.maximum(side, lip), np.where(q > 0.895, lip, TOP - 0.030 * ss(0, 0.05, 0.895 - q))), p)
    on = R < 0.4993
    h[on] = p[on]; shine[on] = 1; mask[on] = 1; col[on] = BRASS
    IN = CR * 0.885

    def powder(k, c, seed):
        g = np.random.default_rng(seed); bx, by = cups[k]; q = np.hypot(X - bx, Y - by) / IN
        nz = box(g.random(X.shape, np.float32), 1) - 0.5; big = (box(box(g.random(X.shape, np.float32), 12), 12) - 0.5) * 12
        m = q < 1; z = TOP - 0.034 + 0.040 * np.clip(1 - q * q, 0, 1) * (1 + 0.35 * big) + 0.0040 * nz; t = 0.92 + 0.5 * nz + 0.16 * big
        h[m] = z[m]; shine[m] = 0
        for i, v in enumerate(c): col[..., i][m] = (v * t)[m]

    def pile(k, n, size, put):
        bx, by = cups[k]; q = np.hypot(X - bx, Y - by) / IN; m = q < 1
        h[m] = (TOP - 0.036 + 0.026 * np.clip(1 - q * q, 0, 1))[m]; shine[m] = 0; col[m] = np.array(put(0, 0, 0, 0)) * 0.12
        for t in np.sort(rng.random(n))[::-1]:
            rad = (IN - size) * np.sqrt(t); th = U(0, 6.283)
            put(bx + rad * np.cos(th), by + rad * np.sin(th), TOP - 0.036 + 0.026 * (1 - (rad / IN) ** 2) + U(0, size * 0.5), 1)

    def seeds(L, W, c):
        def put(x, y, z, go):
            if go:
                t = U(0.72, 1.15); a = (L * U(0.85, 1.1), W, z, U(-0.25, 0.25), U(-1, 1), tuple(v * t for v in c)); stamp(x, y, L * 1.2, lambda u, v: grain(u, v, *a), U(0, 3.1416))
            return c
        return put

    def beads(r, c, rough, g):
        def put(x, y, z, go):
            if go: t = U(0.75, 1.15); ball(x, y, r * U(0.9, 1.1), tuple(v * t for v in c), rough, g, z)
            return c
        return put

    def pods(l):
        def put(x, y, z, go):
            if go:
                sh, w0 = U(0.8, 1.1), l * 0.40
                def f(u, v):
                    t = u / l; w = w0 * np.clip(1 - np.abs(t) ** 2.3, 0, 1) ** 0.75 + 1e-6; e = np.where(np.abs(t) < 1, 1 - (v / w) ** 2, -1)
                    rid = np.cos(np.arcsin(np.clip(v / w, -1, 1)) * 9); k = sh * (0.80 + 0.22 * rid)
                    return z + w * (0.95 * dome(e) + 0.055 * rid * dome(e)), (0.32 * k, 0.40 * k, 0.125 * k), 0.20, e > 0
                stamp(x, y, l * 1.05, f, U(0, 6.28))
            return (0.32, 0.40, 0.125)
        return put

    powder(0, (0.88, 0.40, 0.012), 5)                          # turmeric
    powder(1, (0.52, 0.045, 0.012), 6)                         # red chilli
    pile(2, 420, 0.012, seeds(0.0150, 0.0036, (0.30, 0.165, 0.060)))   # cumin
    pile(3, 460, 0.010, beads(0.0085, (0.46, 0.28, 0.095), 0.10, 0.14))  # coriander
    pile(4, 170, 0.024, pods(0.028))                            # cardamom
    pile(5, 620, 0.007, beads(0.0060, (0.040, 0.026, 0.020), 0.05, 0.42))  # mustard
    pile(6, 460, 0.012, seeds(0.0095, 0.0062, (0.60, 0.34, 0.085)))    # fenugreek

    # Blocks like pieces of barfi, half sunk in the spices, each with a logo raised on top
    HERE = Path(__file__).resolve().parent
    logos, CELL = Image.open(HERE / "logos.png"), 192
    linear = lambda c: np.where(c < 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)

    def block(cx, cy, half, angle, tile, logo):
        # Shrunk to the size it's drawn at first, so its edges stay clean
        n = max(16, int(round(2 * half / PX * 1.5)))
        a = np.asarray(logo.convert("RGBa").resize((n, n), Image.LANCZOS)).astype(np.float32) / 255
        lean, side = (U(-0.13, 0.13), U(-0.13, 0.13)), linear(np.array([int(tile[i:i + 2], 16) / 255 for i in (1, 3, 5)]))
        def f(x, y):
            u, v = (x / half + 1) * n / 2 - 0.5, (y / half + 1) * n / 2 - 0.5
            i, j = np.clip(v.astype(int), 0, n - 2), np.clip(u.astype(int), 0, n - 2)
            fy, fx = np.clip(v - i, 0, 1)[..., None], np.clip(u - j, 0, 1)[..., None]
            p = (a[i, j] * (1 - fx) + a[i, j + 1] * fx) * (1 - fy) + (a[i + 1, j] * (1 - fx) + a[i + 1, j + 1] * fx) * fy
            ink = p[..., 3]
            q = (np.abs(x / half) ** 5 + np.abs(y / half) ** 5) ** 0.2                 # a rounded square
            e = np.clip((1 - q) / 0.24, 0, 1)
            z = TOP + 0.016 + x * lean[0] + y * lean[1] - 0.0110 * (1 - np.sqrt(1 - (1 - e) ** 2)) + 0.0021 * ss(0.15, 0.85, ink)
            rgb = linear(p[..., :3] / np.maximum(ink, 1e-3)[..., None])
            rgb = side * (1 - ink[..., None]) + rgb * ink[..., None]
            return z, np.moveaxis(rgb * 0.74, -1, 0), 0.40 - 0.08 * ink, q < 1
        stamp(cx, cy, half * 1.45, f, angle)

    data, nth = json.loads((HERE.parents[1] / "src/data/pantryBlocks.json").read_text()), 0
    for k, blocks in zip((1, 2, 3, 4, 5, 6, 0), data.values()):
        for b in blocks:
            at = (nth % 6 * CELL, nth // 6 * CELL); nth += 1
            block(cups[k][0] + b["x"] * CR, cups[k][1] + b["y"] * CR, b["half"] * CR, np.radians(b["turn"]), b["tile"], logos.crop((*at, at[0] + CELL, at[1] + CELL)))

# ── Contact shading, then encode ───────────────────────────────────────────
occ = np.ones_like(h)
for r, k in ((4, 26.0), (11, 15.0), (28, 8.0)): occ *= 1 / (1 + k * np.clip(box(box(h, r), r) - h, 0, None))
gy, gx = np.gradient(h, PX)
l = np.sqrt(gx * gx + gy * gy + 1); nx, ny = -gx / l, -gy / l
rice = (mask > 0) & (shine < 1) & (R < 0.16) & (MODE == "scene")
occ = np.where(rice, 0.25 + 0.75 * occ, occ)
lin = np.clip(col * occ[..., None], 0, 1)
srgb = np.where(lin < 0.0031308, lin * 12.92, 1.055 * np.power(np.maximum(lin, 1e-9), 1 / 2.4) - 0.055)
u8 = lambda a: (np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8)
edge = np.clip(box(mask.astype(np.float32), 1) * 1.6 - 0.45, 0, 1); edge = np.where(mask > 0, np.maximum(edge, 0.6), 0)
A = Image.fromarray(np.dstack([u8(srgb), u8(edge)]), "RGBA")
B = Image.fromarray(np.dstack([u8(nx * 0.5 + 0.5), u8(ny * 0.5 + 0.5), u8(h / HMAX), u8(0.5 + 0.5 * shine)]), "RGBA")
A.save(f"{OUT}/{MODE}-color.avif", quality=74, subsampling="4:4:4", speed=5)
B.save(f"{OUT}/{MODE}-shape.avif", quality=80, subsampling="4:4:4", speed=5)
A.save(f"{OUT}/{MODE}-color.png"); B.save(f"{OUT}/{MODE}-shape.png")
