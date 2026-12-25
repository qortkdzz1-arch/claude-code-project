import asyncio, json, os, random, certifi
certifi.where=lambda: '/root/.ccr/ca-bundle.crt'
import edge_tts
PX=os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')
voice=random.choice(["ko-KR-InJoonNeural","ko-KR-SunHiNeural"]); print("VOICE",voice); open("voice.txt","w").write(voice)
sc=json.load(open("script.json")); os.makedirs("tts",exist_ok=True)
async def one(k,ln):
    for a in range(3):
        try: await edge_tts.Communicate(ln,voice,rate="-15%",pitch="-5Hz",proxy=PX).save(f"tts/{k:03d}.mp3"); return
        except Exception as e: await asyncio.sleep(2)
    raise RuntimeError(ln)
async def main():
    k=0
    for c in sc:
        for ln in c["lines"]: await one(k,ln); k+=1
asyncio.run(main())
