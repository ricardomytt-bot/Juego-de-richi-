# En este pueblo… las mamás son la policía

Corto vertical (1080×1920, 30 fps) hecho con Blender (modelos), Three.js (animación y render) y voces locales.

| Archivo | Qué hace |
|---|---|
| `src/modelos_blender.py` | Modela personajes y utilería en Blender y exporta `assets/modelos.glb` |
| `src/guion.json` | Diálogos |
| `src/reparto.json`, `src/voces.py` | Describe cada personaje y genera sus voces (Qwen3-TTS VoiceDesign) |
| `src/cortar.py` | Corta cada toma en frases y comprueba que se entiendan |
| `src/sonido.py` | Línea de tiempo, música, efectos y mezcla → `src/tiempos.json`, `audio/mezcla.wav` |
| `src/motor.js`, `src/historia.js` | Personajes, cámaras y las 8 escenas |
| `src/render.cjs` | Fotogramas en Chromium |

## Rehacer
```bash
pip install bpy && python src/modelos_blender.py assets/modelos.glb
python src/sonido.py audio/voces src/tomas.json
npm i three@0.180 esbuild playwright && src/hacer.sh historia
node src/render.cjs fotogramas 0 1
ffmpeg -framerate 30 -i fotogramas/%05d.jpg -i audio/mezcla.wav -c:v libx264 -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest video.mp4
```
