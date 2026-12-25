import json, subprocess, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W,H,FPS=1080,1920,30
KIDX=int(open("kidx.txt").read())
F="/usr/share/fonts/truetype/nanum/"
fB=lambda s: ImageFont.truetype(F+"NanumSquareB.ttf", s)
fG=lambda s: ImageFont.truetype(F+"NanumGothicBold.ttf", s)
fM=lambda s: ImageFont.truetype("/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc", s, index=KIDX)
sc=json.load(open("script.json"))
dur=[float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f"tts_{i:02d}.mp3"])) for i in range(len(sc))]
GAP=0.4
Z=1.1; BW,BH=int(W*Z),int(H*Z)

def vgrad(top,bot,w=BW,h=BH):
    t=np.linspace(0,1,h)[:,None,None]
    a=np.array(top)[None,None,:]*(1-t)+np.array(bot)[None,None,:]*t
    return np.repeat(a,w,axis=1)

def radial(arr,cx,cy,r,col,strength):
    h,w,_=arr.shape
    y,x=np.ogrid[:h,:w]
    d=np.sqrt((x-cx)**2+(y-cy)**2)/r
    m=np.clip(1-d,0,1)**2*strength
    return arr*(1-m[...,None])+np.array(col)[None,None,:]*m[...,None]

def vignette(arr):
    h,w,_=arr.shape
    y,x=np.ogrid[:h,:w]
    d=np.sqrt(((x-w/2)/(w/2))**2+((y-h/2)/(h/2))**2)
    return arr*np.clip(1.15-0.55*d,0.25,1)[...,None]

def ship(d,x,y,s,col,enemy=False):
    if enemy:
        d.polygon([(x-22*s,y),(x+22*s,y),(x+14*s,y+8*s),(x-14*s,y+8*s)],fill=col)
        d.rectangle([x-1.5*s,y-26*s,x+1.5*s,y],fill=col)
        d.polygon([(x+2*s,y-24*s),(x+16*s,y-14*s),(x+2*s,y-6*s)],fill=col)
        return
    d.polygon([(x-60*s,y-6*s),(x+60*s,y-6*s),(x+44*s,y+18*s),(x-44*s,y+18*s)],fill=col)
    d.rectangle([x-40*s,y-30*s,x+40*s,y-6*s],fill=col)
    d.polygon([(x-48*s,y-30*s),(x+48*s,y-30*s),(x+36*s,y-42*s),(x-36*s,y-42*s)],fill=col)
    for mx in (-14,16):
        d.rectangle([x+(mx-2)*s,y-120*s,x+(mx+2)*s,y-42*s],fill=col)
        d.polygon([(x+(mx+3)*s,y-116*s),(x+(mx+34)*s,y-100*s),(x+(mx+34)*s,y-56*s),(x+(mx+3)*s,y-50*s)],fill=col)

def waves(d,y0,col,rng):
    for k in range(26):
        y=y0+k*k*1.3+k*8
        for _ in range(int(6+k*0.6)):
            x=rng.uniform(-50,BW); L=rng.uniform(40,160)*(1+k*0.05)
            d.line([(x,y),(x+L,y)],fill=col,width=max(1,int(1+k*0.12)))

def make_bg(s,i):
    rng=random.Random(i*7)
    kind=s["bg"]; hz=int(BH*0.62)
    if kind=="dark":
        a=vgrad((6,10,22),(2,3,8)); a=radial(a,BW/2,BH*0.42,BW*0.8,(30,40,70),0.6)
    elif kind=="fire":
        a=vgrad((10,4,4),(60,14,6)); a=radial(a,BW/2,BH*0.85,BW*1.0,(230,90,20),0.75)
    elif kind=="gold":
        a=vgrad((8,6,4),(4,3,2)); a=radial(a,BW/2,BH*0.42,BW*0.75,(150,105,35),0.7)
    elif kind=="sea":
        a=vgrad((4,8,20),(14,28,52),BW,hz); b=vgrad((10,22,40),(2,5,12),BW,BH-hz)
        a=np.concatenate([a,b]); a=radial(a,BW*0.72,BH*0.2,BW*0.35,(200,210,230),0.35)
    elif kind=="dawn":
        a=vgrad((20,30,60),(240,140,60),BW,hz); b=vgrad((120,70,40),(10,12,24),BW,BH-hz)
        a=np.concatenate([a,b]); a=radial(a,BW/2,hz,BW*0.6,(255,200,110),0.7)
    img=Image.fromarray(np.clip(vignette(a),0,255).astype(np.uint8))
    d=ImageDraw.Draw(img,"RGBA")
    if kind=="sea":
        d.ellipse([BW*0.72-55,BH*0.2-55,BW*0.72+55,BH*0.2+55],fill=(225,228,235,255))
        waves(d,hz+6,(120,150,190,70),rng)
    if kind=="dawn":
        d.ellipse([BW/2-110,hz-110,BW/2+110,hz+110],fill=(255,215,140,255))
        d.rectangle([0,hz,BW,BH],fill=(0,0,0,0))
        img2=Image.fromarray(np.clip(vignette(np.concatenate([vgrad((20,30,60),(240,140,60),BW,hz),vgrad((120,70,40),(10,12,24),BW,BH-hz)])),0,255).astype(np.uint8))
        waves(d,hz+6,(255,190,120,80),rng)
    if kind=="fire":
        for _ in range(9):
            x=rng.uniform(0,BW); ship(d,x,BH*0.8+rng.uniform(-40,60),rng.uniform(0.6,1.1),(20,6,4,230))
    n=s.get("ships",0)
    if n:
        colr=(4,6,12,245) if kind!="gold" else (200,150,60,255)
        if kind=="gold":
            for k in range(n):
                ship(d,BW/2+(k-(n-1)/2)*82,BH*0.66,0.55,colr)
        else:
            cols=min(n,6); rows=math.ceil(n/cols)
            for k in range(n):
                r,c=divmod(k,cols); cn=min(cols,n-r*cols)
                x=BW/2+(c-(cn-1)/2)*165+(40 if r%2 else 0); y=hz+70+r*95
                ship(d,x,y,0.62+r*0.12,colr)
    if s.get("enemy"):
        for k in range(133):
            x=rng.uniform(40,BW-40); y=hz-6+rng.uniform(-6,30)
            ship(d,x,y,0.55,(140,20,20,220),True)
    return img

def wrap(text,font,maxw,d):
    words=text.split(); lines=[]; cur=""
    for w in words:
        t=(cur+" "+w).strip()
        if d.textlength(t,font=font)<=maxw: cur=t
        else: lines.append(cur); cur=w
    lines.append(cur); return lines

def make_text(s,i):
    L=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(L)
    big=s["big"]; kind=s["bg"]
    font=fM(150) if any('\u4e00'<=ch<='\u9fff' for ch in big) else fB(130 if len(max(big.split("\n"),key=len))<=6 else 96)
    col=(255,214,120) if kind=="gold" else (255,255,255)
    lines=big.split("\n"); lh=font.size*1.22; y0=H*0.36-lh*len(lines)/2
    sh=Image.new("RGBA",(W,H),(0,0,0,0)); sd=ImageDraw.Draw(sh)
    for k,ln in enumerate(lines):
        tw=d.textlength(ln,font=font); x=(W-tw)/2; y=y0+k*lh
        sd.text((x,y+6),ln,font=font,fill=(0,0,0,220))
        d.text((x,y),ln,font=font,fill=col,stroke_width=3,stroke_fill=(0,0,0,255))
    sh=sh.filter(ImageFilter.GaussianBlur(10)); sh.alpha_composite(L); L=sh
    d=ImageDraw.Draw(L)
    sf=fG(54); sl=wrap(s["say"],sf,900,d); sy=H*0.80
    for k,ln in enumerate(sl):
        tw=d.textlength(ln,font=sf); y=sy+k*76
        d.rounded_rectangle([(W-tw)/2-22,y-10,(W+tw)/2+22,y+66],18,fill=(0,0,0,150))
        d.text(((W-tw)/2,y),ln,font=sf,fill=(255,236,180) if k==len(sl)-1 and i==len(sc)-1 else (255,255,255))
    return L

def header():
    L=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(L)
    f=fB(46); t="이순신 · 12척의 기적"; tw=d.textlength(t,font=f)
    d.text(((W-tw)/2,170),t,font=f,fill=(255,214,120,235),stroke_width=2,stroke_fill=(0,0,0,200))
    d.line([(W/2-120,240),(W/2+120,240)],fill=(255,214,120,180),width=3)
    return L
HD=header()
ff=subprocess.Popen(["ffmpeg","-y","-loglevel","error","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-c:v","libx264","-preset","medium","-crf","19","-pix_fmt","yuv420p","video.mp4"],stdin=subprocess.PIPE)
embers=[[random.uniform(0,W),random.uniform(0,H),random.uniform(1,4),random.uniform(0.5,2.5)] for _ in range(70)]
for i,s in enumerate(sc):
    bg=make_bg(s,i); tx=make_text(s,i)
    n=int(round((dur[i]+GAP)*FPS))
    for f in range(n):
        p=f/max(1,n-1); z=1+0.08*p if i%2==0 else 1.08-0.08*p
        cw,ch=W*Z/z,H*Z/z; cx,cy=(BW-cw)/2,(BH-ch)/2
        fr=bg.resize((W,H),Image.BILINEAR,box=(cx,cy,cx+cw,cy+ch)).convert("RGBA")
        d=ImageDraw.Draw(fr,"RGBA")
        if s["bg"] in("fire","gold","dawn"):
            ec=(255,140,40) if s["bg"]=="fire" else (255,215,130)
            for e in embers:
                e[1]-=e[3]*2; e[0]+=math.sin(e[1]/60)*0.6
                if e[1]<0: e[1]=H; e[0]=random.uniform(0,W)
                d.ellipse([e[0]-e[2],e[1]-e[2],e[0]+e[2],e[1]+e[2]],fill=ec+(170,))
        a=min(1,f/9); off=int((1-a)*40)
        t=tx if a>=1 else Image.fromarray((np.array(tx)*np.array([1,1,1,a])).astype(np.uint8))
        fr.alpha_composite(t,(0,off)); fr.alpha_composite(HD)
        if f<5: fr=Image.blend(Image.new("RGBA",(W,H),(0,0,0,255)),fr,f/5)
        ff.stdin.write(fr.convert("RGB").tobytes())
    print("scene",i,"done",flush=True)
ff.stdin.close(); ff.wait()
json.dump({"dur":dur,"gap":GAP},open("timing.json","w"))
