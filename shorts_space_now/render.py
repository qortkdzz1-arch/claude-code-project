import json, subprocess, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from gfx import *
W,H,FPS=1080,1920,30
F="/usr/share/fonts/truetype/nanum/"
fB=lambda s: ImageFont.truetype(F+"NanumSquareB.ttf",s); fR=lambda s: ImageFont.truetype(F+"NanumSquareR.ttf",s)
sc=json.load(open("script.json")); WD=json.load(open("words.json"))
TAIL=[0.3]*len(sc); TAIL[4]=0.8; TAIL[7]=0.8; TAIL[-1]=1.8
dur=[w[-1][1]+TAIL[i] for i,w in enumerate(WD)]; nfr=[int(round(d*FPS)) for d in dur]
json.dump({"nfr":nfr,"fps":FPS},open("timing.json","w"))
KY,VY,CY=470,930,1330
# ---- assets
BGW,BGH=1200,2140
BG=np.clip(nebula(BGW,BGH,seed=21)*1.1+stars(BGW,BGH,2200,seed=5,bright=45),0,255).astype(np.float32)
EARTH=Planet("earth",seed=5); GAL=Galaxy(); STAR=star_sprite(900)
rng=np.random.default_rng(9)
def bg_frame(i,t):
    ox=(i*97)%(BGW-W); oy=(i*173)%(BGH-H); ox=min(BGW-W-1,ox+t*3); oy=min(BGH-H-1,oy+t*5)
    return BG[int(oy):int(oy)+H,int(ox):int(ox)+W].copy()
def add_sprite(fr,spr,cx,cy,gain=1.0):
    h,w=spr.shape[:2]; x0,y0=int(cx-w/2),int(cy-h/2)
    xa,ya=max(0,x0),max(0,y0); xb,yb=min(W,x0+w),min(H,y0+h)
    if xa>=xb or ya>=yb: return
    fr[ya:yb,xa:xb]+=spr[ya-y0:yb-y0,xa-x0:xb-x0]*255*gain
def comp(img,rgba,cx,cy,alpha=1.0):
    if alpha<1: r,g,b,a=rgba.split(); rgba=Image.merge("RGBA",(r,g,b,a.point(lambda v:int(v*alpha))))
    img.alpha_composite(rgba,(int(cx-rgba.width/2),int(cy-rgba.height/2))) if 0<=cx-rgba.width/2 and cx+rgba.width/2<=W and 0<=cy-rgba.height/2 and cy+rgba.height/2<=H else img.paste(rgba,(int(cx-rgba.width/2),int(cy-rgba.height/2)),rgba)
def smooth(x): x=min(max(x,0),1); return x*x*(3-2*x)
# horizon silhouette for sky scene
def mountains():
    m=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(m); pts=[(0,H)]
    xs=np.linspace(0,W,60); n=fbm(1,60,3,4,2)[0]
    for x,v in zip(xs,n): pts.append((x,1300-v*220))
    pts+= [(W,H)]; d.polygon(pts,fill=(4,5,12,255)); return m
MOUNT=mountains()
WARP=[[rng.uniform(-1,1),rng.uniform(-1,1),rng.uniform(0.05,1)] for _ in range(1400)]
LABELS=[("시리우스 · 8.6년 전",(250,760)),("북극성 · 약 430년 전",(770,880)),("안드로메다 · 250만 년 전",(420,1090))]
LPOS=[(250,700),(800,820),(470,1030)]
KF={}
def keyed(name,f,step,fn):
    """Render fn at every step-th frame and blend in between (planets move slowly)."""
    i0=(f//step)*step; a=(f-i0)/step; out=[]
    for j in (i0,i0+step):
        if (name,j) not in KF: KF[(name,j)]=fn(j)
        out.append(KF[(name,j)])
    for k in [k for k in KF if k[0]==name and k[1]<i0]: del KF[k]
    return out[0] if a==0 else Image.blend(out[0],out[1],a)
def scene(i,f,n):
    s=sc[i]; v=s["vis"]; t=f/FPS; p=f/max(1,n-1)
    fr=bg_frame(i,t)
    if v in("fadestar","stars_end"):
        if v=="fadestar":
            g=1.0 if p<0.4 else max(0.03,1-(p-0.4)/0.45); g*=0.85+0.15*math.sin(t*23)*(p>0.35)
        else: g=0.9+0.1*math.sin(t*3)
        add_sprite(fr,STAR,540,VY,g*1.6)
    if v=="beam":
        add_sprite(fr,star_sprite(300),540,620,0.9)
        line=np.zeros((H,W),np.float32); x=540
        line[640:1150,x-1:x+2]=0.18
        q=(t*0.9)%1; py=int(640+q*510); line[max(640,py-60):py,x-3:x+4]=np.linspace(0,1,min(60,py-640) or 1)[:,None] if py>640 else 0
        glow=np.asarray(Image.fromarray((line*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(6))).astype(np.float32)/255
        fr+= (line[...,None]*np.array([200,220,255])+glow[...,None]*np.array([120,160,255])*2.5)
    img=Image.fromarray(np.clip(fr,0,255).astype(np.uint8)).convert("RGBA")
    if v=="beam": comp(img,keyed((i,'e'),f,3,lambda j:EARTH.render(110,j/FPS*0.3)),540,1230)
    if v=="sun": comp(img,sun_sprite(210,t),540,VY)
    if v=="galaxy": comp(img,keyed((i,'g'),f,3,lambda j:GAL.render(1040,j/FPS*0.06)),540,VY)
    if v=="sky":
        img.alpha_composite(MOUNT); d=ImageDraw.Draw(img,"RGBA")
        for k,(txt,_) in enumerate(LABELS):
            a=smooth((p-0.12-k*0.22)/0.15)
            if a<=0: continue
            x,y=LPOS[k]; d.ellipse([x-5,y-5,x+5,y+5],fill=(255,255,255,int(255*a)))
            d.ellipse([x-16,y-16,x+16,y+16],outline=(180,200,255,int(140*a)),width=2)
            tw=d.textlength(txt,font=fR(38)); tx=min(max(30,x-tw/2),W-30-tw)
            d.text((tx,y+26),txt,font=fR(38),fill=(220,230,255,int(235*a)),stroke_width=2,stroke_fill=(0,0,0,int(200*a)))
    if v=="dot":
        r=int(380*(1-smooth(p*1.15))**2.2+5)
        if r>12: comp(img,EARTH.render(r,1.2+t*0.25),540,VY)
        else:
            d=ImageDraw.Draw(img,"RGBA"); d.ellipse([540-4,VY-4,540+4,VY+4],fill=(150,190,255,255)); d.ellipse([540-14,VY-14,540+14,VY+14],outline=(150,190,255,120),width=2)
    if v=="earth_day": comp(img,keyed((i,'e'),f,3,lambda j:EARTH.render(350,0.8+j/FPS*0.22)),540,VY+40)
    if v=="earth_night":
        e=keyed((i,'e'),f,3,lambda j:EARTH.render(350,2.6+j/FPS*0.15,night=True,light=(0.95,-0.15,-0.25)))
        d=ImageDraw.Draw(img,"RGBA")
        for k in range(4):
            q=((t*0.35+k/4)%1); rr=370+q*520
            d.ellipse([540-rr,VY+40-rr,540+rr,VY+40+rr],outline=(255,210,150,int(110*(1-q))),width=3)
        comp(img,e,540,VY+40)
    if v=="now":
        d=ImageDraw.Draw(img,"RGBA")
        for st in WARP:
            z0=st[2]; z=((z0-t*0.12)%1)+0.02; z1=z+0.025
            x,y=540+st[0]/z*260,VY+st[1]/z*260; x1,y1=540+st[0]/z1*260,VY+st[1]/z1*260
            if 0<x<W and 0<y<H:
                b=int(255*min(1,(1-z)*1.3)); d.line([(x1,y1),(x,y)],fill=(200,215,255,b),width=max(1,int(3*(1-z))))
    return img
# ---- text layers
def make_big(s):
    L=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(L); lines=s["big"].split("\n")
    longest=max(len(x) for x in lines); font=fB(128 if longest<=6 else 108 if longest<=8 else 92)
    lh=font.size*1.18; y0=max(KY-lh*len(lines)/2,370)
    glow=Image.new("RGBA",(W,H),(0,0,0,0)); gd=ImageDraw.Draw(glow)
    for k,ln in enumerate(lines):
        tw=d.textlength(ln,font=font); x=(W-tw)/2; y=y0+k*lh
        gd.text((x,y),ln,font=font,fill=(120,150,255,200)); d.text((x,y),ln,font=font,fill=(250,250,255),stroke_width=4,stroke_fill=(5,5,20))
    glow=glow.filter(ImageFilter.GaussianBlur(22)); glow.alpha_composite(L)
    if s.get("cta"):
        d=ImageDraw.Draw(glow); f=fB(58); t=s["cta"]; tw=d.textlength(t,font=f)
        d.rounded_rectangle([(W-tw)/2-34,1180,(W+tw)/2+34,1270],46,fill=(230,50,60,235)); d.text(((W-tw)/2,1195),t,font=f,fill="white")
    return glow
def chunks(words):
    out=[];cur=[]
    for w in words:
        if cur and (len(cur)>=3 or sum(len(x[2]) for x in cur)+len(w[2])>11): out.append(cur); cur=[]
        cur.append(w)
    out.append(cur); return out
CF=fB(76)
def caption(ch,t):
    L=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(L); sp=22
    ws=[d.textlength(w[2],font=CF) for w in ch]; x=(W-sum(ws)-sp*(len(ws)-1))/2
    for w,wid in zip(ch,ws):
        active=w[0]<=t<w[1]+0.05 or (t>=w[1] and w is ch[-1]); said=t>=w[0]
        col=(255,224,90) if active else (255,255,255) if said else (255,255,255,130)
        d.text((x,CY),w[2],font=CF,fill=col,stroke_width=7,stroke_fill=(0,0,0,255)); x+=wid+sp
    return L
HD=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(HD); t="만약연구소 · 우주 철학"; tw=d.textlength(t,font=fB(44))
d.text(((W-tw)/2,250),t,font=fB(44),fill=(200,210,255,230),stroke_width=2,stroke_fill=(0,0,0,200))
d.line([(W/2-90,312),(W/2+90,312)],fill=(200,210,255,150),width=2)
import os, sys
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','tools')); from part import my_frames, out_name
PREV=[float(x) for x in os.environ.get("PREVIEW","").split()]
ff=None if PREV else subprocess.Popen(["ffmpeg","-y","-loglevel","error","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-c:v","libx264","-preset","medium","-crf","18","-pix_fmt","yuv420p",out_name("video.mp4")],stdin=subprocess.PIPE)
starts=np.cumsum([0]+nfr)
want={int(x*FPS) for x in PREV} if PREV else set(my_frames(int(starts[-1])))
BIG={}; CHS={}
def compose(i,f):
    """One finished frame of scene i, without the crossfade from the previous scene."""
    s=sc[i]; n=nfr[i]
    if i not in BIG: BIG[i]=make_big(s); CHS[i]=chunks(WD[i])
    big,chs=BIG[i],CHS[i]
    t=f/FPS; img=scene(i,f,n)
    z=1+0.03*(f/n)+(0.05*math.exp(-f/4) if s.get("fx") and i>0 else 0)
    if z>1.001:
        cw,ch_=W/z,H/z; img=img.resize((W,H),Image.BILINEAR,box=((W-cw)/2,(H-ch_)/2,(W+cw)/2,(H+ch_)/2))
    sc_=1+0.12*math.exp(-f/3) if i>0 else 1
    b=big if sc_<1.003 else big.resize((int(W*sc_),int(H*sc_)),Image.BILINEAR).crop((int(W*(sc_-1)/2),int(KY*sc_-KY),int(W*(sc_-1)/2)+W,int(KY*sc_-KY)+H))
    img.alpha_composite(b)
    cur=None
    for c in chs:
        if t>=c[0][0]-0.05: cur=c
    if cur: img.alpha_composite(caption(cur,t))
    img.alpha_composite(HD)
    out=img.convert("RGB")
    if s.get("fx") and i>0 and f<6: out=Image.blend(out,Image.new("RGB",(W,H),(255,255,255)),(1-f/6)*0.55)
    return out
LAST={}
def last_of(i):
    if i not in LAST: LAST[i]=compose(i,nfr[i]-1)
    return LAST[i]
for i,s in enumerate(sc):
    n=nfr[i]
    for f in range(n):
        g=int(starts[i]+f)
        if g not in want: continue
        out=compose(i,f)
        if i>0 and f<6 and not PREV: out=Image.blend(last_of(i-1),out,smooth((f+1)/6))
        if f==n-1: LAST[i]=out
        if PREV: out.save(f"/tmp/claude-0/s/826079660330/scratchpad/ss_{g}.png"); continue
        ff.stdin.write(out.tobytes())
    print("scene",i,flush=True)
if ff: ff.stdin.close(); ff.wait()
