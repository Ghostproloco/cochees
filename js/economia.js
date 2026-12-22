// v2.0 · ECONOMÍA: cuánto se gana. Todo sale de un solo número, el RITMO (€ por minuto jugado), que sube con lo lejos que has llegado.
// Un premio = ritmo × minutos de la prueba × lo bien que lo has hecho × (repetir lo mismo paga menos). Así todos los modos pagan parecido.
// Las primeras veces (rival nuevo, medalla nueva) pagan aparte, como siempre. Se mide con tools/economia.cjs. Interruptor: ?eco=0
(function (root) {
  'use strict';
  const G = root.G || (root.G = {}), on = !/[?&]eco=0/.test((root.location || {}).search || '');
  const K = { base: 88, sube: 4, curva: 0.75, menu: 12, tope: 1300, suelo: 0.5, baja: 0.1, mira: 8 }; // menu: segundos que pasan entre prueba y prueba
  // lo que se paga una sola vez: rival nuevo, banda nueva, copa y medallas
  const PRE = { arr: [100, 110, 130, 160, 200, 250, 310, 400, 500, 620, 760, 920, 1100, 1350, 1700, 2500], banda: [150, 230, 340, 480, 700, 1100], copa: [700, 1400, 2400], med: [0, 60, 140, 350] };
  const D = () => root.Motos && G.save ? root.Motos.data() : null, red = v => v < 100 ? Math.round(v) : v < 1000 ? Math.round(v / 5) * 5 : Math.round(v / 10) * 10;
  // etapa 0..16: lo más lejos que has llegado por el camino que sea
  function etapa(d) { d = d || D(); if (!d) return 0; return Math.min(16, Math.max(d.liga | 0, (d.banda | 0) * 2.6, Object.keys(d.own || {}).length * 0.5, (d.lic | 0) * 6)); }
  const ritmo = d => { const e = etapa(d); return K.base + K.sube * e + K.curva * e * e; };
  const min = n => red(ritmo() * n); // n minutos de juego, en euros: para cofres, calendario y encargos
  const lista = () => { const d = D(); if (!d) return []; const e = d.eco = d.eco && typeof d.eco === 'object' ? d.eco : {}; e.l = Array.isArray(e.l) ? e.l.filter(x => typeof x === 'string').map(x => x.slice(0, 24)).slice(-12) : []; return e.l; };
  const repe = clave => { const n = lista().slice(-K.mira).filter(x => x === clave).length; return Math.max(K.suelo, 1 - K.baja * n); };
  // clave: qué prueba es · seg: lo que ha durado · q: lo bien que ha salido (1 = normal)
  function paga(r, clave, seg, q) { const f = repe(clave), l = lista(); l.push(clave); if (l.length > 12) l.shift(); r.rep = f; const t = (Math.max(5, Math.min(150, seg)) + K.menu) / 60; r.topeM = K.tope * t; return red(Math.min(r.topeM, ritmo() * t * Math.max(0, Math.min(1.3, q)) * f)); }
  // con la ZONA AZUL encima, sin pasar del tope por minuto
  const extra = (r, base, z) => on && r.topeM ? Math.max(0, Math.min(z, Math.round(r.topeM - base))) : z;
  // CIUDAD: los sustos y acrobacias llenan un cubo que se rellena solo: hacer mil seguidos no paga mil veces
  function calle(r, v) { if (!on) return v; const lim = ritmo() * 0.9; if (r.cubo === undefined) { r.cubo = lim; r.cuboT = r.t; } r.cubo = Math.min(lim, r.cubo + (r.t - r.cuboT) / 60 * ritmo() * 0.45); r.cuboT = r.t; const p = Math.round(Math.min(r.cubo, v * ritmo() / 420)); r.cubo -= p; return p; }
  const pedido = d => red(ritmo() * (d / 10 + 14) / 60 * 0.85);
  G.Eco = { on, K, PRE, etapa, ritmo, min, paga, extra, calle, pedido, repe, red };
})(typeof window !== 'undefined' ? window : globalThis);
