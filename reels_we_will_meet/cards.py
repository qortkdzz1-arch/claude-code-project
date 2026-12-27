#!/usr/bin/env python3
"""인스타그램 카드뉴스(캐러셀) 1080x1350 10장 -> cards/card_01.png ...
문장은 책을 그대로 옮긴 것이 아니라 핵심 메시지를 풀어 쓴 것."""
import os, re, math
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from render import SRC, SH, SW, font, line_image, SERIF, SANS, YELLOW, WHITE, COVER

W, H = 1080, 1350
HANDLE = "@bookdding_un"
os.makedirs("cards", exist_ok=True)

# kind: cover / text / book.  cam=(가로,세로,확대)
CARDS = [
    dict(kind="cover", cam=(0.50, 0.55, 1.3),
         title="넓고 얕은 지식을 말하던 그가\n사실은 사람이 제일 어렵다고\n{고백한 책}", pill="공감 주의"),
    dict(cam=(0.60, 0.55, 1.1), tag="그는 누구인가",
         head="지식을 쉽게 알려주던 그가\n{관계를 이야기하다}",
         body="『지적 대화를 위한 넓고 얕은 지식』의 작가,\n쓴 책이 누적 300만 부를 넘긴 채사장.\n\n그런데 이 책은 뜻밖의 고백으로 시작합니다.\n나는 정말 다른 사람에게 닿을 수 있을까.\n\n관계가 어려운 건\n당신만이 아니었던 거죠."),
    dict(cam=(0.30, 0.65, 1.2), tag="이 책은",
         head="40개의 이야기로 읽는\n{관계의 인문학}",
         body="타인, 세계, 도구, 의미.\n네 개의 장에 담긴 40개의 이야기.\n\n연애, 이별, 시간, 통증, 언어, 꿈, 죽음.\n따로 읽어도 되지만\n다 읽고 나면 모두 이어져 있어요.\n\n마치 하나의 별자리처럼요."),
    dict(cam=(0.55, 0.45, 1.5), tag="메시지 1 · 저자의 말", head="모든 관계는\n{내 안에서 별을 이룬다}",
         body="스쳐 간 사람, 사랑했던 사람,\n상처를 준 사람까지\n모두 내 안에 빛나는 점을 남깁니다.\n\n그 점들이 하나씩 이어져\n지금의 나라는 별자리가 됩니다.\n\n나는 내가 만난 사람들의 합이에요."),
    dict(cam=(0.25, 0.40, 1.25), tag="메시지 2", head="끝난 관계도\n{사라지지 않아요}",
         body="헤어진 사람, 멀어진 친구.\n끝났다고 실패한 게 아니에요.\n\n그 사람과 함께한 시간이\n지금의 나를 만들었으니까요.\n\n이별은 지워지는 게 아니라\n내 안에 별 하나로 남는 일입니다."),
    dict(cam=(0.65, 0.60, 1.15), tag="메시지 3", head="완벽히 이해받지 못해도\n{괜찮아요}",
         body="우리는 서로의 마음속에\n끝내 들어갈 수 없어요.\n그래서 가끔 외롭죠.\n\n하지만 그렇기 때문에\n우리는 말하고, 듣고, 다가가려 애씁니다.\n\n그 애씀이 바로 관계예요."),
    dict(cam=(0.70, 0.35, 1.2), tag="메시지 4", head="혼자인 것 같아도\n{이미 연결되어 있어요}",
         body="내가 쓰는 말, 내가 보낸 시간,\n내가 겪은 아픔까지\n모두 누군가와 이어져 있습니다.\n\n나는 세계와 떨어진 섬이 아니라\n그 안에 엮인 한 점이에요."),
    dict(cam=(0.50, 0.20, 1.1), tag="메시지 5", head="삶이 유한하기에\n{지금의 만남이 눈부셔요}",
         body="모든 관계는 언젠가 끝납니다.\n삶도 그렇고요.\n\n그래서 오늘 곁에 있는 사람이\n더 소중해집니다.\n\n오늘, 고마운 사람에게\n짧은 안부 하나 보내보세요."),
    dict(cam=(0.55, 0.50, 1.35), tag="오늘의 위로", head="지금 곁에 아무도 없어도\n{우리는 언젠가 만나요}",
         body="당신이 지나온 모든 관계는\n지금도 당신 안에서 빛나고 있어요.\n\n그리고 아직 만나지 않은 누군가가\n어딘가에서 당신에게 오고 있어요.\n\n그러니 오늘은 너무 외로워하지 마세요."),
    dict(kind="book", cam=(0.50, 0.50, 1.0)),
]

def bg(cam, dark=0.62):
    cx, cy, z = cam
    h = SH / z; w = h * W / H
    if w > SW: w = SW; h = w * H / W
    x0 = np.clip(cx * SW - w / 2, 0, SW - w); y0 = np.clip(cy * SH - h / 2, 0, SH - h)
    M = np.array([[W / w, 0, -x0 * W / w], [0, H / h, -y0 * H / h]], np.float32)
    f = cv2.warpAffine(SRC, M, (W, H), flags=cv2.INTER_CUBIC).astype(np.float32)
    y = np.linspace(0, 1, H)[:, None, None]; x = np.linspace(-1, 1, W)[None, :, None]
    f *= dark * (1 - 0.25 * x ** 2) * (1 - 0.35 * np.clip((0.15 - y) / 0.15, 0, 1))
    return f

def paste_lines(img, lines, fnt, cy=None, top=None, step=None):
    ims = [line_image(l, fnt) for l in lines]
    step = step or int(fnt.size * 1.5)
    block = step * (len(ims) - 1) + ims[0].height
    y = top if top is not None else cy - block // 2
    for j, im in enumerate(ims):
        img.paste(im, ((W - im.width) // 2, y + j * step), im)
    return y + block

def chrome(img, k):
    d = ImageDraw.Draw(img)
    f = font(SANS, 28)
    d.text((70, 60), HANDLE, font=font(SANS, 30), fill=(245, 240, 225))
    t = f"{k:02d} / {len(CARDS):02d}"
    d.text((W - 70 - f.getlength(t), 60), t, font=f, fill=(230, 225, 210))
    if k < len(CARDS):
        t = "옆으로 넘겨보세요  \u2192"; d.text((W - 70 - f.getlength(t), H - 95), t, font=f, fill=YELLOW)

def grain(f, seed):
    return np.clip(f + np.random.default_rng(seed).normal(0, 3.5, (H, W, 1)), 0, 255).astype(np.uint8)

for k, c in enumerate(CARDS, 1):
    kind = c.get("kind", "text")
    if kind == "cover":
        f = bg(c["cam"], 1.1)
        y = np.linspace(0, 1, H)[:, None, None]
        f *= 1 - 0.6 * np.clip((0.62 - y) / 0.35, 0, 1)         # 위쪽 글자 자리 어둡게
        pts = [(170, 1130), (330, 900), (500, 1010), (660, 780), (830, 900), (900, 1160)]
        ov = np.zeros((H, W), np.float32)
        for p, q in zip(pts, pts[1:]): cv2.line(ov, p, q, 0.6, 2, cv2.LINE_AA)
        for p in pts: cv2.circle(ov, p, 7, 1.0, -1, cv2.LINE_AA)
        f += ((cv2.GaussianBlur(ov, (0, 0), 8) * 2.2 + ov) * 255)[..., None] * np.array([1.0, 0.88, 0.55]) * 0.85
        img = Image.fromarray(grain(f, k))
        lines = c["title"].split("\n")
        size = 84
        while max(font(SERIF, size).getlength(re.sub(r"[{}]", "", l)) for l in lines) > 920: size -= 2
        end = paste_lines(img, lines, font(SERIF, size), top=230, step=int(size * 1.42))
        fp = font(SANS, 38); tw = fp.getlength(c["pill"])
        d = ImageDraw.Draw(img); x0 = (W - tw - 70) / 2
        d.rounded_rectangle((x0, end + 30, x0 + tw + 70, end + 100), radius=35, fill=(222, 45, 45))
        d.text((x0 + 35, end + 43), c["pill"], font=fp, fill="white")
        d.text((70, 60), "오늘의 책", font=font(SANS, 30), fill=YELLOW)
        fh = font(SANS, 32); d.text(((W - fh.getlength(HANDLE)) / 2, 170), HANDLE, font=fh, fill=(245, 240, 225))
    elif kind == "book":
        img = Image.fromarray(grain(bg(c["cam"], 0.65), k))
        cw = 400; ch = int(COVER.height * cw / COVER.width)
        cov = COVER.resize((cw, ch), Image.LANCZOS)
        sh = Image.new("RGBA", (cw + 120, ch + 120), (0, 0, 0, 0))
        ImageDraw.Draw(sh).rectangle((60, 75, 60 + cw, 75 + ch), fill=(0, 0, 0, 210))
        sh = sh.filter(ImageFilter.GaussianBlur(25)); img.paste(sh, ((W - sh.width) // 2, 130), sh)
        img.paste(cov, ((W - cw) // 2, 190))
        y = 190 + ch + 50
        y = paste_lines(img, ["\u300e우리는 언젠가 만난다\u300f"], font(SERIF, 56), top=y)
        y = paste_lines(img, ["채사장 지음 · 웨일북"], font(SANS, 30), top=y - 20)
        d = ImageDraw.Draw(img); fq = font(SANS, 34)
        for i, t in enumerate(["관계가 버거운 날 꺼내 보도록 저장", "떠오르는 사람이 있다면 태그해 주세요"]):
            tw = fq.getlength(t); x0 = (W - tw - 80) / 2; yy = y + 20 + i * 90
            d.rounded_rectangle((x0, yy, x0 + tw + 80, yy + 70), radius=35, fill=(0, 0, 0, 0),
                                outline=YELLOW, width=3)
            d.text((x0 + 40, yy + 15), t, font=fq, fill=YELLOW)
    else:
        img = Image.fromarray(grain(bg(c["cam"], 0.80), k))
        d = ImageDraw.Draw(img); ft = font(SANS, 34); tw = ft.getlength(c["tag"])
        d.rounded_rectangle(((W - tw) / 2 - 28, 190, (W + tw) / 2 + 28, 252), radius=31, outline=YELLOW, width=3)
        d.text(((W - tw) / 2, 200), c["tag"], font=ft, fill=YELLOW)
        hl = c["head"].split("\n")
        size = 70
        while max(font(SERIF, size).getlength(re.sub(r"[{}]", "", l)) for l in hl) > 940: size -= 2
        end = paste_lines(img, hl, font(SERIF, size), top=300, step=int(size * 1.4))
        d = ImageDraw.Draw(img)
        d.line(((W - 80) / 2, end + 30, (W + 80) / 2, end + 30), fill=YELLOW, width=3)
        body = c["body"].split("\n")
        fb = font(SANS, 40)
        y = end + 80; step = 64
        for ln in body:
            if ln:
                im = line_image(ln, fb); img.paste(im, ((W - im.width) // 2, y - 30), im)
            y += step if ln else step // 2
    chrome(img, k) if kind != "cover" else None
    img.convert("RGB").save(f"cards/card_{k:02d}.png")
    print("cards/card_%02d.png" % k)
