# Cell Division — Mitosis & Meiosis (32-min motion graphics lesson)

Remotion project. Built from the user's two biology sheets:

- **Sheet 5 — Mitosis division** (21 slides)
- **Sheet 6 — Meiosis division** (33 slides)

## Structure (30 fps, 1920×1080, 57,600 frames ≈ 32 min)

| Part | Chapters |
|---|---|
| Intro | Title + agenda |
| Cell basics | Anatomy, why cells divide, chromosomes |
| Mitosis | Definition, two jobs (mitosis + cytokinesis), roadmap, Interphase → Telophase (5 stages), review + quiz |
| Meiosis | Definition (2n→n), spermatogenesis, homologous chromosomes & XX/XY, Prophase I (synapsis, tetrad, crossing over), Meiosis I, Meiosis II, fertilization |
| Finale | Mitosis vs Meiosis table, quiz, outro |

## 3D elements
Eight seamless 3D loops (drifting cell field, dividing cells, DNA helix, condensing
chromosomes, spindle fibers, cytokinesis, meiotic tetrad, fertilization) rendered with
@remotion/three + three.js, used as animated backgrounds.

## Render
```bash
npm i
# 3D loops first:
for L in L1 L2 L3 L4 L5 L6 L7 L8; do npx remotion render src/index.ts $L public/loops/$(echo $L | tr 'A-Z' 'a-z').mp4 --codec h264 --crf 18 --scale=0.5; done
# main video:
npx remotion render src/index.ts CellLesson out/master.mp4 --codec h264 --crf 17
# delivery (Telegram ≤50MB):
ffmpeg -i out/master.mp4 -c:v libx264 -preset slow -crf 31 -vf scale=1280:720 -pix_fmt yuv420p -profile:v high -c:a aac -b:a 96k -movflags +faststart out/delivery.mp4
```

Audio: procedural music loop + SFX (`python3 scripts/audio_loop.py`).
