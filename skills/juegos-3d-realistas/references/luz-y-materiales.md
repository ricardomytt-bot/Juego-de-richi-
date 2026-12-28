# Luz y materiales

## Cielo que ilumina
Dibuja el cielo en un shader (degradado, nubes de ruido, disco solar) y conviértelo en luz con `PMREMGenerator.fromScene`. **Oculta el disco solar al generarla** o aparecen puntos blancos. Regenera solo cuando el cambio ya se nota (5 pasos de lluvia, 9 de hora), alternando dos destinos.

## Proporción sol / ambiente
Sol 3 a 4, ambiente 0.05 a 0.2. Si el ambiente sube, todo se aplana; si es casi cero, las sombras se vuelven tinta azul. El azul de la sombra viene del color del cielo: baja su saturación antes de subir el ambiente.

## Sombras en dos niveles
1. **Cercana**: caja de unos 100 m que sigue a la cámara. Ajusta su centro a múltiplos del tamaño de un texel para que no tiemble.
2. **Lejana**: caja fija de todo el escenario (2048 o 4096), con `shadow.autoUpdate = false`. Redibújala solo cuando el sol se mueva. No incluyas lo que se mueve o dejará fantasmas.

En three.js r128 se logra con una segunda luz direccional de color negro, cambiando `lights_fragment_begin` para mezclar ambas según la distancia al borde de la primera:
```glsl
vec2 e = abs(vDirectionalShadowCoord[0].xy - .5) * 2.;
float k = smoothstep(.82, .97, max(e.x, e.y));
directLight.color *= mix(cerca, lejos, k);
```
Es la técnica que más quita la sensación de «recortes pegados».

## Contacto
Un plano con mancha suave bajo cada objeto móvil, además de la oclusión ambiental (radio de 2 a 5 m que crece con la distancia).

## Color
- Los albedos reales son apagados: pasto `(.06,.09,.03)`, asfalto `(.05)`, concreto `(.3)`, en espacio lineal.
- Curva ACES, saturación final cercana a 1, contraste ligero, viñeta suave. Demasiado bloom delata lo barato.

## Superficies
Mezcla tres escalas de ruido: decenas de metros (manchas), metros (parches) y centímetros (grano). El grano se desvanece con la distancia.
- **Asfalto**: gris neutro, grano, línea de goma más oscura y lisa, parches rectangulares, juntas finas. Evita el ruido celular como grieta: parece panal.
- **Muro**: perfil con espesor y base ancha, juntas cada 4 m, pintura con desconchones pequeños, marcas de llanta, suciedad abajo.
- **Líneas finas** (malla, juntas): calcula la cobertura con `fwidth` para que se desvanezcan en vez de parpadear.

## Ventanas con interior
Sin geometría: con la dirección de vista en espacio local, corta un cuarto imaginario (caja) detrás de cada ventana y pinta la pared, el techo o el piso que toque primero. Añade cortinas al azar y pocas luces encendidas (de 30 a 40 % de noche).
