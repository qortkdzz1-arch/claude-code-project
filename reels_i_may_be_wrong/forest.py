#!/usr/bin/env python3
"""직접 그린 안개 낀 숲 배경 -> forest_gen.png (표지 그림을 쓰지 않기 위해)."""
import numpy as np, cv2

W, H = 1504, 1184
rng = np.random.default_rng(11)

def noise(scale, seed, w=W, h=H):
    r = np.random.default_rng(seed)
    s = r.normal(0, 1, (h // scale + 3, w // scale + 3)).astype(np.float32)
    return cv2.resize(cv2.GaussianBlur(s, (0, 0), 1.0), (w, h), interpolation=cv2.INTER_CUBIC)[:h, :w]

y = np.linspace(0, 1, H)[:, None, None]; x = np.linspace(0, 1, W)[None, :, None]
# 뒤에서 들어오는 빛: 가운데 위쪽이 밝은 초록·금빛
light = np.exp(-(((x - 0.62) / 0.35) ** 2 + ((y - 0.38) / 0.30) ** 2))
img = np.array([18, 34, 26]) + light * np.array([120, 150, 95]) + (1 - y) * np.array([10, 22, 16])
img = img * np.ones((H, W, 1))

def fog(img, amount, col=(150, 175, 140)):
    return img * (1 - amount) + np.array(col) * amount

def trees(img, n, wmin, wmax, color, seed, yb=0.78, sway=30):
    r = np.random.default_rng(seed)
    mask = np.zeros((H, W), np.float32)
    for _ in range(n):
        cx = r.uniform(-50, W + 50); w = r.uniform(wmin, wmax); bend = r.uniform(-sway, sway)
        base = int(H * (yb + r.uniform(-0.03, 0.03)))
        pts_l, pts_r = [], []
        for t in np.linspace(0, 1, 30):
            yy = base * (1 - t) + (-40) * t
            ww = w * (1 + 1.6 * max(0, 0.12 - t) / 0.12) * (1 - 0.35 * t)       # 아래쪽 뿌리가 넓다
            xx = cx + bend * np.sin(t * 2.2 + r.uniform(0, 1))
            pts_l.append((xx - ww / 2, yy)); pts_r.append((xx + ww / 2, yy))
        poly = np.array(pts_l + pts_r[::-1], np.int32)
        cv2.fillPoly(mask, [poly], 1.0, cv2.LINE_AA)
    mask = cv2.GaussianBlur(mask, (0, 0), 1.2)[..., None]
    bark = (1 + 0.18 * cv2.GaussianBlur(noise(3, seed + 1), (0, 0), 2)[..., None])
    # 빛 쪽 가장자리를 살짝 밝게
    rim = np.clip(cv2.GaussianBlur(cv2.Sobel(mask[..., 0], cv2.CV_32F, 1, 0, ksize=5), (0, 0), 3) * -0.02, 0, 1)[..., None]
    tc = np.array(color) * bark + rim * np.array([90, 85, 50])
    return img * (1 - mask) + tc * mask

img = trees(img, 14, 14, 30, (70, 92, 74), 1, yb=0.70, sway=15); img = fog(img, 0.35)
img = trees(img, 10, 30, 55, (45, 62, 46), 2, yb=0.74, sway=25); img = fog(img, 0.22)
img = trees(img, 6, 60, 110, (24, 34, 26), 3, yb=0.80, sway=40)

# 땅: 이끼 낀 초록 + 오른쪽 아래 연못
g = np.clip((y - 0.70) / 0.08, 0, 1)
grass = np.array([30, 70, 38]) * (0.85 + 0.3 * cv2.GaussianBlur(noise(3, 7), (0, 0), 1.5)[..., None] + 0.2 * noise(30, 8)[..., None]) * (0.7 + 0.6 * light)
img = img * (1 - g) + grass * g
# 위쪽 나뭇잎 그늘
leaf = 0.6 * noise(40, 21) + 0.4 * noise(12, 22)
cmask = np.clip((leaf + 0.9 - 2.6 * y[..., 0]) * 1.8, 0, 1)
cmask = cv2.GaussianBlur(cmask.astype(np.float32), (0, 0), 2)[..., None]
img = img * (1 - cmask) + np.array([16, 30, 20]) * (0.8 + 0.4 * light) * cmask
# 땅 위 낮은 안개
img = fog(img, 0.25 * np.exp(-((y - 0.72) / 0.05) ** 2))

# 햇살 기둥
rays = np.zeros((H, W), np.float32)
for k in range(7):
    x0 = rng.uniform(0.45, 0.9) * W; wv = rng.uniform(20, 70)
    poly = np.array([(x0 - wv, 0), (x0 + wv, 0), (x0 + wv * 3 - 420, H * 0.8), (x0 - wv * 3 - 420, H * 0.8)], np.int32)
    cv2.fillPoly(rays, [poly], rng.uniform(0.3, 0.7))
rays = cv2.GaussianBlur(rays, (0, 0), 25)[..., None]
img = img + rays * np.array([70, 75, 45]) * (1 - g * 0.6)
img = fog(img, 0.08 * (1 - y))
img = np.clip(img, 0, 255).astype(np.uint8)
cv2.imwrite("forest_gen.png", cv2.cvtColor(img, cv2.COLOR_RGB2BGR))
print("forest_gen.png", img.shape)
