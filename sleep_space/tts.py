import asyncio, json, os, random, certifi
certifi.where=lambda: '/root/.ccr/ca-bundle.crt'
import edge_tts
PX=os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')
voice=random.choice(["ko-KR-InJoonNeural","ko-KR-SunHiNeural"]); print("VOICE",voice)
open("voice.txt","w").write(voice)
sc=json.load(open("script.json"))
async def main():
    k=0
    for c in sc:
        for ln in c["lines"]:
            await edge_tts.Communicate(ln,voice,rate="-15%",pitch="-5Hz",proxy=PX).save(f"tts/{k:03d}.mp3"); k+=1
os.makedirs("tts",exist_ok=True); asyncio.run(main())
