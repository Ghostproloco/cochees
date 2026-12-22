// v2.0 · CÁMARA: cerca en la salida, se abre con la velocidad, empuja en cada acierto y se cierra antes de una llegada apretada.
// Solo cambia lo que se ve: ni la física ni el reloj. Respeta NORMAL / SUAVE / QUIETA. Interruptor: ?camara=0
(function (root) {
  'use strict';
  const G = root.G || (root.G = {}), on = !/[?&]camara=0/.test((root.location || {}).search || ''), W = 640, H = 360;
  const fuerza = () => [1, 0.4, 0][G.Moto && G.Moto.cam ? G.Moto.cam() : 0];
  // aumento según la velocidad (m/s): 1,4 parado · ~1 a 60 km/h · 0,72 a 130 km/h (unos 15 m por delante)
  const abre = v => 1.4 - 0.7 * Math.pow(Math.min(1, Math.max(0, v) / 36), 0.8);
  function meta(r) { return r.mode === 'arr' ? 201.168 : r.mode === 'banda' ? 402.336 : 0; }
  function apretada(r) { // ¿se decide en la raya? devuelve 0..1
    const D = meta(r), me = r.me; if (!D || me.crash || r.phase !== 'go') return 0; const f = D - me.x; if (f > 16 || me.x > D + 9) return 0;
    const o = (r.pack || [r.rival]).filter(b => b && !b.crash && Math.abs(b.x - me.x) < 3.2); return o.length ? Math.min(1, (16 - f) / 6) : 0;
  }
  function paso(r, dt0) {
    if (!on) return; const me = r.me, F = fuerza(), K = r.cam || (r.cam = { z: r.mode === 'ciudad' ? 1.1 : 1.4, e: 0, ap: 0 }), v = me.crash ? me.crash.vx * 0.6 : me.vx, y = me.crash ? me.crash.y : me.y;
    let z = abre(v); if (r.mode === 'ciudad') z = Math.min(1.1, z); // en la ciudad manda ver el tráfico
    z *= Math.max(0.74, 1 - Math.max(0, y - 1.2) * 0.07); // en el aire se abre
    K.ap += (apretada(r) - K.ap) * Math.min(1, dt0 * 5); z *= 1 + 0.3 * K.ap * (F ? 1 : 0.4); if (r.za && r.za.t > 0) z *= 1 + 0.1 * F;
    const vel = (F === 1 ? 2.2 : F ? 1.3 : 0.9) * (z > K.z ? 1.4 : 1); K.z += (z - K.z) * Math.min(1, dt0 * vel);
    K.e *= Math.exp(-dt0 * 6.5); r.zoom = K.z * (1 + K.e * F);
  }
  // empujón de la cámara (0.04 = cambio, 0.1 = verde)
  function empuja(r, k) { if (r.cam) r.cam.e = Math.max(r.cam.e, k); }
  // vista: cómo se pasa de metros a pantalla. vx = dónde queda la referencia de la moto; la escala se ancla en el borde de abajo
  function vista(r) { const z = r.zoom, q = Math.max(0, Math.min(1, (z - 0.7) / 0.7)); return { z, vx: 172 + 44 * q + (r.mode === 'ciudad' ? Math.max(0, 40 + (G.PL || 0)) : 0), ay: H }; } // v2.0: en pantallas 16:9 los mandos van encima de la calle: la moto, un poco más a la derecha
  // ---------- primer plano: farolas, vallas y gente que pasan por delante; charcos de luz que barren la moto ----------
  const CADA = 26, PAR = 1.55; // metros entre farolas · lo de delante corre más que la calle
  function luces(c, r, X, Y, a0, a1) { // debajo de las motos: luz de cada farola en el suelo (coordenadas del mundo)
    if (!on || !G.calidad() || r.tierra) return; const K = root.Calles; if (!K || !K.on) return; const h = K.halo('#ffd58a');
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.3; for (let m = Math.ceil(a0 / CADA) * CADA; m < a1; m += CADA) c.drawImage(h, X(m) - 95, Y(0) - 44, 190, 74); c.restore();
  }
  function barrido(c, r, X, Y) { // encima de la moto: al pasar bajo la farola se ilumina un instante
    if (!on || !G.calidad() || r.tierra) return; const K = root.Calles, me = r.me; if (!K || !K.on || me.crash) return; const m = Math.round((me.x + 0.6) / CADA) * CADA, d = Math.abs(me.x + 0.6 - m); if (d > 2.6) return;
    const a = 1 - d / 2.6; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.42 * a * a; const s = 150; c.drawImage(K.halo('#ffd58a'), X(me.x) + 28 - s / 2, Y(me.y) - 40 - s / 2, s, s); c.restore();
  }
  let POSTE = null, VALLA = null;
  function piezas() {
    const K = root.Calles, k = Math.max(1, G.k0 || 1), I = '#0b1026';
    POSTE = K.mk(46 * k, 372 * k); let g = POSTE.getContext('2d'); g.scale(k, k); g.fillStyle = I; g.fillRect(17, 0, 12, 372); g.fillStyle = '#1b2348'; g.fillRect(19, 0, 3, 372); g.fillStyle = I; g.fillRect(11, 330, 24, 42); g.fillStyle = '#e8b52c'; g.fillRect(17, 262, 12, 20); g.fillStyle = I; g.fillRect(17, 268, 12, 4);
    VALLA = K.mk(300 * k, 54 * k); g = VALLA.getContext('2d'); g.scale(k, k); K.seed(77); for (let i = 0; i < 9; i++) { const q = K.quien(); q.pose = i % 3 ? 3 : 0; K.gente(g, 18 + i * 33, 66 + (i % 2) * 5, 1.75, q); } g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(11,16,38,.62)'; g.fillRect(0, 0, 300, 54); g.globalCompositeOperation = 'source-over';
    g.fillStyle = I; g.fillRect(0, 30, 300, 24); g.fillStyle = '#26305c'; for (let x = 4; x < 300; x += 12) g.fillRect(x, 34, 7, 20); VALLA.k0 = k;
  }
  function delante(c, r) { // en pantalla, por encima de todo menos los mandos
    if (!on || r.mode === 'ciudad' || r.mode === 'lec' || r.tierra || G.calidad() < 1 || !root.Calles || !root.Calles.on) return; if (!VALLA || VALLA.k0 !== Math.max(1, G.k0 || 1)) piezas();
    const z = r.zoom, e = 46 * z * PAR, cx = 220, me = r.me, x0 = r.camX - (cx - G.X0) / e - 8, x1 = r.camX + (G.X1 - cx) / e + 8, s = 0.75 + z * 0.35;
    if (me.vx > 3) { c.save(); c.globalAlpha = Math.min(0.9, (me.vx - 3) / 6); const P = 34; for (let m = Math.ceil(x0 / P) * P; m < x1; m += P) if (m > 6) c.drawImage(POSTE, cx + (m - r.camX) * e, -6, 46 * s, 372); c.restore(); }
    const D = meta(r); for (const m of D ? [-9, 7, D - 8, D + 5] : [4]) { const x = cx + (m - r.camX) * e, w = 300 * s; if (x > G.X1 || x + w < G.X0) continue; c.drawImage(VALLA, x, H - 40 * s, w, 54 * s); }
  }
  // rayas de velocidad: se nota ir a 60, y a 130 más
  function rayas(c, r) {
    const v = r.me.vx, F = fuerza(); if (!on || v < 9 || r.me.crash) return; const q = Math.min(1, (v - 9) / 27), n = Math.round((6 + 22 * q) * [0.5, 0.8, 1][G.calidad()] * (F === 0 ? 0.35 : 1)), an = G.X1 - G.X0 + 320;
    c.save(); c.lineCap = 'butt'; for (let i = 0; i < n; i++) { const pr = 0.6 + ((i * 0.618) % 1) * 1.6, x = G.X1 + 160 - ((i * 211.7 + r.camX * 46 * pr) % an + an) % an, sue = i % 3 !== 0, y = sue ? 236 + ((i * 47.3) % 116) : 20 + ((i * 71.9) % 170), L = (18 + 95 * q) * pr;
      c.globalAlpha = (sue ? 0.2 : 0.13) + 0.22 * q; c.strokeStyle = i % 5 ? '#ffffff' : '#9fd8ff'; c.lineWidth = sue ? 1 + pr * 0.7 : 1.1; c.beginPath(); c.moveTo(x, y); c.lineTo(x + L, y); c.stroke(); }
    c.restore();
  }
  // rival fuera de plano: su casco en el borde con los metros
  function borde(c, r, xs) { // xs: x del rival en pantalla
    const rv = r.rival; if (!on || !rv || r.res || r.phase !== 'go') return; const L = G.X0 + 26, R = G.X1 - 26, izq = xs < G.X0 - 6, der = xs > G.X1 - 4; if (!izq && !der) return;
    const x = izq ? L : R, y = 196, d = Math.abs(rv.x - r.me.x), s = izq ? -1 : 1, col = '#ff4fa3'; c.save(); c.translate(x, y); c.lineJoin = 'round';
    c.beginPath(); c.moveTo(s * 25, 0); c.lineTo(s * 14, -9); c.lineTo(s * 14, 9); c.closePath(); c.lineWidth = 5; c.strokeStyle = '#0b1026'; c.stroke(); c.fillStyle = col; c.fill();
    c.beginPath(); c.arc(0, 0, 12, Math.PI * 0.95, Math.PI * 2.05); c.lineTo(12, 7); c.lineTo(3, 11); c.lineTo(-11, 9); c.closePath(); c.lineWidth = 5; c.strokeStyle = '#0b1026'; c.stroke(); c.fillStyle = col; c.fill(); c.beginPath(); c.moveTo(13, -5); c.lineTo(1, -5); c.lineTo(2, 3); c.lineTo(13, 4); c.closePath(); c.fillStyle = '#0b1026'; c.fill(); c.fillStyle = '#9fd8ff'; c.fillRect(5, -3, 7, 2.4);
    c.restore(); G.outlined(Math.max(1, Math.round(d)) + ' m', x, y + 30, 15, '#ffffff', 'center', 4);
  }
  G.Camara = { on, paso, empuja, vista, abre, luces, barrido, delante, rayas, borde, fuerza, apretada };
})(typeof window !== 'undefined' ? window : globalThis);
