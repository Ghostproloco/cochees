// v1.07: FAMA (P2 · volver cada día). Reputación del barrio (8 rangos), dominio de cada moto (5 niveles), títulos,
// retos de la semana y racha de cofres. La reputación se calcula de lo que ya has hecho (no se guarda): nadie pierde nada
// y quien ya jugaba empieza con su rango. Todo se gana jugando: nada se compra.
(function (root) {
  'use strict';
  const G = root.G, S = G.screens, W = 640, H = 360;
  const go = m => { G.mode = m; Snd.click(); };
  const M = () => root.Motos, D = () => M() && M().data();
  const TR = s => (root.ZA && root.ZA.t ? root.ZA.t(s) : s);

  // ---------- Rangos ----------
  const RANGOS = [
    { n: 'NOVATO', t: 'Novato', p: 0, col: '#9aa6b5' }, { n: 'DEL BARRIO', t: 'Del barrio', p: 150, col: '#7dd3ff' }, { n: 'CONOCIDO', t: 'Conocido', p: 400, col: '#6dffa8' },
    { n: 'RESPETADO', t: 'Respetado', p: 800, col: '#ffd36b' }, { n: 'TEMIDO', t: 'Temido', p: 1300, col: '#ffa24a' }, { n: 'LEYENDA DEL BARRIO', t: 'Leyenda del barrio', p: 2000, col: '#ff5a6e' },
    { n: 'LEYENDA DE LA CIUDAD', t: 'Leyenda de la ciudad', p: 3000, col: '#ff4fd8' }, { n: 'MITO', t: 'Mito', p: 4500, col: '#b07bff' },
  ];
  function st() {
    const d = D(); if (!d) return null;
    const f = d.fama = d.fama && typeof d.fama === 'object' ? d.fama : {};
    f.dom = f.dom && typeof f.dom === 'object' ? f.dom : {}; f.domGot = f.domGot && typeof f.domGot === 'object' ? f.domGot : {};
    for (const k in f.dom) { const v = Math.floor(+f.dom[k]); if (!M().MOTOS[k] || !Number.isFinite(v) || v < 0) delete f.dom[k]; else f.dom[k] = Math.min(99999, v); }
    f.wkDone = Math.max(0, Math.floor(+f.wkDone || 0)); if (typeof f.tit !== 'string') f.tit = '';
    return f;
  }
  const racha = () => { const r = G.save && G.save.racha; return r && typeof r === 'object' ? r : { n: 0, best: 0, day: '' }; };
  // De dónde sale la fama (cada punto, de algo que se ve en el juego)
  function parts() {
    const d = D(), f = st(); if (!d) return [];
    const meds = M().CIRCUITOS.reduce((t, C) => t + (((d.best.salt || {})[C.id] || {}).med || 0), 0);
    const copas = Object.values(d.copas || {}).reduce((t, n) => t + (n > 0 ? 250 + 50 * Math.min(4, n - 1) : 0), 0);
    const dom = Object.keys(f.dom).reduce((t, id) => t + 25 * domLv(id).L, 0);
    return [
      ['Rivales del arrancón', (d.liga | 0) * 50], ['Bandas vencidas', (d.banda | 0) * 100], ['Copas', copas], ['Medallas de saltos', meds * 30],
      ['Carnets', (d.lic | 0) * 150], ['Dominio de tus motos', dom], ['Retos de la semana', f.wkDone * 40], ['Mejor racha', Math.min(30, racha().best | 0) * 15],
      ['Caballito más largo', Math.min(300, Math.round(d.best.cab || 0))],
      ['Medallas de contrarreloj', Object.values(d.best.crono || {}).reduce((t, v) => t + (v.med | 0), 0) * 30], ['Eliminaciones ganadas', Math.min(10, (d.elim || {}).w | 0) * 80], // v1.09
    ];
  }
  const points = () => parts().reduce((t, p) => t + p[1], 0);
  function rango(p) { p = p === undefined ? points() : p; let i = 0; while (i < RANGOS.length - 1 && p >= RANGOS[i + 1].p) i++; return { i, R: RANGOS[i], next: RANGOS[i + 1] || null, p }; }

  // ---------- Dominio de cada moto ----------
  const DOM = [0, 100, 300, 600, 1000, 1500]; // XP para cada nivel (1..5)
  const mi = (n, v) => G.Eco && G.Eco.on && G.save ? G.Eco.min(n) : v; // v2.0: en minutos de juego
  const DOMREW = [null, { get m() { return mi(0.5, 300); } }, { get m() { return mi(1, 800); } }, { g: 5 }, { get m() { return mi(2, 2000); } }, { g: 15 }];
  function domLv(id) { const x = (st() || { dom: {} }).dom[id] | 0; let L = 0; while (L < 5 && x >= DOM[L + 1]) L++; return { L, x, a: DOM[L], b: DOM[Math.min(5, L + 1)] }; }
  function domGain(id, n) { // lo llama cada carrera de moto (con la XP de piloto que da)
    const f = st(); if (!f || !id || !M().MOTOS[id] || !(n > 0)) return;
    const before = domLv(id).L; f.dom[id] = (f.dom[id] | 0) + Math.round(n); const after = domLv(id).L;
    for (let L = before + 1; L <= after; L++) { const k = id + ':' + L; if (f.domGot[k]) continue; f.domGot[k] = 1; const r = DOMREW[L];
      if (r.m) Save.earn(r.m); if (r.g) Save.gemsEarn(r.g);
      G.toast && (G.logro || G.toast)('★ ' + TR('DOMINIO') + ' ' + L + ' · ' + M().fullName(id) + ' · +' + (r.m ? G.money(r.m) : r.g + ' ♦'), '#ffd36b'); Snd.fx && Snd.fx('nivel', 0.6); }
  }

  // ---------- Títulos ----------
  const TIT = [
    ...RANGOS.map((R, i) => ({ id: 'r' + i, n: R.t, how: 'Rango ' + TR(R.n), ok: () => rango().i >= i })),
    { id: 'maestro', n: 'Maestro de la moto', how: 'Dominio 5 con una moto', ok: () => Object.keys(st().dom).some(id => domLv(id).L >= 5) },
    { id: 'colec', n: 'Coleccionista', how: 'Ten 10 motos', ok: () => Object.keys(D().own).length >= 10 },
    { id: 'copa', n: 'Campeón de copa', how: 'Gana una copa del 4 contra 4', ok: () => Object.values(D().copas || {}).some(n => n > 0) },
    { id: 'gato', n: 'Reflejos de gato', how: 'Reacción por debajo de 0,15 s', ok: () => (D().best.rt || 9) < 0.15 },
    { id: 'equi', n: 'Equilibrista', how: 'Caballito de 300 m', ok: () => (D().best.cab || 0) >= 300 },
    { id: 'const', n: 'Constante', how: 'Racha de 7 días', ok: () => (racha().best | 0) >= 7 },
    { id: 'acro', n: 'Acróbata', how: 'Oro en todos los saltos', ok: () => M().CIRCUITOS.every(C => (((D().best.salt || {})[C.id] || {}).med || 0) >= 3) },
  ];
  function title() { const f = st(); const t = TIT.find(x => x.id === f.tit && x.ok()) || TIT.filter(x => x.id[0] === 'r' && x.ok()).pop(); return t ? t.n : 'Novato'; }

  // ---------- Retos de la semana ----------
  const WPOOL = [
    { id: 'w_win', k: 'm_win', n: 10, t: 'Gana 10 arrancones o 4 contra 4' },
    { id: 'w_cab', k: 'm_cab', n: 1500, t: 'Suma 1.500 m de caballito' },
    { id: 'w_salto', k: 'm_salto', n: 6, t: 'Llega 6 veces a la meta en saltos' },
    { id: 'w_near', k: 'm_near', n: 60, t: 'Pasa 60 coches por los pelos' },
    { id: 'w_rep', k: 'm_reparto', n: 10, t: 'Reparte 10 pizzas' },
    { id: 'w_stop', k: 'm_stoppie', n: 15, t: 'Haz 15 stoppies' },
    { id: 'w_esc', k: 'm_escape', n: 4, t: 'Despista 4 veces a la policía' },
  ];
  const WREW = { get m() { return G.Eco && G.Eco.on ? G.Eco.min(4) : 3000; }, g: 5 }, WBONUS = 15;
  const hash = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
  const weekOf = t => { const x = new Date(t); x.setHours(12, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return Save.dayOf(x.getTime()); }; // lunes de esta semana
  function wk() {
    const f = st(); if (!f) return null; const w = weekOf(Date.now());
    if (!f.wk || f.wk.w !== w) { if (!f.wk || Save.clockOK()) { let h = hash('wk' + w); const ids = []; while (ids.length < 3) { const m = WPOOL[h % WPOOL.length]; if (!ids.includes(m.id)) ids.push(m.id); h = hash(w + h); } f.wk = { w, ids, prog: {}, got: {}, bonus: 0 }; } }
    f.wk.prog = f.wk.prog || {}; f.wk.got = f.wk.got || {}; return f.wk;
  }
  const weekly = () => { const K = wk(); return K ? K.ids.map(id => { const m = WPOOL.find(x => x.id === id); const p = Math.min(m.n, K.prog[id] || 0); return { ...m, p, done: p >= m.n, got: !!K.got[id] }; }) : []; };
  function wkEv(k, n) {
    const K = wk(); if (!K) return;
    for (const id of K.ids) { const m = WPOOL.find(x => x.id === id); if (!m || m.k !== k || K.got[id]) continue; const was = K.prog[id] || 0; K.prog[id] = Math.min(m.n, was + (n === undefined ? 1 : n));
      if (was < m.n && K.prog[id] >= m.n) G.toast && (G.logro || G.toast)('✓ ' + TR('Reto de la semana') + ': ' + TR(m.t), '#6dffa8'); }
  }
  function wkClaim(id) { const K = wk(), m = weekly().find(x => x.id === id); if (!m || !m.done || m.got) return; K.got[id] = 1; st().wkDone++; Save.earn(WREW.m); Save.gemsEarn(WREW.g); Snd.gem && Snd.gem(); Save.write(); }
  const wkBonusReady = () => { const K = wk(); return K && !K.bonus && K.ids.every(id => K.got[id]); };
  function wkBonus() { if (!wkBonusReady()) return; wk().bonus = 1; Save.gemsEarn(WBONUS); Snd.fx && Snd.fx('cofre', 0.7); Save.write(); G.toast && G.toast('🏆 ' + TR('Cofre de la semana') + ': +' + WBONUS + ' ♦', '#ffd36b'); }
  const pending = () => { if (!G.save || !D()) return 0; return weekly().filter(m => m.done && !m.got).length + (wkBonusReady() ? 1 : 0); };
  // los eventos del juego (G.Metas.ev) cuentan también para la semana
  if (G.Metas && G.Metas.ev && !G.Metas.ev._fama) { const ev0 = G.Metas.ev; G.Metas.ev = function (k, n) { const r = ev0.apply(this, arguments); try { wkEv(k, n); } catch (e) {} return r; }; G.Metas.ev._fama = 1; }

  // ---------- Pantalla FAMA ----------
  const ui = {};
  S.fama = () => {
    const c = G.ctx, d = D(), f = st(), r = rango(); G.bg('neon');
    G.header('FAMA', () => go(ui.back || 'home')); G.moneyBadge(W - 10, 8);
    // rango y título
    G.panel(10, 48, 200, 302, 0.92);
    G.textFit('REPUTACIÓN', 22, 70, 12, 160, G.COL.GOLD, 'left', 900);
    G.textFit(r.R.n, 110, 104, 22, 180, r.R.col, 'center', 900, true);
    for (let i = 0; i < RANGOS.length; i++) { c.fillStyle = i <= r.i ? RANGOS[i].col : 'rgba(255,255,255,.12)'; G.rr(26 + i * 21.5, 114, 17, 7, 3); c.fill(); }
    if (r.next) { const k = (r.p - r.R.p) / (r.next.p - r.R.p); c.fillStyle = '#0b1016'; G.rr(22, 132, 176, 9, 4.5); c.fill(); c.fillStyle = r.R.col; G.rr(22, 132, Math.max(9, 176 * k), 9, 4.5); c.fill();
      G.textFit(r.p + ' / ' + r.next.p + ' · ' + TR('Siguiente') + ': ' + TR(r.next.n), 110, 156, 9.5, 180, G.COL.MUTED, 'center', 700); }
    else G.text(r.p + ' · ' + TR('rango máximo'), 110, 156, 10, G.COL.GOLD, 'center', 800);
    const P = parts().filter(p => p[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 4);
    P.forEach(([n, v], i) => { G.textFit(n, 22, 178 + i * 15, 9.5, 130, G.COL.INK, 'left', 700); G.text('+' + v, 198, 178 + i * 15, 9.5, G.COL.GOLD, 'right', 800); });
    if (!P.length) G.wrap('Gana rivales, bandas, copas y medallas para subir.', 22, 178, 176, 9.5, G.COL.MUTED, 12, 'left', 700);
    G.text('TU TÍTULO', 22, 258, 12, G.COL.GOLD, 'left', 900);
    G.textFit('«' + TR(title()) + '»', 22, 278, 13, 176, '#ffffff', 'left', 900);
    const own = TIT.filter(t => t.ok());
    G.button(22, 288, 176, 26, TR('CAMBIAR') + ' (' + own.length + '/' + TIT.length + ')', own.length > 1 ? 'ghost' : 'off', () => { if (own.length < 2) return; const i = own.findIndex(t => t.n === title()); f.tit = own[(i + 1) % own.length].id; Save.write(); Snd.click(); }, 11);
    const lockT = TIT.filter(t => !t.ok()); if (lockT.length) G.textFit('🔒 ' + TR(lockT[(G.clock / 3 | 0) % lockT.length].n) + ': ' + TR(lockT[(G.clock / 3 | 0) % lockT.length].how), 22, 334, 9, 176, G.COL.MUTED, 'left', 700);
    // retos de la semana y racha
    G.panel(218, 48, 206, 302, 0.92);
    G.textFit('RETOS DE LA SEMANA', 230, 70, 12, 170, G.COL.GOLD, 'left', 900);
    const nx = new Date(); nx.setHours(0, 0, 0, 0); nx.setDate(nx.getDate() + 7 - ((nx.getDay() + 6) % 7)); const dl = Math.max(0, Math.ceil((nx - Date.now()) / 864e5));
    G.text(TR('Nuevos en') + ' ' + dl + ' ' + TR(dl === 1 ? 'día' : 'días'), 230, 84, 9, G.COL.MUTED, 'left', 700);
    weekly().forEach((m, i) => { const y = 92 + i * 52; G.rr(226, y, 190, 48, 8); c.fillStyle = m.got ? 'rgba(31,158,92,.25)' : 'rgba(255,255,255,.04)'; c.fill();
      G.textFit(m.t, 234, y + 17, 10.5, 176, '#ffffff', 'left', 800);
      const k = m.p / m.n; c.fillStyle = '#0b1016'; G.rr(234, y + 28, 100, 8, 4); c.fill(); c.fillStyle = m.done ? G.COL.GREEN : G.COL.ORANGE; G.rr(234, y + 28, Math.max(4, 100 * k), 8, 4); c.fill();
      G.text(Math.round(m.p).toLocaleString('es') + '/' + m.n.toLocaleString('es'), 234, y + 46, 8.5, G.COL.MUTED, 'left', 700);
      if (m.got) G.text('✓', 406, y + 34, 14, G.COL.GREEN, 'right', 900);
      else G.button(340, y + 24, 70, 22, m.done ? '+' + WREW.g + ' ♦' : G.money(WREW.m), m.done ? 'green' : 'off', () => wkClaim(m.id), 10); });
    const br = wkBonusReady(), bd = wk() && wk().bonus;
    G.button(226, 252, 190, 30, bd ? '✓ ' + TR('COFRE DE LA SEMANA') : br ? '🏆 ' + TR('ABRIR COFRE') + ' +' + WBONUS + ' ♦' : TR('Cofre: haz los 3'), br ? 'primary' : 'off', wkBonus, 10.5);
    const R = racha(), done = R.day === Save.dayOf(Date.now());
    G.text('🔥 ' + TR('RACHA') + ': ' + (R.n | 0) + ' ' + TR((R.n | 0) === 1 ? 'día' : 'días'), 230, 302, 13, (R.n | 0) ? '#ffa24a' : G.COL.MUTED, 'left', 900);
    G.wrap(done ? 'Hoy ya cuenta. Abre el cofre del día también mañana.' : 'Abre hoy el cofre del día (3 misiones) para seguir la racha.', 230, 318, 182, 9, G.COL.MUTED, 11, 'left', 700);
    // dominio
    G.panel(432, 48, 198, 302, 0.92);
    G.textFit('DOMINIO', 444, 70, 12, 150, G.COL.GOLD, 'left', 900);
    const ids = Object.keys(d.own).sort((a, b) => (f.dom[b] | 0) - (f.dom[a] | 0) || (a === d.cur ? -1 : b === d.cur ? 1 : 0)).slice(0, 7);
    ids.forEach((id, i) => { const y = 84 + i * 30, q = domLv(id); G.textFit(M().fullName(id), 444, y + 10, 10, 116, id === d.cur ? '#ffffff' : G.COL.INK, 'left', 800);
      for (let j = 0; j < 5; j++) G.text('★', 568 + j * 11, y + 11, 10, j < q.L ? G.COL.GOLD : 'rgba(255,255,255,.18)', 'center', 900);
      c.fillStyle = '#0b1016'; G.rr(444, y + 15, 176, 5, 2.5); c.fill(); if (q.L < 5) { c.fillStyle = G.COL.ORANGE; G.rr(444, y + 15, Math.max(3, 176 * (q.x - q.a) / (q.b - q.a)), 5, 2.5); c.fill(); } else { c.fillStyle = G.COL.GOLD; G.rr(444, y + 15, 176, 5, 2.5); c.fill(); } });
    G.wrap('Cada carrera con una moto suma dominio. Cada nivel da un premio; el 5 es MAESTRO.', 444, 310, 176, 9, G.COL.MUTED, 11, 'left', 700);
  };
  G.Fama = { RANGOS, TIT, rango, points, parts, domLv, domGain, title, weekly, wkEv, wkClaim, pending, weekOf, open: back => { ui.back = back; go('fama'); } };
})(window);
