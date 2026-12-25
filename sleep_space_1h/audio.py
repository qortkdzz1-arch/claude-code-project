import json, subprocess, numpy as np, wave, math
SR=44100; TOTAL=3600.0; CH=10.0
T=json.load(open("timeline.json")); rng=np.random.default_rng(5)
def load(f): return np.frombuffer(subprocess.check_output(["ffmpeg","-v","error","-i",f,"-f","s16le","-ac","1","-ar",str(SR),"-"]),np.int16).astype(np.float32)/32768
# reverb each clip once (short room)
L=int(1.4*SR); ir=rng.standard_normal(L)*np.exp(-np.arange(L)/SR*3.8); ir=np.convolve(ir,np.ones(40)/40,"same"); ir/=np.abs(ir).sum()/5
clips=[]
for it in T["items"]:
    a=load(f"tts/{it['k']:03d}.mp3"); n=len(a)+L; m=1<<int(np.ceil(np.log2(n)))
    wet=np.fft.irfft(np.fft.rfft(a,m)*np.fft.rfft(ir,m),m)[:n]; dry=np.pad(a,(0,L))
    y=dry+0.2*wet/np.abs(wet).max()*np.abs(a).max(); clips.append((int(it["start"]*SR),y.astype(np.float32)))
chords=[[130.81,164.81,196.0,246.94],[110.0,130.81,164.81,196.0],[87.31,130.81,174.61,220.0],[98.0,146.83,196.0,246.94]]
CL=20.0; state=0.0
w=wave.open("audio.wav","wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
nch=int(math.ceil(TOTAL/CH))
peak_voice=max(np.abs(c[1]).max() for c in clips)
for c in range(nch):
    s0=int(c*CH*SR); n=int(min(CH,TOTAL-c*CH)*SR); t=(s0+np.arange(n))/SR
    pad=np.zeros(n)
    for k in range(int(t[0]/CL)-2,int(t[-1]/CL)+2):
        if k<0: continue
        ch=chords[k%4]; mid=k*CL+CL/2+1; env=np.clip(1-np.abs((t-mid)/(CL/2+4)),0,1)**1.5
        if not env.any(): continue
        for f in ch:
            for det in (-0.6,0.6): pad+=env*(np.sin(2*np.pi*(f+det)*t)*0.5+0.12*np.sin(2*np.pi*2*(f+det)*t))
    pad*=0.75+0.25*np.sin(2*np.pi*t/37)
    x=rng.standard_normal(n)*0.02; br=np.empty(n)
    for i in range(n): state=state*0.9985+x[i]; br[i]=state
    pad=pad/10.0*0.22+br*0.6*0.05
    voice=np.zeros(n)
    for st,y in clips:
        a,b=max(st,s0),min(st+len(y),s0+n)
        if a<b: voice[a-s0:b-s0]+=y[a-st:b-st]
    gain=np.interp(t,[0,8,T["t_end"],TOTAL-60,TOTAL],[0,1,1,0.75,0])
    mix=voice/peak_voice*0.85+pad*gain
    w.writeframes((np.clip(mix,-1,1)*32767).astype(np.int16).tobytes())
w.close(); print("audio ok")
