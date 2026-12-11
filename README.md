# Redline Rush

Juego de arrancones (drag racing) de 1/4 de milla en pixel art, para el navegador y pensado para el móvil en horizontal (si lo tienes en vertical, se gira solo).

- Sales cuando el semáforo se pone en **verde** (antes = salida en falso).
- Mantienes pisado **ACELERAR** y pulsas **SUBIR** cuando parpadean las luces del tacómetro.
- 20 coches de marcas inventadas, taller (pintura, llantas, vinilos, piezas, cambio de motor, escapes, mejoras), concesionario y modo carrera con 15 rivales.
- Calles mojadas con lluvia, charcos que salpican y reflejos.
- Rival de la máquina en tres niveles: Fácil, Normal y Difícil.

Teclado: `Espacio`/`↑` acelerar · `→`/`E` subir marcha · `←`/`Q` bajar · `N` nitro. Fuera de la carrera, todo se maneja tocando o con el ratón.

La versión con cuentas usa Firebase Authentication, Firestore y un servidor Node 24 que valida las carreras y la economía. Consulta **[FIREBASE.md](FIREBASE.md)** para configurar y desplegar.

En desarrollo: `npm ci`, `npm run build`, configura Firebase y ejecuta `npm start`. No subas esta versión de `index.html` a GitHub Pages antes de activar el servidor.
