# How AI Works — Motion Graphics Explainer

A 66-second, 1080p/30fps motion graphics video explaining how AI works, built with [Remotion](https://remotion.dev).

**Final video:** `out/ai_explainer.mp4`

## Structure

| Time | Scene |
|---|---|
| 0:00 | Hook — particles converge into the title |
| 0:07 | Step 1 · Fuel — data chips stream into the AI |
| 0:08 | Step 2 · The network — animated neural net with signal pulses |
| 0:15 | Step 3 · Training — 3 guess/check/adjust loops + falling error curve |
| 0:23 | Step 4 · Prediction — cat photo scanned, forward pass, confidence bars |
| 0:28 | The flywheel — data → train → deploy → feedback loop |
| 0:31 | Outro — recap pipeline + headline |

## Regenerate

```bash
npm install
python3 scripts/audio.py        # rebuilds public/sfx/*.wav (music + SFX kit)
npx remotion render src/index.ts AIExplainer out/ai_explainer.mp4 --codec h264 --crf 16
```

Chromium is downloaded automatically by Remotion; on minimal Linux images set
`LD_LIBRARY_PATH`/`FONTCONFIG_PATH` to a prefix containing glib/nss/fontconfig libs
(see the deb-extraction approach) if the browser fails to launch.
