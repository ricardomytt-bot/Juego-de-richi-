# En este pueblo… si te enojas te conviertes en gallina
Corto vertical (1080×1920, 30 fps). Reutiliza motor, voces y sonido de `../video/src`.
- `GUION.md`: guion aprobado. `src/guion.json`: diálogos grabados. `src/tomas.json`: toma elegida de cada frase.
- `src/gallina_blender.py` → `assets/gallinas.glb`; `src/gallina.js`: gallina articulada; `src/historia.js`: escenas.
- `python src/sonido.py audio/voces src/tomas.json` → `audio/mezcla.wav` y `src/tiempos.json`.
- `src/hacer.sh historia && node src/render.cjs fotogramas 0 1`, y unir con ffmpeg como en `../video/README.md`.
