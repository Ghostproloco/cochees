// v2.0 · PRIMERA LECCIÓN (15 s, jugando): dar gas y bajar la rueda antes de caer. Sale sola antes de tu primera carrera y se puede saltar.
// La rueda sube sola; el tiempo casi se para hasta que tocas ⬇. No se puede fallar. Interruptor: ?leccion=0
(function (root) {
  'use strict';
  const G = root.G || (root.G = {}), on = !/[?&]leccion=0/.test((root.location || {}).search || '');
  const toca = (mode, opt) => on && mode === 'arr' && (opt.rival | 0) === 0 && !opt.city && !((G.save.tut || {}).lec) && !(G.save.stats && G.save.stats.races) && !(root.Motos.data().liga | 0);
  function hecho() { (G.save.tut = G.save.tut || {}).lec = 1; root.Save && root.Save.write(); }
  function sigue(r) { hecho(); r.slow = 1; r.slowT = 0; const n = r.opt.next || { mode: 'arr', opt: { rival: 0, vs: 1 } }; root.Motos.start(n.mode, n.opt); }
  function paso(r, inp, dt0, pop) {
    const me = r.me, L = r.lec || (r.lec = { f: 0, n: 0, t: 0 }); L.t += dt0; r.slowT = 0; r.slow = 1;
    if (L.f === 0) { if (me.vx > 4.5) { L.f = 1; L.t = 0; } } // mantén GAS
    else if (L.f === 1) { if (me.wheelie < 0.62) { if (!inp.down) me.w = Math.max(me.w, 1.5); } else { L.f = 2; L.t = 0; } } // sube la rueda
    else if (L.f === 2) { r.slow = L.n ? 0.3 : 0.12; if (me.wheelie > 1.0) { me.w = Math.min(0, me.w); } if (inp.down) { L.f = 3; L.t = 0; r.slow = 1; root.Snd && Snd.beep && Snd.beep(900, 0.12); G.vib && G.vib(20); } } // ¡baja!
    else if (L.f === 3) { if (me.wheelie > 0.02) { me.w = Math.min(me.w, -1.6); } else { L.n++; L.t = 0; L.f = L.n >= 2 ? 5 : 4; pop(L.n >= 2 ? '¡YA LO TIENES!' : '¡ESO ES!', '', '#4fd2ff'); root.Snd && Snd.fx && Snd.fx('publico', 0.4); } }
    else if (L.f === 4) { if (L.t > 1.3) { L.f = 1; L.t = 0; } }
    else if (L.f === 5 && L.t > 1.4) sigue(r);
  }
  function hud(c, r, caja) { // caja(mando) → [x, y, w, h] en pantalla
    const L = r.lec || { f: 0, n: 0 }, p = 0.5 + 0.5 * Math.sin(G.clock * 9), W = 640;
    G.button(W - 118 + G.PR, 8, 78, 34, 'SALTAR', 'ghost', () => sigue(r), 16);
    const dedo = k => { const [x, y, w, h] = caja(k); c.save(); c.lineWidth = 5; c.strokeStyle = `rgba(255,225,74,${0.5 + 0.5 * p})`; c.strokeRect(x - 7 - p * 4, y - 7 - p * 4, w + 14 + p * 8, h + 14 + p * 8); c.restore(); };
    if (L.f === 0) { G.outlined('MANTÉN GAS', W / 2, 128, 34, '#ffe14a', 'center', 7); dedo('gas'); }
    else if (L.f === 1 || L.f === 4) G.outlined('LA RUEDA SUBE…', W / 2, 128, 26, '#ffffff', 'center', 6);
    else if (L.f === 2) { G.outlined('¡TOCA ⬇ Y BAJA LA RUEDA!', W / 2, 128, 32 + p * 3, '#ffe14a', 'center', 7); dedo('down'); }
    for (let i = 0; i < 2; i++) { const x = W / 2 - 16 + i * 32, y = 24; c.save(); c.translate(x, y); c.rotate(Math.PI / 4); c.fillStyle = i < L.n ? '#1f8bff' : 'rgba(11,16,38,.6)'; c.fillRect(-8, -8, 16, 16); c.lineWidth = 2.4; c.strokeStyle = '#ffffff'; c.strokeRect(-8, -8, 16, 16); c.restore(); }
  }
  G.Leccion = { on, toca, paso, hud, hecho };
})(typeof window !== 'undefined' ? window : globalThis);
