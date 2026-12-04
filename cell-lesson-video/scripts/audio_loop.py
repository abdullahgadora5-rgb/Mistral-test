import numpy as np
import wave
import os

SR = 44100
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "sfx")
BPM = 90.0
BEAT = 60.0 / BPM
BAR = BEAT * 4
BARS = 16
TOTAL = BARS * BAR  # seamless loop length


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


def music_loop():
    n = int(TOTAL * SR)
    mix = np.zeros(n)
    chords = [
        [220.00, 261.63, 329.63],
        [174.61, 220.00, 261.63],
        [196.00, 261.63, 329.63],
        [196.00, 246.94, 293.66],
    ]
    roots = [110.00, 87.31, 65.41, 98.00]
    for bar in range(BARS):
        t0 = bar * BAR
        i0 = int(t0 * SR)
        dur = BAR
        m = int(dur * SR)
        tt = np.arange(m) / SR
        # seamless pad envelope: raised-cosine over full bar (no decay tail past loop)
        e = 0.5 - 0.5 * np.cos(2 * np.pi * tt / dur)
        ch = chords[bar % 4]
        pad = np.zeros(m)
        for f in ch:
            pad += np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(2 * np.pi * f * 2 * tt)
        pad *= e * 0.16
        # bass
        root = roots[bar % 4]
        bass = np.sin(2 * np.pi * root * tt) * e * 0.3
        # pluck arpeggio on beats 2 & 4
        pluck = np.zeros(m)
        for beat_i in (1, 3):
            j0 = int(beat_i * BEAT * SR)
            jl = int(0.5 * SR)
            if j0 + jl < m:
                t2 = np.arange(jl) / SR
                f = ch[(bar + beat_i) % 3] * 2
                plk = np.sin(2 * np.pi * f * t2) * np.exp(-t2 * 6) * 0.14
                pluck[j0 : j0 + jl] += plk
        seg = pad + bass + pluck
        end = min(i0 + m, n)
        mix[i0:end] += seg[: end - i0]
    # gentle shimmer
    tt = np.arange(n) / SR
    shimmer = np.sin(2 * np.pi * 1318.5 * tt) * (0.5 - 0.5 * np.cos(2 * np.pi * tt / TOTAL)) * 0.012
    mix += shimmer
    save("music_loop.wav", mix, gain=0.9)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    music_loop()
