# Rendimiento

## Metas orientativas para teléfono
Menos de 500 a 700 dibujos y 1 a 1.5 millones de triángulos por cuadro en calidad media, contando sombras y reflejo.

## Qué ajustar por nivel
| | Ligera | Media | Alta |
|---|---|---|---|
| Sombra cercana | 1024 | 1536 | 2048 |
| Sombra lejana | no | 2048 | 4096 |
| Oclusión | no | 8 muestras | 14 |
| Pasto | no | 7 000 matas | 15 000 |
| Bordes | suavizado final | MSAA ×2 | MSAA ×4 |

La resolución baja sola si el cuadro tarda y vuelve a subir despacio.

## Recortes que casi no se notan
- Sombra lejana solo cuando se mueve el sol.
- Al reflejo le bastan media resolución y la versión lejana de los árboles, sin pasto ni malla.
- Agrupa por zonas de unos 160 m para que lo que está detrás no se dibuje.

## Errores que ya costaron tiempo (three.js r128)
- `InstancedMesh` nace con `frustumCulled = false`. Dale una `boundingSphere` propia y ponlo en `true`, o dibujarás todo el bosque siempre.
- En los shaders estándar `r0, r1, v0, m0, m1…` son macros: usarlos como variable da «syntax error». Tampoco uses nombres que empiecen con `gl_`.
- Un número JS entero dentro de GLSL (`1*x`) falla: escribe `1.0`.
- No llames a `shadowMap.render` por fuera de `renderer.render`; usa un cuadro de 4×4 con una cámara que no vea nada.
- `customProgramCacheKey` debe cambiar cuando cambia el código inyectado.
- r128 no tiene `CapsuleGeometry`.

## Cómo medir
Dibuja unas cinco veces en el mismo punto y obliga a terminar con `gl.readPixels`; compara con la versión anterior en los mismos puntos. Luego apaga una técnica a la vez.
