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

# ---------- extra bodies for the 1-hour sleep video ----------
def _eq(th,tw):
    lat=np.linspace(math.pi/2,-math.pi/2,th)[:,None]*np.ones((1,tw)); lon=np.linspace(0,2*math.pi,tw)[None,:]*np.ones((th,1))
    return lat,lon
class Body(Planet):
    def __init__(self,kind,seed=7,tw=1024,th=512):
        self.kind=kind; self.tw,self.th=tw,th; lat,lon=_eq(th,tw); g=np.random.default_rng(seed)
        e=fbm(th,tw,seed,7,3,wrap_x=True); self.spec=np.zeros((th,tw),bool); self.city=np.zeros((th,tw)); self.clouds=np.zeros((th,tw))
        self.atm=(90,150,255); self.atm_k=1.0
        if kind=="moon":
            tex=gradient_map(e,[(0,(70,70,74)),(0.5,(130,130,134)),(1,(190,190,192))])
            im=Image.fromarray(tex.astype(np.uint8)); d=ImageDraw.Draw(im,"RGBA")
            for _ in range(180):
                x,y=g.uniform(0,tw),g.uniform(th*0.08,th*0.92); s=g.uniform(1.5,14)**1.05; sx=s/max(0.25,math.cos((0.5-y/th)*math.pi))
                d.ellipse([x-sx,y-s,x+sx,y+s],fill=(55,55,58,45))
            im=im.filter(ImageFilter.GaussianBlur(1.2))
            mare=np.clip((fbm(th,tw,seed+2,5,2,wrap_x=True)-0.55)*3,0,1)
            self.tex=np.asarray(im).astype(float)*(1-0.35*mare[...,None]); self.atm_k=0.12; self.atm=(200,200,210)
        elif kind=="mars":
            tex=gradient_map(e,[(0,(90,35,20)),(0.45,(160,70,35)),(0.7,(200,110,60)),(1,(225,160,110))])
            dark=np.clip((fbm(th,tw,seed+4,6,3,wrap_x=True)-0.55)*3,0,1); tex*=1-0.4*dark[...,None]
            cap=np.abs(lat)>math.radians(75)+0.1*(e-0.5); tex[cap]=(235,230,225); self.tex=tex; self.atm=(255,170,120); self.atm_k=0.45
        elif kind=="jupiter":
            warp=fbm(th,tw,seed+5,6,6,wrap_x=True)
            band=np.sin(lat*14+warp*2.2)*0.5+0.5
            tex=gradient_map(band,[(0,(150,110,80)),(0.35,(205,170,130)),(0.6,(235,220,195)),(0.8,(190,140,100)),(1,(240,230,210))])
            tex*=0.85+0.3*fbm(th,tw,seed+6,7,8,wrap_x=True)[...,None]
            cy,cx=int(th*(0.5+22/180)),int(tw*0.62); yy,xx=np.mgrid[0:th,0:tw]
            spot=np.exp(-(((xx-cx)/(tw*0.045))**2+((yy-cy)/(th*0.035))**2)*1.2)
            tex=tex*(1-spot[...,None]*0.8)+np.array([200,90,60])*spot[...,None]*0.8
            self.tex=tex; self.atm=(255,230,190); self.atm_k=0.35
        elif kind=="titan":
            self.tex=gradient_map(e*0.3+0.5,[(0,(85,55,25)),(1,(140,95,45))]); self.atm=(230,150,70); self.atm_k=1.0
        elif kind=="enceladus":
            tex=gradient_map(e,[(0,(200,205,215)),(1,(250,252,255))])
            stripes=(np.abs(np.sin(lon*3+lat*2))<0.08)&(lat<math.radians(-55)); tex[stripes]=(150,190,230); self.tex=tex; self.atm=(200,220,255); self.atm_k=0.3
        elif kind=="pluto":
            tex=gradient_map(e,[(0,(90,60,45)),(0.5,(160,120,90)),(1,(205,175,145))])
            # heart: two lobes near the equator
            hx=(lon-0.7)/0.36+0.08*(fbm(th,tw,seed+9,5,6,wrap_x=True)-0.5); hy=(lat-0.08)/0.36+0.08*(fbm(th,tw,seed+10,5,6,wrap_x=True)-0.5)
            f=(hx*hx+hy*hy-1)**3-hx*hx*hy**3
            heart=np.asarray(Image.fromarray((np.clip(-f*300,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))).astype(float)/255; tex=tex*(1-heart[...,None]*0.85)+np.array([238,230,220])*heart[...,None]*0.85
            self.tex=tex; self.atm=(170,200,255); self.atm_k=0.25
    def render(self,r,rot,light=(-0.6,-0.35,0.72),night=False,cloud_rot=None):
        y,x=np.mgrid[-r:r,-r:r].astype(np.float32)+0.5; x/=r; y/=r; d2=x*x+y*y; m=d2<=1
        z=np.sqrt(np.clip(1-d2,0,1)); lon=np.arctan2(x,z)+rot; lat=np.arcsin(np.clip(-y,-1,1))
        u=((lon/(2*math.pi))%1*self.tw).astype(int)%self.tw; v=np.clip(((0.5-lat/math.pi)*self.th).astype(int),0,self.th-1)
        L=np.array(light)/np.linalg.norm(light); ndl=x*L[0]+y*L[1]+z*L[2]
        day=np.clip(ndl*1.15+0.05,0,1); out=self.tex[v,u]*(0.015+0.985*day[...,None])
        if self.kind=="titan": out=out*0.7+np.array([170,105,45])*0.3*day[...,None]
        rim=(1-z)**(2.5 if self.atm_k<1.5 else 1.2); atm=np.clip(ndl+0.35,0,1)
        out=out+rim[...,None]*atm[...,None]*np.array(self.atm)*self.atm_k
        a=np.clip((1-np.sqrt(d2))*r*0.8,0,1)*m
        im=Image.fromarray(np.dstack([np.clip(out,0,255),a*255]).astype(np.uint8),"RGBA")
        S=int(r*2.5); halo=Image.new("RGBA",(S,S),(0,0,0,0)); hd=ImageDraw.Draw(halo); off=(S-2*r)//2
        hd.ellipse([off-r*0.04,off-r*0.04,off+2*r*1.02,off+2*r*1.02],fill=self.atm+(int(min(255,70*self.atm_k+20)),))
        halo=halo.filter(ImageFilter.GaussianBlur(r*0.08)); halo.alpha_composite(im,(off,off)); return halo

class Disk:
    """Black hole accretion disk made of particles."""
    def __init__(self,n=120000,seed=12):
        g=np.random.default_rng(seed); self.r=1.25+g.gamma(1.6,0.35,n); self.th=g.uniform(0,2*math.pi,n); self.b=g.random(n)**1.5
        heat=np.clip(1.9-self.r*0.5,0,1); self.col=np.dstack([np.full(n,255),110+110*heat,35+140*heat**2])[0]
    def render(self,S,rot,tilt=0.22):
        w=1.2/(self.r**1.5); x=self.r*np.cos(self.th+rot*w); y=self.r*np.sin(self.th+rot*w)*tilt
        front=np.sin(self.th+rot*w)>0
        def splat(mask):
            px=((x[mask]/4.2)*S/2+S/2).astype(int); py=((y[mask]/4.2)*S/2+S/2).astype(int); ok=(px>=0)&(px<S)&(py>=0)&(py<S)
            acc=np.zeros((S,S,3),np.float32); np.add.at(acc,(py[ok],px[ok]),self.col[mask][ok]*self.b[mask][ok,None]*0.2*(S/900)**2); return acc
        back=splat(~front); fr=splat(front)
        # lensed image of the far side: arc above the hole
        yy,xx=np.mgrid[0:S,0:S]; rr=np.sqrt((xx-S/2)**2+(yy-S/2)**2)/(S/2)*4.2
        ring=np.exp(-((rr-1.32)/0.07)**2)*(yy<S/2+S*0.02)*1.0+np.exp(-((rr-1.05)/0.03)**2)*0.9
        lin=back+np.asarray(Image.fromarray(np.clip(back,0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(6))).astype(np.float32)*2
        lin+=ring[...,None]*np.array([255,200,140])*0.9
        hole=(rr<1.0); lin[hole]=0
        lin+=fr+np.asarray(Image.fromarray(np.clip(fr,0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(6))).astype(np.float32)*2
        out=255*(1-np.exp(-lin/255*1.4)); a=np.clip(out.max(axis=2)*1.3,0,255); a[hole]=255
        return Image.fromarray(np.dstack([out,a]).astype(np.uint8),"RGBA")
