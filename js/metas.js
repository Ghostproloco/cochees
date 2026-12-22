// v0.19: misiones diarias, cofre del día y temporada con 30 niveles (premios: diamantes, dinero, bocinas, cuentavueltas, matrículas).
// Cualquier parte del juego avisa con G.Metas.ev('clave', cantidad); aquí se cuentan las misiones del día y la experiencia (XP).
(function (root) {
  'use strict';
  const G = root.G;
  // Misiones posibles: k = evento que cuenta, n = objetivo, t = texto
  const POOL = [
    { id: 'win3', k: 'win', n: 3, t: 'Gana 3 carreras' },
    { id: 'race5', k: 'race', n: 5, t: 'Corre 5 carreras' },
    { id: 'pstart2', k: 'pstart', n: 2, t: 'Haz 2 salidas perfectas' },
    { id: 'pshift6', k: 'pshift', n: 6, t: 'Haz 6 cambios perfectos' },
    { id: 'km5', k: 'km', n: 5, t: 'Recorre 5 km en libre' },
    { id: 'near12', k: 'near', n: 12, t: '12 adelantamientos por los pelos' },
    { id: 'radar2', k: 'radar', n: 2, t: 'Salta 2 radares' },
    { id: 'escape1', k: 'escape', n: 1, t: 'Escapa de la policía' },
    { id: 'drift3k', k: 'drift', n: 3000, t: 'Consigue 3.000 puntos de drift' },
    { id: 'colec3', k: 'colec', n: 3, t: 'Recoge 3 coleccionables en libre' },
    { id: 'horn10', k: 'horn', n: 10, t: 'Toca la bocina 10 veces' },
    { id: 'nos3', k: 'nos', n: 3, t: 'Usa el nitro 3 veces' },
    { id: 'torneo1', k: 'torneo', n: 1, t: 'Juega un torneo' },
    { id: 'trafico1', k: 'trafico', n: 1, t: 'Gana una carrera entre el tráfico' },
    { id: 'amigo1', k: 'amigo', n: 1, t: 'Reta a un amigo o acepta un reto' },
    { id: 'burn2', k: 'burn', n: 2, t: 'Haz 2 burnouts con las gomas en su punto' }, // v0.40
    // v0.72: misiones de moto
    { id: 'mstop3', k: 'm_stoppie', n: 3, t: 'Haz 3 stoppies en moto' },
    { id: 'mcab150', k: 'm_cab', n: 150, t: 'Haz 150 m de caballito en moto' },
    { id: 'mrep2', k: 'm_reparto', n: 2, t: 'Reparte 2 pizzas en moto (ciudad)' },
    { id: 'mnear10', k: 'm_near', n: 10, t: 'Pasa 10 coches por los pelos en moto' },
    { id: 'mesc1', k: 'm_escape', n: 1, t: 'Despista a la policía en moto' },
    { id: 'mpal2', k: 'm_paloma', n: 2, t: 'Espanta 2 bandadas de palomas en moto' },
    // v0.90: más misiones de moto (con solo motos, las del día salen solo de las de moto)
    { id: 'mwin2', k: 'm_win', n: 2, t: 'Gana 2 arrancones o 4 contra 4 en moto' },
    { id: 'msalto1', k: 'm_salto', n: 1, t: 'Llega a la meta en un circuito de saltos' },
  ];
  const pool = () => G.SOLO_MOTOS ? POOL.filter(m => m.k.startsWith('m_')) : POOL;
  function pick(d) { const P = pool(); let h = hash(d); const ids = []; while (ids.length < 3) { const m = P[h % P.length]; if (!ids.includes(m.id)) ids.push(m.id); h = hash(d + h); } return ids; }
  const XP = { win: 40, race: 15, pstart: 10, pshift: 3, km: 8, near: 3, radar: 10, escape: 40, drift: 0.01, colec: 15, horn: 0, nos: 2, burn: 10, torneo: 60, trafico: 40, amigo: 30, mision: 60, cofre: 100, reparar: 20, usado: 25, trabajo: 50, aparcar: 10, contrato: 40, m_stoppie: 10, m_cab: 0.2, m_reparto: 40, m_near: 3, m_escape: 40, m_paloma: 10, m_win: 40, m_salto: 40 };
  const PER_LVL = 250, MAX = 30, TE = () => G.Temp && G.Temp.on; // v2.0: temporadas de verdad en js/temporadas.js
  // Premios de la temporada, nivel 1..30
  const REW = [null,
    { g: 3 }, { m: 5000 }, { horn: 'claxon_bici' }, { g: 4 }, { gauge: 'carbono' }, { m: 10000 }, { horn: 'claxon_pato' }, { g: 5 }, { plate: 'oro' }, { gauge: 'neon' },
    { g: 5 }, { horn: 'claxon_tren' }, { m: 20000 }, { g: 6 }, { plate: 'neon' }, { g: 6 }, { gauge: 'retro' }, { horn: 'claxon_barco' }, { g: 7 }, { gauge: 'pro' },
    { m: 50000 }, { g: 8 }, { plate: 'carbono' }, { g: 8 }, { horn: 'claxon_fanfarria' }, { g: 10 }, { m: 100000 }, { g: 10 }, { gauge: 'digital' }, { gauge: 'oro', g: 20 }];
  // v0.96: en el juego de motos no hay bocinas, relojes ni matrículas de coche que usar: ese premio se paga en dinero o diamantes
  const EU = v => G.Eco && G.Eco.on ? Math.round(v * 0.04) : v; // v2.0: el pase ya no regala motos: el dinero sale de correr
  G.motoRew = r => !r || !G.SOLO_MOTOS ? r
    : { m: EU((r.m || 0) + (r.horn ? 8000 : r.gauge ? 12000 : 0)), g: (r.g || 0) + (r.plate ? 5 : r.wheel ? 10 : r.car ? 60 : 0) };
  for (let i = 1; i < REW.length; i++) { REW[i] = G.motoRew(REW[i]); if (!REW[i].m) delete REW[i].m; if (!REW[i].g) delete REW[i].g; }
  const PLATES = { normal: 'Normal', negra: 'Clásica negra', oro: 'Dorada', neon: 'Neón', carbono: 'Carbono' };
  const today = () => Save.dayOf(Date.now()); // v0.74: día local
  const hash = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };

  function st() {
    const s = G.save;
    if (!s.metas) s.metas = { day: '', list: [], prog: {}, got: {}, chest: 0 };
    if (!s.pase) s.pase = { xp: 0, got: {} };
    if (s.metas.day !== today() && (!s.metas.day || Save.clockOK())) { // v0.43: con el reloj trucado no salen misiones nuevas // misiones nuevas cada día (las mismas para todos ese día)
      s.metas = { day: today(), list: pick(today()), prog: {}, got: {}, chest: 0 };
    } else if (G.SOLO_MOTOS && s.metas.list.some(id => !pool().some(m => m.id === id))) s.metas.list = pick(s.metas.day); // v0.90: las de coche de hoy pasan a ser de moto
    return s.metas;
  }
  const lvl = () => Math.min(MAX, Math.floor((G.save.pase || { xp: 0 }).xp / PER_LVL));
  function xp(n) {
    if (!n) return; st(); const before = lvl(); G.save.pase.xp += n; if (TE()) { G.Temp.xp(n); return; }
    if (lvl() > before) { Snd.fx('nivel', 0.6); G.toast && (G.logro || G.toast)('¡Nivel ' + lvl() + ' de temporada! Recoge tu premio en METAS', '#ffd36b'); }
  }
  // evento del juego
  function ev(k, n) {
    if (k === 'm_win' && G.MotoGarage) G.MotoGarage.event('wins', n === undefined ? 1 : n);
    if (!G.save) return; if (G.Ropero) G.Ropero.meta(k); n = n === undefined ? 1 : n; const M = st();
    for (const id of M.list) { const m = POOL.find(p => p.id === id); if (m && m.k === k && !M.got[id]) { const was = M.prog[id] || 0; M.prog[id] = Math.min(m.n, was + n); if (was < m.n && M.prog[id] >= m.n) G.toast && (G.logro || G.toast)('✓ Misión: ' + m.t, '#6dffa8'); } }
    xp(Math.round((XP[k] || 0) * n * (TE() ? 0.45 : 1))); // v2.0: además, cada prueba acabada da XP por su tiempo (G.Temp.corre)
    clearTimeout(ev._w); ev._w = setTimeout(() => Save.write(), 400);
  }
  function missions() { const M = st(); return M.list.map(id => { const m = POOL.find(p => p.id === id); return { ...m, p: M.prog[id] || 0, done: (M.prog[id] || 0) >= m.n, got: !!M.got[id] }; }); }
  function claim(id) { const M = st(), m = missions().find(x => x.id === id); if (!m || !m.done || m.got) return false; M.got[id] = 1; Save.gemsEarn(3); xp(XP.mision); Snd.gem(); Save.write(); return true; }
  function chestReady() { const M = st(); return !M.chest && M.list.every(id => M.got[id]); }
  function openChest() { // cofre del día: diamantes y algo de dinero
    if (!chestReady()) return null; const M = st(); M.chest = 1;
    // v1.07: RACHA · días seguidos abriendo el cofre del día; cada día de racha suma un diamante más (hasta +6)
    const R = G.save.racha = G.save.racha && typeof G.save.racha === 'object' ? G.save.racha : { day: '', n: 0, best: 0 }, td = today(), yd = Save.dayOf(Date.now() - 864e5);
    if (R.day !== td) { R.n = R.day === yd ? (R.n | 0) + 1 : 1; R.day = td; R.best = Math.max(R.best | 0, R.n); }
    const bonus = Math.min(6, R.n - 1);
    const g = 6 + (Math.random() * 7 | 0) + bonus, m = G.SOLO_MOTOS && G.Eco && G.Eco.on ? G.Eco.min(3) : (5 + (Math.random() * 16 | 0)) * 1000; Save.gemsEarn(g); Save.earn(m); xp(XP.cofre); Snd.fx('cofre', 0.7); Save.write();
    return { g, m, racha: R.n };
  }
  function rewardText(r) {
    if (!r) return '';
    if (r.horn) return 'Bocina ' + Snd.HORNS[r.horn]; if (r.gauge) return 'Reloj ' + ((G.Gauge.SKINS[r.gauge] || {}).n || r.gauge) + (r.g ? ' + ' + r.g + ' ♦' : '');
    if (r.plate) return 'Matrícula ' + PLATES[r.plate]; if (r.g) return r.g + ' diamantes'; if (r.m) return G.money(r.m); return '';
  }
  function claimLevel(L) {
    const P = G.save.pase; if (L > lvl() || P.got[L]) return false; const r = REW[L]; P.got[L] = 1;
    if (r.g) Save.gemsEarn(r.g); if (r.m) Save.earn(r.m);
    if (r.horn) G.save.unlocks['horn_' + r.horn] = 1;
    if (r.gauge) { G.save.gauges = G.save.gauges || {}; G.save.gauges[r.gauge] = 1; }
    if (r.plate) G.save.unlocks['plate_' + r.plate] = 1;
    Snd.fx('cofre', 0.6); Save.write(); return true;
  }
  const hornOk = k => !Snd.HORN_LOCK[k] || !!(G.save.unlocks || {})['horn_' + k];
  const plateOk = k => k === 'normal' || k === 'negra' || !!(G.save.unlocks || {})['plate_' + k];
  const pending = () => { st(); let n = missions().filter(m => m.done && !m.got).length + (chestReady() ? 1 : 0) + (G.Fama ? G.Fama.pending() : 0); if (TE()) return n + G.Temp.pend(); for (let L = 1; L <= lvl(); L++) if (!G.save.pase.got[L]) n++; return n; };

  // ---------- Pantalla METAS ----------
  const ui = { page: 0 };
  G.screens.metas = () => {
    const c = G.ctx, W = 640, H = 360; c.fillStyle = G.COL.BG; c.fillRect(0, 0, W, H);
    G.header(G.SOLO_MOTOS ? 'RETOS' : 'METAS', () => { G.mode = 'home'; Snd.click(); }); G.moneyBadge(W - 10, 8);
    // misiones del día
    G.panel(10, 48, 300, 302, 0.92);
    G.text('MISIONES DE HOY', 24, 70, 14, '#ffffff', 'left', 900, true);
    const nx = new Date(); nx.setHours(24, 0, 0, 0); const left = Math.max(0, nx - Date.now()), // v0.94: medianoche de tu hora, no la de Londres
      hh = left / 36e5 | 0, mm = (left % 36e5) / 6e4 | 0;
    G.text('Nuevas en ' + hh + ' h ' + mm + ' min', 296, 70, 10, G.COL.MUTED, 'right', 700);
    missions().forEach((m, i) => {
      const y = 84 + i * 62; G.rr(20, y, 280, 54, 10); c.fillStyle = m.got ? 'rgba(31,158,92,.25)' : 'rgba(255,255,255,.04)'; c.fill();
      G.text(m.t, 32, y + 20, 12, '#ffffff', 'left', 800);
      const k = Math.min(1, m.p / m.n); c.fillStyle = '#0b1016'; G.rr(32, y + 32, 130, 9, 4.5); c.fill(); c.fillStyle = m.done ? G.COL.GREEN : G.COL.ORANGE; G.rr(32, y + 32, 130 * k, 9, 4.5); c.fill();
      G.text(Math.round(Math.min(m.p, m.n)).toLocaleString('es') + '/' + m.n.toLocaleString('es'), 168, y + 41, 9.5, G.COL.MUTED, 'left', 700);
      if (m.got) G.text('✓ HECHA', 290, y + 40, 11, G.COL.GREEN, 'right', 900);
      else G.button(234, y + 26, 58, 22, m.done ? '+3 ♦' : '—', m.done ? 'green' : 'off', () => claim(m.id), 11);
    });
    const ready = chestReady(), opened = st().chest;
    const big = !G.Fama; // v1.07: debajo, los retos de la semana y la racha
    G.button(20, 278, 280, big ? 62 : 34, opened ? 'COFRE ABIERTO · vuelve mañana' : ready ? '¡ABRIR EL COFRE DEL DÍA!' : 'Cofre: completa las 3 misiones', ready ? 'primary' : 'off', () => { const r = openChest(); if (r) ui.chest = { r, at: G.clock }; }, 13);
    if (!big) { const fp = G.Fama.pending(), rn = ((G.save.racha || {}).n | 0);
      G.button(20, 316, 280, 28, G.L('SEMANA') + (fp ? ' · ' + fp + ' ' + G.L('premios') : '') + ' · 🔥 ' + rn + ' · ' + G.L('FAMA') + ' ›', fp ? 'green' : 'ghost', () => G.Fama.open('metas'), 11); }
    // temporada
    if (TE()) G.Temp.resumen(c, 318, 48, 312, 302); else temporadaVieja(c, W);
    cofreAbierto(c, W, H);
  };
  function temporadaVieja(c, W) {
    G.panel(318, 48, 312, 302, 0.92);
    const L = lvl(), P = G.save.pase, into = L >= MAX ? PER_LVL : P.xp % PER_LVL;
    G.text('TEMPORADA 1 · VERANO DE NEÓN', 332, 70, 13, G.COL.GOLD, 'left', 900, true);
    G.outlined(String(L), 340, 104, 26, '#ffffff', 'center', 4); G.text('NIVEL', 340, 116, 8, G.COL.MUTED, 'center', 800);
    c.fillStyle = '#0b1016'; G.rr(362, 90, 254, 12, 6); c.fill(); c.fillStyle = G.COL.GOLD; G.rr(362, 90, 254 * into / PER_LVL, 12, 6); c.fill();
    G.text(L >= MAX ? '¡Temporada completa!' : into + ' / ' + PER_LVL + ' XP', 616, 116, 9.5, G.COL.MUTED, 'right', 700);
    const per = 5, pages = Math.ceil(MAX / per); ui.page = Math.max(0, Math.min(pages - 1, ui.page));
    for (let i = 0; i < per; i++) {
      const lv = ui.page * per + i + 1; if (lv > MAX) break;
      const y = 126 + i * 36, r = REW[lv], got = !!P.got[lv], can = lv <= L && !got;
      G.rr(330, y, 290, 32, 8); c.fillStyle = got ? 'rgba(31,158,92,.22)' : lv <= L ? 'rgba(255,211,107,.12)' : 'rgba(255,255,255,.04)'; c.fill();
      G.text('Nv ' + lv, 342, y + 20, 11, lv <= L ? G.COL.GOLD : G.COL.MUTED, 'left', 900);
      G.text(rewardText(r), 384, y + 20, 11, lv <= L ? '#ffffff' : '#8a99a8', 'left', 800);
      if (got) G.text('✓', 606, y + 21, 13, G.COL.GREEN, 'right', 900);
      else if (can) G.button(540, y + 4, 74, 24, 'RECOGER', 'green', () => claimLevel(lv), 10);
      else G.text('🔒', 606, y + 21, 11, G.COL.MUTED, 'right', 700);
    }
    G.button(330, 310, 60, 30, '‹', ui.page ? 'ghost' : 'off', () => { ui.page--; }, 18);
    if (G.screens.pase) G.button(396, 310, 158, 30, (G.Pase && G.Pase.hasOro() ? '★ ' : '') + 'VER EL PASE', 'primary', () => { G.mode = 'pase'; Snd.click(); }, 12); // v0.28
    else G.text((ui.page + 1) + ' / ' + pages, 475, 330, 11, G.COL.INK, 'center', 800);
    G.button(560, 310, 60, 30, '›', ui.page < pages - 1 ? 'ghost' : 'off', () => { ui.page++; }, 18);
  }
  function cofreAbierto(c, W, H) {
    if (ui.chest && G.clock - ui.chest.at < 3) { // animación del cofre
      const k = Math.min(1, (G.clock - ui.chest.at) * 2), a = Math.min(1, (3 - (G.clock - ui.chest.at)) * 2);
      c.globalAlpha = a; c.fillStyle = 'rgba(3,6,10,.7)'; c.fillRect(0, 0, W, H);
      c.save(); c.translate(W / 2, H / 2); c.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); c.rotate(Math.sin(G.clock * 3) * 0.02);
      G.panel(-150, -70, 300, 140, 0.97); G.outlined('¡COFRE!', 0, -30, 28, G.COL.GOLD, 'center', 5);
      G.text('+' + ui.chest.r.g + ' diamantes · +' + G.money(ui.chest.r.m), 0, 10, 15, '#ffffff', 'center', 900, true); G.text(ui.chest.r.racha > 1 ? '🔥 Racha de ' + ui.chest.r.racha + ' días · +100 XP' : '+100 XP de temporada', 0, 36, 11, ui.chest.r.racha > 1 ? '#ffa24a' : G.COL.MUTED, 'center', 700);
      c.restore(); c.globalAlpha = 1;
    }
  }
  G.Metas = { rewardText, ev, missions, claim, chestReady, openChest, lvl, claimLevel, pending, hornOk, plateOk, PLATES, REW, POOL, xp };
})(window);
