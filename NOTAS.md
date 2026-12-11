# Notas del proyecto

## Estado (v0.4 · juego completo con coches de imagen)
- **20 coches** de 11 marcas inventadas (Kaido, Raijin, Hikari, Tora, Falke, Lince, Gecko, Toro, Bravo, Stella, Nordik), con logos propios dibujados en código. Sin nombres ni logos reales: los modelos se llaman p. ej. "Lince GT 16V", "Kaido Oni GT-X", "Stella Furia 40". Datos en `js/cars.js`.
- **Sprites de imagen** (desde v0.4): la persona dueña generó los coches en pixel art con ChatGPT (de perfil, mirando a la derecha, sin ruedas, fondo transparente). `tools/sprites.py` los procesa:
  - quita logos que venían pintados (letras de la franja del "73 RS" y el escudo de la puerta del "Furia 40"),
  - reescala a 400 px de largo,
  - saca la **chapa en gris** con su máscara (`assets/cars/<id>_p.png`) para poder repintar, y deja el coche tal cual en `assets/cars/<id>.png`,
  - detecta los **pasos de rueda** (tramos oscuros desde abajo) y guarda tamaño, ruedas y color de fábrica en `js/carmeta.js`.
  - Para regenerar hacen falta los recortes originales (`python3 -I tools/sprites.py <carpeta_recortes> .`); no están en el repositorio.
- En el juego (`Cars.draw`): la chapa se repinta con el modo de mezcla *overlay* (gris de la imagen + color elegido), así se conservan sombras y brillos. Vinilos encima, recortados a la chapa. Acabados: mate (menos contraste), metal (destellos), perla (cambia de tono). Las ruedas (6 diseños, 16 posiciones de giro) se dibujan encima de los pasos de rueda. No hace falta leer píxeles, así que funciona también abriendo el archivo directamente.
- Taller: pintura (color de fábrica + 15 colores, 4 acabados), llantas (diseño, color, tamaño), vinilos (7 + color + número), piezas (altura, faros, neón) y mejoras de motor, turbo, caja, neumáticos, peso y nitro. Se quitaron techo, alerón y lunas porque ya vienen en la imagen.
- Juego: menú, garaje, concesionario, modo carrera (15 rivales en 3 zonas con jefes), carrera rápida, ajustes (sonido, km/h o mph, reinicio). Dinero, compras y récords en `localStorage` (`rr.save`).
- Física (`js/physics.js`): curva de par, 6 marchas, turbo con retardo, límite de agarre, corte, nitro, cabeceo de la carrocería. **El acelerador no hace nada hasta el verde.**
- Sonido sintetizado por tipo de motor (4 cilindros, 6 en línea, V8, bóxer, rotativo, V12…), turbo, válvula, petardeo, chirrido, nitro.
- Tiempos de serie de 12,4 s (Lince GT 16V) a 9,6 s (Stella Furia 40): `node tools/sim.js`.

## Cómo se probó (v0.4)
- Playwright (Chromium de escritorio, ventana de 360×640): hoja con los 20 coches con colores, acabados, vinilos y llantas distintos; menú, garaje (5 pestañas), concesionario, compra de un coche, mejoras de motor y nitro, cambio a mph, carrera rápida completa con nitro y 5/5 cambios perfectos, resultados. Sin errores en consola.
- Antes (v0.4 sin imágenes): pulsar el acelerador antes del verde no arranca; carrera del modo carrera ganada y cobrada.
- **No probado**: en un iPhone real (toques, rendimiento, sonido con el modo silencio); el sonido no se puede oír en las pruebas automáticas.

## Pendiente / ideas
1. Probar en el iPhone y ajustar tamaños si hace falta.
2. Más coches: pedir más imágenes a ChatGPT con la misma plantilla y pasarlas por `tools/sprites.py`.
3. Carreras 1 contra 1 en línea y ranking.
