import json, subprocess, numpy as np, wave
SR=44100; T=json.load(open("timing.json")); sc=json.load(open("script.json")); rng=np.random.default_rng(2)
def load(f): return np.frombuffer(subprocess.check_output(["ffmpeg","-v","error","-i",f,"-f","s16le","-ac","1","-ar",str(SR),"-"]),np.int16).astype(np.float32)/32768
parts=[];starts=[];pos=0
for i,n in enumerate(T["nfr"]):
    L=int(round(n/30*SR)); a=load(f"tts/{i:02d}.mp3"); seg=np.zeros(L); m=min(len(a),L); seg[:m]=a[:m]
    seg[max(0,m-300):m]*=np.linspace(1,0,min(300,m)); starts.append(pos); pos+=L; parts.append(seg)
voice=np.concatenate(parts); N=len(voice); t=np.arange(N)/SR
# ambient pad: Dm9-ish -> Bbmaj7 -> F -> C (contemplative), 8s each
chords=[[146.83,174.61,220.0,261.63,329.63],[116.54,146.83,174.61,220.0,293.66],[87.31,130.81,174.61,220.0,261.63],[130.81,164.81,196.0,246.94,293.66]]
pad=np.zeros(N); CL=8.0
for k in range(int(N/SR/CL)+2):
    c=chords[k%4]; s0=k*CL-2; env=np.clip(1-np.abs((t-s0-CL/2-1)/(CL/2+2)),0,1)**1.3; idx=np.where(env>0)[0]
    if not len(idx): continue
    tt=t[idx]; seg=sum(np.sin(2*np.pi*(f+d)*tt)+0.15*np.sin(2*np.pi*2*(f+d)*tt) for f in c for d in (-0.5,0.5))
    pad[idx]+=seg*env[idx]
pad=np.convolve(pad,np.ones(30)/30,"same"); pad=pad/np.abs(pad).max()
sfx=np.zeros(N)
def add(s,x): e=min(N,s+len(x)); sfx[s:e]+=x[:e-s]
for i,s in enumerate(starts):
    if i>0:
        L=int(0.5*SR); k=np.arange(L)/SR; wh=np.convolve(rng.standard_normal(L),np.ones(60)/60,"same")*np.sin(np.pi*k/0.5)**2*0.35
        add(max(0,s-L//2),wh)
    if sc[i].get("fx"):
        L=int(2.2*SR); k=np.arange(L)/SR
        add(s,np.sin(2*np.pi*(55*np.exp(-k*2)+36)*k)*np.exp(-k*1.8)*1.1+np.convolve(rng.standard_normal(L),np.ones(200)/200,"same")*np.exp(-k*4)*2)
# soft bells as the sky labels appear (scene 4)
s4=starts[4]; n4=T["nfr"][4]/30
for j,f0 in enumerate([1318.5,1567.98,1975.53]):
    st=s4+int(((0.12+j*0.22)+0.07)*n4*SR); L=int(2.5*SR); k=np.arange(L)/SR
    add(st,(np.sin(2*np.pi*f0*k)+0.4*np.sin(2*np.pi*f0*2.01*k))*np.exp(-k*2.5)*0.25)
mix=voice*1.0+pad*0.12+sfx*0.3
fi=int(0.6*SR); mix[:fi]*=np.linspace(0.3,1,fi); fo=int(1.2*SR); mix[-fo:]*=np.linspace(1,0,fo)
mix/=max(1,np.abs(mix).max()/0.97)
w=wave.open("audio.wav","wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype(np.int16).tobytes()); w.close()
