# Orbek: pump + pressure tank ad, code-made 3D

30 s Reels ad (9:16, 1080x1920) for the Orbek plumbing store. Everything is drawn with three.js (no paid or AI generators):
PBR materials with environment reflections, soft shadows, bloom, film grade, a cut-away pressure tank with the membrane,
an overheating pump, a live pressure gauge and HUD graph, and a product turntable finale.

- `scene.js` — the whole film: models, timeline (`pumpOn`, `pressure`, `SHOTS`), captions (`WORDS`, `HEADS`).
- `render.mjs` — headless Chromium renderer (`stills <dir> t...` or `video <out> f0 f1`).
- `build.sh <original.mp4>` — renders 0–25 s, appends the original 25–30 s brand card and the original Uzbek voice track.

Caption timings follow the original voice (read off the original video at 0.25 s steps).
