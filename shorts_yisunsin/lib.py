import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W,H=1080,1920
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

