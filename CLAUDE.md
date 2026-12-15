# Zona Azul (antes Redline Rush) · instrucciones para quien trabaje en este repositorio
Lee primero `NOTAS.md` (estado, decisiones, pendientes).

## Cómo trabajar con la persona dueña del proyecto
- Habla **español**, claro y directo. Casi todo lo hace **desde el iPhone**: pasos cortos.
- Trabaja en ramas `claude/<tema>`; crea el PR y mézclalo a `main` cuando esté probado.
- Termina cada tarea diciendo **qué probaste y qué NO probaste**. No inventes resultados.
- **Nunca** pidas ni pegues secretos en el chat ni en el repositorio.
- Anota en `NOTAS.md` lo que hagas y lo que quede pendiente.

## Mapa rápido
- HTML/JS/CSS estáticos, sin build. Canvas 2D de 640×360 lógicos (horizontal) escalado a la pantalla. Solo horizontal: en móvil/tableta en vertical sale «Gira el móvil» y el juego se pausa (`js/device.js`, que también detecta el dispositivo).
- `js/physics.js` (física, también corre en Node), `js/cars.js` (marcas, coches, taller, dibujo), `js/audio.js` (WebAudio), `js/scenes.js` (escenarios), `js/save.js` (partida y modo carrera), `js/race.js` (carrera), `js/screens.js` (menús), `js/ui.js` y `js/main.js`.
- Coches: imágenes en `assets/cars/` y medidas en `js/carmeta.js`, generadas con `tools/sprites.py` (ver `NOTAS.md`).
- Afinar la física: `node tools/sim.js`.
- Pruebas en navegador: Playwright (`require('playwright')`), abrir `file:///.../index.html`. `window.RR` expone el estado para las pruebas.
