# Gran Premio Turbo Realista

Copia de Gran Premio Turbo con 34 técnicas de gráficos y sonido, cada una con su interruptor en Ajustes > Gráficos y técnicas. El juego original no se modifica.

- `index.html`: página, menú y controles
- `js/game.js`: el juego (carreras, historia, menús, en línea)
- `js/fx.js`: técnicas gráficas (ruido procedural, normal maps, oclusión ambiental, cielo, sombras, reflejos, partículas, luz volumétrica, motion blur, color...)
- `js/fondo.js`: fondos vivos (mar con veleros, globos, ciudad de neón y teleférico)
- `js/world.js`: mundo con relieve, pasto, árboles, muros, malla y edificios con ventanas profundas
- `js/extra.js`: pantalla de carga, clima, daños, cámaras, repetición y boxes
- `js/hair.js`: pelo por mechones
- `js/car.js` y `people/auto.json`: auto esculpido
- `js/people.js` y `people/`: pilotos y personajes con esqueleto y expresiones
- `js/stands.js` y `people/publico.webp`: gradas y público
- `js/sound.js` y `audio/`: motor por capas, rivales en 3D con Doppler, ambiente, golpes y música
- `img/`: fondos de la pantalla de carga (capturas del propio juego)
- `vendor/`: three.js r128 (licencia MIT)

## Créditos

- Cuerpos, piel, pelo y ropa: hechos a partir de los datos de MakeHuman (CC0 1.0). Los pilotos son inventados.
- Auto, gradas, sonidos y música: creados para este juego.

Para probarlo en tu computadora hay que abrirlo con un servidor local, por ejemplo `python3 -m http.server` dentro de esta carpeta.
