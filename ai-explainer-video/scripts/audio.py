import numpy as np
import wave
import os

SR = 44100
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "sfx")
BPM = 90.0
BEAT = 60.0 / BPM
BAR = BEAT * 4
TOTAL = 66.0


def env_ad(n, a, r, sr=SR):
    t = np.arange(n) / sr
    e = np.minimum(t / max(a, 1e-4), 1.0) * np.minimum((n / sr - t) / max(r, 1e-4), 1.0)
    return np.clip(e, 0, 1)


def save(name, x, gain=1.0):
    x = np.tanh(1.1 * x * gain) / 1.1
    peak = np.max(np.abs(x)) or 1.0
    x = x / peak * 0.85
    pcm = (x * 32767).astype(np.int16)
    path = os.path.join(OUT, name)
    with wave.open(path, "w") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        st = np.stack([pcm, np.roll(pcm, int(0.012 * SR))], axis=1)
        w.writeframes(st.tobytes())
    print("wrote", name, f"{len(pcm)/SR:.2f}s")


def music():
    n = int(TOTAL * SR)
    mix = np.zeros(n)
    chords = [
        [220.00, 261.63, 329.63],
        [174.61, 220.00, 261.63],
        [196.00, 261.63, 329.63],
        [196.00, 246.94, 293.66],
    ]
    roots = [110.00, 87.31, 65.41, 98.00]
    scales = [
        [440.00, 523.25, 659.26, 392.00, 493.88],
        [349.23, 440.00, 523.25, 392.00, 523.25],
        [392.00, 523.25, 659.26, 587.33, 440.00],
        [392.00, 493.88, 587.33, 440.00, 587.33],
    ]
    nbars = 24
    for bar in range(nbars):
        t0 = bar * BAR
        i0 = int(t0 * SR)
        dur = BAR + 1.1
        i1 = min(int((t0 + dur) * SR), n)
        if i0 >= n:
            break
        m = i1 - i0
        tt = np.arange(m) / SR
        e = env_ad(m, 0.9, 1.1)
        pad = np.zeros(m)
        for f in chords[bar % 4]:
            for det in (0.9985, 1.0015):
                ph = 2 * np.pi * f * det * tt + (bar * 7 + hash(f) % 100) * 0.13
                pad += np.sin(ph)
            pad += 0.35 * np.sin(2 * np.pi * f * 2 * tt + 1.0)
        pad /= 8.0
        mix[i0:i1] += 0.30 * pad * e
        bass = np.sin(2 * np.pi * roots[bar % 4] * tt)
        bass += 0.3 * np.sin(2 * np.pi * roots[bar % 4] * 2 * tt)
        mix[i0:i1] += 0.16 * bass * env_ad(m, 0.08, BAR * 0.9)
        for beat in (0, 2):
            ts = t0 + beat * BEAT
            j0 = int(ts * SR)
            if j0 >= n:
                continue
            f = scales[bar % 4][(bar * 2 + beat // 2) % 5]
            d = 0.9
            m2 = int(d * SR)
            tt2 = np.arange(m2) / SR
            plk = np.sin(2 * np.pi * f * tt2) * np.exp(-tt2 / 0.28)
            plk += 0.4 * np.sin(2 * np.pi * f * 2.01 * tt2) * np.exp(-tt2 / 0.12)
            for delay, g in ((0.4, 0.38), (0.8, 0.15)):
                k = j0 + int(delay * SR)
                if k + m2 <= n:
                    mix[k:k + m2] += g * plk
            j1 = min(j0 + m2, n)
            mix[j0:j1] += 0.11 * plk[: j1 - j0]
    fade_in = int(1.2 * SR)
    mix[:fade_in] *= np.linspace(0, 1, fade_in)
    fade_out = int(2.8 * SR)
    mix[-fade_out:] *= np.linspace(1, 0, fade_out)
    save("music.wav", mix, gain=0.9)


def whoosh():
    d = 0.7
    n = int(d * SR)
    t = np.arange(n) / SR
    rng = np.random.default_rng(1)
    noise = rng.standard_normal(n)
    f = np.linspace(300, 3800, n)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = noise * np.sin(ph) * 0.4 + noise * 0.2
    x *= np.sin(np.pi * t / d) ** 1.5
    save("whoosh.wav", x, gain=0.8)


def riser():
    d = 1.6
    n = int(d * SR)
    t = np.arange(n) / SR
    rng = np.random.default_rng(2)
    noise = rng.standard_normal(n)
    f = np.linspace(200, 2400, n)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = noise * np.sin(ph) * 0.5
    x *= (t / d) ** 2
    sweep = np.sin(2 * np.pi * np.cumsum(np.linspace(80, 640, n)) / SR) * (t / d) ** 1.5 * 0.5
    save("riser.wav", x * 0.8 + sweep, gain=0.7)


def bass_hit():
    d = 0.9
    n = int(d * SR)
    t = np.arange(n) / SR
    f = np.linspace(160, 38, n)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * np.exp(-t / 0.28)
    x += 0.4 * np.sin(2 * ph) * np.exp(-t / 0.1)
    save("bass_hit.wav", x, gain=0.9)


def pop():
    d = 0.12
    n = int(d * SR)
    t = np.arange(n) / SR
    f = np.linspace(900, 320, n)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.035)
    save("pop.wav", x, gain=0.6)


def tick():
    d = 0.05
    n = int(d * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * 2200 * t) * np.exp(-t / 0.008)
    save("tick.wav", x, gain=0.35)


def shimmer():
    d = 1.4
    n = int(d * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for i, f in enumerate([1046.5, 1318.5, 1568.0, 2093.0]):
        st = int(i * 0.07 * SR)
        m = n - st
        tt = t[:m]
        x[st:] += np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.5) * 0.25
    save("shimmer.wav", x, gain=0.5)


def chime():
    d = 2.2
    n = int(d * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for f, g in ((523.25, 0.4), (659.26, 0.3), (783.99, 0.25), (1046.5, 0.2)):
        x += np.sin(2 * np.pi * f * t) * np.exp(-t / 0.9) * g
        x += np.sin(2 * np.pi * f * 2 * t) * np.exp(-t / 0.4) * g * 0.2
    save("chime.wav", x, gain=0.5)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    music()
    whoosh()
    riser()
    bass_hit()
    pop()
    tick()
    shimmer()
    chime()
