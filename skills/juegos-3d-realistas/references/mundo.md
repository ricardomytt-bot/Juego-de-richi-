# Mundo

## Relieve
Una rejilla de 256×256 con altura y distancia al camino. Altura cero cerca del camino, los lagos y las gradas; sube con suavidad a partir de unos 25 m. Guárdala también como textura: el pasto y las reglas de siembra la usan. Todo lo que pongas (árboles, rocas, casas) lee la altura de ahí y se hunde unos centímetros.

## Pasto
Miles de matas instanciadas que se repiten alrededor de la cámara:
```glsl
vec2 c = mod(ig.xy - uCam.xz + S*.5, S) - S*.5 + uCam.xz;
```
Lee altura y distancia de la textura, escala a cero donde no va y desvanece antes del borde. Raíz oscura y punta clara. Normal hacia arriba, para que se funda con el suelo.

## Árboles
El árbol de una bola con palo es lo que más delata. Receta:
1. Tronco y ramas con cilindros que se adelgazan.
2. Una nube de tarjetas de hojas al final de cada rama, chicas y muchas.
3. **Sombra interior en el color de cada vértice**: oscuro cerca del centro y abajo, claro afuera y arriba.
4. Normales que salen del centro de la copa, no de la tarjeta.
5. Luz que atraviesa las hojas a contraluz, sin pasarse o se ven blancas.
6. Dos versiones de geometría por zona. La lejana lleva el tronco dentro de la misma malla.
7. `customDepthMaterial` con la misma transparencia y el mismo viento.

Rellena el color bajo la zona transparente de la textura para que no salgan halos. Agrupa las especies por zonas y evita repartirlas parejo.

## Montañas
Ruido de crestas en tres escalas, con las coordenadas deformadas por otro ruido. Color según la pendiente y la altura: vegetación abajo, roca en lo empinado, nieve arriba. Bruma con el color del horizonte.

## Edificios
Volumen con retranqueos, balcones que sobresalen, aleros, equipos en el techo, planta baja distinta. Cada zona con su tipo: casas de teja, adobe, torres, cabañas. El color varía por copia.
