import json, subprocess, numpy as np, wave
t=json.load(open("timing.json")); SR=44100
def load(f): return np.frombuffer(subprocess.check_output(["ffmpeg","-v","error","-i",f,"-f","s16le","-ac","1","-ar",str(SR),"-"]),np.int16).astype(np.float32)/32768
parts=[];starts=[];pos=0
for i,d in enumerate(t["dur"]):
    n=int(round((d+t["gap"])*30))/30*SR; a=load(f"tts_{i:02d}.mp3")
    seg=np.zeros(int(n)); seg[:min(len(a),len(seg))]=a[:len(seg)]
    starts.append(pos); pos+=len(seg); parts.append(seg)
voice=np.concatenate(parts); N=len(voice); tt=np.arange(N)/SR
bgm=np.zeros(N)
for f,amp in [(55,.5),(82.41,.35),(110,.3),(164.8,.12),(220,.06)]:
    bgm+=amp*np.sin(2*np.pi*f*tt+np.sin(2*np.pi*0.1*tt)*2)
bgm*=0.6+0.4*np.sin(2*np.pi*tt/8)**2
# swell toward the turning point (scene 5) and the ending
for k in (5,7,11):
    s=starts[k]; L=int(1.6*SR); e=np.exp(-np.arange(L)/SR*2.2)
    hit=(np.sin(2*np.pi*48*np.arange(L)/SR)*e+np.random.randn(L)*0.25*np.exp(-np.arange(L)/SR*12))*1.6
    bgm[s:s+L]+=hit[:max(0,min(L,N-s))]
bgm=bgm/np.abs(bgm).max()*0.16
fade=np.ones(N); fl=int(1.5*SR); fade[:fl]=np.linspace(0,1,fl); fade[-fl:]=np.linspace(1,0,fl)
mix=voice*1.0+bgm*fade; mix=mix/max(1,np.abs(mix).max()/0.97)
w=wave.open("audio.wav","wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype(np.int16).tobytes()); w.close()
