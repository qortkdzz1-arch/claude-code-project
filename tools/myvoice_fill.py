"""Fill a Short's narration cache with the most natural cloned-voice takes.

  python3 tools/myvoice_fill.py shorts_ice/script.json remotion_iflab/public/ice \
      --takes 3 --tempo 1.1 --keys 석빙고=석삥고 서빙고
then: python3 scripts/prep_short.py <script.json> public/<name> me   (uses the cache)

Per line: generate N takes, transcribe each, score = accuracy vs script
- penalty for stalls inside the sentence - small penalty for slowness. Key words must be heard;
a key given as A=B is retried with pronunciation spelling B. Hook/twist get more expression.
Chosen take is sped up with atempo (pitch kept) and word times are scaled to match.
"""
import argparse, difflib, json, os, re, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import myvoice_tts as mv

ap = argparse.ArgumentParser()
ap.add_argument("script"); ap.add_argument("out")
ap.add_argument("--takes", type=int, default=3)
ap.add_argument("--tempo", type=float, default=1.1)
ap.add_argument("--keys", nargs="*", default=[])
ap.add_argument("--only", nargs="*", default=None, help="cache keys like 2_0 to redo")
a = ap.parse_args()

EXPR = {"hook": (0.65, 0.4), "twist": (0.65, 0.4), "cta": (0.6, 0.45), "outro": (0.6, 0.45)}
norm = lambda t: re.sub(r"[^가-힣a-zA-Z0-9]", "", t)
keys = [k.split("=") for k in a.keys]
sc = json.load(open(a.script)); os.makedirs(a.out, exist_ok=True)
cache_p = os.path.join(a.out, "tts_cache.json")
cache = json.load(open(cache_p)) if os.path.exists(cache_p) else {}
if cache.get("voice") != "me": cache = {"voice": "me"}
tmp = os.path.join(a.out, "_takes"); os.makedirs(tmp, exist_ok=True)

for si, scene in enumerate(sc["scenes"]):
    ex, cfg = EXPR.get(scene["kind"], (0.5, 0.5))
    for gi, text in enumerate(scene["segs"]):
        key = f"{si}_{gi}"
        if a.only is not None and key not in a.only: continue
        if a.only is None and key in cache and cache[key]["text"] == text: continue
        need = [(w, alt[0] if alt else w) for w, *alt in keys if w in text]
        best = None
        for i in range(a.takes + 3):  # extra tries only if key words keep failing
            if i >= a.takes and best and best[0] > -1: break
            spell = text
            if i >= 1:  # from the 2nd take, use pronunciation spelling for stubborn words
                for w, alt in need: spell = spell.replace(w, alt)
            wav = os.path.join(tmp, f"{key}_{i}.wav")
            words = mv.synth(spell, wav, ex, cfg)
            _, asr = mv._models()
            heard = "".join(s.text for s in asr.transcribe(mv._pcm16k(wav), language="ko")[0])
            acc = difflib.SequenceMatcher(None, norm(text), norm(heard)).ratio()
            keys_ok = all(w in norm(heard) or alt in norm(heard) for w, alt in need)
            gaps = [b[0] - c[1] for c, b in zip(words, words[1:])]
            stall = max([0] + gaps)
            dur = words[-1][1]; rate = len(norm(text)) / max(dur, 0.1)
            score = acc - 0.4 * max(0, stall - 0.35) + 0.02 * rate - (0 if keys_ok else 1.0)
            print(f"  {key} take{i} acc={acc:.2f} stall={stall:.2f}s rate={rate:.1f} keys={keys_ok} -> {score:.2f} | {heard.strip()}", flush=True)
            if best is None or score > best[0]:
                for w, t in zip(words, text.split()): w[2] = t
                best = (score, wav, words)
        _, wav, words = best
        mp3 = os.path.join(a.out, f"v{key}.mp3")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-af", f"atempo={a.tempo}", "-b:a", "192k", mp3], check=True)
        cache[key] = {"text": text, "words": [[s / a.tempo, e / a.tempo, w] for s, e, w in words]}
        json.dump(cache, open(cache_p, "w"), ensure_ascii=False)
        print(f"PICK {key} score={best[0]:.2f}", flush=True)
