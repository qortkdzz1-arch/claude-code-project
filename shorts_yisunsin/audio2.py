import json, subprocess, numpy as np, wave
t=json.load(open("timing2.json")); sc=json.load(open("script2.json")); SR=44100; rng=np.random.default_rng(1)
def load(f): return np.frombuffer(subprocess.check_output(["ffmpeg","-v","error","-i",f,"-f","s16le","-ac","1","-ar",str(SR),"-"]),np.int16).astype(np.float32)/32768
parts=[];starts=[];pos=0
for i,n in enumerate(t["nfr"]):
    L=int(round(n/30*SR)); a=load(f"tts2_{i:02d}.mp3"); seg=np.zeros(L); m=min(len(a),L); seg[:m]=a[:m]
    seg[max(0,m-300):m]*=np.linspace(1,0,min(300,m))  # avoid clicks at cut
    starts.append(pos); pos+=L; parts.append(seg)
voice=np.concatenate(parts); N=len(voice); tt=np.arange(N)/SR
bgm=np.zeros(N)
for f,amp in [(55,.5),(82.41,.35),(110,.3),(164.8,.12),(220,.06)]:
    bgm+=amp*np.sin(2*np.pi*f*tt+np.sin(2*np.pi*0.1*tt)*2)
bgm*=0.6+0.4*np.sin(2*np.pi*tt/6)**2
# rising tension through scenes 1-3, release afterwards
env=np.interp(tt,[0,starts[1]/SR,starts[4]/SR,starts[4]/SR+0.1,N/SR],[0.7,0.8,1.3,1.0,1.1]); bgm*=env
bgm=bgm/np.abs(bgm).max()*0.13
sfx=np.zeros(N)
def add(s,x):
    e=min(N,s+len(x)); sfx[s:e]+=x[:e-s]
for i,s in enumerate(starts):
    L=int(0.35*SR); k=np.arange(L)/SR
    wh=np.convolve(rng.standard_normal(L),np.ones(30)/30,"same")*np.sin(np.pi*k/0.35)**2*0.5
    add(max(0,s-L//2),wh)
    if sc[i].get("fx") in("boom","flash"):
        L=int(1.4*SR); k=np.arange(L)/SR
        boom=np.sin(2*np.pi*(70*np.exp(-k*3)+38)*k)*np.exp(-k*3.2)*1.2+rng.standard_normal(L)*0.3*np.exp(-k*25)
        add(s,boom)
mix=voice+bgm+sfx*0.35
fl=int(0.8*SR); mix[-fl:]*=np.linspace(1,0,fl)
mix=mix/max(1,np.abs(mix).max()/0.97)
w=wave.open("audio2.wav","wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype(np.int16).tobytes()); w.close()
