import json, subprocess, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
W,H,FPS=1920,1080,24
INTRO,LGAP,CGAP,OUTRO=6.0,4.0,8.0,180.0
rng=np.random.default_rng(7); R=random.Random(7)
sc=json.load(open("script.json"))
# ---- timeline
items=[];t=INTRO;k=0;chap=[]
for ci,c in enumerate(sc):
    cs=t
    for ln in c["lines"]:
        d=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f"tts/{k:03d}.mp3"]))
        items.append({"k":k,"start":t,"dur":d,"text":ln,"ch":ci}); t+=d+LGAP; k+=1
    t+=CGAP-LGAP; chap.append((cs,t))
END=t+OUTRO; json.dump({"items":items,"end":END},open("timeline.json","w"),ensure_ascii=False)
NF=int(END*FPS); print("total sec",END)
# ---- layers
BW,BH=2600,1500
def starlayer(n,smin,smax,bmin,bmax,blur):
    im=Image.new("RGB",(BW,BH)); d=ImageDraw.Draw(im)
    for _ in range(n):
        x,y=R.uniform(0,BW),R.uniform(0,BH); s=R.uniform(smin,smax); b=int(R.uniform(bmin,bmax))
        tint=R.choice([(1,1,1),(0.85,0.9,1),(1,0.92,0.8)])
        d.ellipse([x-s,y-s,x+s,y+s],fill=tuple(int(b*c) for c in tint))
    return im.filter(ImageFilter.GaussianBlur(blur)) if blur else im
S1=starlayer(2600,0.4,0.9,60,170,0); S2=starlayer(700,0.8,1.6,120,230,0.6); S3=starlayer(120,1.6,2.6,200,255,1.2)
def nebula():
    a=np.zeros((BH//10,BW//10,3))
    for col in [(40,20,80),(10,40,90),(70,20,60),(10,60,80)]:
        n=rng.random((BH//380+2,BW//380+2)); n=np.array(Image.fromarray((n*255).astype(np.uint8)).resize((BW//10,BH//10),Image.BICUBIC))/255
        a+=np.array(col)[None,None,:]*(n[...,None]**4)*0.75
    im=Image.fromarray(np.clip(a,0,255).astype(np.uint8)).resize((BW,BH),Image.BICUBIC).filter(ImageFilter.GaussianBlur(60))
    return im
NEB=nebula()
def milkyband():
    im=Image.new("RGB",(BW,BH)); d=ImageDraw.Draw(im)
    for _ in range(9000):
        x=R.uniform(0,BW); yc=BH*0.55-(x-BW/2)*0.35; y=R.gauss(yc,120); s=R.uniform(0.4,1.3); b=int(R.uniform(80,220))
        d.ellipse([x-s,y-s,x+s,y+s],fill=(b,b,int(b*0.95)))
    glow=Image.new("RGB",(BW,BH)); g=ImageDraw.Draw(glow)
    for x in range(0,BW,40):
        yc=BH*0.55-(x-BW/2)*0.35; g.ellipse([x-160,yc-140,x+160,yc+140],fill=(60,50,70))
    return ImageChops.add(im,glow.filter(ImageFilter.GaussianBlur(80)))
MW=milkyband()
# ---- planets (shaded spheres)
def sphere(r,base,bands=None,craters=False,clouds=False,seed=0):
    g=np.random.default_rng(seed); N=2*r
    y,x=np.mgrid[-r:r,-r:r]+0.5; d2=(x*x+y*y)/(r*r); m=d2<=1
    z=np.sqrt(np.clip(1-d2,0,1)); light=np.clip(-0.55*x/r-0.45*y/r+0.7*z,0,1)**0.9
    col=np.ones((N,N,3))*np.array(base)
    if bands:
        for i,(c,w) in enumerate(bands):
            mask=(np.sin(y/r*w*math.pi+i)*0.5+0.5)**4
            col=col*(1-mask[...,None]*0.5)+np.array(c)*mask[...,None]*0.5
    if clouds:
        n=g.random((r//45+2,r//45+2)); n=np.array(Image.fromarray((n*255).astype(np.uint8)).resize((N,N),Image.BICUBIC))/255
        cm=np.clip((n-0.6)*2.2,0,1)*0.85; col=col*(1-cm[...,None])+255*cm[...,None]*0.95
        land=np.clip((np.array(Image.fromarray((g.random((r//60+2,r//60+2))*255).astype(np.uint8)).resize((N,N),Image.BICUBIC))/255-0.6)*4,0,1)
        col=col*(1-land[...,None]*0.7)+np.array((60,110,60))*land[...,None]*0.7
    if craters:
        im=Image.fromarray(col.astype(np.uint8)); dd=ImageDraw.Draw(im,"RGBA")
        for _ in range(60):
            cx,cy=g.uniform(0,N),g.uniform(0,N); s=g.uniform(3,r*0.18)
            dd.ellipse([cx-s,cy-s,cx+s,cy+s],fill=(110,110,115,60))
        col=np.array(im).astype(float)
    rgb=col*(0.06+0.94*light[...,None])
    atm=np.clip((d2-0.85)/0.15,0,1)**2
    rgba=np.dstack([np.clip(rgb,0,255),(m*255).astype(float)])
    im=Image.fromarray(rgba.astype(np.uint8),"RGBA").filter(ImageFilter.GaussianBlur(0.8))
    return im
def with_glow(p,color,spread):
    w,h=p.size; P=Image.new("RGBA",(w+spread*2,h+spread*2),(0,0,0,0))
    a=p.split()[3]; g=Image.new("RGBA",p.size,color+(0,)); g.putalpha(a.point(lambda v:v*0.6))
    G=Image.new("RGBA",P.size,(0,0,0,0)); G.paste(g,(spread,spread)); G=G.filter(ImageFilter.GaussianBlur(spread/2.5))
    G.alpha_composite(p,(spread,spread)); return G
def saturn(r):
    body=sphere(r,(210,180,130),bands=[((170,140,95),7),((230,205,160),11)],seed=3)
    S=int(r*2.6); C=Image.new("RGBA",(2*S,2*S),(0,0,0,0))
    ring=Image.new("RGBA",(2*S,2*S),(0,0,0,0)); d=ImageDraw.Draw(ring)
    for i,rr in enumerate(np.linspace(r*1.25,r*2.4,40)):
        a=int(120+60*math.sin(i*1.3)) if not (r*1.9<rr<r*1.98) else 10
        d.ellipse([S-rr,S-rr*0.28,S+rr,S+rr*0.28],outline=(215,195,155,a),width=max(2,int(r*0.03)))
    ring=ring.rotate(-14,resample=Image.BICUBIC)
    back=ring.copy(); back_cut=Image.new("L",back.size,0); ImageDraw.Draw(back_cut).rectangle([0,0,2*S,S],fill=255); back.putalpha(ImageChops.multiply(back.split()[3],back_cut))
    front=ring.copy(); fc=Image.new("L",front.size,0); ImageDraw.Draw(fc).rectangle([0,S,2*S,2*S],fill=255); front.putalpha(ImageChops.multiply(front.split()[3],fc))
    C.alpha_composite(back); C.alpha_composite(body.rotate(-14,resample=Image.BICUBIC),(S-r,S-r)); C.alpha_composite(front)
    return C
def voyager():
    C=Image.new("RGBA",(900,600),(0,0,0,0)); d=ImageDraw.Draw(C)
    cx,cy=560,300
    d.ellipse([cx-70,cy-70,cx+70,cy+70],outline=(200,200,205,255),width=6)
    d.pieslice([cx-70,cy-70,cx+70,cy+70],90,270,fill=(170,170,175,255))
    d.ellipse([cx-62,cy-62,cx+62,cy+62],fill=(185,185,190,255))
    d.rectangle([cx-6,cy+60,cx+6,cy+130],fill=(150,150,150,255)); d.rectangle([cx-30,cy+120,cx+30,cy+160],fill=(120,110,90,255))
    d.line([cx+30,cy+140,cx+300,cy+180],fill=(160,160,160,255),width=4); d.line([cx-30,cy+140,cx-200,cy+230],fill=(160,160,160,255),width=4)
    d.line([cx,cy-70,cx+10,cy-160],fill=(200,200,200,255),width=3)
    # pale blue dot far left
    d.ellipse([118,318,126,326],fill=(140,180,255,255))
    return C
P=[with_glow(sphere(300,(40,90,200),clouds=True,seed=1),(90,150,255),60),
   with_glow(sphere(230,(175,175,180),craters=True,seed=2),(200,200,210),40),
   saturn(210),
   with_glow(sphere(240,(50,90,210),bands=[((70,120,230),5)],seed=4),(80,120,255),60),
   voyager(), None, None]
POS=[(0.68,0.52),(0.70,0.45),(0.66,0.48),(0.70,0.50),(0.60,0.50),None,None]
# ---- subtitles
FONT=ImageFont.truetype("/usr/share/fonts/truetype/nanum/NanumSquareR.ttf",46)
def subimg(text):
    d=ImageDraw.Draw(Image.new("RGBA",(1,1))); tw=d.textlength(text,font=FONT)
    im=Image.new("RGBA",(int(tw)+40,90),(0,0,0,0)); dd=ImageDraw.Draw(im)
    dd.text((20,14),text,font=FONT,fill=(235,235,245,255),stroke_width=2,stroke_fill=(0,0,0,160))
    return im
SUB=[subimg(it["text"]) for it in items]
CF=ImageFont.truetype("/usr/share/fonts/truetype/nanum/NanumSquareB.ttf",40)
def fade_alpha(im,a):
    if a>=0.999: return im
    r,g,b,al=im.split(); return Image.merge("RGBA",(r,g,b,al.point(lambda v:int(v*a))))
def smooth(x): x=min(max(x,0),1); return x*x*(3-2*x)
import os
PREV=[float(x) for x in os.environ.get('PREVIEW','').split()]
ff=None if PREV else subprocess.Popen(["ffmpeg","-y","-loglevel","error","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-c:v","libx264","-preset","medium","-crf","22","-tune","film","-pix_fmt","yuv420p","video.mp4"],stdin=subprocess.PIPE)
planet_cache={}
for f in ([int(x*FPS) for x in PREV] or range(NF)):
    t=f/FPS
    def crop(img,vx,vy,ox=0,oy=0):
        x=(ox+vx*t)%(BW-W); y=(oy+vy*t)%(BH-H); return img.crop((int(x),int(y),int(x)+W,int(y)+H))
    fr=crop(NEB,4,1.5,100,100)
    # chapter weights
    w=[0]*len(sc)
    for ci,(a,b) in enumerate(chap):
        w[ci]=smooth((t-a+3)/6)*(1-smooth((t-b+3)/6)) if ci<len(sc)-1 else smooth((t-a+3)/6)
    mwv=max(w[5],w[6]*0.6) if t<chap[-1][1] else 0.6*max(0,1-(t-chap[-1][1])/60)
    if mwv>0.01: fr=ImageChops.add(fr,Image.eval(crop(MW,6,0,300,0),lambda v,m=mwv:int(v*m)))
    tw=0.85+0.15*math.sin(t*0.7)
    fr=ImageChops.add(fr,crop(S1,3,1,0,0)); fr=ImageChops.add(fr,Image.eval(crop(S2,6,2,500,200),lambda v:int(v*tw)))
    fr=ImageChops.add(fr,crop(S3,10,3,900,300))
    # global outro dim
    od=1-0.55*smooth((t-(END-OUTRO))/OUTRO)
    fr=fr.convert("RGBA")
    for ci,wt in enumerate(w):
        if wt<0.01 or P[ci] is None: continue
        p=P[ci]; px,py=POS[ci]; drift=(t-chap[ci][0])
        x=int(W*px-p.width/2-drift*3); y=int(H*py-p.height/2+math.sin(t*0.2)*6)
        fr.alpha_composite(fade_alpha(p,wt),(max(-p.width,min(W,x)),y)) if 0 else None
        tmp=Image.new("RGBA",(W,H),(0,0,0,0)); tmp.paste(fade_alpha(p,wt),(x,y),fade_alpha(p,wt)); fr.alpha_composite(tmp)
    for i,it in enumerate(items):
        if it["start"]-1<=t<=it["start"]+it["dur"]+1.5:
            a=smooth((t-it["start"]+1)/1.0)*(1-smooth((t-it["start"]-it["dur"]-0.3)/1.2))
            s=SUB[i]; fr.alpha_composite(fade_alpha(s,a),((W-s.width)//2,H-170))
    # chapter title
    for ci,(a,b) in enumerate(chap):
        if a-1<=t<=a+6:
            al=smooth((t-a+1)/1.5)*(1-smooth((t-a-3.5)/2))
            tim=Image.new("RGBA",(500,70),(0,0,0,0)); dd=ImageDraw.Draw(tim); txt=f"{ci+1:02d} · {sc[ci]['ch']}"
            dd.text((0,10),txt,font=CF,fill=(200,210,240,200)); fr.alpha_composite(fade_alpha(tim,al),(90,80))
    vin=smooth(t/5)*od
    out=fr.convert("RGB")
    if vin<0.999: out=Image.eval(out,lambda v,m=vin:int(v*m))
    if PREV: out.save(f'/tmp/claude-0/s/826079660330/scratchpad/sp_{int(t)}.png'); continue
    ff.stdin.write(out.tobytes())
    if f%(FPS*60)==0: print("min",int(t/60),flush=True)
if ff: ff.stdin.close(); ff.wait()
