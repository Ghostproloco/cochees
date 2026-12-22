// Ayudante (no es una prueba): pilotos automáticos de LA NOCHE, dentro del juego de verdad y sin pintar. Se inyecta en la página después de pilotos.cjs.
//  torpe = ve tarde, frena mal, hace caballitos cortos y elige lo tranquilo · bueno = buenas manos (tarda 0,2 s en ver y otra décima en mover el dedo) · experto = casi un robot
(function () {
  const rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const MANO = { torpe: { ve: 0.42, ojo: 0.6, cab: 0.3, a0: 0.55, dur: 1.4, mal: 0.3, aire: 0.2, vista: 1.5, arr: 0.25 }, bueno: { ve: 0.2, ojo: 0.9, cab: 0.65, a0: 0.55, dur: 2.6, mal: 0.05, aire: 0.65, vista: 2, arr: 0.6 }, experto: { ve: 0.12, ojo: 0.97, cab: 0.95, a0: 0.58, dur: 6, mal: 0.012, aire: 0.9, vista: 2.8, arr: 0.95 } };
  // o: { piloto, sem, modo, moto, elige: fn(cartas) -> id, max, ruta }
  window.NOCHE = function (o) {
    const real = Math.random, R = rnd((o.sem || 1) * 977 + 5); Math.random = R; const P = MANO[o.piloto || 'bueno'], I = G.Moto.input, N = G.Noche, K = G.Moto.K, toast = G.toast; G.toast = () => {};
    try {
      N.empieza(o.modo || 'libre', { sem: o.sem || 1, moto: o.moto, regalo: o.regalo, dia: o.dia }); const r = G.Moto.state, q = r.nc; let t = 0, pienso = 0, plan = { gas: 1, up: 0, down: 0 }, cola = [], cab = 0, cabT = 0, espera = 0, mal = 0, visto = new Map(); const dt = 1 / 60, calles = []; let n0 = 0, t0 = 0; const por = {};
      const ve = k => { if (!visto.has(k)) visto.set(k, R() < P.ojo ? P.ve * (0.7 + R() * 0.6) : P.ve + 0.9); return visto.get(k); }, desde = new Map();
      const pesa = (ln, me, v) => { let m = 0; const mira = Math.max(16, v * P.vista), F = (k, x, h, w) => { const d = x - me.x; if (d < -4 || d > mira) return; if (!desde.has(k)) desde.set(k, t); if (t - desde.get(k) < ve(k)) return; m = Math.max(m, w * (mira - Math.max(0, d)) / mira); }; for (const c of r.traffic) if ((Math.abs(c.lnF - ln) < 0.75 || c.ln === ln) && c.x < me.x + 6 + Math.max(8, (v - c.v) * P.vista + 8)) F(c, c.x, 0, 3); for (const h of r.haz || []) if (h.ln === ln) F(h, h.x, 0, P.arr > 0.3 ? 1.3 : 0.6); for (const h of q.c.vallas) if (h.ln === ln) F(h, h.x, 0, 4); return m; };
      const frena = me => { const T = P.arr > 0.3 ? 1 : 0.55; for (const c of r.traffic) if (Math.abs(c.lnF - me.laneF) < 0.7 && c.x > me.x && desde.has(c) && t - desde.get(c) > ve(c)) { const dv = me.vx - c.v, d = c.x - me.x - 2.2; if (dv > 0 && d < dv * T + 1) return true; } for (const h of q.c.vallas) if (Math.abs(h.ln - me.laneF) < 0.6 && h.x > me.x && desde.has(h) && t - desde.get(h) > ve(h) && h.x - me.x < me.vx * T * 0.9 + 2) return true; return false; };
      while (!r.res && t < (o.max || 900) && G.Moto.state === r) {
        const me = r.me; if (q.pide === 'apano') { if (q.pideT > 0.8) N.coge(r, o.elige ? o.elige(q.cartas, q) : q.cartas[Math.floor(R() * 3)]); } else if (q.pide) { if (q.pideT > 0.5) N.toque(r); }
        else {
          if (q.n !== n0) { calles.push([+(t - t0).toFixed(1), +q.s.toFixed(1)]); n0 = q.n; t0 = t; desde.clear(); visto.clear(); }
          if (N.cerca(r) && !q.elige) { const v = q.sal.map((s, i) => [i, { nada: 1, lluvia: 1.6, obras: P.arr > 0.3 ? 2.4 : 0.2, apagon: 2.3, poli: P.arr > 0.3 ? 1.8 : 0.4, reto: s.reto === 'freno' ? 1.2 : 3 }[s.ev]]); N.elige(r, R() < P.arr ? v.sort((a, b) => b[1] - a[1])[0][0] : q.sal.indexOf(N.recta(q))); }
          pienso -= dt; if (pienso <= 0 && !me.crash) { pienso = 0.11 + R() * 0.05; const aqui = pesa(me.lane, me, me.vx); if (aqui > 0.2 && Math.abs(me.laneF - me.lane) < 0.3) { const pega = l => r.traffic.some(c => Math.abs(c.lnF - l) < 0.7 && c.x > me.x - 5 && c.x < me.x + 5) || q.c.vallas.some(h => h.ln === l && h.x > me.x && h.x - me.x < me.vx * 0.3 + 1); let b = me.lane, m = aqui; for (const l of [0, 1, 2, 3].sort((x, y) => Math.abs(x - me.lane) - Math.abs(y - me.lane))) { const paso = me.lane + Math.sign(l - me.lane); if (l === me.lane || pega(paso)) continue; const w = pesa(l, me, me.vx) + 0.1 * Math.abs(l - me.lane); if (w < m - 0.12) { m = w; b = l; } } if (b !== me.lane) K.laneTo(b < me.lane ? -1 : 1); }
            // la rueda
            const rampa = r.course.o.some(k => (k.k === 'rampa') && k.x0 - me.x < me.vx * 0.9 && k.x1 > me.x), libre = pesa(me.lane, me, me.vx) < 0.35 && !rampa; if (cab <= 0) { espera -= pienso; if (libre && espera <= 0 && me.vx > me.sp.vtop * 0.35 && R() < P.cab) { cab = P.dur * (0.6 + R() * 0.8); mal = R() < P.mal ? 1 : 0; } } else if (!libre) cab = 0; }
          if (cab > 0) { cab -= dt; if (cab <= 0) espera = 0.35 + (1 - P.cab) * 3; }
          const g = pesa(me.lane, me, me.vx); let u = { gas: 1, up: 0, down: 0 };
          if (me.air) { const s = r.course.slope ? r.course.slope(me.x + 1) : 0, rel = me.a - s + me.w * 0.25; if (R() < P.aire) { u.gas = 1; u.up = rel < -0.06 ? 1 : 0; u.down = rel > 0.06 ? 1 : 0; } }
          else if (cab > 0 || me.wheelie > 0.05) { const p = me.wheelie + me.w * 0.4, a0 = cab > 0 ? (mal ? 1.25 : P.a0) : -0.4; u = { gas: p < a0 + 0.12 || cab <= 0 && p < 0.3 ? 1 : 0, up: cab > 0 && p < a0 - 0.1 ? 1 : 0, down: p > a0 + 0.3 ? 1 : 0 }; }
          else if (me.oilT > 0 && P.arr > 0.3) u = { gas: 0, up: 0, down: 0 };
          else if (frena(me)) { u = { gas: 0, up: 0, down: 1 }; }
          cola.push([t + P.ve * 0.5, u]); while (cola.length > 1 && cola[1][0] <= t) cola.shift(); if (cola[0][0] <= t) plan = cola[0][1]; I.gas = plan.gas; I.up = plan.up; I.down = plan.down;
        }
        const c0 = me.crash, w0 = me.wheelie, a0_ = me.air; G.Moto.update(dt); t += dt; if (me.crash && !c0) { const k = (me.crash.why === 'coche' && q.obras ? 'valla' : me.crash.why) + (w0 > 0.1 ? '+rueda' : '') + (a0_ ? '+aire' : ''); por[k] = (por[k] || 0) + 1; }
      }
      I.gas = I.up = I.down = 0; const z = r.res || {}; return { t: +q.t.toFixed(1), n: q.n, hr: z.hr, cai: q.cai, cab: +q.cabT.toFixed(1), roz: q.roz, ret: q.ret, esc: q.esc, jef: Object.keys(q.jef).length, ap: q.ap, money: z.money, fin: !!r.res, por, calles: o.ruta ? calles : undefined, sellos: z.sellos };
    } finally { Math.random = real; G.toast = toast; G.Moto.fuera(); }
  };
})();
