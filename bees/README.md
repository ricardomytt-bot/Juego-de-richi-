# 🐝 Bee's — versión VERTICAL (estilo Clash Royale)

- Pantalla **vertical 540×960**: el carril baja desde la entrada de los insectos (arriba) hasta tu colmena (abajo).
- **Tú eres la Abeja Reina 👑** y diriges a todas las abejas. El **Gran Abuelo Zumbón** 👴 (anciano abeja) te enseña todo: tutorial guiado en el nivel 1-1 (con puntero), avisos de cada enemigo nuevo, intros de jefes y diálogos al ganar/perder. Puedes repetirlo con el botón 📖 Tutorial del menú.
- **La colmena tiene vida (600)**: si los insectos la derriban, ¡pierdes! Los zánganos guardianes siguen limpiando el carril una vez.
- Gráficos animados: alas en vuelo, sombras, rebote al golpear, embestidas, muertes con giro, partículas, luces, clima y fondo con perspectiva por mundo.

# 🐝 Bee's: Defiende la Colmena

Juego horizontal de defensa de torres en pixel art: una **línea ancha** con la colmena a la izquierda, donde colocas tus abejas en 3 niveles de profundidad. Mezcla los carriles de *Plants vs Zombies* 🌻 con el mazo de cartas de *Clash Royale* 👑.
Sin instalación: abre `bees/index.html` en el navegador.

## 🌍 Mundos (4 × 10 niveles)
| Mundo | Mecánica |
|---|---|
| 🌳 La Colmena del Árbol | Tutorial, clima (sol, lluvia, viento) |
| 🌊 El Río | La colmena cae al río: 2 carriles de agua, hay que poner Nenúfares 🪷 (como la piscina de PvZ) |
| 🏜️ La Sequía | Arena y tormentas. **Todo cuesta +50%** y el néctar escasea |
| 🌙 La Noche | Oscuridad: alumbra con el ratón 🔦 y atrapa luciérnagas ✨ |

Nivel 5 = 👹 mini jefe · Nivel 10 = 👑 jefe final · Niveles 3 y 8 = ⭐ mini jefe sorpresa.

## 🎮 Controles
Clic en carta y luego en la casilla · `1-8` cartas · `Q` `W` `E` poderes de la Reina · `X` pala · `F` velocidad x2 · `P` pausa · clic derecho cancela.

## ✨ Incluido
Modo Historia · Infinito · Duelo ranked con copas (rival **simulado**, aún sin servidor) · minijuego de polen · mazo de 8 cartas con 14 cartas y 4 rarezas ·
mejora de cartas · cofres · tienda con skins (pirata, ninja, astronauta, navidad) · perfil y logros · colmena/clan (simulado) · recompensa y misiones diarias ·
combos · poderes de la Reina · estrellas por nivel · huevos dorados secretos · mascota larva · emotes · música chiptune · modo daltónico. El progreso se guarda en `localStorage`.

## 🧱 Archivos
`data.js` (cartas, mundos, enemigos, generador de niveles) · `sprites.js` (pixel art procedural) · `audio.js` · `game.js` (motor) · `ui.js` (menús y guardado).
Para ajustar la dificultad edita `levelDiff`, `genLevel` y los valores de `WORLDS`/`ED` en `data.js`.

## 🎨 Gráficos
Sprites dibujados a 2x con un *shader de pixel art* propio (luz, 5 tonos con matiz, dithering, contorno de color), alas animadas, sombras, fondos por capas con parallax de nubes, props sombreados (colmena gigante, árboles, cactus…), iluminación aditiva, partículas, viñeta y HUD de madera con panal. El lienzo renderiza a 2x para verse nítido.
