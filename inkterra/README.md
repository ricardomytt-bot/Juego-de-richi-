# Inkterra 3D

RPG de criaturas hechas de tinta (Doodlings), en 3D y en el navegador. Es la misma demo del Capítulo 1 (historia, criaturas, trazos, retos y combates 2 contra 2) llevada a 3D con figuras facetadas tipo juguete.

## Jugar

El juego usa módulos de JavaScript, así que necesita un servidor web (no abre con doble clic):

```
cd inkterra
python3 -m http.server 8000
```

Luego abre `http://localhost:8000`.

## Controles

| | Teléfono | Computadora |
|---|---|---|
| Moverse | Pulgar en la mitad izquierda | WASD o flechas |
| Girar cámara | Arrastrar en la mitad derecha | Arrastrar con el ratón, Q / R |
| Acercar | | Rueda del ratón |
| Actuar / avanzar texto | Botón Actuar | E, Espacio o Enter |
| Cuaderno | Botón del cuaderno | M o Esc |

La partida se guarda sola en el navegador, y también en los Lienzos. En Cuaderno > Opciones se cambia idioma, sonido, dibujo asistido y calidad gráfica.

## Archivos

- `js/game.js`: motor, cámara, combate, menús e historia
- `js/data.js`: criaturas, colores, trazos y retos
- `js/doodlings.js`, `js/people.js`: modelos y animación de criaturas y personajes
- `js/scenery.js`, `js/maps.js`, `js/sets.js`: mundo, mapas y escenarios de las cinemáticas
- `js/kit.js`, `js/gfx.js`, `js/fx.js`: geometría, materiales, luz, posprocesado y efectos
- `js/audio.js`: música y sonidos sintetizados
- `vendor/`: three.js (MIT) y tipografías Baloo 2 y Rubik Wet Paint (OFL)
