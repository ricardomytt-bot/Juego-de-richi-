# Autos y personajes

Modela en Blender por script (paquete `bpy`), exporta a un formato compacto y conserva piezas con nombre: así puedes romperlas, animarlas y pintarlas.

## Auto
- Carrocería continua, biselada; pintura con barniz (`clearcoat`), fibra de carbono con trama, frenos que brillan al frenar, polvo que se acumula.
- Llantas con flanco y banda distintos. No uses líneas muy finas en la normal del caucho: producen anillos de moaré.
- Dos detalles de malla según la distancia.

## Daños
Guarda un acumulado por zona. Al pasar el umbral, oculta la pieza en el auto y suelta una copia con física simple, más astillas y chispas. Umbrales altos: perder el alerón en el primer roce frustra. Los daños bajan un poco el agarre y se reparan en boxes.

## Personas
- Piel: poros en la normal, dos brillos (piel y sudor), luz que se tiñe de rojo en el borde de la sombra.
- Ojos: córnea aparte con reflejo, iris hundido, sombra del párpado.
- Pelo: tarjetas por mechones con brillo que recorre la hebra (Kajiya-Kay) y capas de cuero cabelludo a puntas.
- Tela: pliegues en la normal según la pose, costuras.
- Siempre en movimiento: respiran, parpadean, cambian el peso.
- Con casco se evita la cara: ideal para multitudes y mecánicos.

## Parada en boxes
Tiempos cortos con una sola variable `t`: llega, sube el gato, sale la pistola, cambia la llanta, baja, sale. Cuatro tomas de cámara. Oculta los botones de manejo mientras dura.
