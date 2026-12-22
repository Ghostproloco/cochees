// Prueba de fuego del juez: carreras con dedos al azar (teclas de verdad) en un juego, una detrás de otra, y repetidas en OTRO juego que tampoco se reinicia. Tienen que dar lo mismo.
// node tools/azar-juez.cjs [cuántas] [semilla]
const S = require('./sim-servidor.cjs'), bytes = r => Uint8Array.from(Buffer.from(r, 'base64url'));
function prueba(N, sem) {
  const A = S.nuevo(), J = S.nuevo(), G = A.G, K = G.Moto.K, rng = G.Graba.rng(sem), o = { ok: 0, nada: 0, mal: [], por: {} }; A.g.Motos.data(); G.save.tut = Object.assign(G.save.tut || {}, { zona: 1 });
  for (let i = 0; i < N; i++) {
    const q = Math.floor(rng() * 5), modo = q < 2 ? 'crono' : q < 4 ? 'cab' : 'noche', lic = Math.floor(rng() * 3), per = modo === 'noche' ? 20500 + Math.floor(rng() * 400) : 2960 + Math.floor(rng() * 60), cat = modo === 'noche' ? modo : modo + ':' + lic;
    if (modo === 'noche') G.Noche.empieza('hoy', { dia: per }); else G.Semana.corre(modo, per, lic, null);
    const r = G.Moto.state, on = {}, alo = rng() * 0.05 + 0.005, T = (k, d) => { on[k] = d; G.Moto.key(k, d); }; T('ArrowRight', true);
    for (let n = 0; n < (modo === 'noche' ? 9000 : 6000) && !r.res; n++) {
      if (rng() < alo) { const k = ['ArrowUp', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Enter', ' ', 'e', 'Shift', 'h', 'w', 's'][Math.floor(rng() * 11)]; T(k, !on[k]); } if (!on.ArrowRight && rng() < 0.05) T('ArrowRight', true); if (on.ArrowLeft && rng() < 0.05) T('ArrowLeft', false); if (on.ArrowUp && rng() < 0.03) T('ArrowUp', false);
      if (rng() < 0.004) K.laneTo(rng() < 0.5 ? -1 : 1); if (rng() < 0.002) K.honk(); if (r.nc) { if (r.nc.pide && r.nc.pideT > 0.8 && rng() < 0.05) G.Noche.coge(r, r.nc.cartas[Math.floor(rng() * r.nc.cartas.length)]); else if (rng() < 0.01) G.Noche.elige(r, Math.floor(rng() * 3)); if (rng() < 0.01) G.Noche.toque(r); }
      G.Moto.update(1 / 60);
    }
    for (const k in on) if (on[k]) G.Moto.key(k, false); if (modo === 'noche' && !r.res) G.Noche.fin(r, 1); const k = G.Graba.marca(r), s = G.Graba.saca(r); G.Moto.fuera(); if (k === null || !s) { o.nada++; continue; }
    let v; try { v = J.juega(cat, per, bytes(s.r)).k; } catch (e) { v = e.message; } if (v === k) { o.ok++; o.por[modo] = (o.por[modo] || 0) + 1; } else o.mal.push([i, cat, per, k, v]);
  } return o;
}
module.exports = { prueba }; if (require.main === module) { const o = prueba(+process.argv[2] || 60, +process.argv[3] || 1); console.log(JSON.stringify(o)); }
