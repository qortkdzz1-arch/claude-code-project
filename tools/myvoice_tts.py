"""Narrate text in the channel owner's own voice (zero-shot voice cloning).

Engine: Chatterbox Multilingual (Resemble AI, MIT license, Korean supported).
Word timings: faster-whisper word timestamps, mapped back onto the script's own words.

  from myvoice_tts import synth
  words = synth("안녕하세요, 만약연구소입니다.", "out.wav")   # [[start, end, word], ...] seconds

CLI test:  python3 tools/myvoice_tts.py "테스트 문장입니다." /tmp/test.wav
Reference voice: voice/me/reference.wav (gitignored; see .claude/skills/my-voice/SKILL.md)
"""
import os, sys
os.environ.setdefault("HF_HUB_DISABLE_XET", "1")  # xet CDN hosts are not on the allowlist
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REF = os.environ.get("MYVOICE_REF", os.path.join(ROOT, "voice", "me", "reference.wav"))
EXAGGERATION = float(os.environ.get("MYVOICE_EXAGGERATION", "0.5"))  # emotion intensity
CFG = float(os.environ.get("MYVOICE_CFG", "0.5"))                    # lower = slower, calmer pacing

_tts = _asr = None

def _models():
    global _tts, _asr
    if _tts is None:
        if not os.path.exists(REF):
            sys.exit(f"내 목소리 샘플이 없습니다: {REF}  (.claude/skills/my-voice/SKILL.md 참고)")
        from chatterbox.mtl_tts import ChatterboxMultilingualTTS
        from faster_whisper import WhisperModel
        _tts = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
        _asr = WhisperModel("small", device="cpu", compute_type="int8")
    return _tts, _asr

def _align(script_text, asr_words):
    """Spread the script's words over the recognized audio by character position."""
    pts_c, pts_t, c = [0], [asr_words[0][0]], 0
    for s, e, w in asr_words:
        n = len(w.replace(" ", ""))
        pts_c += [c, c + n]; pts_t += [s, e]; c += n
    toks, out, k = script_text.split(), [], 0
    total = sum(len(t) for t in toks)
    scale = c / total if total else 1
    for t in toks:
        a, b = k * scale, (k + len(t)) * scale; k += len(t)
        out.append([float(np.interp(a, pts_c, pts_t)), float(np.interp(b, pts_c, pts_t)), t])
    return out

def _pcm16k(path):
    """Decode with ffmpeg (avoids PyAV version mismatches inside faster-whisper)."""
    import subprocess
    raw = subprocess.check_output(["ffmpeg", "-loglevel", "error", "-i", path, "-f", "s16le", "-ac", "1", "-ar", "16000", "-"])
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768

def synth(text, out_wav, exaggeration=None, cfg=None):
    import torchaudio as ta
    tts, asr = _models()
    wav = tts.generate(text, language_id="ko", audio_prompt_path=REF,
                       exaggeration=EXAGGERATION if exaggeration is None else exaggeration,
                       cfg_weight=CFG if cfg is None else cfg)
    ta.save(out_wav, wav, tts.sr)
    segs, _ = asr.transcribe(_pcm16k(out_wav), language="ko", word_timestamps=True)
    asr_words = [[w.start, w.end, w.word.strip()] for s in segs for w in s.words if w.word.strip()]
    if not asr_words:
        dur = wav.shape[-1] / tts.sr
        asr_words = [[0.0, dur, text]]
    # the model often adds 1-3 s of breath/noise after the sentence: cut just after the last word
    end = min(wav.shape[-1], int((asr_words[-1][1] + 0.18) * tts.sr))
    ta.save(out_wav, wav[..., :end], tts.sr)
    return _align(text, asr_words)

if __name__ == "__main__":
    print(synth(sys.argv[1], sys.argv[2]))
