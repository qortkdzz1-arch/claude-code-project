import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from gfx import *
B=lambda s: ImageFont.truetype("/usr/share/fonts/truetype/nanum/NanumSquareB.ttf",s)
def base(W,H,seed):
    a=np.clip(nebula(W,H,seed=seed)*1.15+stars(W,H,int(W*H/900),seed=5,bright=40),0,255)
    return a
def add_sprite(a,spr,cx,cy,gain):
    H,W=a.shape[:2]; h,w=spr.shape[:2]; x0,y0=int(cx-w/2),int(cy-h/2)
    xa,ya,xb,yb=max(0,x0),max(0,y0),min(W,x0+w),min(H,y0+h)
    a[ya:yb,xa:xb]+=spr[ya-y0:yb-y0,xa-x0:xb-x0]*255*gain
def glow_text(img,xy,text,font,fill,glow=(120,150,255),anchor="la"):
    g=Image.new("RGBA",img.size,(0,0,0,0)); ImageDraw.Draw(g).text(xy,text,font=font,fill=glow+(230,),anchor=anchor)
    img.alpha_composite(g.filter(ImageFilter.GaussianBlur(20)))
    ImageDraw.Draw(img).text(xy,text,font=font,fill=fill,stroke_width=5,stroke_fill=(5,5,20),anchor=anchor)
# vertical
W,H=1080,1920; a=base(W,H,21); s=star_sprite(1100)
add_sprite(a,s,540,1150,1.7)
img=Image.fromarray(np.clip(a,0,255).astype(np.uint8)).convert("RGBA")
glow_text(img,(540,430),"지금 보는 저 별,",B(96),(255,255,255),anchor="mm")
glow_text(img,(540,580),"이미 없을 수도?",B(130),(255,226,120),glow=(255,170,60),anchor="mm")
ImageDraw.Draw(img).text((540,300),"만약연구소 · 우주 철학",font=B(46),fill=(200,210,255),anchor="mm")
img.convert("RGB").save("thumbnail_vertical.png")
# 16:9
W,H=1280,720; a=base(W,H,23); s=star_sprite(800); h=s.shape[0]
add_sprite(a,s,960,360,1.7)
img=Image.fromarray(np.clip(a,0,255).astype(np.uint8)).convert("RGBA")
sh=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(sh)
for x in range(W): d.line([(x,0),(x,H)],fill=(0,0,10,int(170*max(0,1-x/760))))
img.alpha_composite(sh)
glow_text(img,(70,190),"지금 보는 저 별,",B(76),(255,255,255))
glow_text(img,(64,300),"이미 없을 수도?",B(112),(255,226,120),glow=(255,170,60))
ImageDraw.Draw(img).text((72,470),"밤하늘은 전부 과거다",font=B(48),fill=(200,210,255))
img.convert("RGB").save("thumbnail_16x9.png")
