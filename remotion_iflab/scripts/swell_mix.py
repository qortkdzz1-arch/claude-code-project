# Usage: python3 scripts/swell_mix.py public/<name>  (after prep_short.py)
# Mix: BGM swells +6 dB at the fire (as in the reference timelapse), fire crackle SFX, voice on top.
import json, subprocess, numpy as np, wave
import sys
D=sys.argv[1] if len(sys.argv) > 1 else "public/busan"; SR=44100
t=json.load(open(f"{D}/timeline.json"))
tw=[s for s in t["scenes"] if s["kind"]=="twist"][0]
rf=tw["fromSec"]+tw["revealSec"]; end=t["scenes"][t["scenes"].index(tw)+1]["fromSec"]  # swell until the scene after the twist
def rd(p):
    raw=subprocess.check_output(["ffmpeg","-loglevel","error","-i",p,"-f","s16le","-ac","1","-ar",str(SR),"-"])
    return np.frombuffer(raw,np.int16).astype(np.float32)/32768
v,b,x=rd(f"{D}/voice.wav"),rd(f"{D}/bgm.wav"),rd(f"{D}/sfx.wav")
n=max(len(v),len(b),len(x)); pad=lambda a:np.pad(a,(0,n-len(a)))
v,b,x=pad(v),pad(b),pad(x)
tt=np.arange(n)/SR
g=np.interp(tt,[0,rf-0.3,rf+0.4,end-0.3,end+0.8,1e9],[1,1,2.0,2.0,1,1])  # +6 dB swell
b=b*10**(-18/20)*g
rng=np.random.default_rng(3); cr=np.zeros(n,np.float32)
i0,i1=int(rf*SR),int(min(end,rf+3.5)*SR)
noise=rng.standard_normal(i1-i0).astype(np.float32)
pops=(rng.random(i1-i0)>0.9993).astype(np.float32)*rng.uniform(0.5,1,i1-i0)
env=np.minimum(1,np.arange(i1-i0)/(0.2*SR))*np.minimum(1,(i1-i0-np.arange(i1-i0))/(0.6*SR))
low=np.convolve(noise,np.ones(40)/40,"same")
cr[i0:i1]=(low*0.25+np.convolve(pops,np.exp(-np.arange(300)/40),"same")*0.6)*env
import os
mix=v+b+x+cr*0.25*float(os.environ.get("CRACKLE","1"))  # CRACKLE=0 when fire SFX does not fit the topic
w=wave.open(f"{D}/pre.wav","wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.clip(mix,-1,1)*32767).astype(np.int16).tobytes()); w.close()
subprocess.run(["ffmpeg","-y","-loglevel","error","-i",f"{D}/pre.wav","-af","loudnorm=I=-14:TP=-1.5","-ar","44100",f"{D}/mix_swell.wav"],check=True)
print("swell at",round(rf,2),"to",round(end,2))
