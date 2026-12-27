#!/usr/bin/env python3
"""잔잔한 숲 배경음 (패드 화음 + 바람 소리) -> music.wav"""
import numpy as np, wave
from script import SCENES
SR = 44100
T = sum(s["d"] for s in SCENES)
n = int(T * SR); t = np.arange(n) / SR
CH = [[220.0, 277.18, 329.63, 440.0], [196.0, 246.94, 293.66, 392.0],
      [174.61, 220.0, 261.63, 349.23], [196.0, 246.94, 329.63, 392.0]]   # A - G - F - G
seg = 8.0
out = np.zeros(n)
for k in range(int(T // seg) + 2):
    f = CH[k % 4]; t0 = k * seg
    env = np.clip((t - t0) / 2.5, 0, 1) * np.clip((t0 + seg + 2.5 - t) / 2.5, 0, 1)
    if not env.any(): continue
    for j, fr in enumerate(f):
        out += env * 0.06 / (j + 1) ** 0.5 * (np.sin(2 * np.pi * fr * t) + 0.3 * np.sin(2 * np.pi * fr * 2.001 * t))
rng = np.random.default_rng(1)
wind = np.convolve(rng.normal(0, 1, n), np.ones(400) / 400, "same")
wind *= 0.25 * (0.6 + 0.4 * np.sin(2 * np.pi * t / 11))
out = out + wind
out *= np.clip(t / 1.5, 0, 1) * np.clip((T - t) / 2.0, 0, 1)
out = out / np.abs(out).max() * 0.35
pcm = (np.repeat(out[:, None], 2, 1) * 32767).astype(np.int16)
with wave.open("music.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print("music.wav", round(T, 1), "s")
