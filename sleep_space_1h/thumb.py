import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from gfx import *
W,H=1280,720
B=lambda s: ImageFont.truetype("/usr/share/fonts/truetype/nanum/NanumSquareB.ttf",s)
a=np.clip(nebula(W,H,seed=31)*1.1+stars(W,H,1500,seed=8,bright=30),0,255)
img=Image.fromarray(a.astype(np.uint8)).convert("RGBA")
e=Planet("earth",seed=5,tw=4096,th=2048).render(900,0.9,light=(-0.75,-0.55,0.4))
L=Image.new("RGBA",(W,H),(0,0,0,0)); L.paste(e,(int(W*0.62-e.width/2),int(H+520-e.height/2)),e); img.alpha_composite(L)
m=Body("moon").render(110,0.5); img.alpha_composite(m,(1000,40))
sh=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(sh)
for x in range(W): d.line([(x,0),(x,H)],fill=(0,0,10,int(150*max(0,1-x/700))))
img.alpha_composite(sh)
def glow(xy,t,f,fill,g):
    G=Image.new("RGBA",(W,H),(0,0,0,0)); ImageDraw.Draw(G).text(xy,t,font=f,fill=g+(230,)); img.alpha_composite(G.filter(ImageFilter.GaussianBlur(18)))
    ImageDraw.Draw(img).text(xy,t,font=f,fill=fill,stroke_width=4,stroke_fill=(5,5,25))
glow((70,110),"잠들 때까지",B(78),(225,232,255),(110,140,255))
glow((64,210),"우주 여행",B(150),(255,255,255),(110,140,255))
d=ImageDraw.Draw(img); d.rounded_rectangle([72,415,262,485],35,fill=(255,214,110,235)); d.text((167,450),"1시간",font=B(48),fill=(20,20,40),anchor="mm")
d.text((290,428),"수면 내레이션 · 잔잔한 음악",font=B(40),fill=(210,218,245))
img.convert("RGB").save("thumbnail.png")
