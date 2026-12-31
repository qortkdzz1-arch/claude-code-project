"""Prepare a Short for Remotion: narration (edge-tts + word timings), BGM, SFX, mix, timeline.json.

Usage: python3 scripts/prep_short.py ../shorts_genes9/script.json public/genes9 [voice]
       voice "me" = the channel owner's own cloned voice (tools/myvoice_tts.py, skill my-voice)
Writes <out>/mix.wav (loudnorm -14 LUFS) and <out>/timeline.json for the composition.
"""
import asyncio, json, os, random, subprocess, sys, wave
import numpy as np
import edge_tts

SR, FPS = 44100, 30
# Tight, like popular info Shorts: little air between sentences, one real pause before the twist
LEAD, TAIL, SEG_GAP, REVEAL_PAUSE = [float(x) for x in os.environ.get("PACING", "0.12,0.22,0.18,0.5").split(",")]

script = json.load(open(sys.argv[1]))
OUT = sys.argv[2]; os.makedirs(OUT, exist_ok=True)
VOICE = sys.argv[3] if len(sys.argv) > 3 else random.choice(["ko-KR-InJoonNeural", "ko-KR-SunHiNeural"])
RATE = os.environ.get("TTS_RATE", "+0%")

async def tts(text, mp3):
    c = edge_tts.Communicate(text, VOICE, rate=RATE, boundary="WordBoundary", proxy=os.environ.get("HTTPS_PROXY"))
    words = []
    with open(mp3, "wb") as f:
        async for ch in c.stream():
            if ch["type"] == "audio": f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                words.append([ch["offset"] / 1e7, (ch["offset"] + ch["duration"]) / 1e7, ch["text"]])
    return words

if VOICE == "me":
    sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "tools"))
    from myvoice_tts import synth as _my_synth
    async def tts(text, mp3):  # keeps the .mp3 name; ffmpeg reads the wav inside fine
        wav = mp3[:-4] + ".wav"
        words = _my_synth(text, wav)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-b:a", "192k", mp3], check=True)
        os.remove(wav)
        return words

def pcm(path):
    raw = subprocess.check_output(["ffmpeg", "-loglevel", "error", "-i", path, "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"])
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768

def trim(x, words):
    nz = np.where(np.abs(x) > 0.01)[0]
    a0 = max(0, nz[0] - int(0.02 * SR)); a1 = min(len(x), nz[-1] + int(0.06 * SR))
    sh = a0 / SR
    return x[a0:a1], [[s - sh, e - sh, w] for s, e, w in words]

# ---------- narration + timeline ----------
cache = os.path.join(OUT, "tts_cache.json")
cached = json.load(open(cache)) if os.path.exists(cache) else {}
if cached.get("voice") != VOICE: cached = {"voice": VOICE}
segs = []
for si, sc in enumerate(script["scenes"]):
    for gi, text in enumerate(sc["segs"]):
        key = f"{si}_{gi}"; mp3 = os.path.join(OUT, f"v{key}.mp3")
        if key not in cached or cached[key]["text"] != text or not os.path.exists(mp3):
            cached[key] = {"text": text, "words": asyncio.run(tts(text, mp3))}
        x, w = trim(pcm(mp3), cached[key]["words"])
        segs.append({"si": si, "gi": gi, "x": x, "words": w, "text": text})
# POLISH=1: 0.1 s frame analysis, natural pauses, even rate and level (tools/narration_qc.py)
if os.environ.get("POLISH", "1") == "1":
    sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "tools"))
    from narration_qc import polish_all
    segs, rep = polish_all(segs)
    json.dump(rep, open(os.path.join(OUT, "polish_report.json"), "w"), ensure_ascii=False, indent=1)
voice_parts, scenes, t = [], [], 0.0
for si, sc in enumerate(script["scenes"]):
    start = t; t += LEAD; words_rel = []
    for seg in [s for s in segs if s["si"] == si]:
        gi, x, w = seg["gi"], seg["x"], seg["words"]
        if gi > 0: t += REVEAL_PAUSE if sc["kind"] == "twist" else SEG_GAP
        voice_parts.append((t, x))
        words_rel += [{"text": ww, "startMs": int((t - start + s) * 1000), "endMs": int((t - start + e) * 1000)} for s, e, ww in w]
        if gi == 0 and sc["kind"] == "twist": reveal = t + len(x) / SR + REVEAL_PAUSE - start
        t += len(x) / SR
    t += TAIL
    item = {k: v for k, v in sc.items() if k != "segs"}
    item.update(fromSec=round(start, 3), durSec=round(t - start, 3), words=words_rel)
    if sc["kind"] == "twist": item["revealSec"] = round(reveal, 3)
    scenes.append(item)
json.dump(cached, open(cache, "w"), ensure_ascii=False)
total = t
for sc in scenes:  # integer frames, contiguous
    sc["from"] = int(round(sc["fromSec"] * FPS))
for a, b in zip(scenes, scenes[1:]): a["dur"] = b["from"] - a["from"]
scenes[-1]["dur"] = int(round(total * FPS)) - scenes[-1]["from"] + int(0.6 * FPS)
total_frames = scenes[-1]["from"] + scenes[-1]["dur"]
total = total_frames / FPS

# ---------- audio ----------
n = int(total * SR) + SR
voice = np.zeros(n, np.float32)
for st, x in voice_parts:
    i = int(st * SR); voice[i:i + len(x)] += x
voice = voice[:int(total * SR)]

rng = np.random.default_rng(5)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def env_tone(f, d, decay, harm=(1, 0.3, 0.1)):
    tt = np.arange(int(d * SR)) / SR
    s = sum(a * np.sin(2 * np.pi * f * (k + 1) * tt) for k, a in enumerate(harm))
    return (s * np.exp(-tt * decay) * np.minimum(1, tt * 300)).astype(np.float32)

def bgm(total):
    bpm = 118; beat = 60 / bpm; out = np.zeros(int((total + 2) * SR), np.float32)
    def add(sig, at, g):
        i = int(at * SR); j = min(len(out), i + len(sig))
        if i < len(out): out[i:j] += sig[:j - i] * g
    chords = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]]  # C Am F G
    tt = np.arange(int(0.3 * SR)) / SR
    kick = (np.sin(2 * np.pi * (55 * tt + 6 * (1 - np.exp(-tt * 40)))) * np.exp(-tt * 14)).astype(np.float32)
    hat = rng.uniform(-1, 1, int(0.04 * SR)).astype(np.float32)
    hat = (hat - np.concatenate([[0], hat[:-1]])) * np.exp(-np.arange(len(hat)) / SR * 110)
    bar = 4 * beat
    for b in range(int(total / bar) + 2):
        t0 = b * bar; ch = chords[b % 4]
        for k in range(8):
            m = ch[[0, 1, 2, 1, 0, 2, 1, 2][k]] + 12
            add(env_tone(hz(m), 0.4, 9), t0 + k * beat / 2, 0.10)
        add(env_tone(hz(ch[0] - 24), beat * 1.9, 2.5, (1, 0.2)), t0, 0.35)
        add(env_tone(hz(ch[0] - 24), beat * 1.9, 2.5, (1, 0.2)), t0 + 2 * beat, 0.3)
        for k in range(4): add(kick, t0 + k * beat, 0.35 if k % 2 == 0 else 0.15)
        for k in range(8): add(hat, t0 + k * beat / 2 + beat / 4, 0.08)
    out = out[:int(total * SR)]
    f = int(1.2 * SR); out[-f:] *= np.linspace(1, 0, f)
    return out / (np.abs(out).max() + 1e-9)

sfx = np.zeros(int(total * SR), np.float32)
def put(sig, at, g):
    i = int(at * SR); j = min(len(sfx), i + len(sig))
    if 0 <= i < len(sfx): sfx[i:j] += sig[:j - i] * g
pop = env_tone(880, 0.12, 30, (1, 0.5))
tt = np.arange(int(1.0 * SR)) / SR
ding = ((np.sin(2 * np.pi * 1318 * tt) + 0.5 * np.sin(2 * np.pi * 1976 * tt)) * np.exp(-tt * 4.5)).astype(np.float32)
wl = int(0.3 * SR); wn = rng.uniform(-1, 1, wl).astype(np.float32)
wn = np.cumsum(wn); wn -= np.linspace(wn[0], wn[-1], wl); wn /= np.abs(wn).max()
whoosh = wn * np.sin(np.linspace(0, np.pi, wl)) ** 2
for sc in scenes:
    s = sc["from"] / FPS
    if sc["kind"] != "hook": put(whoosh, s - 0.08, 0.18)
    if sc["kind"] == "item": put(pop, s + 0.15, 0.35)
    if sc["kind"] == "twist": put(ding, s + sc["revealSec"], 0.35)

def wav(path, x):
    x = np.clip(x, -1, 1); w = wave.open(path, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((x * 32767).astype(np.int16).tobytes()); w.close()

wav(os.path.join(OUT, "voice.wav"), voice); wav(os.path.join(OUT, "bgm.wav"), bgm(total)); wav(os.path.join(OUT, "sfx.wav"), sfx)
# BGM about 18 dB under the voice and ducked while speaking, then -14 LUFS overall.
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", os.path.join(OUT, "voice.wav"), "-i", os.path.join(OUT, "bgm.wav"),
                "-i", os.path.join(OUT, "sfx.wav"), "-filter_complex",
                "[0:a]asplit=2[v][k];[1:a]volume=-18dB[m];[m][k]sidechaincompress=threshold=0.03:ratio=4:attack=20:release=300[md];"
                "[v][md][2:a]amix=inputs=3:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[out]",
                "-map", "[out]", "-ar", "44100", os.path.join(OUT, "mix.wav")], check=True)

json.dump({"fps": FPS, "durationInFrames": total_frames, "voice": VOICE, "title": script["title"], "scenes": scenes},
          open(os.path.join(OUT, "timeline.json"), "w"), ensure_ascii=False, indent=1)
print(json.dumps({"voice": VOICE, "seconds": round(total, 1), "frames": total_frames}))
