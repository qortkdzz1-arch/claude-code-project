import json, subprocess, numpy as np, wave
SR=44100; T=json.load(open("timeline.json")); N=int(T["end"]*SR); rng=np.random.default_rng(3)
def load(f): return np.frombuffer(subprocess.check_output(["ffmpeg","-v","error","-i",f,"-f","s16le","-ac","1","-ar",str(SR),"-"]),np.int16).astype(np.float32)/32768
voice=np.zeros(N)
for it in T["items"]:
    a=load(f"tts/{it['k']:03d}.mp3"); s=int(it["start"]*SR); voice[s:s+len(a)]+=a[:N-s]
# soft room reverb
L=int(1.6*SR); ir=rng.standard_normal(L)*np.exp(-np.arange(L)/SR*3.5); ir=np.convolve(ir,np.ones(40)/40,"same"); ir/=np.abs(ir).sum()/6
from numpy.fft import rfft, irfft
n2=1<<int(np.ceil(np.log2(N+L))); wet=irfft(rfft(voice,n2)*rfft(ir,n2),n2)[:N]
voice=voice+0.18*wet/np.abs(wet).max()*np.abs(voice).max()
# warm pad: slow chord cycle (Cmaj7, Am7, Fmaj7, G6), 20s each, crossfaded
t=np.arange(N)/SR
chords=[[130.81,164.81,196.0,246.94],[110.0,130.81,164.81,196.0],[87.31,130.81,174.61,220.0],[98.0,146.83,196.0,246.94]]
pad=np.zeros(N); CL=20.0
for i in range(int(T["end"]/CL)+2):
    c=chords[i%4]; s0=(i*CL-4); env=np.clip(1-np.abs((t-s0-CL/2-2)/(CL/2+4)),0,1)**1.5
    idx=np.where(env>0)[0]
    if len(idx)==0: continue
    seg=np.zeros(len(idx)); tt=t[idx]
    for f in c:
        for det in (-0.6,0.6):
            seg+=np.sin(2*np.pi*(f+det)*tt)*0.5+0.12*np.sin(2*np.pi*2*(f+det)*tt)
    pad[idx]+=seg*env[idx]
pad=np.convolve(pad,np.ones(25)/25,"same")
pad*=0.75+0.25*np.sin(2*np.pi*t/37)
brown=np.cumsum(rng.standard_normal(N)); cs=np.concatenate([[0],np.cumsum(brown)]); k=SR; ma=(cs[k:]-cs[:-k])/k; brown=brown[:len(ma)]-ma; brown=np.pad(brown,(0,N-len(brown))); brown/=np.abs(brown).max()
pad=pad/np.abs(pad).max()*0.22+brown*0.05
fi=int(8*SR); pad[:fi]*=np.linspace(0,1,fi)
fo=int(60*SR); pad[-fo:]*=np.linspace(1,0,fo)**1.5
mix=voice*0.9+pad; mix/=np.abs(mix).max()/0.9
w=wave.open("audio.wav","wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype(np.int16).tobytes()); w.close()
print("ok",N/SR)
