import json, subprocess, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from lib import *
FPS=30
F="/usr/share/fonts/truetype/nanum/"
fB=lambda s: ImageFont.truetype(F+"NanumSquareB.ttf", s)
fM=lambda s: ImageFont.truetype("/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc", s, index=1)
sc=json.load(open("script2.json")); WD=json.load(open("words2.json"))
TAIL=0.22
dur=[w[-1][1]+TAIL for w in WD]; dur[-1]+=1.4
nfr=[int(round(d*FPS)) for d in dur]
json.dump({"nfr":nfr,"fps":FPS},open("timing2.json","w"))

def make_big(s):
    L=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(L)
    big=s["big"]; lines=big.split("\n")
    hanja=any('\u4e00'<=ch<='\u9fff' for ch in big)
    longest=max(len(l) for l in lines)
    font=fM(160) if hanja else fB(150 if longest<=5 else 124 if longest<=7 else 96)
    col=(255,214,110) if s["bg"]=="gold" or s.get("enemy") else (255,255,255)
    lh=font.size*1.2; y0=640-lh*len(lines)/2
    sh=Image.new("RGBA",(W,H),(0,0,0,0)); sd=ImageDraw.Draw(sh)
    for k,ln in enumerate(lines):
        tw=d.textlength(ln,font=font); x=(W-tw)/2; y=y0+k*lh
        sd.text((x,y+8),ln,font=font,fill=(0,0,0,230))
        d.text((x,y),ln,font=font,fill=col,stroke_width=6,stroke_fill=(0,0,0,255))
    sh=sh.filter(ImageFilter.GaussianBlur(12)); sh.alpha_composite(L)
    if s.get("cta"):
        d=ImageDraw.Draw(sh); f=fB(64); t=s["cta"]; tw=d.textlength(t,font=f)
        d.rounded_rectangle([(W-tw)/2-36,1130,(W+tw)/2+36,1230],50,fill=(220,40,40,240))
        d.text(((W-tw)/2,1146),t,font=f,fill="white")
    return sh

def chunks(words):
    out=[];cur=[]
    for w in words:
        if cur and (len(cur)>=3 or sum(len(x[2]) for x in cur)+len(w[2])>11): out.append(cur); cur=[]
        cur.append(w)
    out.append(cur); return out

CF=fB(84)
def caption(ch,t):
    L=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(L)
    texts=[w[2] for w in ch]; sp=24
    ws=[d.textlength(x,font=CF) for x in texts]; tot=sum(ws)+sp*(len(ws)-1)
    x=(W-tot)/2; y=990
    for w,wid in zip(ch,ws):
        active=w[0]<=t<w[1]+0.05 or (t>=w[1] and w is ch[-1])
        said=t>=w[0]
        col=(255,222,60) if active else (255,255,255) if said else (255,255,255,140)
        d.text((x,y),w[2],font=CF,fill=col,stroke_width=8,stroke_fill=(0,0,0,255))
        x+=wid+sp
    return L

def header():
    L=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(L)
    f=fB(50); t="이순신 · 12척의 기적"; tw=d.textlength(t,font=f)
    d.text(((W-tw)/2,250),t,font=f,fill=(255,214,120,240),stroke_width=3,stroke_fill=(0,0,0,220))
    return L
HD=header()
ff=subprocess.Popen(["ffmpeg","-y","-loglevel","error","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-c:v","libx264","-preset","medium","-crf","18","-pix_fmt","yuv420p","video2.mp4"],stdin=subprocess.PIPE)
embers=[[random.uniform(0,W),random.uniform(0,H),random.uniform(1.5,4.5),random.uniform(0.8,3)] for _ in range(80)]
for i,s in enumerate(sc):
    bg=make_bg(s,i); big=make_big(s); chs=chunks(WD[i]); n=nfr[i]; fx=s.get("fx")
    for f in range(n):
        t=f/FPS; p=f/max(1,n-1)
        z=1+0.06*p+(0.10*math.exp(-f/3.5) if i>0 else 0.02)
        cw,ch_=W*Z/z,H*Z/z; cx,cy=(BW-cw)/2,(BH-ch_)/2
        if fx=="shake" and f<18:
            a=(18-f)*1.6; cx+=random.uniform(-a,a); cy+=random.uniform(-a,a)
        cx=min(max(cx,0),BW-cw); cy=min(max(cy,0),BH-ch_)
        fr=bg.resize((W,H),Image.BILINEAR,box=(cx,cy,cx+cw,cy+ch_)).convert("RGBA")
        d=ImageDraw.Draw(fr,"RGBA")
        if s["bg"] in("fire","gold","dawn"):
            ec=(255,140,40) if s["bg"]=="fire" else (255,215,130)
            for e in embers:
                e[1]-=e[3]*2; e[0]+=math.sin(e[1]/60)*0.6
                if e[1]<0: e[1]=H; e[0]=random.uniform(0,W)
                d.ellipse([e[0]-e[2],e[1]-e[2],e[0]+e[2],e[1]+e[2]],fill=ec+(170,))
        # big keyword pops in
        sc_=1+0.25*math.exp(-f/2.5) if i>0 else 1
        if sc_>1.003:
            bw,bh=int(W*sc_),int(H*sc_); b=big.resize((bw,bh),Image.BILINEAR)
            ox,oy=(bw-W)//2,int(640*sc_-640); fr.alpha_composite(b.crop((ox,oy,ox+W,oy+H)))
        else: fr.alpha_composite(big)
        cur=None
        for c in chs:
            if t>=c[0][0]-0.05: cur=c
        if cur: fr.alpha_composite(caption(cur,t))
        fr.alpha_composite(HD)
        if fx in("flash","boom") and f<6 and i>0:
            fr=Image.blend(fr,Image.new("RGBA",(W,H),(255,255,255,255)),(1-f/6)*(0.85 if fx=="flash" else 0.45))
        ff.stdin.write(fr.convert("RGB").tobytes())
    print("scene",i,flush=True)
ff.stdin.close(); ff.wait()
