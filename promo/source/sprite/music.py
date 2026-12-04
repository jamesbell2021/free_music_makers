"""Renders the SpriteForge promo's chiptune bed (128 bpm, A minor) with numpy. Usage: music.py SECONDS OUT.wav"""
import sys, wave, numpy as np
SR = 44100; dur = float(sys.argv[1]); N = int(SR * (dur + 0.5)); L = np.zeros(N, np.float32); R = np.zeros(N, np.float32)
beat = 60 / 128; step = beat / 4
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def pulse(f, n, duty):
    ph = (np.arange(n) * f / SR) % 1; return np.where(ph < duty, 1.0, -1.0).astype(np.float32)
def tri(f, n):
    ph = (np.arange(n) * f / SR) % 1; return (2 * np.abs(2 * ph - 1) - 1).astype(np.float32)
rng = np.random.default_rng(7)
def add(sig, t, gain, pan=0.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if i >= N: return
    s = sig[:j - i] * gain; L[i:j] += s * (1 - max(0, pan)); R[i:j] += s * (1 + min(0, pan))
def env(n, a, d, sus=0.0):
    t = np.arange(n) / SR; return (np.minimum(1, t / a) * np.exp(-t / d) * (1 - sus) + sus * np.minimum(1, t / a)).astype(np.float32)
CH = [(57, [57, 60, 64]), (53, [53, 57, 60]), (48, [48, 52, 55]), (55, [55, 59, 62])]   # Am F C G: bass note + chord tones
MEL = [[69, 72, 76, 72, 69, 72, 76, 79], [65, 69, 72, 69, 65, 69, 72, 77], [67, 72, 76, 72, 67, 72, 76, 79], [67, 71, 74, 71, 67, 71, 74, 79]]
bars = int(dur / (beat * 4)) + 1
for b in range(bars):
    t0 = b * beat * 4; root, tones = CH[b % 4]
    for k in range(16):   # bass: driving 8ths with octave pops
        if k % 2 == 0:
            n = int(step * 1.9 * SR); f = hz(root - 12 + (12 if k % 8 == 6 else 0)); add(tri(f, n) * env(n, .002, .12, .35), t0 + k * step, .55)
    for k in range(16):   # arpeggio: pulse 25%
        n = int(step * 0.9 * SR); m = tones[k % 3] + (12 if k % 6 >= 3 else 0)
        add(pulse(hz(m), n, .25) * env(n, .002, .07), t0 + k * step, .15 if b < 2 else .2, pan=-.35)
    if b >= 2:   # lead melody, 8ths
        for k in range(8):
            n = int(step * 1.9 * SR); add(pulse(hz(MEL[b % 4][k] + (12 if b >= 6 else 0)), n, .5) * env(n, .003, .16, .25), t0 + k * 2 * step, .16, pan=.3)
    for q in range(4):   # drums
        tk = t0 + q * beat; n = int(.14 * SR); tt = np.arange(n) / SR
        add(np.sin(2 * np.pi * (140 * np.exp(-tt * 28) + 45) * tt) * np.exp(-tt * 22), tk, .7)
        if q % 2 == 1:
            n = int(.16 * SR); add(rng.uniform(-1, 1, n).astype(np.float32) * np.exp(-np.arange(n) / SR * 26), tk, .28)
        for h in (0, .5):
            n = int(.04 * SR); add(rng.uniform(-1, 1, n).astype(np.float32) * np.exp(-np.arange(n) / SR * 90), tk + h * beat, .1 if h == 0 else .07)
# soft clip, fade in/out, to 16-bit
x = np.stack([L, R], 1)[:int(SR * dur)]; fi = int(.05 * SR); fo = int(1.2 * SR)
x[:fi] *= np.linspace(0, 1, fi)[:, None]; x[-fo:] *= np.linspace(1, 0, fo)[:, None]
x = np.tanh(x * 1.1) * .8
w = wave.open(sys.argv[2], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes()); w.close()
