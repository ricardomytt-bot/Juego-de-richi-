# Infiltrato (beta)

Juego 3D de mundo abierto para el navegador. Eres Marco Ferri, un policía infiltrado en la familia Barone, en la ciudad italiana ficticia de Porto Sant'Elmo.

- Tutorial y seis misiones principales, con dos finales
- Cuatro encargos: reparto, carrera, cobros y robo de coches
- 15 pruebas ocultas, ocho lugares por descubrir, tiendas, trajes y coches
- Policía con niveles de búsqueda, tráfico, peatones y ciclo de día y noche

## Cómo abrirlo

Usa módulos de JavaScript, así que necesita un servidor web (no funciona con doble clic en el archivo):

    cd infiltrato && python3 -m http.server 8000

Luego abre http://localhost:8000. También funciona con GitHub Pages.

## Controles

| Acción | Teclado y ratón | Táctil |
| --- | --- | --- |
| Moverse, conducir | WASD | Joystick, Gas y Freno |
| Mirar | Ratón | Deslizar a la derecha |
| Correr | Shift | Joystick a fondo |
| Saltar, freno de mano | Espacio | Saltar, Freno de mano |
| Agacharse | C | Agachar |
| Hablar, entrar, noquear | E | Botón central |
| Subir y bajar del coche | F | Botón central, Bajar |
| Apuntar y disparar | Clic derecho e izquierdo | Apuntar y Disparar |
| Cambiar de arma, recargar | Q, R | Arma, Recargar |
| Mapa, pausa | M, Esc | Mapa, Pausa |

## Archivos

- `js/world.js` ciudad, `js/env.js` cielo y luz, `js/chars.js` personajes, `js/vehicles.js` vehículos
- `js/game.js` jugador, IA, policía y combate; `js/missions.js` historia y encargos
- `js/ui.js`, `js/input.js`, `js/audio.js`, `js/main.js`

## Licencias

- three.js 0.170: MIT (`vendor/three.LICENSE`)
- Personajes derivados de los recursos base de MakeHuman, tomados del paquete npm `makehuman-data`, cuyos metadatos indican AGPL-3.0. El proyecto MakeHuman publica sus recursos base como CC0, pero conviene confirmarlo antes de un uso comercial.
- Texturas, ciudad, vehículos, música y sonidos: generados por código para este juego.
