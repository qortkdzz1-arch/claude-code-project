import json, subprocess, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from gfx import *
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','tools')); from part import my_frames, out_name
W,H,FPS=1920,1080,15
P=240.0  # ambient loop period (s)
sc=json.load(open("script.json"))
# ---------------- timeline
def dur(k): return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f"tts/{k:03d}.mp3"]))
NL=sum(len(c["lines"]) for c in sc)
items=[]; chap=[]; t=8.0; k=0
for ci,c in enumerate(sc):
    chap.append(t-2.0 if ci else 0.0)
    for ln in c["lines"]:
        d=dur(k); items.append({"k":k,"start":t,"dur":d,"text":ln,"ch":ci})
        t+=d+5.0+6.0*(k/(NL-1)); k+=1
    t+=7.0
T_END=t+8.0  # narrated part ends; ambient loop starts at phase 0 here
json.dump({"items":items,"chap":chap,"t_end":T_END,"period":P},open("timeline.json","w"),ensure_ascii=False)
print("narrated seconds",round(T_END,1))
# ---------------- assets
BGW,BGH=2700,1600
BG=np.clip(nebula(BGW,BGH,seed=31)*1.05,0,255).astype(np.float32)
ST1=stars(BGW,BGH,5200,seed=8,bright=60).astype(np.float32)
ST2=stars(BGW,BGH,900,seed=9,bright=25).astype(np.float32)
NEB2=np.clip(nebula(BGW,BGH,seed=44,palette=[(0,(0,0,0)),(0.4,(10,5,20)),(0.58,(90,20,70)),(0.7,(200,60,120)),(0.82,(40,150,170)),(0.93,(250,200,170)),(1,(255,250,240))],strength=1.25),0,255).astype(np.float32)
BODIES={"moon":Body("moon"),"mars":Body("mars"),"jupiter":Body("jupiter"),"titan":Body("titan"),"enceladus":Body("enceladus"),"pluto":Body("pluto")}
EARTH=Planet("earth",seed=5,tw=4096,th=2048); DISK=Disk(); STAR=star_sprite(500)
rng=np.random.default_rng(3)
OORT=np.stack([rng.normal(size=7000) for _ in range(3)],1); OORT/=np.linalg.norm(OORT,axis=1,keepdims=True); OORT*=rng.uniform(0.85,1.15,(7000,1))
YSTARS=[(rng.uniform(300,1700),rng.uniform(200,850),rng.uniform(0,6.28),rng.uniform(0.5,1.2)) for _ in range(9)]
CMB=fbm(540,1080,seed=77,octaves=7,base=8,persist=0.65)
CMB=gradient_map(CMB,[(0,(20,40,140)),(0.35,(40,140,220)),(0.5,(220,220,120)),(0.65,(240,140,40)),(1,(200,40,30))])
yy,xx=np.mgrid[0:540,0:1080]; ell=(((xx-540)/540)**2+((yy-270)/270)**2)<=1
CMB_IMG=Image.fromarray(np.dstack([CMB,ell*255]).astype(np.uint8),"RGBA").filter(ImageFilter.GaussianBlur(1.5))
def crop(arr,ox,oy):
    ox=int(min(max(ox,0),BGW-W)); oy=int(min(max(oy,0),BGH-H)); return arr[oy:oy+H,ox:ox+W]
def amb(tau):
    ph=2*math.pi*(tau%P)/P; ox=(BGW-W)/2+330*math.cos(ph); oy=(BGH-H)/2+230*math.sin(ph)
    tw=0.8+0.2*math.sin(ph*24)
    return crop(BG,ox,oy)+crop(ST1,ox,oy)+crop(ST2,ox,oy)*tw
KF={}
def keyed(name,t,step,fn):
    i=math.floor(t/step); f=t/step-i; out=[]
    for j in (i,i+1):
        key=(name,j)
        if key not in KF: KF[key]=fn(j*step)
        out.append(KF[key])
    for key in [k for k in KF if k[0]==name and k[1]<i-1]: del KF[key]
    return Image.blend(out[0],out[1],f) if f>0.001 else out[0]
def put(img,spr,cx,cy):
    x,y=int(cx-spr.width/2),int(cy-spr.height/2)
    if x>=0 and y>=0 and x+spr.width<=W and y+spr.height<=H: img.alpha_composite(spr,(x,y))
    else:
        L=Image.new("RGBA",(W,H),(0,0,0,0)); L.paste(spr,(x,y),spr); img.alpha_composite(L)
def add_star(arr,cx,cy,g,size_spr=STAR):
    h,w=size_spr.shape[:2]; x0,y0=int(cx-w/2),int(cy-h/2); xa,ya,xb,yb=max(0,x0),max(0,y0),min(W,x0+w),min(H,y0+h)
    if xa<xb and ya<yb: arr[ya:yb,xa:xb]+=size_spr[ya-y0:yb-y0,xa-x0:xb-x0]*255*g
def vis(ci,tl,tg):
    v=sc[ci]["vis"]
    if v=="calm": return Image.fromarray(np.clip(amb(tg-T_END),0,255).astype(np.uint8)).convert("RGBA")
    ox,oy=200+ci*160,120+(ci*97)%300; ox+=tl*3.5; oy+=tl*1.2
    if v=="nebula": base=crop(NEB2,ox,oy)+crop(ST1,ox,oy)
    else: base=crop(BG,ox,oy)+crop(ST1,ox,oy)+crop(ST2,ox,oy)
    if v=="nebula":
        for (x,y,p0,s) in YSTARS: add_star(base,x,y,0.6+0.4*math.sin(tl*0.5*s+p0))
    if v=="oort": add_star(base,960,540,1.4)
    img=Image.fromarray(np.clip(base,0,255).astype(np.uint8)).convert("RGBA")
    if v=="iss": put(img,keyed("iss",tl,2.0,lambda tt:EARTH.render(1050,0.3+tt*0.004,light=(-0.75,-0.55,0.4))),960,1080+620)
    elif v in BODIES:
        r={"moon":360,"mars":360,"jupiter":400,"titan":330,"enceladus":300,"pluto":340}[v]
        r0={"jupiter":3.2,"pluto":0.1}.get(v,0.5); sp={"jupiter":0.012}.get(v,0.006)
        put(img,keyed(v,tl,1.0,lambda tt:BODIES[v].render(r,r0+tt*sp)),1280,520)
        if v=="enceladus":
            d=ImageDraw.Draw(img,"RGBA"); g=np.random.default_rng(int(tl*FPS))
            for _ in range(260):
                q=((tl*0.08+g.random())%1); x=1280+g.normal(0,22+q*120); y=520+300+q*330
                d.ellipse([x-1.6,y-1.6,x+1.6,y+1.6],fill=(220,235,255,int(200*(1-q))))
    elif v=="oort":
        a=tl*0.01; R=np.array([[math.cos(a),0,math.sin(a)],[0,1,0],[-math.sin(a),0,math.cos(a)]]); p=OORT@R.T
        z=p[:,2]+3.2; px=(960+p[:,0]/z*1500).astype(int); py=(540+p[:,1]/z*1500).astype(int); ok=(px>=0)&(px<W)&(py>=0)&(py<H)
        acc=np.zeros((H,W),np.float32); val=(1.3-p[ok,2]*0.4)*90
        for dx in (-1,0,1):
            for dy in (-1,0,1): np.add.at(acc,(np.clip(py[ok]+dy,0,H-1),np.clip(px[ok]+dx,0,W-1)),val*(1 if dx==0 and dy==0 else 0.45))
        acc=np.asarray(Image.fromarray(np.clip(acc,0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))).astype(np.float32)
        arr=np.asarray(img).astype(np.float32); arr[...,:3]+=acc[...,None]*np.array([0.75,0.85,1.0]); img=Image.fromarray(np.clip(arr,0,255).astype(np.uint8))
    elif v=="blackhole": put(img,keyed("bh",tl,0.5,lambda tt:DISK.render(1800,tt*0.35)),1060,520)
    elif v=="cmb":
        a=0.22+0.18*smooth(tl/20); r,g,b,al=CMB_IMG.split(); put(img,Image.merge("RGBA",(r,g,b,al.point(lambda x:int(x*a)))),960,500)
    return img
def smooth(x): x=min(max(x,0),1); return x*x*(3-2*x)
# ---------------- text
FS=ImageFont.truetype("/usr/share/fonts/truetype/nanum/NanumSquareR.ttf",44); FC=ImageFont.truetype("/usr/share/fonts/truetype/nanum/NanumSquareB.ttf",38)
def txtimg(text,font,fill,stroke=2):
    d=ImageDraw.Draw(Image.new("RGBA",(1,1))); tw=d.textlength(text,font=font)
    im=Image.new("RGBA",(int(tw)+40,font.size+40),(0,0,0,0)); ImageDraw.Draw(im).text((20,14),text,font=font,fill=fill,stroke_width=stroke,stroke_fill=(0,0,0,170)); return im
SUB=[txtimg(it["text"],FS,(232,234,245,255)) for it in items]
CT=[txtimg(f"{i+1:02d} · {c['ch']}",FC,(200,210,240,210),1) for i,c in enumerate(sc)]
GRAD=Image.new("RGBA",(W,H),(0,0,0,0)); _gd=ImageDraw.Draw(GRAD)
for _y in range(H-300,H): _gd.line([(0,_y),(W,_y)],fill=(0,0,8,int(170*((_y-(H-300))/300)**1.5)))
def fa(im,a):
    if a>=0.999: return im
    r,g,b,al=im.split(); return Image.merge("RGBA",(r,g,b,al.point(lambda v:int(v*a))))
def enc(path):
    path=out_name(path)
    return subprocess.Popen(["ffmpeg","-y","-loglevel","error","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-c:v","libx264","-preset","medium","-crf","25","-g","150","-pix_fmt","yuv420p",path],stdin=subprocess.PIPE)
PREV=[float(x) for x in os.environ.get("PREVIEW","").split()]
mode=sys.argv[1] if len(sys.argv)>1 else "narrated"
if mode=="narrated":
    ff=None if PREV else enc("narrated.mp4"); frames=[int(x*FPS) for x in PREV] or my_frames(int(T_END*FPS))
    for f in frames:
        t=f/FPS; ci=max(i for i,c in enumerate(chap) if c<=t)
        img=vis(ci,t-chap[ci],t)
        if ci+1<len(chap) and t>chap[ci+1]-2.5:
            pass
        if ci>0 and t<chap[ci]+2.5:
            a=smooth((t-chap[ci]+2.5)/5.0); img=Image.blend(vis(ci-1,t-chap[ci-1],t),img,a)
        img.alpha_composite(GRAD)
        for i,it in enumerate(items):
            if it["start"]-1<=t<=it["start"]+it["dur"]+1.8:
                a=smooth((t-it["start"]+1)/0.9)*(1-smooth((t-it["start"]-it["dur"]-0.4)/1.4)); s=SUB[i]; img.alpha_composite(fa(s,a),((W-s.width)//2,H-150))
        for i,c0 in enumerate(chap):
            if c0+1<=t<=c0+9:
                a=smooth((t-c0-1)/1.5)*(1-smooth((t-c0-6)/3)); img.alpha_composite(fa(CT[i],a),(80,70))
        out=img.convert("RGB")
        if t<4: out=Image.eval(out,lambda v,m=smooth(t/4):int(v*m))
        if PREV: out.save(f"/tmp/claude-0/s/826079660330/scratchpad/h_{int(t)}.png"); continue
        ff.stdin.write(out.tobytes())
        if f%(FPS*60)==0: print("min",int(t/60),flush=True)
    if ff: ff.stdin.close(); ff.wait()
else:
    ff=enc("ambient_loop.mp4")
    for f in my_frames(int(P*FPS)):
        ff.stdin.write(Image.fromarray(np.clip(amb(f/FPS),0,255).astype(np.uint8)).tobytes())
    ff.stdin.close(); ff.wait(); print("ambient done")
