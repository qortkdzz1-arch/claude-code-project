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
    dict(kind="cover", cam=(0.53, 1.0, 1.45),
         title="17년간 숲속 승려로 산 남자가\n죽기 전 남긴\n{단 한 문장}", pill="실화입니다"),
    dict(cam=(0.30, 0.45, 1.15), tag="그는 누구인가",
         head="잘나가던 경제학자,\n{모든 걸 내려놓다}",
         body="스웨덴의 촉망받던 경제학자 비욘.\n스물여섯, 성공이 보장된 길 위에서\n그는 문득 행복하지 않다는 걸 알았습니다.\n\n사표를 내고 태국의 숲속 사원으로.\n'지혜가 자라는 사람'이라는 뜻의\n'나티코'라는 이름으로 17년을 살았습니다."),
    dict(cam=(0.20, 0.55, 1.25), tag="그리고 시련",
         head="숲을 나온 그에게\n찾아온 {루게릭병}",
         body="17년 만에 돌아온 세상은 낯설었고\n깊은 우울이 찾아왔습니다.\n\n겨우 다시 일어섰을 때\n몸이 서서히 굳어가는 병을 진단받았죠.\n\n그는 남은 시간 동안\n자신이 배운 것을 이 책에 담았습니다."),
    dict(cam=(0.55, 0.78, 1.5), tag="메시지 1", head="{\u201c내가 틀릴 수도 있습니다\u201d}",
         body="누군가와 부딪혀 내가 옳다는\n확신이 가장 강해질 때,\n속으로 이 말을 딱 한 번 떠올려 보세요.\n\n이기려던 싸움은 대화가 되고\n꽉 막힌 마음에 숨 쉴 틈이 생깁니다.\n\n지혜는 확신이 아니라\n열려 있는 마음에서 자랍니다."),
    dict(cam=(0.85, 0.45, 1.15), tag="메시지 2", head="머릿속 생각을\n{전부 믿지 마세요}",
         body="'나는 부족해' '다 망했어'\n머릿속 목소리는 쉬지 않고 말을 걸지만\n그 말이 다 사실은 아닙니다.\n\n생각은 하늘을 지나가는 구름일 뿐,\n당신은 구름이 아니라 하늘이에요.\n\n한 걸음 떨어져 바라보는 순간\n생각은 힘을 잃습니다."),
    dict(cam=(0.85, 0.85, 1.4), tag="메시지 3", head="꽉 쥔 손을\n{조금만 풀어보세요}",
         body="사람도, 계획도, 지난 상처도\n세게 움켜쥘수록 더 무거워집니다.\n\n내려놓는다는 건 포기가 아니라\n두 손을 다시 비워두는 일.\n\n빈손이어야\n새로운 것을 받을 수 있으니까요."),
    dict(cam=(0.62, 0.50, 1.1), tag="메시지 4", head="모든 걸 통제하지 않아도\n{삶은 흘러갑니다}",
         body="그는 병 앞에서도\n두려움 대신 삶을 믿는 쪽을 택했습니다.\n\n모든 일을 내 뜻대로 할 수는 없지만\n오늘 내 앞의 한 걸음은 고를 수 있어요.\n\n나머지는 삶에게 맡겨도 괜찮습니다."),
    dict(cam=(0.50, 0.30, 1.1), tag="메시지 5", head="지금의 아픔도\n{결국은 지나갑니다}",
         body="좋은 날도, 힘든 날도\n영원히 머무르지는 않습니다.\n\n그러니 오늘이 버겁다면\n이 하루만 잘 지나가면 돼요.\n\n그리고 곁에 있는 사람에게\n조금 더 다정해지면 충분합니다."),
    dict(cam=(0.70, 0.70, 1.3), tag="오늘의 위로", head="오늘 조금 틀렸어도\n{괜찮아요}",
         body="틀렸다는 건\n아직 배울 게 남았다는 뜻이고,\n\n인정할 수 있다는 건\n당신이 충분히 단단하다는 뜻이니까요.\n\n당신은 지금도\n충분히 괜찮은 사람입니다."),
    dict(kind="book", cam=(0.55, 0.60, 1.0)),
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
        f = bg(c["cam"], 0.85)
        y = np.linspace(0, 1, H)[:, None, None]
        f *= 1 - 0.6 * np.clip((0.62 - y) / 0.35, 0, 1)         # 위쪽 글자 자리 어둡게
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
        img = Image.fromarray(grain(bg(c["cam"], 0.38), k))
        cw = 400; ch = int(COVER.height * cw / COVER.width)
        cov = COVER.resize((cw, ch), Image.LANCZOS)
        sh = Image.new("RGBA", (cw + 120, ch + 120), (0, 0, 0, 0))
        ImageDraw.Draw(sh).rectangle((60, 75, 60 + cw, 75 + ch), fill=(0, 0, 0, 210))
        sh = sh.filter(ImageFilter.GaussianBlur(25)); img.paste(sh, ((W - sh.width) // 2, 130), sh)
        img.paste(cov, ((W - cw) // 2, 190))
        y = 190 + ch + 50
        y = paste_lines(img, ["\u300e내가 틀릴 수도 있습니다\u300f"], font(SERIF, 56), top=y)
        y = paste_lines(img, ["비욘 나티코 린데블라드 지음 · 박미경 옮김"], font(SANS, 30), top=y - 20)
        d = ImageDraw.Draw(img); fq = font(SANS, 34)
        for i, t in enumerate(["\U0001F4CC 마음이 날 설 때 꺼내 보도록 저장".replace("\U0001F4CC ", ""),
                               "요즘 내려놓고 싶은 확신이 있다면 댓글로"]):
            tw = fq.getlength(t); x0 = (W - tw - 80) / 2; yy = y + 20 + i * 90
            d.rounded_rectangle((x0, yy, x0 + tw + 80, yy + 70), radius=35, fill=(0, 0, 0, 0),
                                outline=YELLOW, width=3)
            d.text((x0 + 40, yy + 15), t, font=fq, fill=YELLOW)
    else:
        img = Image.fromarray(grain(bg(c["cam"], 0.42), k))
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
