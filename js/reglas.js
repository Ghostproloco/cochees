// v2.0 · REGLAS: números que deciden medallas y premios, juntos y sin dibujo, para poder calibrarlos con los pilotos de tests/pilotos.cjs.
// La física no se toca aquí: los tiempos, los récords y los fantasmas de siempre siguen valiendo.
(function (root) {
  'use strict';
  const Math = root.Mates || root.Math; // v2.0: las mismas cuentas en todos los móviles y en el servidor (js/mates.js)
  // CONTRARRELOJ. Tiempos por clase de moto (49 cc, A1 y A2): bronce, plata, oro y platino. El oro pide además pasar limpio
  // LIMPIO de los obstáculos (llegar a los badenes y las olas con la rueda arriba, caer recto de los saltos); el platino, todos.
  const CRONO = {
    cr_barrio: [[30, 26.5, 24.5, 18], [26, 22, 19.5, 16], [23, 19.5, 17.5, 14]],
    cr_canal: [[42, 37, 32.5, 23], [33, 28, 25, 20], [29, 25, 22, 17.9]],
    cr_sierra: [[54, 47, 39.5, 27.5], [40, 34, 30, 24], [40, 30, 26.5, 21.5]],
  };
  const LIMPIO = 0.65, RECTO = 0.14, RUEDA = 0.1;
  function tiempos(id, clase) { const T = CRONO[id] || CRONO.cr_barrio; return T[Math.max(0, Math.min(2, clase | 0))]; }
  // junta los obstáculos seguidos en uno solo: 5 badenes son un obstáculo, y la rampa con su foso y su bajada, otro
  function grupos(C) {
    const g = [];
    for (const o of C.o) { if (o.x1 === undefined) continue; const k = o.k === 'baden' || o.k === 'olas' ? 'rueda' : 'salto', u = g[g.length - 1];
      if (u && u.k === k && o.x0 - u.x1 < (k === 'rueda' ? 7 : 1)) { u.x1 = o.x1; continue; } g.push({ k, x0: o.x0, x1: o.x1, ok: undefined }); }
    return g;
  }
  const hacen = n => Math.ceil(n * LIMPIO - 1e-9); // cuántos hacen falta para el oro
  function medalla(t, ok, n, L) { // 0 nada, 1 bronce, 2 plata, 3 oro, 4 platino
    if (t <= L[3] && ok >= n) return 4; if (t <= L[2] && ok >= hacen(n)) return 3; return t <= L[1] ? 2 : t <= L[0] ? 1 : 0;
  }
  // RÁFAGAS de Distancia y Supervivencia: la n-ésima, cuándo llega (s desde la anterior), hacia dónde y con cuánta fuerza (rad/s)
  const AVISO = 0.9, RAF = { superv: [4.5, 1.7, 0.6, 1.9, 0.1], dist: [6, 3, 0.45, 1.25, 0.06] };
  function rafaga(v, n, azar) { const [e0, e1, k0, k1, c] = RAF[v] || RAF.dist, f = 1 - Math.exp(-c * n); return { espera: e0 + (e1 - e0) * f, dir: azar() < 0.5 ? -1 : 1, k: (k0 + (k1 - k0) * f) * (0.85 + 0.3 * azar()) }; }
  root.Reglas = { AVISO, rafaga, CRONO, LIMPIO, RECTO, RUEDA, tiempos, grupos, hacen, medalla };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.Reglas;
})(typeof window !== 'undefined' ? window : globalThis);
