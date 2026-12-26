"""Helpers a render script uses to take part in tools/prender.py."""
import os
def part():
    v=os.environ.get("PART")
    if not v: return 0,1
    k,n=v.split("/"); return int(k),int(n)
def my_frames(total):
    """The contiguous slice of range(total) this process should render."""
    k,n=part(); return range(total*k//n,total*(k+1)//n)
def out_name(path):
    k,n=part(); return path if n==1 else f"{path}.part{k}.mp4"
