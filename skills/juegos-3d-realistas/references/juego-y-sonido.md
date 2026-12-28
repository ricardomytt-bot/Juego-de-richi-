# Juego y sonido

## Cámaras
Persecución, lejana, cabina y cofre. En cabina, oculta el casco propio, muestra volante y manos, y deja el halo. La sacudida depende del golpe y la velocidad.

## Repetición
Guarda posición, giro y velocidad unas 20 veces por segundo en un arreglo circular. Al reproducir, interpola y cambia de toma cada 3 a 7 segundos: cámaras fijas junto a la pista con zoom, dron y cabina. Coloca las cámaras del lado de la pista, delante de la malla.

## Clima y hora
Una variable de lluvia y otra de hora, ambas de 0 a 1. La pista se moja despacio y se seca más despacio aún. Cambia a la vez el cielo, el sol, el reflejo, las partículas, el agarre y el sonido.

## Pantalla de carga
Aparece de inmediato con imagen propia, avance real y un consejo. Mientras está puesta: descarga, construye, compila los materiales y dibuja un cuadro oculto. Si se cancela la carga, un identificador evita que termine la anterior.

## Sonido
- Motor: varias grabaciones en bucle según revoluciones, mezcladas; capa aparte de aceleración, soltado y turbo.
- Rivales: paneo y cambio de tono según velocidad relativa.
- Ambiente: viento, llantas, público por cercanía, lluvia.
- Cada evento visual importante tiene su sonido: golpe, astillas, pistola, gato, trueno.
- Controles separados de música y efectos. El navegador solo deja sonar después de un toque.
