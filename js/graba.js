// v2.0 · GRABA: guarda los mandos de una carrera (no los puntos) y la vuelve a jugar. Con eso el servidor calcula él mismo tu resultado: lo que diga el móvil no cuenta.
// Solo en LA SEMANA y en NOCHE DE HOY. Lo usan igual el juego, las pruebas y el servidor (tools/sim-servidor.cjs). Interruptor: ?sem=0
// F = versión de la física: si las grabaciones de tests/grabaciones.json dan otro resultado, se sube F y se vuelve a generar el paquete del servidor.
(function (root) {
  'use strict';
  const G = root.G || (root.G = {}), F = 1, on = !/[?&](sem|zona|noche|pique)=0\b/.test((root.location || {}).search || ''), DT = 1 / 60, MAXB = 34000, MAXN = { crono: 18000, cab: 4200, noche: 72000 };
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // azar de la carrera: con semilla si cuenta para una clasificación; el de siempre si no
  const az = r => r && r.gr ? r.gr.az() : Math.random();
  const rafaga = (r, n) => r && r.gr ? rng((r.gr.sem * 7919 + 21 * 104729 + n * 1299709) | 0) : Math.random; // cada ráfaga de viento sale de su número: no depende de cuándo levantes la rueda
  function empieza(r, sem) { if (on) r.gr = { sem, az: rng((sem * 7919 + 17 * 104729) | 0), b: G.repite ? null : [], m: -1, c: 0, n: 0, max: MAXN[r.mode] || MAXN.noche }; }
  function var7(b, v) { while (v > 127) { b.push(v & 127 | 128); v >>>= 7; } b.push(v); }
  function corta(g) { if (g.c) { g.b.push(g.m); var7(g.b, g.c); g.c = 0; } }
  // un paso de física: qué mandos había puestos. Los toques sueltos (carril, claxon…) van delante del paso en que llegan
  function paso(r, I, dt) { const g = r.gr; if (!g.b || r.res) return; if (dt !== DT || g.b.length > MAXB || g.n >= g.max) { g.b = null; return; } const m = (I.gas ? 1 : 0) | (I.up ? 2 : 0) | (I.down ? 4 : 0) | (I.trick ? 8 : 0); if (m !== g.m) { corta(g); g.m = m; } g.c++; g.n++; }
  function toque(r, k) { const g = r && r.gr; if (!g || !g.b || r.res) return; corta(g); g.b.push(128 | k); }
  const a64 = b => { let s = ''; for (let i = 0; i < b.length; i += 4096) s += String.fromCharCode.apply(null, b.slice(i, i + 4096)); return root.btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const saca = r => { const g = r.gr; if (!g || !g.b || !g.n) return null; corta(g); return { f: F, n: g.n, r: a64(g.b) }; };
  // ---------- volver a jugar ----------
  const CAT = /^(?:(crono|cab):([012])|noche)$/;
  function lee(b, max) { // bytes → [toque] o [máscara, pasos]; se comprueba todo antes de mover nada
    const o = []; let n = 0, i = 0; while (i < b.length) { const x = b[i++]; if (x & 128) { const k = x & 127; if (k < 1 || k > 11) throw new Error('toque'); o.push([k]); continue; } if (x > 15) throw new Error('mandos'); let v = 0, s = 0, y; do { if (i >= b.length || s > 14) throw new Error('cortada'); y = b[i++]; v |= (y & 127) << s; s += 7; } while (y & 128); if (!v) throw new Error('vacía'); n += v; if (n > max) throw new Error('larga'); o.push([x, v]); }
    return { o, n };
  }
  function juega(cat, per, b) { // → { k, n: pasos usados, … }. k: siempre, menor = mejor
    const c = CAT.exec(cat); if (!c) throw new Error('modo'); const modo = c[1] || 'noche', L = lee(b, MAXN[modo]), u = []; let n = 0, i = 0, h = 2166136261, h2 = 5381; G.repite = 1; const pon = (m, v) => { const z = u[u.length - 1]; if (z && z[0] === m) z[1] += v; else u.push([m, v]); };
    try {
      if (modo === 'noche') { G.Noche.empieza('hoy', { dia: per }); } else G.Semana.corre(modo, per, +c[2], null);
      const r = G.Moto.state, I = G.Moto.input; if (!r || !r.gr) throw new Error('no empieza');
      for (const q of L.o) { if (r.res) break; if (q.length === 1) { const k = q[0]; if (k === 1 || k === 2) G.Moto.K.laneTo(k === 1 ? -1 : 1); else if (k <= 5) { if (r.nc && !r.nc.pide) G.Noche.elige(r, k - 3); } else if (k <= 8) { if (r.nc && r.nc.cartas && r.nc.pideT > 0.8) G.Noche.coge(r, r.nc.cartas[k - 6]); } else if (k === 9) { if (r.nc) G.Noche.toque(r); } else if (k === 10) G.Moto.K.honk(); else I.upAt = r.t; i++; u.push([-k, 0]); continue; }
        const m = q[0], n0 = n; for (let j = 0; j < q[1] && !r.res; j++) { I.gas = m & 1; I.up = m >> 1 & 1; I.down = m >> 2 & 1; I.trick = m >> 3 & 1; G.Moto.update(DT); n++; if (n % 6 === 0) { const x = Math.round(r.me.x * 1000) | 0; h = Math.imul(h ^ x, 16777619); h2 = Math.imul(h2, 33) + x | 0; } } pon(m, n - n0); if (!r.res) i++; }
      if (!r.res && modo === 'noche') G.Noche.fin(r, 1); if (!r.res) throw new Error('sin acabar'); const k = marca(r); if (k === null) throw new Error('sin marca');
      return { k, n, tramos: u.length, h: (h >>> 0).toString(16) + (h2 >>> 0).toString(16) + 'n' + n + 'k' + k, gh: modo === 'crono' && r.cr ? r.cr.gh : null, key: modo === 'crono' ? r.me.key : null, por: r.res.why };
    } finally { G.repite = 0; for (const q of ['gas', 'up', 'down', 'trick']) G.Moto.input[q] = 0; G.Moto.input.upAt = -9; if (G.Moto.fuera) G.Moto.fuera(); }
  }
  const SUCIO = 1000, sucios = r => r.cr ? r.cr.g.filter(g => !g.ok).length : 0; // LA SEMANA: +1 s por cada obstáculo que no pases limpio (si no, bastaría con dejar el dedo en GAS)
  // la marca: contrarreloj, milésimas (con el momento exacto en que pisas la meta, más lo de los obstáculos sucios); caballito, −centímetros; noche, −(calles × 1000 + milésimas de la calle)
  function marca(r) {
    const R = r.res; if (!R) return null; if (R.k === 'noche') return R.n ? -(R.n * 1000 + Math.floor(R.p * 999)) : null;
    if (R.k === 'crono') return R.why === 'fin' && R.t > 0 ? Math.round((R.t - Math.max(0, Math.min(DT, (r.me.x - r.course.fin) / Math.max(1, r.me.vx)))) * 1000) + SUCIO * sucios(r) : null;
    if (R.k === 'cab') { const c = Math.round(R.best * 100); return c >= 500 ? -c : null; } return null;
  }
  G.Graba = { on, F, MAXN, az, rafaga, empieza, paso, toque, saca, lee, juega, marca, sucios, SUCIO, a64, rng };
})(typeof window !== 'undefined' ? window : globalThis);
