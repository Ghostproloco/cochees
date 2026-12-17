// Reloj de simulación independiente del dibujo: hasta 15 pasos de 60 Hz por fotograma.
// Las pausas largas se descartan para no recuperar segundos de carrera al volver a la app.
(function (root) {
  'use strict';
  const STEP = 1 / 60, MAX_MS = 250;
  const FrameTiming = {
    create() {
      let pending = 0;
      return {
        reset() { pending = 0; },
        advance(ms, update) {
          if (!Number.isFinite(ms) || ms < 0 || ms > MAX_MS) { pending = 0; return 0; }
          pending += ms / 1000;
          let n = 0;
          while (pending + 1e-10 >= STEP) {
            pending = Math.max(0, pending - STEP); n++;
            // Una transición de pantalla interrumpe los pasos restantes.
            if (update(STEP) === false) { pending = 0; break; }
          }
          return n;
        }
      };
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = FrameTiming;
  else root.FrameTiming = FrameTiming;
})(typeof window !== 'undefined' ? window : globalThis);
