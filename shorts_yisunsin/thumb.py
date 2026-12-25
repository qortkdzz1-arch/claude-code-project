src=open("render.py").read().split("def header")[0]
exec(src)
from PIL import ImageFilter
s={"bg":"dawn","ships":0}
bg=make_bg(s,3)
d=ImageDraw.Draw(bg,"RGBA")
hz=int(BH*0.62)
for k in range(12):
    r,c=divmod(k,6); x=BW/2+(c-2.5)*170+(45 if r else 0); y=hz+60+r*110
    ship(d,x,y,0.75+r*0.15,(6,6,12,250))
img=bg.resize((W,H),Image.LANCZOS,box=((BW-W)/2,(BH-H)/2,(BW+W)/2,(BH+H)/2)).convert("RGBA")
# darken top for text
top=Image.new("RGBA",(W,H),(0,0,0,0)); td=ImageDraw.Draw(top)
for y in range(1100): td.line([(0,y),(W,y)],fill=(0,0,0,int(170*(1-y/1100))))
img.alpha_composite(top)
L=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(L)
def ctext(t,y,font,fill,stroke=8):
    tw=d.textlength(t,font=font); d.text(((W-tw)/2,y),t,font=font,fill=fill,stroke_width=stroke,stroke_fill=(0,0,0,255))
ctext("모든 걸 잃었을 때",250,fB(92),(255,255,255))
ctext("단",430,fB(150),(255,255,255))
f=fB(420); t="12척"; tw=d.textlength(t,font=f)
g=Image.new("RGBA",(W,H),(0,0,0,0)); gd=ImageDraw.Draw(g); gd.text(((W-tw)/2,560),t,font=f,fill=(255,170,40,255))
g=g.filter(ImageFilter.GaussianBlur(28)); img.alpha_composite(g); img.alpha_composite(g)
ctext("12척",560,f,(255,214,110),14)
ctext("이순신은 포기하지 않았다",1060,fB(78),(255,236,190),7)
img.alpha_composite(L)
img.convert("RGB").save("thumbnail_vertical.png")
# 16:9 version
w2,h2=1280,720
c=bg.resize((w2,int(w2*BH/BW)),Image.LANCZOS).crop((0,int(w2*BH/BW*0.62)-540,w2,int(w2*BH/BW*0.62)+180)).convert("RGBA")
sh=Image.new("RGBA",(w2,h2),(0,0,0,0)); sd=ImageDraw.Draw(sh)
for x in range(w2): sd.line([(x,0),(x,h2)],fill=(0,0,0,int(215*max(0,1-x/900))))
c.alpha_composite(sh); L2=Image.new("RGBA",(w2,h2),(0,0,0,0)); d2=ImageDraw.Draw(L2)
d2.text((60,90),"모든 걸 잃었을 때",font=fB(64),fill="white",stroke_width=6,stroke_fill="black")
g=Image.new("RGBA",(w2,h2),(0,0,0,0)); ImageDraw.Draw(g).text((50,170),"단 12척",font=fB(230),fill=(255,170,40,255))
g=g.filter(ImageFilter.GaussianBlur(20)); c.alpha_composite(g)
d2.text((50,170),"단 12척",font=fB(230),fill=(255,214,110),stroke_width=10,stroke_fill="black")
d2.text((62,428),"이순신은 포기하지 않았다",font=fB(56),fill=(255,236,190),stroke_width=5,stroke_fill="black")
c.alpha_composite(L2); c.convert("RGB").save("thumbnail_16x9.png")
