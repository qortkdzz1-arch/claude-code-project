"""Narration QC + polish in 0.1 s frames.

analyze(): per segment, a 100 ms frame table (level dB, speech/silence), the pauses inside the
sentence, speaking rate (Hangul syllables per second of speech) and the level of speech frames.
polish_all(): makes the read sound more even and natural:
  - pauses: after ? ! . about 0.30 s, after a comma about 0.18 s, any other gap in a phrase 0.10 s
  - rate: each sentence time-stretched (pitch kept) toward the median rate, at most +-8 %
  - level: speech frames of every sentence brought to the same loudness
  - word timings are remapped through every edit, so captions stay in sync
asr_check(): transcribes each segment back (faster-whisper) and lists words that differ from the script.

CLI: python3 tools/narration_qc.py <public/dir> <script.json>  -> prints the report, writes qc_frames.csv
"""
import json, os, re, subprocess, sys
import numpy as np

SR = 44100
FR = 0.1  # report frame
HOP = 0.01  # edit resolution

def hangul(s):
    return len(re.findall(r"[가-힣0-9]", s))

def frames_db(x, step):
    n = int(step * SR)
    k = len(x) // n
    if k == 0: return np.array([-90.0])
    r = np.sqrt(np.mean(x[: k * n].reshape(k, n) ** 2, axis=1) + 1e-12)
    return 20 * np.log10(r)

def silent_runs(x, min_len=0.08):
    db = frames_db(x, HOP)
    thr = db.max() - 38
    sil = db < thr
    runs, i = [], 0
    while i < len(sil):
        if sil[i]:
            j = i
            while j < len(sil) and sil[j]: j += 1
            if i > 0 and j < len(sil) and (j - i) * HOP >= min_len: runs.append((i * HOP, j * HOP))
            i = j
        else: i += 1
    return runs

def punct_after(text, words):
    """punctuation (or '') that follows each word in the script text"""
    out, pos = [], 0
    for _, _, w in words:
        k = text.find(w, pos)
        if k < 0: out.append(""); continue
        pos = k + len(w)
        m = re.match(r"\s*([,.?!…~]+)", text[pos:])
        out.append(m.group(1)[0] if m else "")
    return out

def target_pause(p):
    if p == "?": return 0.40
    if p in "!.": return 0.30
    if p == ",": return 0.22
    return 0.10

def speech_rate(x, words, text):
    runs = silent_runs(x)
    dur = len(x) / SR - sum(b - a for a, b in runs)
    return hangul(text) / max(dur, 0.1)

def speech_level(x):
    db = frames_db(x, HOP)
    s = db[db > db.max() - 30]
    return float(np.mean(s)) if len(s) else -30.0

def analyze(x, words, text):
    db = frames_db(x, FR)
    thr = db.max() - 38
    runs = silent_runs(x)
    pa = punct_after(text, words)
    pauses = []
    for a, b in runs:
        wi = max([i for i, w in enumerate(words) if w[0] < a] or [-1])
        p = pa[wi] if wi >= 0 else ""
        pauses.append({"at": round(a, 2), "len": round(b - a, 2), "after": words[wi][2] if wi >= 0 else "", "punct": p, "target": target_pause(p)})
    return {
        "dur": round(len(x) / SR, 2),
        "rate": round(speech_rate(x, words, text), 2),
        "level": round(speech_level(x), 1),
        "frames": [[round(i * FR, 1), round(float(v), 1), "말" if v >= thr else "쉼"] for i, v in enumerate(db)],
        "pauses": pauses,
    }

# ---------- editing with a time map ----------
def remap(words, cuts):
    """cuts: list of (t, delta) applied in order of t; delta<0 removes time after t"""
    out = []
    for s, e, w in words:
        def m(t):
            d = 0.0
            for ct, dl in cuts:
                if t > ct: d += max(dl, -(t - ct)) if dl < 0 else dl
            return t + d
        out.append([m(s), m(e), w])
    return out

def fix_pauses(x, words, text):
    runs = silent_runs(x)
    # snap word starts that fall inside a silence to where the sound starts
    words = [[(b if a < s < b else s), e, w] for s, e, w in words for a, b in [next(((a, b) for a, b in runs if a < s < b), (0, 0))]]
    pa = punct_after(text, words)
    pieces, cuts, last = [], [], 0
    for a, b in runs:
        wi = max([i for i, w in enumerate(words) if w[0] < a] or [-1])
        tgt = target_pause(pa[wi] if wi >= 0 else "")
        cur = b - a
        if abs(cur - tgt) < 0.04: continue
        mid = (a + b) / 2
        if cur > tgt:
            rm = cur - tgt
            c0 = mid - rm / 2  # remove the middle of the silence only, never speech
            i0 = int(c0 * SR)
            pieces.append(x[last:i0])
            last = i0 + int(rm * SR)
            cuts.append((c0, -rm))
        else:
            add = tgt - cur
            i0 = int(mid * SR)
            pieces.append(x[last:i0])
            pieces.append(np.zeros(int(add * SR), np.float32))
            last = i0
            cuts.append((mid, add))
    pieces.append(x[last:])
    y = np.concatenate(pieces) if pieces else x
    return y, remap(words, cuts)

def atempo(x, tempo):
    if abs(tempo - 1) < 0.01: return x
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                          "-filter:a", f"atempo={tempo:.4f}", "-f", "f32le", "-"], input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()

def polish_all(segs, max_stretch=0.08):
    """segs: list of dicts {x, words, text}; returns new list and a report"""
    fixed = []
    for s in segs:
        y, w = fix_pauses(s["x"], s["words"], s["text"])
        fixed.append({**s, "x": y, "words": w})
    rates = [speech_rate(s["x"], s["words"], s["text"]) for s in fixed]
    target = float(np.median(rates))
    levels = [speech_level(s["x"]) for s in fixed]
    lv_t = float(np.median(levels))
    out, rep = [], []
    for s, r, lv in zip(fixed, rates, levels):
        tempo = float(np.clip(target / r, 1 - max_stretch, 1 + max_stretch))
        y = atempo(s["x"], tempo)
        w = [[a / tempo, b / tempo, t] for a, b, t in s["words"]]
        g = 10 ** ((lv_t - lv) / 20)
        y = y * g
        out.append({**s, "x": y.astype(np.float32), "words": w})
        rep.append({"text": s["text"][:24], "rate_before": round(r, 2), "tempo": round(tempo, 3), "gain_db": round(lv_t - lv, 1)})
    return out, {"target_rate": round(target, 2), "segments": rep}

# ---------- pronunciation check ----------
_asr = None
def asr_check(x, text):
    global _asr
    from faster_whisper import WhisperModel
    if _asr is None: _asr = WhisperModel("small", device="cpu", compute_type="int8")
    y = np.interp(np.arange(0, len(x), SR / 16000), np.arange(len(x)), x).astype(np.float32)
    segs, _ = _asr.transcribe(y, language="ko", beam_size=5)
    heard = " ".join(s.text.strip() for s in segs)
    a = re.sub(r"[^가-힣0-9]", "", text); b = re.sub(r"[^가-힣0-9]", "", heard)
    import difflib
    sm = difflib.SequenceMatcher(None, a, b)
    diffs = [(a[i1:i2], b[j1:j2]) for op, i1, i2, j1, j2 in sm.get_opcodes() if op != "equal"]
    return {"heard": heard, "match": round(sm.ratio(), 3), "diffs": diffs}

def pcm(path):
    raw = subprocess.check_output(["ffmpeg", "-loglevel", "error", "-i", path, "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"])
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768

if __name__ == "__main__":
    d, sp = sys.argv[1], sys.argv[2]
    script = json.load(open(sp)); cache = json.load(open(os.path.join(d, "tts_cache.json")))
    rows = ["seg,t,db,state"]
    for si, sc in enumerate(script["scenes"]):
        for gi, text in enumerate(sc["segs"]):
            key = f"{si}_{gi}"
            x = pcm(os.path.join(d, f"v{key}.mp3"))
            nz = np.where(np.abs(x) > 0.01)[0]; x = x[nz[0]: nz[-1]]
            sh = nz[0] / SR
            words = [[s - sh, e - sh, w] for s, e, w in cache[key]["words"]]
            a = analyze(x, words, text)
            bad = [p for p in a["pauses"] if abs(p["len"] - p["target"]) >= 0.04]
            print(f"[{key}] {text}\n  길이 {a['dur']}s · 말 속도 {a['rate']}음절/초 · 음량 {a['level']}dB · 쉼 {len(a['pauses'])}개 (어색 {len(bad)})")
            for p in bad: print(f"    {p['at']:5.2f}s '{p['after']}{p['punct']}' 뒤 쉼 {p['len']:.2f}s → {p['target']:.2f}s")
            if "--asr" in sys.argv:
                r = asr_check(x, text)
                print(f"  들린 말: {r['heard']}  (일치 {r['match']})" + (f"  다름: {r['diffs']}" if r["diffs"] else ""))
            rows += [f"{key},{t},{v},{s}" for t, v, s in a["frames"]]
    open(os.path.join(d, "qc_frames.csv"), "w").write("\n".join(rows))
