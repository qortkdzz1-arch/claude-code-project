from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np
a=np.array(Image.open("frame_saturn.png").convert("RGB")); a=np.concatenate([a[:,:330][:,::-1],a[:,:-330]],axis=1); im=Image.fromarray(a).convert("RGBA")
# remove the subtitle strip by blurring bottom area
im=im.resize((1280,720),Image.LANCZOS)
sh=Image.new("RGBA",im.size,(0,0,0,0)); d=ImageDraw.Draw(sh)
for x in range(1280): d.line([(x,0),(x,720)],fill=(0,0,10,int(190*max(0,1-x/760))))
im.alpha_composite(sh)
L=Image.new("RGBA",im.size,(0,0,0,0)); d=ImageDraw.Draw(L)
B=lambda s: ImageFont.truetype("/usr/share/fonts/truetype/nanum/NanumSquareB.ttf",s)
d.text((70,150),"듣다 보면",font=B(72),fill=(220,228,255))
g=Image.new("RGBA",im.size,(0,0,0,0)); ImageDraw.Draw(g).text((64,240),"잠드는 우주",font=B(130),fill=(150,170,255,255))
g=g.filter(ImageFilter.GaussianBlur(18)); im.alpha_composite(g)
d.text((64,240),"잠드는 우주",font=B(130),fill=(245,240,255),stroke_width=3,stroke_fill=(20,20,60))
d.text((72,420),"🌙 지구에서 은하수까지 · 수면 내레이션".replace("🌙 ",""),font=B(44),fill=(190,200,235))
im.alpha_composite(L); im.convert("RGB").save("thumbnail.png")
