import math, numpy as np
from PIL import Image, ImageFilter, ImageDraw

def fbm(h,w,seed=0,octaves=6,base=4,persist=0.55,wrap_x=False):
    g=np.random.default_rng(seed); out=np.zeros((h,w)); amp=1; tot=0
    for o in range(octaves):
        k=base*2**o; gh=int(k*max(1,h/w))+1; gw=int(k*max(1,w/h))+1
        n=g.random((gh,gw)).astype(np.float32)
        if wrap_x: n[:,-1]=n[:,0]
        im=Image.fromarray(n,mode="F").resize((w,h),Image.BICUBIC)
        out+=np.asarray(im)*amp; tot+=amp; amp*=persist
    out/=tot; return (out-out.min())/(out.max()-out.min()+1e-9)

def gradient_map(v,stops):
    v=np.clip(v,0,1); xs=[s[0] for s in stops]; out=np.zeros(v.shape+(3,))
    for c in range(3): out[...,c]=np.interp(v,xs,[s[1][c] for s in stops])
    return out

def nebula(W,H,seed=1,palette=None,strength=1.0):
    palette=palette or [(0,(0,0,0)),(0.45,(8,6,25)),(0.62,(40,20,90)),(0.75,(90,40,140)),(0.86,(40,110,190)),(1,(230,200,255))]
    a=fbm(H//2,W//2,seed,7,3); b=fbm(H//2,W//2,seed+9,6,5)
    d=np.clip(a*0.8+b*0.45-0.2,0,1)**1.3
    col=gradient_map(d,palette)*strength
    dust=fbm(H//2,W//2,seed+3,6,6); col*= (0.55+0.45*dust[...,None])
    im=Image.fromarray(np.clip(col,0,255).astype(np.uint8)).resize((W,H),Image.BICUBIC).filter(ImageFilter.GaussianBlur(2))
    return np.asarray(im).astype(np.float32)

def stars(W,H,n=1800,seed=2,bright=40):
    g=np.random.default_rng(seed); acc=np.zeros((H,W,3),np.float32)
    xs=g.integers(0,W,n); ys=g.integers(0,H,n); b=g.random(n)**3*255
    tint=np.array([[1,1,1],[0.8,0.88,1],[1,0.9,0.75]])[g.integers(0,3,n)]
    acc[ys,xs]+=b[:,None]*tint
    glow=np.asarray(Image.fromarray(np.clip(acc,0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32)
    acc=acc+glow*2.2
    # a few bright stars with soft halo and spikes
    big=Image.new("RGB",(W,H)); d=ImageDraw.Draw(big)
    for _ in range(bright):
        x,y=g.uniform(0,W),g.uniform(0,H); s=g.uniform(1.5,3.5)
        d.ellipse([x-s,y-s,x+s,y+s],fill=(255,255,255))
    halo=np.asarray(big.filter(ImageFilter.GaussianBlur(6))).astype(np.float32)*1.6+np.asarray(big).astype(np.float32)
    return np.clip(acc+halo,0,255)

def star_sprite(size=400,col=(255,245,230)):
    y,x=np.mgrid[-size//2:size//2,-size//2:size//2].astype(np.float32)+0.5
    r=np.sqrt(x*x+y*y)/(size/2)
    core=np.exp(-r*r*900)+0.5*np.exp(-r*r*60)+0.15*np.exp(-r*8)
    spikes=(np.exp(-np.abs(x)/1.6)+np.exp(-np.abs(y)/1.6))*np.exp(-r*3.2)*0.7
    v=np.clip(core+spikes,0,1.5)
    return v[...,None]*np.array(col)[None,None,:]/255

class Planet:
    def __init__(self,kind,seed=5,tw=1024,th=512):
        self.kind=kind; lat=np.linspace(math.pi/2,-math.pi/2,th)[:,None]*np.ones((1,tw))
        e=fbm(th,tw,seed,7,3,wrap_x=True)
        if kind=="earth":
            sea=0.52; land=e>sea
            ocean=gradient_map(np.clip(e/sea,0,1),[(0,(4,18,60)),(0.8,(10,50,120)),(1,(30,100,160))])
            veg=fbm(th,tw,seed+1,6,4,wrap_x=True)
            ground=gradient_map(veg,[(0,(40,80,30)),(0.5,(70,100,45)),(0.75,(150,130,80)),(1,(190,170,120))])
            ground*=0.75+0.5*np.clip((e-sea)/0.4,0,1)[...,None]
            tex=np.where(land[...,None],ground,ocean)
            ice=np.abs(lat)>math.radians(68)+0.12*(e-0.5)
            tex[ice]=(235,240,245)
            self.tex=tex
            self.spec=(~land)&(~ice)
            region=fbm(th,tw,seed+7,6,6,wrap_x=True); pts=np.random.default_rng(seed+8).random((th,tw))
            c=((pts>0.972)*np.clip((region-0.5)*3,0,1)).astype(np.float32)
            c=np.asarray(Image.fromarray((c*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.7))).astype(np.float32)/255*2.2
            self.city=np.where(land&~ice,np.clip(c,0,1),0)*(np.abs(lat)<1.15)
            self.clouds=np.clip((fbm(th,tw,seed+3,7,4,0.6,wrap_x=True)-0.48)*2.4,0,1)
        self.tw,self.th=tw,th
    def render(self,r,rot,light=(-0.6,-0.35,0.72),night=False,cloud_rot=None):
        y,x=np.mgrid[-r:r,-r:r].astype(np.float32)+0.5; x/=r; y/=r; d2=x*x+y*y; m=d2<=1
        z=np.sqrt(np.clip(1-d2,0,1)); lon=np.arctan2(x,z)+rot; lat=np.arcsin(np.clip(-y,-1,1))
        u=((lon/(2*math.pi))%1*self.tw).astype(int)%self.tw; v=np.clip(((0.5-lat/math.pi)*self.th).astype(int),0,self.th-1)
        L=np.array(light)/np.linalg.norm(light); ndl=x*L[0]+y*L[1]+z*L[2]
        day=np.clip(ndl*1.2+0.08,0,1); col=self.tex[v,u]
        cr=rot*1.25 if cloud_rot is None else cloud_rot
        uc=((((np.arctan2(x,z)+cr)/(2*math.pi))%1)*self.tw).astype(int)%self.tw
        cl=self.clouds[v,uc][...,None]; col=col*(1-cl*0.9)+245*cl*0.9
        h=np.array([L[0],L[1],L[2]+1]); h/=np.linalg.norm(h); spec=np.clip(x*h[0]+y*h[1]+z*h[2],0,1)**40*self.spec[v,u]*(1-cl[...,0])
        out=col*(0.02+0.98*day[...,None])+spec[...,None]*180
        if night:
            lights=self.city[v,u]*(1-cl[...,0])*np.clip(-ndl*3,0,1)
            out+=lights[...,None]*np.array([255,190,110])*1.3
        rim=(1-z)**2.5; atm=np.clip(ndl+0.35,0,1)
        out+=rim[...,None]*atm[...,None]*np.array([90,150,255])*1.4
        a=m.astype(np.float32)
        # soft edge
        a=np.clip((1-np.sqrt(d2))*r*0.8,0,1)*a
        rgba=np.dstack([np.clip(out,0,255),a*255]).astype(np.uint8)
        im=Image.fromarray(rgba,"RGBA")
        # outer halo
        S=int(r*2.5); halo=Image.new("RGBA",(S,S),(0,0,0,0)); hd=ImageDraw.Draw(halo)
        off=(S-2*r)//2; hd.ellipse([off-r*0.04,off-r*0.04,off+2*r*1.02,off+2*r*1.02],fill=(80,140,255,90))
        halo=halo.filter(ImageFilter.GaussianBlur(r*0.08)); halo.alpha_composite(im,(off,off))
        return halo

def sun_sprite(r,t,seed=11):
    S=int(r*4); y,x=np.mgrid[-S//2:S//2,-S//2:S//2].astype(np.float32)+0.5; d=np.sqrt(x*x+y*y)/r
    gran=fbm(S//4,S//4,seed+int(t*2)%3,5,12); gran=np.asarray(Image.fromarray(gran.astype(np.float32),mode="F").resize((S,S),Image.BICUBIC))
    disk=(d<=1)*(1-0.55*(1-np.sqrt(np.clip(1-d*d,0,1))))*(0.85+0.3*gran)
    corona=np.exp(-np.clip(d-1,0,None)*3.2)*(d>1)*0.8+np.exp(-np.clip(d-1,0,None)*0.9)*(d>1)*0.25
    v=disk+corona
    mu=np.sqrt(np.clip(1-d*d,0,1)); inside=(d<=1).astype(np.float32); gr=0.88+0.22*gran
    R=255*inside+corona*255; G=(150+100*mu)*gr*inside+corona*150; B=(50+170*mu**2)*gr*inside+corona*50
    col=np.dstack([R,G,B]); a=np.clip(inside+np.clip(corona,0,1),0,1)*255
    return Image.fromarray(np.dstack([np.clip(col,0,255),a]).astype(np.uint8),"RGBA")

class Galaxy:
    def __init__(self,n=90000,seed=4):
        g=np.random.default_rng(seed); arms=2
        rr=g.gamma(2.0,0.24,n); rr=np.clip(rr,0,1.3); arm=g.integers(0,arms,n)
        th=np.log(rr+0.05)*2.2+arm*math.pi+g.normal(0,0.42,n)/(rr+0.4)
        self.r=rr; self.th=th; self.b=g.random(n)**2*0.6
        self.col=np.where((rr<0.22)[:,None],np.array([255,220,170]),np.where((g.random(n)<0.12)[:,None],np.array([255,120,170]),np.array([170,200,255])))
    def render(self,S,rot,tilt=0.42):
        x=self.r*np.cos(self.th+rot); y=self.r*np.sin(self.th+rot)*tilt
        px=((x/1.4)*S/2+S/2).astype(int); py=((y/1.4)*S/2+S/2).astype(int); ok=(px>=0)&(px<S)&(py>=0)&(py<S)
        acc=np.zeros((S,S,3),np.float32); np.add.at(acc,(py[ok],px[ok]),self.col[ok]*self.b[ok,None]*0.9)
        im=Image.fromarray(np.clip(acc,0,255).astype(np.uint8))
        g1=np.asarray(im.filter(ImageFilter.GaussianBlur(2))).astype(np.float32); g2=np.asarray(im.filter(ImageFilter.GaussianBlur(14))).astype(np.float32)
        yy,xx=np.mgrid[0:S,0:S]; core=np.exp(-(((xx-S/2)/(S*0.06))**2+((yy-S/2)/(S*0.06*tilt))**2))
        lin=acc*0.25+g1*0.9+g2*1.8+core[...,None]*np.array([255,225,180])*1.1
        out=255*(1-np.exp(-lin/255*1.6))
        a=np.clip(out.max(axis=2)*1.2,0,255)
        return Image.fromarray(np.dstack([np.clip(out,0,255),a]).astype(np.uint8),"RGBA")
