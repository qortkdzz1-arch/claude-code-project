#!/usr/bin/env python3
"""책 릴스 렌더러 (script.py에서 대본·배경 설정) (1080x1920, 30fps, 무음 영상).

usage: python3 render.py            -> video.mp4
       python3 render.py --still N  -> still_N.png (N번째 장면 중간 프레임 미리보기)
병렬: python3 ../tools/prender.py <이 폴더> video.mp4 -- render.py
"""
import os, sys, re, subprocess, math
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
from part import my_frames, out_name
import script
from script import SCENES

W, H, FPS = 1080, 1920, 30
XFADE = 0.35                       # 배경 전환 시간(초)
YELLOW = (255, 214, 74)
WHITE = (250, 248, 240)
SERIF = "/usr/share/fonts/truetype/nanum/NanumMyeongjoExtraBold.ttf"
SANS = "/usr/share/fonts/truetype/nanum/NanumBarunGothicBold.ttf"
TEXT_CY = 1130                     # 본문 세로 중심 (릴스 UI를 피한 위치)
MAXW = 900

SRC = cv2.cvtColor(cv2.imread(script.BG), cv2.COLOR_BGR2RGB)
SH, SW = SRC.shape[:2]
starts = np.cumsum([0] + [s["d"] for s in SCENES])
TOTAL = int(round(starts[-1] * FPS))

def ease(x): x = min(max(x, 0.0), 1.0); return x * x * (3 - 2 * x)
def ease_out(x): x = min(max(x, 0.0), 1.0); return 1 - (1 - x) ** 3

# ---------- 배경 ----------
_gy = np.linspace(0, 1, H)[:, None]
SHADE = (0.92 - 0.18 * np.exp(-((_gy - 0.42) / 0.25) ** 2)          # 가운데는 조금 밝게
         - 0.10 * np.clip((_gy - 0.55) / 0.45, 0, 1)) [..., None]
SHADE = SHADE * (1 - 0.55 * np.clip((0.16 - _gy) / 0.16, 0, 1))[..., None]  # 위쪽 어둡게
_gx = np.linspace(-1, 1, W)[None, :]
SHADE = SHADE * (1 - 0.25 * _gx[..., None] ** 2)                       # 좌우 비네팅
SHADE = (SHADE * getattr(script, "SHADE_GAIN", 1.0)).astype(np.float32)

def background(i, local):
    s = SCENES[i]
    cx, cy, z = s["cam"]
    z = z * (1 + 0.06 * local / s["d"])                     # 천천히 다가가는 켄 번스
    cx += 0.015 * (local / s["d"] - 0.5) * (1 if i % 2 else -1)
    h = SH / z; w = h * W / H
    x0 = np.clip(cx * SW - w / 2, 0, SW - w); y0 = np.clip(cy * SH - h / 2, 0, SH - h)
    M = np.array([[W / w, 0, -x0 * W / w], [0, H / h, -y0 * H / h]], np.float32)
    img = cv2.warpAffine(SRC, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
    f = img.astype(np.float32) * SHADE
    if s.get("kind") == "book": f *= 0.55
    return f

# 숲속 빛 먼지
rng = np.random.default_rng(7)
MOTES = [(rng.uniform(0, W), rng.uniform(0, H), rng.uniform(2, 6), rng.uniform(8, 30),
          rng.uniform(0, 6.28), rng.uniform(0.3, 1.0)) for _ in range(45)]
def sprite(r):
    k = int(r * 4) | 1; g = cv2.getGaussianKernel(k, r)
    return (g @ g.T / (g @ g.T).max()).astype(np.float32)
SPR = {}
def add_motes(f, t):
    for x, y, r, sp, ph, a in MOTES:
        yy = (y - sp * t) % H; xx = x + 18 * math.sin(t * 0.4 + ph)
        al = a * (0.5 + 0.5 * math.sin(t * 1.3 + ph)) * 70
        rr = round(r); s = SPR.setdefault(rr, sprite(rr)); k = s.shape[0] // 2
        x0, y0 = int(xx) - k, int(yy) - k
        if x0 < 0 or y0 < 0 or x0 + s.shape[1] > W or y0 + s.shape[0] > H: continue
        f[y0:y0 + s.shape[0], x0:x0 + s.shape[1]] += s[..., None] * al * np.array(script.MOTE_COLOR, np.float32)

# ---------- 글자 ----------
_fonts = {}
def font(path, size):
    return _fonts.setdefault((path, size), ImageFont.truetype(path, size))

def segments(line):
    out = []
    for part in re.split(r"(\{[^}]*\})", line):
        if not part: continue
        out.append((part[1:-1], YELLOW) if part.startswith("{") else (part, WHITE))
    return out

def line_image(line, fnt):
    segs = segments(line)
    widths = [fnt.getlength(t) for t, _ in segs]
    asc, desc = fnt.getmetrics()
    pad = 30
    im = Image.new("RGBA", (int(sum(widths)) + 2 * pad, asc + desc + 2 * pad), (0, 0, 0, 0))
    sh = Image.new("L", im.size, 0)
    d, ds = ImageDraw.Draw(im), ImageDraw.Draw(sh)
    x = pad
    for (t, col), w in zip(segs, widths):
        ds.text((x, pad + 4), t, font=fnt, fill=255)
        d.text((x, pad), t, font=fnt, fill=col + (255,))
        x += w
    sh = sh.filter(ImageFilter.GaussianBlur(9))
    base = Image.new("RGBA", im.size, (0, 0, 0, 0))
    base.putalpha(sh.point(lambda v: int(v * 0.85)))
    return Image.alpha_composite(base, im)

def fitted(lines, path, size):
    while size > 30 and max(font(path, size).getlength(re.sub(r"[{}]", "", l)) for l in lines) > MAXW:
        size -= 2
    return font(path, size), size

def pill(text):
    fnt = font(SANS, 38); tw = fnt.getlength(text)
    im = Image.new("RGBA", (int(tw) + 70, 70), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, im.width - 1, 69), radius=35, fill=(222, 45, 45, 245))
    d.text((35, 12), text, font=fnt, fill=(255, 255, 255, 255))
    return im

COVER = Image.open(script.COVER).convert("RGB")
if script.COVER_CROP: COVER = COVER.crop(script.COVER_CROP)

_layers = {}
def scene_layers(i):
    """[(이미지, x, y, 등장 시각)] 장면별로 한 번만 만든다."""
    if i in _layers: return _layers[i]
    s = SCENES[i]; kind = s.get("kind"); lines = s["text"].split("\n")
    items = []
    if kind == "book":
        cw = 430; ch = int(COVER.height * cw / COVER.width)
        cov = COVER.resize((cw, ch), Image.LANCZOS).convert("RGBA")
        shadow = Image.new("RGBA", (cw + 120, ch + 120), (0, 0, 0, 0))
        ImageDraw.Draw(shadow).rectangle((60, 70, 60 + cw, 70 + ch), fill=(0, 0, 0, 200))
        shadow = shadow.filter(ImageFilter.GaussianBlur(25)); shadow.alpha_composite(cov, (60, 60))
        items.append((shadow, (W - shadow.width) // 2, 250, 0.1, "cover"))
        y = 1080
        for j, (ln, fnt) in enumerate([(lines[0], font(SERIF, 64)), (lines[1], font(SANS, 40))]):
            im = line_image(ln, fnt); items.append((im, (W - im.width) // 2, y, 0.5 + 0.3 * j, ""))
            y += im.height - 10
        fnt = font(SANS, 36); tw = int(fnt.getlength(s["sub"]))
        bar = Image.new("RGBA", (tw + 80, 72), (0, 0, 0, 0)); d = ImageDraw.Draw(bar)
        d.rounded_rectangle((1, 1, bar.width - 2, 70), radius=35, fill=(0, 0, 0, 120), outline=YELLOW + (235,), width=3)
        d.text((40, 15), s["sub"], font=fnt, fill=YELLOW + (255,))
        items.append((bar, (W - bar.width) // 2, y + 70, 1.3, ""))
    else:
        big = kind == "big"
        fnt, size = fitted(lines, SERIF, 104 if big else (82 if kind == "hook" else 66))
        ims = [line_image(l, fnt) for l in lines]
        step = int(size * (1.30 if big else 1.48))
        block = step * (len(ims) - 1) + ims[0].height
        y0 = TEXT_CY - block // 2
        stagger = 0.0 if kind == "hook" else (0.45 if big else 0.32)
        for j, im in enumerate(ims):
            items.append((im, (W - im.width) // 2, y0 + j * step, 0.12 + stagger * j if kind != "hook" else 0.0, ""))
        if big:
            ln = Image.new("RGBA", (360, 4), YELLOW + (220,))
            items.append((ln, (W - 360) // 2, y0 - 40, 0.0, "line"))
            items.append((ln, (W - 360) // 2, y0 + block + 30, 0.0, "line"))
        if s.get("pill"):
            p = pill(s["pill"])
            items.append((p, (W - p.width) // 2, y0 + block + 50, 0.0, ""))
    _layers[i] = items
    return items

def draw_text(frame, i, local):
    s = SCENES[i]
    out_a = 1 - ease((local - (s["d"] - 0.30)) / 0.30) if i < len(SCENES) - 1 else 1.0
    pil = Image.fromarray(frame)
    for im, x, y, t0, tag in scene_layers(i):
        p = 1.0 if SCENES[i].get("kind") == "hook" else ease_out((local - t0) / 0.45)
        a = p * out_a
        if a <= 0.01: continue
        dy = int((1 - p) * 26)
        if tag == "line":
            w = int(im.width * p) or 1; im = im.resize((w, im.height)); x = (W - w) // 2; dy = 0
        if tag == "cover":
            dy = int((1 - p) * 60 - 8 * math.sin(local * 1.2))
        layer = im if a >= 0.999 else _fade(im, a)
        pil.paste(layer, (x, y + dy), layer)
    hm = handle_mark()
    pil.paste(hm, ((W - hm.width) // 2, 230), hm)
    return np.asarray(pil)

HANDLE = "@bookdding_un"
_hm = []
def handle_mark():
    """화면 위쪽에 계속 떠 있는 계정 이름 (릴스 상단 UI 아래)"""
    if not _hm:
        im = line_image(HANDLE, font(SANS, 34)); _hm.append(_fade(im, 0.85))
    return _hm[0]

def _fade(im, a):
    im = im.copy(); im.putalpha(im.getchannel("A").point(lambda v: int(v * a))); return im

def constellation(f, i, local, alpha):
    """장면마다 별 5~6개가 하나씩 이어져 별자리가 된다 (관계 = 별자리)."""
    if SCENES[i].get("kind") == "book": return
    r = np.random.default_rng(100 + i)
    k = int(r.integers(5, 7))
    xs = np.sort(r.uniform(160, 920, k)); ys = r.uniform(300, 820, k)
    pts = list(zip(xs, ys))
    out_a = 1 - ease((local - (SCENES[i]["d"] - 0.3)) / 0.3) if i < len(SCENES) - 1 else 1.0
    a = alpha * out_a
    if a <= 0.01: return
    over = np.zeros((H, W), np.float32)
    prog = local / 2.2 * (k - 1)
    for j in range(k - 1):
        p = min(max(prog - j, 0), 1)
        if p <= 0: break
        x0, y0 = pts[j]; x1, y1 = pts[j + 1]
        cv2.line(over, (int(x0 * 4), int(y0 * 4)), (int((x0 + (x1 - x0) * p) * 4), int((y0 + (y1 - y0) * p) * 4)),
                 0.55, 2, cv2.LINE_AA, shift=2)
    for j, (x, y) in enumerate(pts):
        on = ease((prog - j + 1) * 1.5)
        tw = 0.8 + 0.2 * math.sin(local * 3 + j)
        cv2.circle(over, (int(x * 4), int(y * 4)), 4 * 4, on * tw, -1, cv2.LINE_AA, shift=2)
    glow = cv2.GaussianBlur(over, (0, 0), 6) * 2.0 + over
    f += (glow * a * 255)[..., None] * np.array([1.0, 0.88, 0.55], np.float32) * 0.8

def frame_at(n):
    t = n / FPS
    i = int(np.searchsorted(starts, t, side="right") - 1); i = min(i, len(SCENES) - 1)
    local = t - starts[i]
    f = background(i, local)
    if i > 0 and local < XFADE:                             # 앞 장면에서 부드럽게 넘어오기
        k = ease(local / XFADE)
        f = f * k + background(i - 1, SCENES[i - 1]["d"] + local) * (1 - k)
    add_motes(f, t)
    if getattr(script, "CONSTELLATION", False):
        a = 1.0 if i == 0 or local >= XFADE else ease(local / XFADE)
        constellation(f, i, local, a)
    g = np.random.default_rng(n).normal(0, 4.0, (H, W, 1)).astype(np.float32)
    f = np.clip(f + g, 0, 255).astype(np.uint8)
    if n == TOTAL - 1 or t > starts[-1] - 0.5:              # 마지막 0.5초 페이드아웃
        f = (f * max(0, (starts[-1] - t) / 0.5)).astype(np.uint8)
    return draw_text(f, i, local)

def main():
    if "--still" in sys.argv:
        i = int(sys.argv[sys.argv.index("--still") + 1])
        n = int((starts[i] + SCENES[i]["d"] * (0.0 if i == 0 else 0.7)) * FPS)
        Image.fromarray(frame_at(n)).save(f"still_{i}.png"); return
    out = out_name("video.mp4")
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                          "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "18",
                          "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
    for n in my_frames(TOTAL):
        p.stdin.write(frame_at(n).tobytes())
    p.stdin.close(); p.wait()
    print(out, TOTAL, "frames")

if __name__ == "__main__":
    main()
