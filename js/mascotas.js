// v0.95: MASCOTAS DIBUJADAS CON FORMA REAL. Van sentadas en el portabultos mirando hacia delante (a la derecha).
// Antes eran un rectángulo y un círculo de color; ahora tienen anatomía, contorno, sombras, pelo y se mueven:
// - perro: tipo ratonero (blanco con manchas canela), jadea con la lengua fuera, mueve el rabo y las orejas con el viento;
// - gato: atigrado naranja, ojos verdes que parpadean, bigotes y la cola en gancho que se balancea;
// - loro: guacamayo rojo con alas amarillas y azules, cara blanca y pico curvo; aletea de vez en cuando.
// Unidades: 1 = 1/46 m (el que llama escala). Origen: encima del portabultos; y hacia arriba es negativa.
// G.drawPetArt(c, kind, t, v): t = reloj en segundos, v = velocidad en m/s (0 si está parada) para el viento.
(function (root) {
  'use strict';
  const G = root.G = root.G || {};
  const OL = '#24160e';

  function grad(c, x0, y0, x1, y1, a, b) { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
  function rad(c, x, y, r, a, b) { const g = c.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
  function ink(c, w) { c.lineWidth = w || 0.9; c.strokeStyle = OL; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
  function eye(c, x, y, r, iris, blink, slit) {
    if (blink) { c.beginPath(); c.moveTo(x - r, y); c.quadraticCurveTo(x, y + r * 0.6, x + r, y); ink(c, 0.7); return; }
    c.beginPath(); c.ellipse(x, y, r, r * 1.05, 0, 0, 7); c.fillStyle = iris || '#1a0f08'; c.fill(); ink(c, 0.55);
    if (slit) { c.beginPath(); c.ellipse(x + r * 0.1, y, r * 0.22, r * 0.85, 0, 0, 7); c.fillStyle = '#0b0b0b'; c.fill(); }
    else if (iris) { c.beginPath(); c.arc(x + r * 0.15, y, r * 0.55, 0, 7); c.fillStyle = '#0b0b0b'; c.fill(); }
    c.beginPath(); c.arc(x + r * 0.35, y - r * 0.4, r * 0.32, 0, 7); c.fillStyle = 'rgba(255,255,255,.95)'; c.fill();
  }

  // ---------- PERRO ----------
  function perro(c, t, v) {
    const wind = Math.min(1, v / 14), pant = Math.sin(t * 9), wag = Math.sin(t * (v > 1 ? 7 : 11)), bob = Math.sin(t * 4.5) * 0.35;
    const W1 = '#f6f1e7', W2 = '#d9cfbf', B1 = '#c27a3a', B2 = '#7d4520';
    // rabo (detrás de todo): sale de la grupa y se mueve
    c.save(); c.translate(-9.5, -7); c.rotate(-0.9 + wag * 0.35 - wind * 0.35);
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-3, -4, -2.2, -9); c.quadraticCurveTo(-0.6, -5, 1.6, -0.6); c.closePath();
    c.fillStyle = grad(c, 0, 0, -2, -9, W2, W1); c.fill(); ink(c, 0.8);
    c.beginPath(); c.moveTo(-2.2, -9); c.quadraticCurveTo(-1.6, -7.5, -0.9, -7.2); ink(c, 0.5); c.restore();
    c.translate(0, bob);
    // pata de atrás (muslo sentado)
    c.beginPath(); c.ellipse(-5, -5.2, 6.2, 5, -0.15, 0, 7); c.fillStyle = rad(c, -5, -5.2, 6.5, W1, W2); c.fill(); ink(c);
    // cuerpo: espalda inclinada hacia el pecho
    c.beginPath(); c.moveTo(-10.5, -4); c.bezierCurveTo(-11, -11, -6, -15.5, 1, -17); c.lineTo(6.5, -16.5);
    c.bezierCurveTo(8.5, -12, 7.5, -6, 5.5, -1.5); c.lineTo(-6, -0.5); c.closePath();
    c.fillStyle = rad(c, -1, -10, 12, W1, W2); c.fill(); ink(c);
    // mancha canela en el lomo
    c.save(); c.clip(); c.beginPath(); c.ellipse(-5.5, -11.5, 5.2, 3.6, -0.5, 0, 7); c.fillStyle = grad(c, -9, -15, -2, -8, B1, B2); c.fill(); c.restore();
    // pata de delante (recta) y pie
    c.beginPath(); c.moveTo(2.2, -7); c.lineTo(2.6, -0.6); c.quadraticCurveTo(3, 0.6, 5.6, 0.4); c.quadraticCurveTo(6.6, -0.4, 5.4, -1.4); c.lineTo(5.4, -8); c.closePath();
    c.fillStyle = grad(c, 2, -8, 5, 0, W1, W2); c.fill(); ink(c);
    c.beginPath(); c.moveTo(4.2, 0.3); c.lineTo(4.2, -0.6); c.moveTo(5.2, 0.2); c.lineTo(5.2, -0.6); ink(c, 0.45);
    // pliegue del muslo sobre la barriga
    c.beginPath(); c.moveTo(-1.2, -2); c.quadraticCurveTo(0.5, -6, -2, -9.5); ink(c, 0.55);
    // collar con chapa
    c.beginPath(); c.moveTo(1.2, -17.6); c.quadraticCurveTo(4.5, -15.2, 7.6, -17.2); c.lineTo(7.4, -15.4); c.quadraticCurveTo(4.4, -13.4, 1.4, -15.8); c.closePath();
    c.fillStyle = '#d32f3a'; c.fill(); ink(c, 0.6);
    c.beginPath(); c.arc(5.2, -13.6, 1.05, 0, 7); c.fillStyle = grad(c, 4, -14.6, 6, -12.6, '#fff2a8', '#d4a017'); c.fill(); ink(c, 0.45);
    // cabeza
    c.save(); c.translate(4.6, -21.5); c.rotate(-0.06 + Math.sin(t * 1.3) * 0.05);
    // oreja de atrás (asoma)
    c.beginPath(); c.moveTo(-3.2, -4.4); c.lineTo(-1.2, -7.6); c.lineTo(0.2, -4.6); c.closePath(); c.fillStyle = B2; c.fill(); ink(c, 0.6);
    // cráneo y morro
    c.beginPath(); c.moveTo(-5.2, 0.5); c.bezierCurveTo(-5.8, -4.8, -1.5, -6.6, 2.2, -5.4); c.bezierCurveTo(4.2, -4.8, 5, -3.6, 6.2, -2.9);
    c.lineTo(9.6, -2.2); c.quadraticCurveTo(11.4, -1.6, 11, 0.4); c.quadraticCurveTo(10.4, 2.1, 7.6, 2.2);
    c.quadraticCurveTo(3.4, 3.8, -0.6, 3.6); c.quadraticCurveTo(-4.4, 3.2, -5.2, 0.5); c.closePath();
    c.fillStyle = rad(c, 1.5, -1.5, 8.5, W1, W2); c.fill(); ink(c);
    // máscara canela sobre el ojo y la oreja
    c.save(); c.clip(); c.beginPath(); c.ellipse(-0.8, -2.6, 4.6, 4, 0.2, 0, 7); c.fillStyle = grad(c, -4, -6, 2, 1, B1, B2); c.fill(); c.restore();
    // boca jadeando y lengua
    const op = 0.6 + (pant + 1) * 0.55;
    c.beginPath(); c.moveTo(10.6, 0.9); c.quadraticCurveTo(8.4, 2.3 + op, 5.6, 2); ink(c, 0.6);
    c.beginPath(); c.moveTo(7, 2.2); c.quadraticCurveTo(7.2, 4 + op * 1.6, 8.6, 4.4 + op * 1.6); c.quadraticCurveTo(9.8, 4 + op * 1.2, 9.2, 2.2); c.closePath();
    c.fillStyle = grad(c, 7, 2, 9, 6, '#ff8fa3', '#d94a68'); c.fill(); ink(c, 0.5);
    c.beginPath(); c.moveTo(8.2, 2.6); c.lineTo(8.3, 3.6 + op); ink(c, 0.3);
    // trufa
    c.beginPath(); c.ellipse(10.7, -1.7, 1.25, 1, 0.3, 0, 7); c.fillStyle = '#151010'; c.fill();
    c.beginPath(); c.arc(10.4, -2.1, 0.35, 0, 7); c.fillStyle = 'rgba(255,255,255,.7)'; c.fill();
    // ojo y ceja
    eye(c, 2.6, -2.3, 1.05, null, (t % 4.1) < 0.12);
    c.beginPath(); c.moveTo(1.4, -3.9); c.quadraticCurveTo(2.8, -4.6, 3.9, -3.8); ink(c, 0.4);
    // oreja de delante: cuelga por detrás del ojo y el aire la echa hacia atrás
    c.save(); c.translate(-2.2, -4.8); c.rotate(0.1 - wind * 1.2 + Math.sin(t * 13) * 0.1 * wind);
    c.beginPath(); c.moveTo(-1.4, 0); c.quadraticCurveTo(-2.6, 3.4, -1.6, 6.2); c.quadraticCurveTo(-0.2, 6.6, 0.4, 5.2); c.quadraticCurveTo(1, 2.4, 1.8, 0.2); c.closePath();
    c.fillStyle = grad(c, 0, 0, -1, 6, B1, B2); c.fill(); ink(c, 0.7);
    c.beginPath(); c.moveTo(0, 0.8); c.quadraticCurveTo(-0.6, 3, -0.6, 4.8); ink(c, 0.3); c.restore();
    c.restore();
  }

  // ---------- GATO ----------
  function gato(c, t, v) {
    const wind = Math.min(1, v / 14), sw = Math.sin(t * 2.2), bob = Math.sin(t * 3.6) * 0.25;
    const O1 = '#f6a646', O2 = '#c96a1c', ST = 'rgba(150,64,10,.85)', CR = '#fbe3c2';
    // cola: sube pegada al lomo con la punta en gancho y se balancea
    c.save(); c.translate(-8.6, -2.6); c.lineCap = 'round';
    const tx = -3.5 - sw * 1.4 - wind * 3, ty = -15 + wind * 4;
    const tail = () => { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-4.5, -1, -5.5, -9, tx, ty); c.quadraticCurveTo(tx + 1.2, ty - 2.4, tx + 3 + sw * 0.6, ty - 1.4); };
    tail(); c.lineWidth = 3; c.strokeStyle = OL; c.stroke(); tail(); c.lineWidth = 1.9; c.strokeStyle = O1; c.stroke();
    c.setLineDash([0.9, 1.6]); tail(); c.lineWidth = 1.9; c.strokeStyle = ST; c.stroke(); c.setLineDash([]);
    c.restore();
    c.translate(0, bob);
    // cuerpo en forma de pera (sentado)
    c.beginPath(); c.moveTo(-9.5, -1); c.bezierCurveTo(-11.5, -9, -6, -15, 0, -16.5); c.bezierCurveTo(4.5, -16, 6, -11, 5, -6); c.quadraticCurveTo(4.6, -1.4, 2, -0.4); c.closePath();
    c.fillStyle = rad(c, -2, -8, 12, O1, O2); c.fill(); ink(c);
    // rayas del lomo
    c.save(); c.clip();
    for (let i = 0; i < 5; i++) { const x = -9 + i * 2.6; c.beginPath(); c.moveTo(x - 1, -13 + i * 0.6); c.quadraticCurveTo(x + 1.6, -9, x, -4.5); c.lineWidth = 1.1; c.strokeStyle = ST; c.stroke(); }
    c.beginPath(); c.ellipse(3.2, -8, 2.6, 6, 0.1, 0, 7); c.fillStyle = CR; c.fill(); // pecho claro
    c.restore();
    // patas delanteras juntas y patita
    c.beginPath(); c.moveTo(1, -7); c.lineTo(1.4, -0.6); c.quadraticCurveTo(2, 0.5, 4.6, 0.3); c.quadraticCurveTo(5.4, -0.5, 4.2, -1.4); c.lineTo(4.2, -7.5); c.closePath();
    c.fillStyle = grad(c, 1, -7, 4, 0, O1, CR); c.fill(); ink(c, 0.8);
    c.beginPath(); c.ellipse(-6, -0.9, 3.4, 1.4, 0, 0, 7); c.fillStyle = O2; c.fill(); ink(c, 0.7); // pata de atrás
    // cabeza
    c.save(); c.translate(3.4, -19.5); c.rotate(Math.sin(t * 0.9) * 0.06);
    const ear = (x, flip) => { c.beginPath(); c.moveTo(x - 2.4, -3.4); c.lineTo(x - 0.4 + flip, -8.4 + wind * 1.2); c.lineTo(x + 2.2, -4); c.closePath(); c.fillStyle = O2; c.fill(); ink(c, 0.7);
      c.beginPath(); c.moveTo(x - 1.3, -4); c.lineTo(x - 0.3 + flip, -7); c.lineTo(x + 1.1, -4.2); c.closePath(); c.fillStyle = '#f2a0a8'; c.fill(); };
    ear(-2.8, -0.6);
    c.beginPath(); c.ellipse(0.4, -0.6, 5.6, 4.6, 0, 0, 7); c.fillStyle = rad(c, 0.4, -0.6, 6, O1, O2); c.fill(); ink(c);
    ear(2.2, 0.6);
    // morro claro y rayas de la frente
    c.beginPath(); c.ellipse(4, 1.2, 2.4, 1.8, 0, 0, 7); c.fillStyle = CR; c.fill();
    for (const dx of [-1.6, 0, 1.4]) { c.beginPath(); c.moveTo(dx, -5); c.lineTo(dx + 0.3, -3.3); c.lineWidth = 0.7; c.strokeStyle = ST; c.stroke(); }
    // ojos verdes que parpadean
    const bl = (t % 3.7) < 0.14;
    eye(c, 0.6, -0.9, 1.15, '#7bc043', bl, true); eye(c, 3.9, -0.8, 0.95, '#7bc043', bl, true);
    // nariz rosa, boca y bigotes
    c.beginPath(); c.moveTo(5.4, 0.7); c.lineTo(6.6, 0.5); c.lineTo(6, 1.4); c.closePath(); c.fillStyle = '#e8828f'; c.fill();
    c.beginPath(); c.moveTo(6, 1.4); c.quadraticCurveTo(5.8, 2.6, 4.8, 2.4); ink(c, 0.4);
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 0.3;
    for (const a of [-0.18, 0, 0.18]) { c.beginPath(); c.moveTo(5.6, 1.6); c.lineTo(5.6 + 5.5 * Math.cos(a - wind * 0.25), 1.6 + 5.5 * Math.sin(a - wind * 0.25) + 0.6); c.stroke(); }
    c.restore();
  }

  // ---------- LORO (guacamayo) ----------
  function loro(c, t, v) {
    const wind = Math.min(1, v / 14), flap = (t % 5) < 0.9 ? Math.sin((t % 5) * 21) : 0, bob = Math.sin(t * 2.8) * 0.4;
    const R1 = '#ff3b30', R2 = '#b4121a';
    // cola larga hacia atrás y abajo (se va con el aire)
    c.save(); c.translate(-3.2, -6.5); c.rotate(0.95 - wind * 0.35 + Math.sin(t * 6) * 0.03 * wind);
    const fea = (w, len, col, dx) => { c.beginPath(); c.moveTo(dx - w, 0); c.quadraticCurveTo(dx - w * 0.6, len * 0.6, dx, len); c.quadraticCurveTo(dx + w * 0.6, len * 0.6, dx + w, 0); c.closePath(); c.fillStyle = col; c.fill(); ink(c, 0.55); };
    fea(1.4, 12, '#1e5fd6', 1.2); fea(1.6, 14.5, R2, -0.4); fea(1.2, 11, '#3fa0ff', -1.8);
    c.restore();
    c.translate(0, bob);
    // patas agarradas al portabultos
    c.fillStyle = '#5b5b63';
    for (const x of [-0.6, 1.8]) { c.beginPath(); c.moveTo(x, -3); c.lineTo(x - 0.5, 0); c.lineTo(x + 1.4, 0.2); c.lineTo(x + 0.8, -3); c.closePath(); c.fill(); ink(c, 0.45); }
    // cuerpo
    c.beginPath(); c.moveTo(-4.5, -4); c.bezierCurveTo(-5.5, -10, -3, -15.5, 1.8, -16.5); c.bezierCurveTo(5.6, -16, 5.8, -10, 4.4, -6); c.quadraticCurveTo(3, -2.6, -0.5, -2.6); c.quadraticCurveTo(-3.4, -2.8, -4.5, -4); c.closePath();
    c.fillStyle = rad(c, 1, -10, 9, R1, R2); c.fill(); ink(c);
    // ala: amarillo arriba, verde, azul abajo (aletea de vez en cuando)
    c.save(); c.translate(-1.2, -12.4); c.rotate(0.45 - flap * 0.55 - wind * 0.1);
    c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(4, 0.5, 2.5, 7, -4.5, 10.5); c.quadraticCurveTo(-3, 4, 0, 0); c.closePath();
    c.fillStyle = grad(c, 0, 0, -3, 10, '#ffd23a', '#1e5fd6'); c.fill(); ink(c, 0.7);
    c.save(); c.clip(); c.beginPath(); c.moveTo(-4, 3.5); c.lineTo(4, 4.6); c.lineTo(4, 5.8); c.lineTo(-4, 4.8); c.fillStyle = '#2fae5a'; c.fill(); c.restore();
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(1 - i, 4 + i * 2); c.lineTo(-2.5 - i * 0.6, 7.5 + i * 1.3); ink(c, 0.35); }
    c.restore();
    // cabeza
    c.save(); c.translate(2.8, -18.6); c.rotate(Math.sin(t * 1.7) * 0.12);
    c.beginPath(); c.arc(0, 0, 3.9, 0, 7); c.fillStyle = rad(c, 0, 0, 4.2, R1, R2); c.fill(); ink(c);
    // cara blanca con rayitas
    c.beginPath(); c.ellipse(1.6, 0.4, 2.2, 1.9, 0.2, 0, 7); c.fillStyle = '#fbf6ef'; c.fill();
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(0.4 + i * 0.7, 1.4); c.lineTo(0.8 + i * 0.7, 2); c.lineWidth = 0.25; c.strokeStyle = '#8a3a2a'; c.stroke(); }
    eye(c, 1.4, -0.3, 0.7, '#f4e05a', (t % 4.4) < 0.12);
    // pico curvo: claro arriba, negro abajo
    c.beginPath(); c.moveTo(3.3, -1.6); c.bezierCurveTo(6.4, -1.7, 6.6, 2.2, 4.8, 3.6); c.quadraticCurveTo(5, 1.4, 3.4, 1); c.closePath();
    c.fillStyle = grad(c, 3, -2, 6, 3, '#f5f1e6', '#b9b2a2'); c.fill(); ink(c, 0.6);
    c.beginPath(); c.moveTo(3.4, 1); c.quadraticCurveTo(4.8, 1.4, 4.6, 2.6); c.quadraticCurveTo(3.6, 2.6, 3, 1.8); c.closePath(); c.fillStyle = '#1c1c1c'; c.fill();
    c.restore();
  }

  const ART = { perro, gato, loro };
  G.drawPetArt = (c, kind, t, v) => { const f = ART[kind] || ART.loro; c.save(); f(c, t || 0, v || 0); c.restore(); };
})(window);
