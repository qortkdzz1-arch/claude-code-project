#!/usr/bin/env python3
"""Render a video in parallel on all CPU cores.

Runs the given render script N times at once. Each copy gets PART="k/N" in its
environment, renders only its share of the frames and writes OUTPUT.partK.mp4.
The parts are then joined losslessly (ffmpeg concat, no re-encode).

usage: python3 tools/prender.py <project dir> <output.mp4> [--jobs N] -- <render args...>
example: python3 tools/prender.py shorts_space_now video.mp4 -- render.py
         python3 tools/prender.py sleep_space_1h narrated.mp4 -- render.py narrated
"""
import os, sys, subprocess, time
args=sys.argv[1:]
if "--" not in args or len(args)<4: sys.exit(__doc__)
sep=args.index("--"); head,cmd=args[:sep],args[sep+1:]
proj,out=head[0],head[1]
jobs=int(head[head.index("--jobs")+1]) if "--jobs" in head else os.cpu_count()
t0=time.time(); procs=[]
for k in range(jobs):
    env=dict(os.environ,PART=f"{k}/{jobs}")
    log=open(os.path.join(proj,f"{out}.part{k}.log"),"w")
    procs.append(subprocess.Popen([sys.executable]+cmd,cwd=proj,env=env,stdout=log,stderr=subprocess.STDOUT))
codes=[p.wait() for p in procs]
if any(codes): sys.exit(f"a part failed (exit codes {codes}); see {proj}/{out}.part*.log")
lst=os.path.join(proj,f"{out}.parts.txt")
with open(lst,"w") as f:
    for k in range(jobs): f.write(f"file '{out}.part{k}.mp4'\n")
subprocess.run(["ffmpeg","-v","error","-y","-f","concat","-safe","0","-i",os.path.basename(lst),"-c","copy",out],cwd=proj,check=True)
for k in range(jobs):
    for ext in (".mp4",".log"): os.remove(os.path.join(proj,f"{out}.part{k}{ext}"))
os.remove(lst)
print(f"{out}: {jobs} parts in {time.time()-t0:.0f}s")
