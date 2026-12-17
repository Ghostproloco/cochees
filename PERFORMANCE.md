# PERFORMANCE.md · Rendimiento medido

Medidas reales en el entorno de Claude (Chromium sin tarjeta gráfica). **No son medidas de un móvil real.**

| Medida | Antes | Ahora | Versión |
|---|---|---|---|
| Fondo del menú visible, 4G flojo (1,6 Mbps, 150 ms) | 76 s | 19 s | v0.84 |
| Portada visible, 4G flojo | ~17 s | ~17 s (van ~2 MB de JS antes; GitHub Pages comprime) | v0.84 |
| FPS con CPU ×4 más lenta (menú, carrera, libre) | — | ~24 (la calidad baja sola a «mínima») | v0.84 |
| Tamaño de la web | 12 MB, ~300 imágenes | igual, pero ~250 se piden después | v0.84 |
| Memoria si se decodifican todas las imágenes | ~190 MB | se reparte en el tiempo | v0.84 |
| Partida guardada (todo desbloqueado) | — | 25 KB, 32 claves | v0.85 |
| Traducir textos al pintar (v0.87, alemán) | — | 0,03–0,08 ms por fotograma (español: 0,01) | v0.87 |
| Diccionario de idioma (solo el elegido; español no descarga nada) | — | 51 KB (es-419) – 199 KB (fr) | v0.87 |
| Código JS | — | ~22.400 líneas en `js/` | v0.85 |
| Descargado al abrir en modo motos (a los 30 s) | 13,5 MB, 250 archivos | 8,4 MB, 128 archivos (sin coches ni sus escenarios) | v0.96 |
| Código JS | — | ~23.500 líneas en `js/` | v0.96 |

## Qué hay para móviles flojos
- Calidad automática (`js/main.js`): alta / ahorro / mínima según FPS (ventanas de 3 s).
- v0.96: o fija a mano en AJUSTES › Gráficos (BAJO / MEDIO / ALTO).
- Carga por turnos (`G.afterLoad`): lo esencial primero.
- Grabador de clips a 15/12/8 fps según calidad.

## Pendiente
- Medir en un Android barato real y en iPhone.
- Probado y descartado: cachear degradados (21 vs 25 fps, sin mejora: el coste es pintar).

## Coste
- v0.87 (idiomas): ninguna petición a Firebase; un archivo más (el diccionario) al abrir, desde GitHub Pages.
- v0.85 no añade peticiones nuevas a Firebase salvo en el caso raro de subir por escalones (unas pocas escrituras más, una vez).

## v1.13 · Tiempo de simulación
- `js/timing.js` ejecuta la física a 60 Hz y dibuja una vez por fotograma. A 10–20 FPS conserva el tiempo de carrera; antes `Math.min(.05, dt)` descartaba tiempo por debajo de 20 FPS.
- Hasta 250 ms (15 pasos) por fotograma; bloqueos mayores se descartan. Al ocultar la app, entrar en vertical o abrir una pantalla sin simulación se vacía el acumulador. No hay recuperación de tiempo al volver.
- No implica más FPS: quedan pendientes mediciones de calor, batería, carga y fluidez en móviles reales. Las pruebas del reloj verifican duración, no rendimiento de GPU.
