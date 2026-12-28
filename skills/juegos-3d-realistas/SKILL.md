---
name: juegos-3d-realistas
description: Convierte juegos 3D web (three.js/WebGL) en algo que se ve realista y corre bien en teléfono, con 32 técnicas probadas de luz, sombra, materiales, vegetación, autos, personajes, clima, daños, cámaras, sonido y rendimiento. Usa esta skill siempre que se pida crear o mejorar un juego 3D o una escena 3D, o cuando alguien diga «hazlo realista», «hyperrealista», «se ve genérico», «parece de PlayStation 3», «se ve plano», «parecen PNG pegados», «se ve borroso», «mejora los gráficos», «mejora la luz», «va lento» o «ponle sonido», aunque no mencione three.js ni técnicas concretas.
---

# Juegos 3D realistas

«Hazlo realista» es muy vago. Esta skill lo traduce a técnicas concretas, en el orden en que más se notan.

## 1. Mira antes de tocar

Captura el juego como lo ve quien juega (misma cámara, tamaño de teléfono, a mitad de partida) y busca cuál de estos síntomas tiene. Casi siempre falta luz o geometría, no «más textura».

| Síntoma | Causa habitual | Remedio |
|---|---|---|
| «Parecen PNG pegados» | Los objetos lejanos no dan sombra; el suelo es un plano; árboles de una pieza | Sombra lejana, relieve, follaje con sombra interior (`references/mundo.md`) |
| «Se ve genérico / de PS3» | Colores muy saturados, luz ambiente pareja, texturas repetidas | Tono, sol fuerte contra ambiente débil, variación a gran escala (`references/luz-y-materiales.md`) |
| «Se ve borroso» | Resolución baja con desenfoque y grano encima | MSAA, resolución dinámica, enfoque final |
| Los objetos flotan | No hay sombra de contacto | Oclusión ambiental y mancha suave bajo cada objeto |
| Superficies de plástico | Misma rugosidad en todo | Roughness con variación, desgaste, polvo |
| Va lento | Se dibuja lo que no se ve | `references/rendimiento.md` |

## 2. Orden de trabajo

1. **Luz**: un sol, cielo que ilumina (PMREM), exposición y curva de película.
2. **Sombras**: nítida cerca, otra fija para todo el mundo, contacto bajo los objetos.
3. **Forma**: relieve, muros con espesor, bordes biselados. La silueta importa más que la textura.
4. **Materiales**: color, relieve y rugosidad que cambian juntos.
5. **Vida**: viento, público, polvo, clima, hora.
6. **Cámara y sonido**: valen tanto como los gráficos.
7. **Rendimiento**: mide al final de cada paso, no solo al terminar.

Haz un paso, captura, compara con la imagen anterior y sigue. Cambiar todo a la vez impide saber qué ayudó.

## 3. Qué leer

- `references/luz-y-materiales.md`: cielo, sombras en dos niveles, tono, asfalto, muros, ventanas con interior.
- `references/mundo.md`: relieve, pasto, árboles, montañas, edificios.
- `references/autos-y-personajes.md`: carrocería, piel, ojos, pelo, tela, daños, boxes.
- `references/juego-y-sonido.md`: cámaras, repetición, clima, pantalla de carga, motor por capas.
- `references/rendimiento.md`: niveles de calidad, qué recortar, errores que ya nos costaron tiempo.
- `scripts/contar.js`: pégalo en la consola para saber qué se dibuja y en qué pasada.

Lee solo los que toquen al pedido.

## 4. Reglas que evitan rehacer trabajo

- Cada técnica lleva su interruptor. Sirve para el botón de antes y después, y para encontrar cuál cuesta más.
- Tres calidades (ligera, media, alta). Los personajes y vehículos principales deben verse bien en las tres: recorta sombras, reflejos y vegetación antes que a los protagonistas.
- Menús simples: dos o tres botones grandes. Lo demás va detrás de un engranaje.
- Pantalla de carga siempre que algo tarde más de medio segundo; compila los materiales mientras está puesta.
- No copies marcas, circuitos ni caras de personas reales.
- Trabaja sobre una copia si el juego ya está compartido.

## 5. Antes de entregar

- Juega una partida completa con un robot y revisa que la consola no tenga errores.
- Captura todos los escenarios y calidades, en vertical y horizontal, y mira las imágenes de verdad.
- Compara el tiempo por cuadro con la versión anterior y di el resultado aunque sea peor.
- Di qué no pudiste probar: teléfono real, sonido, partidas en línea.
