// v2.0 · ZONA AZUL: encadenas aciertos, se llena la barra y entras. El mundo se apaga y se tiñe de azul, solo brillan tu moto y tu estela.
// Dura 6 s, +1 s por acierto, tope 12. El dinero de lo que hagas dentro vale doble. No cambia la física ni los tiempos (récords justos).
// Interruptor: ?zona=0 (se probaron tres dibujos: apagado, todo azul y túnel; ganó «todo azul», con los rayos solo al entrar)
(function (root) {
  'use strict';
  const G = root.G || (root.G = {}), Q = ((root.location || {}).search || '').match(/[?&]zona=(\w)/), on = !(Q && Q[1] === '0');
  const DURA = 6, TOPE = 12, VALE = { verde: 0.3, acople: 0.28, cambio: 0.2, limpio: 0.3, caballo: 0.25, raro: 0.2, aterriza: 0.2, mortal: 0.35, doble: 0.6, pelos: 0.22, foto: 0 };
  const est = r => r.za || (r.za = { b: 0, t: 0, n: 0, d: 0, veces: 0, ent: 0, sal: 9 });
  const primera = r => on && !(r && r.gr) && !(G.Pique && G.Pique.corriendo()) && !((G.save && G.save.tut) || {}).zona;
  function entra(r) {
    const z = est(r); z.b = 1; z.t = DURA; z.ent = 0; z.veces++; z.tot = 0; z.d = z.d || 0; z.d0 = z.d; if (G.Ropero) G.Ropero.zona(r, 'entra'); if (G.save && !(G.Pique && G.Pique.corriendo())) { (G.save.tut = G.save.tut || {}).zona = 1; }
    if (G.Impacto) G.Impacto.da(r, 'zona'); suena(1); G.Clip && G.Clip.mark && G.Clip.mark('ZONA AZUL'); G.Clip && G.Clip.caption && G.Clip.caption('¡ZONA AZUL!'); if (G.Musica && G.Musica.zona) G.Musica.zona(1);
  }
  function acierto(r, k, n) {
    if (!on || !r || r.res || r.mode === 'lec') return; if (G.Impacto) G.Impacto.da(r, k); const z = est(r); z.n++; z.gol = G.clock;
    if (z.t > 0) { z.d++; const q = Math.min(1, TOPE - (z.ent + z.t)); if (q > 0) z.t += q; return; }
    z.b += (VALE[k] || 0) * n * (primera(r) ? 1.6 : 1); if (z.b >= 0.999 && !r.me.crash) entra(r);
  }
  function fallo(r, q) { const z = r.za; if (on && z && z.t <= 0) z.b = Math.max(0, z.b - (q || 0.15)); }
  function sale(r) { const z = r.za; if (!z || z.t <= 0) return; if (G.Ropero) G.Ropero.zona(r, 'sale', { d: z.d - (z.d0 || 0), s: z.ent }); z.t = 0; z.b = 0; z.sal = 0; suena(0); if (G.Musica && G.Musica.zona) G.Musica.zona(0); }
  function cuenta(r, dt) { if (r.mode !== 'cab') return; const me = r.me; if (me.crash || (me.wheelie || 0) < 0.25) { r.zm = 0; return; } r.zm = (r.zm || 0) + (r.cv === 'lento' ? dt * 6 : me.vx * dt); if (r.zm > 14) { r.zm = 0; acierto(r, 'caballo', 1); } } // caballitos: un acierto cada 14 m con la rueda arriba
  function paso(r, dt0) {
    if (!on) return; const z = est(r), me = r.me; z.sal += dt0; if (r.res) { if (z.t > 0) sale(r); return; } if (z.t > 0) { z.ent += dt0; z.t -= dt0; cuenta(r, dt0); if (me.crash || z.t <= 0) { z.t = Math.max(z.t, 0.0001); sale(r); } return; }
    if (me.crash) z.b = 0;
    cuenta(r, dt0);
    // la primera vez entras sí o sí: la barra se llena sola a lo largo de la carrera
    const D = r.mode === 'arr' ? 201 : r.mode === 'banda' ? 402 : 0; if (D && r.phase === 'go' && !me.crash && primera(r)) { z.b = Math.max(z.b, Math.min(1, me.x / (D * 0.5))); if (z.b >= 1) entra(r); }
  }
  const activa = r => !!(r && r.za && r.za.t > 0);
  const k = r => { const z = r.za; if (!z) return 0; return z.t > 0 ? Math.min(1, z.ent / 0.18) : Math.max(0, 1 - z.sal / 0.35); }; // cuánto se ve (0..1)
  // parte de los aciertos que hiciste dentro (0..1): ese trozo del premio vale doble
  const parte = r => { const z = r.za; return z && z.n ? Math.min(1, z.d / z.n) : 0; };
  // sonido: el golpe grave que se hunde y revienta (sintetizado; el volumen es el de EFECTOS)
  function suena(in_) {
    const S = root.Snd, a = S && S.ctx; if (!a || !S.on) return; const t = a.currentTime, out = S.out('fx'), g = a.createGain(), o = a.createOscillator(); o.type = 'sine'; g.connect(out); o.connect(g);
    if (in_) { o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.42); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.75, t + 0.03); g.gain.exponentialRampToValueAtTime(0.001, t + 0.95); o.start(t); o.stop(t + 1);
      if (S.noise) { const n = a.createBufferSource(), f = a.createBiquadFilter(), q = a.createGain(); n.buffer = S.noise; n.loop = true; f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(5200, t + 0.45); q.gain.setValueAtTime(0.0001, t); q.gain.exponentialRampToValueAtTime(0.3, t + 0.42); q.gain.exponentialRampToValueAtTime(0.001, t + 0.8); n.connect(f); f.connect(q); q.connect(out); n.start(t); n.stop(t + 0.85); } }
    else { o.frequency.setValueAtTime(330, t); o.frequency.exponentialRampToValueAtTime(90, t + 0.3); g.gain.setValueAtTime(0.16, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.34); o.start(t); o.stop(t + 0.36); }
  }
  // ---------- dibujo ----------
  // velo: apaga y tiñe todo lo pintado hasta ahora (en pantalla)
  function velo(c, r) {
    const a = k(r); if (!a) return; const x = G.X0, y = G.Y0 || 0, w = G.X1 - G.X0, h = (G.Y1 || 360) - y; c.save();
    if (G.calidad() > 0) { c.globalCompositeOperation = 'color'; c.globalAlpha = a; c.fillStyle = '#1550ff'; c.fillRect(x, y, w, h); c.globalCompositeOperation = 'multiply'; c.globalAlpha = a; c.fillStyle = '#5a74c8'; c.fillRect(x, y, w, h); c.globalCompositeOperation = 'source-over'; c.globalAlpha = a * 0.34; c.fillStyle = '#030824'; c.fillRect(x, y, w, h); }
    else { c.globalCompositeOperation = 'multiply'; c.globalAlpha = a; c.fillStyle = '#2350d8'; c.fillRect(x, y, w, h); c.globalCompositeOperation = 'source-over'; c.globalAlpha = a * 0.5; c.fillStyle = '#030824'; c.fillRect(x, y, w, h); }
    c.restore();
    const ra = r.za.t > 0 && (!G.Camara || G.Camara.fuerza() > 0) ? 0.55 * Math.max(0, 1 - r.za.ent / 0.7) : 0; if (ra) { // túnel: rayos de tinta que salen de la moto
      c.save(); c.globalAlpha = a * ra; c.fillStyle = '#1f6bff'; const ox = 235, oy = 285, v = r.camX * 0.35; for (let i = 0; i < 22; i++) { const q = i / 22 * 6.283 + (v % 0.2856), d = 0.05 + 0.03 * Math.sin(i * 5); c.beginPath(); c.moveTo(ox + Math.cos(q) * 110, oy + Math.sin(q) * 80); c.lineTo(ox + Math.cos(q - d) * 760, oy + Math.sin(q - d) * 760); c.lineTo(ox + Math.cos(q + d) * 760, oy + Math.sin(q + d) * 760); c.fill(); } c.restore();
    }
  }
  function estela(c, r, X, Y, gy) { // cinta de luz detrás de la moto (en el mundo), debajo de ella
    const a = k(r); if (!a || r.me.crash) return; const me = r.me, x = X(me.x) + 6, y = Y(me.y) + (gy || 0), L = Math.min(520, 60 + me.vx * 16) * Math.min(1, 0.3 + r.za.ent * 1.5), K = root.Calles;
    const es = G.Ropero && G.Ropero.puesto('estela'), hecha = es && G.RArte.estela(c, es, a, x, y, L, G.clock); // v2.0: la tuya, si llevas una
    c.save(); c.globalCompositeOperation = 'lighter'; if (!hecha) for (const [dy, al, col, an] of [[-20, 0.95, '#1f8bff', 11], [-20, 1, '#bfe6ff', 3.4], [-37, 0.8, '#1f8bff', 6], [-5, 0.8, '#4fd2ff', 4]]) { const q = c.createLinearGradient(x - L, 0, x, 0); q.addColorStop(0, 'rgba(31,139,255,0)'); q.addColorStop(1, col); c.fillStyle = q; c.globalAlpha = a * al; c.beginPath(); c.moveTo(x, y + dy - an / 2); const s = Math.sin(G.clock * 14 + dy) * 3; c.quadraticCurveTo(x - L * 0.4, y + dy - an / 2 + s, x - L, y + dy + s); c.quadraticCurveTo(x - L * 0.4, y + dy + an / 2 + s, x, y + dy + an / 2); c.fill(); }
    if (K && K.halo) { c.globalAlpha = a * (0.75 + 0.12 * Math.sin(G.clock * 9)); c.drawImage(K.halo('#1f8bff'), x - 85, y - 105, 230, 170); c.globalAlpha = a * 0.8; c.drawImage(K.halo('#1f8bff'), x - 50, y - 16, 170, 34); } c.restore();
  }
  function hud(c, r) {
    if (!on || r.res || r.mode === 'lec' || r.vs) return; const z = r.za; if (!z || r.nc && r.nc.pide) return; const a = k(r), X0 = G.X0, X1 = G.X1, W = 640, F = G.Camara ? G.Camara.fuerza() : 1;
    if (a) { // marco a rayas: se reconoce también sin ver el color
      c.save(); c.globalAlpha = a; for (const [y0, s] of [[0, 1], [360, -1]]) { c.fillStyle = '#1f8bff'; c.fillRect(X0, s > 0 ? 0 : 353, X1 - X0, 7); c.fillStyle = '#ffffff'; const o = F ? (G.clock * 60 * s) % 24 : 0; for (let x = X0 - 30 + o; x < X1 + 24; x += 24) { c.beginPath(); c.moveTo(x, y0); c.lineTo(x + 9, y0); c.lineTo(x + 9 + 7 * s, y0 + 7 * s); c.lineTo(x + 7 * s, y0 + 7 * s); c.fill(); } } c.restore();
      if (z.t > 0) { const g = z.ent < 1 ? 1 + Math.pow(1 - Math.min(1, z.ent / 0.25), 2) * 0.6 : 1, al = z.ent < 1 ? 1 : 0; if (al) { c.save(); c.translate(W / 2, 192); c.rotate(-0.05); c.scale(g, g); G.outlined('¡ZONA AZUL!', 0, 0, 58, '#ffffff', 'center', 13); c.restore(); }
        const p = Math.min(1, z.t / DURA), bx = r.nc ? 100 + G.PL : W / 2 - 60, by = r.nc ? 74 : 60; c.save(); c.fillStyle = '#0b1026'; c.fillRect(bx - 3, by - 3, 126, 13); c.fillStyle = '#1f8bff'; c.fillRect(bx, by, 120 * p, 7); c.restore(); G.outlined(G.fmt(z.t, 1) + ' s', bx - 10, by + 10, 17, '#ffffff', 'right', 5); if (!r.nc) G.outlined('€ ×2', bx + 130, by + 10, 17, G.COL.GOLD, 'left', 5); }
    } else if (z.b > 0.02 && r.phase !== 'luces' && z.t <= 0) { // la barra: seis rombos junto al velocímetro
      const x0 = 452 + G.PR, y = r.me.letra ? r.nbank > 0 ? 122 : 90 : 74, n = 6, gol = G.clock - (z.gol || -9) < 0.25; c.save(); for (let i = 0; i < n; i++) { const q = Math.max(0, Math.min(1, z.b * n - i)), x = x0 + i * 18; c.save(); c.translate(x, y); c.rotate(Math.PI / 4); const s = gol && q > 0 && z.b * n - i <= 1.8 ? 7 : 5.5; c.fillStyle = 'rgba(11,16,38,.75)'; c.fillRect(-s - 1.5, -s - 1.5, 2 * s + 3, 2 * s + 3); if (q > 0) { c.globalAlpha = 0.35 + 0.65 * q; c.fillStyle = '#1f8bff'; c.fillRect(-s, -s, 2 * s, 2 * s); c.globalAlpha = 1; if (q === 1) { c.strokeStyle = '#ffffff'; c.lineWidth = 1.6; c.strokeRect(-s, -s, 2 * s, 2 * s); } } c.restore(); } c.restore();
    }
  }
  G.Zona = { on, acierto, fallo, paso, activa, k, parte, velo, estela, hud, entra, DURA, TOPE };
})(typeof window !== 'undefined' ? window : globalThis);
