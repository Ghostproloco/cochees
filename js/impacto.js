// v2.0 · IMPACTO: cada cosa buena se nota en la misma medida. Una sola tabla, tres niveles. Interruptor: ?impacto=0
// 1 = destello, sonido y toque · 2 = además tiembla y salta algo · 3 = además 50-80 ms de imagen quieta y el público en pie
// La imagen se queda quieta; el reloj y la física, nunca. Como mucho 3 destellos por segundo. Con QUIETA no hay ni destellos ni temblor.
(function (root) {
  'use strict';
  const G = root.G || (root.G = {}), on = !/[?&]impacto=0/.test((root.location || {}).search || '');
  const T = { // nivel, color, empujón de cámara, vibración
    verde: [1, '#7dff9a', 0.1, 18], cambio: [1, '#4fd2ff', 0.05, 14], acople: [1, '#4fd2ff', 0.05, 14], limpio: [1, '#4fd2ff', 0.05, 14], caballo: [1, '#ffe14a', 0.04, 12], raro: [1, '#ffe14a', 0.04, 12],
    aterriza: [2, '#ffffff', 0.06, [18, 20, 24]], pelos: [2, '#ffe14a', 0.06, [18, 20, 24]], mortal: [2, '#ff4fa3', 0.08, [18, 20, 24]],
    doble: [3, '#ff4fa3', 0.12, [30, 30, 30, 30, 60]], foto: [3, '#ffffff', 0.12, [30, 30, 30, 30, 60]], zona: [3, '#1f8bff', 0.14, [30, 30, 30, 30, 70]] };
  const ult = []; // destellos del último segundo
  function da(r, k, x, y) {
    const q = T[k]; if (!on || !q || !r) return; const F = G.Camara ? G.Camara.fuerza() : 1, n = q[0], ahora = G.clock;
    G.vib && G.vib(q[3]); if (G.Camara) G.Camara.empuja(r, q[2]);
    while (ult.length && (ahora - ult[0] > 1 || ult[0] > ahora)) ult.shift();
    if (F > 0 && ult.length < 3) { ult.push(ahora); (r.fogo = r.fogo || []).push({ t: 0, n, col: q[1], x: x === undefined ? r.me.x + 0.7 : x, y: y === undefined ? r.me.y + 0.6 : y }); }
    if (n >= 2) { r.shake = Math.max(r.shake, (n === 3 ? 9 : 6) * F); if (F) for (let i = 0; i < (n === 3 ? 16 : 8) * (G.calidad() ? 1 : 0.5); i++) { const a = i * 2.4; r.parts.push({ k: 'chispa', x: r.me.x + 0.6, y: r.me.y + 0.4, vx: r.me.vx + Math.cos(a) * (3 + i % 4), vy: 1.5 + Math.abs(Math.sin(a)) * 4, life: 0.35 + (i % 5) * 0.07, size: 2 }); } }
    if (n >= 3) { r.pie = ahora + 2.6; if (F === 1) G.hielo = performance.now() + 65; root.Snd && Snd.fx && Snd.fx('publico', 0.6); }
  }
  function paso(r, dt0) { if (r.fogo) for (let i = r.fogo.length - 1; i >= 0; i--) if ((r.fogo[i].t += dt0) > 0.4) r.fogo.splice(i, 1); }
  function pinta(c, r, X, Y) { // destello de tinta: estrella de tebeo que se abre y se va (en el mundo)
    if (!r.fogo) return; for (const f of r.fogo) { const p = f.t / 0.4, R = (26 + f.n * 16) * (0.35 + 0.65 * Math.min(1, p * 3)), n = 7 + f.n * 2; c.save(); c.translate(X(f.x) + (r.me.vx * f.t) * 46, Y(f.y)); c.rotate(f.n * 0.7); c.globalAlpha = Math.pow(1 - p, 1.4) * 0.9; c.strokeStyle = f.col; c.lineCap = 'round';
      for (let i = 0; i < n; i++) { const a = i / n * 6.283, R0 = R * (0.45 + 0.5 * p), R1 = R * (i % 2 ? 0.8 : 1.15); if (R1 <= R0) continue; c.lineWidth = (3 + f.n) * (1 - p); c.beginPath(); c.moveTo(Math.cos(a) * R0, Math.sin(a) * R0); c.lineTo(Math.cos(a) * R1, Math.sin(a) * R1); c.stroke(); } c.restore(); }
  }
  G.Impacto = { on, T, da, paso, pinta };
})(typeof window !== 'undefined' ? window : globalThis);
