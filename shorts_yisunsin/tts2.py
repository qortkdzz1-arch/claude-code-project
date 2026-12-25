import asyncio, json, os, certifi
certifi.where=lambda: '/root/.ccr/ca-bundle.crt'
import edge_tts
PX=os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')
voice=open("voice.txt").read().strip()
sc=json.load(open("script2.json")); words=[]
async def main():
    for i,s in enumerate(sc):
        c=edge_tts.Communicate(s["say"],voice,rate="+0%",boundary="WordBoundary",proxy=PX)
        w=[]; 
        with open(f"tts2_{i:02d}.mp3","wb") as f:
            async for ch in c.stream():
                if ch["type"]=="audio": f.write(ch["data"])
                elif ch["type"]=="WordBoundary": w.append([ch["offset"]/1e7,(ch["offset"]+ch["duration"])/1e7,ch["text"]])
        words.append(w)
asyncio.run(main()); json.dump(words,open("words2.json","w"),ensure_ascii=False)
