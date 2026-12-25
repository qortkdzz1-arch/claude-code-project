import asyncio, json, random, sys, os, certifi
certifi.where=lambda: '/root/.ccr/ca-bundle.crt'
import edge_tts
PX=os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')
voice = random.choice(["ko-KR-InJoonNeural","ko-KR-SunHiNeural"])
print("VOICE", voice)
open("voice.txt","w").write(voice)
sc = json.load(open("script.json"))
async def main():
    for i,s in enumerate(sc):
        await edge_tts.Communicate(s["say"], voice, rate="+0%", proxy=PX).save(f"tts_{i:02d}.mp3")
asyncio.run(main())
