# Notas del proyecto

## Estado (v0.2 · taller)
- 7 coches con nombre inventado y sin logos, inspirados en estilos clásicos: Oni GT (coupé japonés 90s), Raijin RZ (GT turbo), Tora EVO (sedán de rally), Falke 30 (sedán europeo 80s), Lince GTi (compacto), Toro 69 (muscle car), Gecko RS (motor trasero). Datos en `js/cars.js`.
- Cada coche tiene su peso, par, turbo y agarre: de ~10,6 s (Tora EVO) a ~12,3 s (Falke 30) con cambios perfectos.
- Taller: pintura (16 colores, brillo/mate/metal/perla, techo), llantas (6 diseños, 8 colores, 3 tamaños), vinilos (franjas, número, llamas, rayo, damero, degradado, patrocinio, con color), piezas (alerón, altura, lunas, faros, neón). Se guarda en `localStorage` (`rr.car`). Todo gratis de momento.
- Los coches se dibujan en pixel art con un rasterizado propio (polígono de perfil → píxeles limpios); las ruedas van a doble resolución para que se vea la llanta. El rival sale con un coche y aspecto al azar pero con el mismo rendimiento que el tuyo.
- Un escenario (puerto al atardecer), rival de la máquina en 3 niveles.
- Física en `js/physics.js`: curva de par, 6 marchas, turbo con retardo, límite de agarre (humo al patinar), corte de inyección, resistencia del aire.
- Calidad del cambio: perfecto (≥ 6900 rpm, sin corte) dura 0,14 s; pronto o tarde, 0,3 s.
- Resultado: gana quien tenga menor RT + ET (como en una pista real). Récord por nivel guardado en `localStorage`.
- Sonido sintetizado con WebAudio (motor, turbo, válvula, pitidos del semáforo).

## Cómo se probó
- `node tools/sim.js`: un piloto perfecto marca ~10,8 s y ~230 km/h; cambiando a 5500 rpm, ~11,9 s.
- Playwright (Chromium de escritorio, ventana de móvil): hoja con los 7 coches y aspectos al azar, las 5 pestañas del taller, menú, carrera completa con 5/5 cambios perfectos, pantalla de resultados, salida en falso, sin errores en consola.
- **No probado** en un iPhone real (toques, sonido con el modo silencio).

## Pendiente / ideas
1. Mejoras de rendimiento (motor, turbo, neumáticos, peso, caja, nitro) y monedas; precios en el taller.
2. Más escenarios (desierto, ciudad con neones, montaña nevada…); siluetas más trabajadas.
3. Carreras 1 contra 1 en línea y ranking.
4. Vibración al cambiar, pantalla de récords.
