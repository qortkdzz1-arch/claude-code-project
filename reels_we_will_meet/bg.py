#!/usr/bin/env python3
"""밤하늘 배경(bg_src.png)과 책 제목 카드(book_card.png)를 만든다.
책 표지 사진이 없어서 실제 표지 대신 제목 카드를 쓴다."""
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter

rng = np.random.default_rng(42)
Wb, Hb = 1800, 2600

def noise(scale, seed):
    r = np.random.default_rng(seed)
    small = r.normal(0, 1, (Hb // scale + 2, Wb // scale + 2)).astype(np.float32)
    return cv2.resize(cv2.GaussianBlur(small, (0, 0), 1.2), (Wb, Hb), interpolation=cv2.INTER_CUBIC)

y = np.linspace(0, 1, Hb)[:, None]
base = np.stack([8 + 10 * y, 12 + 14 * y, 30 + 28 * y], -1) * np.ones((1, Wb, 1))      # 남색 그라데이션
n = 0.55 * noise(220, 1) + 0.3 * noise(90, 2) + 0.15 * noise(35, 3)
n = np.clip((n - 0.1) * 1.4, 0, None)[..., None]
m = (0.5 + 0.5 * noise(300, 4))[..., None]
neb = n * (m * np.array([95, 60, 150]) + (1 - m) * np.array([40, 110, 160]))            # 보라·청록 성운
img = base + neb * 1.15

# 은하수 띠
yy, xx = np.mgrid[0:Hb, 0:Wb]
band = np.exp(-((yy - (0.35 * Hb + 0.5 * xx)) / 380.0) ** 2)[..., None]
img += band * (35 + 25 * noise(60, 5)[..., None]) * np.array([0.8, 0.85, 1.0])

# 별
stars = np.zeros((Hb, Wb), np.float32)
for _ in range(9000):
    x, yv = rng.integers(0, Wb), rng.integers(0, Hb)
    stars[yv, x] = rng.uniform(0.2, 1.0) ** 3 * 255
for _ in range(140):                                                                    # 밝은 별
    x, yv = rng.integers(0, Wb), rng.integers(0, Hb)
    stars[yv, x] = 255 * 6
glow = cv2.GaussianBlur(stars, (0, 0), 1.0) * 2.2 + cv2.GaussianBlur(stars, (0, 0), 5) * 1.5
img += glow[..., None] * np.array([0.95, 0.97, 1.0])
img = np.clip(img, 0, 255).astype(np.uint8)
cv2.imwrite("bg_src.png", cv2.cvtColor(img, cv2.COLOR_RGB2BGR))

# 책 제목 카드
cw, ch = 600, 860
card = Image.new("RGB", (cw, ch), (14, 20, 44))
c = np.asarray(card).astype(np.float32)
crop = img[900:900 + ch * 2:2, 400:400 + cw * 2:2].astype(np.float32)
card = Image.fromarray(np.clip(crop * 0.9 + 10, 0, 255).astype(np.uint8))
d = ImageDraw.Draw(card)
serif = "/usr/share/fonts/truetype/nanum/NanumMyeongjoExtraBold.ttf"
sans = "/usr/share/fonts/truetype/nanum/NanumBarunGothicBold.ttf"
pts = [(150, 250), (260, 180), (360, 260), (450, 200), (420, 330)]
for a, b in zip(pts, pts[1:]): d.line((a, b), fill=(255, 220, 120), width=2)
for p in pts: d.ellipse((p[0] - 6, p[1] - 6, p[0] + 6, p[1] + 6), fill=(255, 240, 190))
f = ImageFont.truetype(serif, 72)
for i, t in enumerate(["우리는", "언젠가", "만난다"]):
    d.text(((cw - f.getlength(t)) / 2, 420 + i * 92), t, font=f, fill=(250, 246, 235))
fs = ImageFont.truetype(sans, 30)
t = "채사장"; d.text(((cw - fs.getlength(t)) / 2, 760), t, font=fs, fill=(255, 214, 74))
d.rectangle((0, 0, cw - 1, ch - 1), outline=(255, 214, 74), width=3)
card.save("book_card.png")
print("bg_src.png", img.shape, "book_card.png")
