// Manos automáticas para los 12 jefes (se inyecta en la página después de pilotos.cjs). gas = solo GAS; bueno = buenas manos con 0,1 s de retraso.
(() => {
  const P = window.PILOTO, mano = P.manos;
  const carril = (r, me, t, huye) => { if ((me.pc || 0) > t) return; me.pc = t + 0.28; const K = G.Moto.K, hueco = n => { let d = 99; for (const c of r.traffic) if (Math.abs(c.lnF - n) < 0.7 && c.x + 4 > me.x) d = Math.min(d, c.x - me.x); return d; }, v = [0, 1, 2, 3].map(hueco), aqui = v[me.lane], cp = r.cop, encima = huye && cp && me.x - cp.x < 6 && Math.abs(cp.laneF - me.laneF) < 0.8;
    if (aqui > me.vx * 1.6 && !encima) return; let m = me.lane, q = encima ? -1 : aqui; for (const n of [me.lane - 1, me.lane + 1]) if (n >= 0 && n < 4 && v[n] > q + 3 && K.carsFree(r, n, me.x - 1.5, me.x + 5)) { q = v[n]; m = n; } if (m !== me.lane) G.Moto.key(m < me.lane ? 'r' : 'f', true); };
  const J = {
    chispa: (r, me, I) => mano.rueda(me, I, 0.6), bulldog: (r, me, I) => mano.rueda(me, I, 0.6),
    lupe(r, me, I) { const g = r.gates[r.cs.gi]; if (!g) { I.gas = 1; return; } const cae = me.wheelie > 0.02 ? 0.1 + Math.sqrt(Math.max(0, me.wheelie) / 3.2) : 0, fin = g.b + 3 - me.vx * cae; if (me.x >= g.a - me.vx * 0.1 && me.x < fin) return mano.rueda(me, I, 0.5); I.gas = me.x < g.a && me.vx < 9 ? 1 : 0; I.down = me.x >= fin && me.wheelie > 0.02 ? 1 : 0; },
    voltio(r, me, I) { const q = r.jf, n = q.notas.find(n => n.v === null); if (!n) return; if (n.je === undefined) n.je = -0.1 + (Math.random() + Math.random() - 1) * 0.2; if (q.t > n.t + n.je && q.t < n.t + n.je + 0.12) I[n.up ? 'up' : 'down'] = 1; },
    reina(r, me, I, t, espera) { const q = r.jf; if (q.f === 1) return mano.arr(r, me, I, t, espera); if (me.air) return mano.aire(r, me, I); if (q.f === 2 && me.x < 494) return mano.rueda(me, I, 0.6); I.gas = 1; if (me.wheelie + me.w * 0.25 > 0.3) I.down = 1; },
    rata(r, me, I, t) { I.gas = 1; if (me.wheelie + me.w * 0.25 > 0.35) I.down = 1; carril(r, me, t); }, vidal(r, me, I, t) { I.gas = 1; if (me.wheelie + me.w * 0.25 > 0.35) I.down = 1; carril(r, me, t, 1); },
  };
  const rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  P.jefe = o => {
    const real = Math.random, I = G.Moto.input, d = Motos.data(); Math.random = rnd(o.semilla || 1);
    try {
      d.own[o.moto] = { up: Object.assign({}, o.up), col: 0 }; d.cur = o.moto; d.lic = 2; d.arrSet = { cambio: 0, salida: 0, des: 0 }; G.save.tut = Object.assign(G.save.tut || {}, { lec: 1 }); d.jef = d.jef || {}; delete d.jef[o.id]; if (o.p) d.jef[o.id] = { g: 0, p: o.p, m: o.m };
      G.Jefes.corre(o.id, 0); const r = G.Moto.state, me = r.me; r.vs = null; let t = 0, ca = 0, an = null, cola = [], nf = 0; const rt = 0.13 + Math.random() * 0.1; me.shTgt2 = 11150;
      while (!r.res && t < 140 && G.Moto.state === r) {
        I.gas = I.up = I.down = I.trick = 0; const espera = r.phase === 'luces' || r.goAt !== undefined && r.t - r.goAt < rt;
        if (o.piloto === 'gas') I.gas = espera ? 0 : 1; else { const f = J[o.id] || (r.jf.J.k === 'crono' ? mano.crono : mano.arr); f(r, me, I, t, espera, o);
          if (nf++ % 7 === 0 || o.id === 'voltio') cola.push([t + 0.1, I.gas, I.up, I.down]); while (cola.length > 1 && cola[1][0] <= t) cola.shift(); const q = cola[0] && cola[0][0] <= t ? cola[0] : [0, 0, 0, 0]; I.gas = q[1]; I.up = q[2]; I.down = q[3];
          if (me.ac && me.ac.t >= 0 && me.ac.pi !== me.ac.i) { me.ac.pi = me.ac.i; me.ac.pl = G.Manos.DUR * 0.69 + (Math.random() + Math.random() - 1) * 0.17; } if (me.ac && me.ac.t >= 0 && !me.ac.h && me.ac.t >= me.ac.pl) G.Moto.key('e', true); }
        G.Moto.update(1 / 60); t += 1 / 60; if (o.hasta && t >= o.hasta) { I.gas = I.up = I.down = 0; return { t }; } if (me.crash && !an) ca++; an = me.crash;
      }
      I.gas = I.up = I.down = 0; const R = r.res; return R ? { win: R.win, t: +t.toFixed(1), razon: R.razon, why: R.why, caidas: ca, money: R.money, m: (d.jef[o.id] || {}).m, vt: me.sp.vtop, q: { mi: r.jf.mi, sal: r.jf.sal } } : { err: 'sin final a los ' + t.toFixed(0) + ' s', caidas: ca };
    } catch (e) { return { err: e.stack.slice(0, 300) }; } finally { Math.random = real; }
  };
})();
