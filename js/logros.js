// v0.46: LOGROS. Medallas para siempre (bronce, plata y oro) que se ganan con lo que ya haces en el juego. Cuentan los mismos
// eventos que las misiones (G.Metas.ev) desde siempre, no solo hoy. Cada medalla da diamantes y se recoge en METAS › LOGROS.
(function (root) {
  'use strict';
  const G = root.G, S = G.screens, W = 640, H = 360;
  // k: evento de G.Metas.ev (o 'f:' para un valor calculado) · n: bronce/plata/oro
  const L = [
    { id: 'win', k: 'win', t: 'Ganador', d: 'Gana carreras', n: [10, 50, 250], ic: '🏆' },
    { id: 'race', k: 'race', t: 'Piloto', d: 'Corre carreras', n: [25, 100, 500], ic: '🏁' },
    { id: 'liga', k: 'f:liga', t: 'La liga', d: 'Vence a rivales de la LIGA', n: [5, 10, 15], ic: '👑' },
    { id: 'garaje', k: 'f:coches', t: 'Coleccionista', d: 'Ten coches en tu garaje', n: [3, 10, 25], ic: '🚗' },
    { id: 'pstart', k: 'pstart', t: 'Reflejos', d: 'Salidas perfectas', n: [10, 50, 200], ic: '⚡' },
    { id: 'pshift', k: 'pshift', t: 'Manos rápidas', d: 'Cambios perfectos', n: [50, 300, 1500], ic: '🕹️' },
    { id: 'burn', k: 'burn', t: 'Humo', d: 'Burnouts en su punto', n: [5, 30, 100], ic: '🔥' },
    { id: 'nos', k: 'nos', t: 'Nitro', d: 'Usa el nitro', n: [25, 150, 600], ic: '💨' },
    { id: 'km', k: 'km', t: 'Kilómetros', d: 'Km en LIBRE', n: [50, 250, 1000], ic: '🛣️' },
    { id: 'near', k: 'near', t: 'Por los pelos', d: 'Adelantamientos al límite', n: [50, 250, 1000], ic: '😬' },
    { id: 'drift', k: 'drift', t: 'Rey del drift', d: 'Puntos de drift', n: [20000, 100000, 500000], ic: '🌀' },
    { id: 'radar', k: 'radar', t: 'Fotogénico', d: 'Salta radares', n: [10, 50, 200], ic: '📸' },
    { id: 'escape', k: 'escape', t: 'Fugitivo', d: 'Escapa de la policía', n: [3, 15, 50], ic: '🚨' },
    { id: 'colec', k: 'colec', t: 'Buscador', d: 'Coleccionables en LIBRE', n: [10, 50, 150], ic: '💎' },
    { id: 'trabajo', k: 'trabajo', t: 'Currante', d: 'Trabajos en LIBRE', n: [5, 25, 100], ic: '📦' },
    { id: 'torneo', k: 'torneo', t: 'Torneos', d: 'Juega torneos', n: [3, 15, 50], ic: '🎖️' },
    { id: 'amigo', k: 'amigo', t: 'Social', d: 'Retos con amigos', n: [3, 15, 50], ic: '🤝' },
    { id: 'horn', k: 'horn', t: 'Pesado', d: 'Toca la bocina', n: [30, 150, 600], ic: '📯' },
  ];
  // v0.96: en el juego de motos, logros de moto (los de coche no se pueden conseguir sin coches). Cuentan los mismos eventos de G.Metas.
  const LM = [
    { id: 'mwin', k: 'm_win', t: 'Ganador', d: 'Gana arrancones y 4 contra 4', n: [5, 25, 100], ic: '🏆' },
    { id: 'mliga', k: 'f:mliga', t: 'El barrio', d: 'Vence a los rivales del ARRANCÓN', n: [4, 8, 16], ic: '👑' },
    { id: 'mbanda', k: 'f:mbanda', t: 'Jefe de peña', d: 'Gana a las bandas del 4 contra 4', n: [2, 4, 6], ic: '👥' },
    { id: 'mcab', k: 'm_cab', t: 'Caballitos', d: 'Metros de caballito', n: [500, 5000, 30000], ic: '⤴' },
    { id: 'msalto', k: 'm_salto', t: 'Saltos', d: 'Circuitos de saltos superados', n: [3, 15, 50], ic: '🚀' },
    { id: 'mstop', k: 'm_stoppie', t: 'Stoppies', d: 'Stoppies limpios', n: [10, 50, 200], ic: '🔥' },
    { id: 'mnear', k: 'm_near', t: 'Por los pelos', d: 'Roces al límite en la CIUDAD', n: [50, 250, 1000], ic: '⚡' },
    { id: 'mesc', k: 'm_escape', t: 'Fugitivo', d: 'Despista a la policía', n: [3, 15, 50], ic: '🚨' },
    { id: 'mreparto', k: 'm_reparto', t: 'Repartidor', d: 'Pizzas entregadas', n: [5, 25, 100], ic: '🍕' },
    { id: 'mpaloma', k: 'm_paloma', t: 'Palomazo', d: 'Espanta palomas en la CIUDAD', n: [5, 25, 100], ic: '🎯' },
    { id: 'mgaraje', k: 'f:motos', t: 'Coleccionista', d: 'Ten motos en tu garaje', n: [3, 8, 15], ic: '🏍' },
    { id: 'mpaco', k: 'reparar', t: 'Cliente de Paco', d: 'Arregla tu moto en el taller', n: [3, 15, 50], ic: '🔧' },
    // v1.11: logros de motos ampliados (se calculan con lo que ya guarda la partida: valen también los récords de antes)
    { id: 'mcrono', k: 'f:mcrono', t: 'Contra el reloj', d: 'Medallas del CONTRARRELOJ', n: [2, 5, 9], ic: '⏱' },
    { id: 'melim', k: 'f:melim', t: 'El último en pie', d: 'Gana la ELIMINACIÓN', n: [1, 5, 15], ic: '🔥' },
    { id: 'msaltm', k: 'f:msaltm', t: 'Aviador', d: 'Medallas en SALTOS', n: [3, 8, 15], ic: '🥇' },
    { id: 'mcopa', k: 'f:mcopa', t: 'Copero', d: 'Copas distintas ganadas', n: [1, 2, 3], ic: '🏆' },
    { id: 'mcabr', k: 'f:mcabr', t: 'Rueda de atrás', d: 'Tu caballito más largo (m)', n: [60, 150, 300], ic: '📏' },
    { id: 'mdom', k: 'f:mdom', t: 'Dominio', d: 'Niveles de dominio de tus motos', n: [5, 15, 35], ic: '🧰' },
    { id: 'mfama', k: 'f:mfama', t: 'Famoso', d: 'Sube de rango de FAMA', n: [2, 4, 6], ic: '⭐' },
  ];
  const LL = G.SOLO_MOTOS ? LM : L;
  const MED = [{ n: 'BRONCE', c: '#d08a4a', g: 5 }, { n: 'PLATA', c: '#c9d3de', g: 15 }, { n: 'ORO', c: '#ffd36b', g: 40 }];
  function st() {
    const s = G.save; if (!s.logros) { // primera vez: se parte de lo que ya consta en la partida
      s.logros = { c: { win: s.stats.wins | 0, race: s.stats.races | 0, km: Math.floor((s.free || {}).km || 0) }, got: {} };
    }
    return s.logros;
  }
  function val(a) {
    const s = G.save;
    if (a.k === 'f:liga') return s.career | 0;
    if (a.k === 'f:coches') return Object.keys(s.cars).filter(k => !s.cars[k].cliente).length;
    if (a.k.startsWith('f:m') && root.Motos && Motos.data) { const d = Motos.data() || {}, B = d.best || {}; try {
      switch (a.k) {
        case 'f:mliga': return d.liga | 0;
        case 'f:mbanda': return d.banda | 0;
        case 'f:mcrono': return Object.values(B.crono || {}).reduce((t, v) => t + ((v && v.med) | 0), 0);
        case 'f:melim': return (d.elim || {}).w | 0;
        case 'f:msaltm': return Object.values(B.salt || {}).reduce((t, v) => t + ((v && v.med) | 0), 0);
        case 'f:mcopa': return Object.values(d.copas || {}).filter(n => n > 0).length;
        case 'f:mcabr': return Math.round(+B.cab || 0); // v1.12: igual que en el menú de caballitos
        case 'f:mdom': return G.Fama ? Object.keys(d.own || {}).reduce((t, id) => t + (G.Fama.domLv(id).L | 0), 0) : 0;
        case 'f:mfama': return G.Fama ? G.Fama.rango().i : 0;
      } } catch (e) { return 0; }
      return Object.keys(d.own || {}).length; }
    return st().c[a.k] || 0;
  }
  const tier = a => { const v = val(a); let t = 0; while (t < 3 && v >= a.n[t]) t++; return t; }; // medallas alcanzadas
  const got = a => st().got[a.id] | 0;
  const pending = () => G.save ? LL.reduce((n, a) => n + Math.max(0, tier(a) - got(a)), 0) : 0;
  function claim(a) {
    const g = got(a); if (g >= tier(a)) return;
    const M = MED[g]; st().got[a.id] = g + 1; Save.gemsEarn(M.g); Save.write(); Snd.gem(); g === 2 && Snd.fx('fanfarria', 0.5); G.vib && G.vib([20, 40, 40]);
    G.toast(a.ic + ' ' + a.t + ' · ' + M.n + ': +' + M.g + ' ♦', M.c);
  }
  // contar los eventos de toda la vida y avisar al subir de medalla
  function hook() {
    if (!G.Metas || G.Metas._logros) return; const ev = G.Metas.ev; G.Metas._logros = 1;
    G.Metas.ev = function (k, n) {
      const r = ev.apply(this, arguments);
      if (G.save) { const c = st().c, before = LL.filter(a => a.k === k).map(tier); c[k] = (c[k] || 0) + (n === undefined ? 1 : n);
        LL.filter(a => a.k === k).forEach((a, i) => { const t = tier(a); if (t > before[i]) G.toast('🏅 ¡Logro! ' + a.t + ' · ' + MED[t - 1].n + ' (recógelo en METAS)', MED[t - 1].c); }); }
      return r;
    };
    const pend = G.Metas.pending; G.Metas.pending = () => pend() + pending();
  }
  hook();
  const ui = { page: 0 };
  S.logros = () => {
    hook(); const c = G.ctx; c.fillStyle = G.COL.BG; c.fillRect(0, 0, W, H);
    const hx = G.header('LOGROS', () => { G.mode = 'metas'; Snd.click(); }) || 160;
    const tot = LL.length * 3, have = LL.reduce((n, a) => n + got(a), 0);
    G.text('Medallas: ' + have + ' / ' + tot, hx, 30, 12, G.COL.GOLD, 'left', 900);
    const per = 9, pages = Math.ceil(LL.length / per); ui.page = Math.max(0, Math.min(pages - 1, ui.page));
    LL.slice(ui.page * per, ui.page * per + per).forEach((a, i) => {
      const x = 10 + (i % 3) * 208, y = 50 + Math.floor(i / 3) * 92, w = 202, h = 86, t = tier(a), g = got(a), can = g < t, v = val(a);
      G.rr(x, y, w, h, 10); c.fillStyle = can ? 'rgba(77,255,154,.1)' : 'rgba(255,255,255,.04)'; c.fill(); c.lineWidth = can ? 2 : 1; c.strokeStyle = can ? G.COL.GREEN : '#2c3a4a'; c.stroke();
      G.text(a.ic, x + 22, y + 32, 22, '#ffffff', 'center', 700);
      G.text(a.t, x + 42, y + 22, 13, '#ffffff', 'left', 900, true); G.text(a.d, x + 42, y + 36, 9.5, G.COL.MUTED, 'left', 700);
      for (let m = 0; m < 3; m++) { const on = m < g, ok = m < t; c.fillStyle = on ? MED[m].c : ok ? 'rgba(255,255,255,.25)' : '#1b2530'; c.beginPath(); c.arc(x + 150 + m * 16, y + 20, 6, 0, 7); c.fill(); if (on) { c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1; c.stroke(); } }
      const nx = a.n[Math.min(2, t)], k = t >= 3 ? 1 : Math.min(1, v / nx);
      c.fillStyle = '#0b1016'; G.rr(x + 12, y + 50, 120, 8, 4); c.fill(); c.fillStyle = t >= 3 ? MED[2].c : G.COL.ORANGE; G.rr(x + 12, y + 50, 120 * k, 8, 4); c.fill();
      G.text(t >= 3 ? '¡Completo!' : Math.floor(v).toLocaleString('es-ES') + ' / ' + nx.toLocaleString('es-ES'), x + 12, y + 74, 9.5, G.COL.MUTED, 'left', 700);
      if (can) G.button(x + 138, y + 46, 58, 32, '+' + MED[g].g + ' ♦', 'green', () => claim(a), 12);
      else if (t < 3) G.text(MED[t].n + ': +' + MED[t].g + ' ♦', x + w - 8, y + 74, 9, MED[t].c, 'right', 800);
    });
    G.button(10, 328, 60, 28, '‹', ui.page ? 'ghost' : 'off', () => { ui.page--; }, 16);
    G.text((ui.page + 1) + ' / ' + pages, W / 2, 347, 11, G.COL.INK, 'center', 800);
    G.button(W - 70, 328, 60, 28, '›', ui.page < pages - 1 ? 'ghost' : 'off', () => { ui.page++; }, 16);
  };
  // botón en METAS
  const metas = S.metas;
  if (metas) S.metas = function () {
    const r = metas.apply(this, arguments); const n = pending(), p = 0.5 + 0.5 * Math.sin(G.clock * 4), c = G.ctx;
    c.save(); if (n) { c.shadowColor = G.COL.GREEN; c.shadowBlur = 6 + 8 * p; }
    // v1.12: el botón va DESPUÉS del título (en inglés «CHALLENGES» lo tapaba) y antes del dinero; si no cabe, se estrecha
    const bx = Math.max(170, (G.hdrEnd || 170) + 4), lim = (G.mbLeft || W - 170) - 10, bw = Math.max(96, Math.min(150, lim - bx));
    G.button(bx, 8, bw, 28, '🏅 LOGROS' + (n ? ' · ' + n : ''), n ? 'green' : 'primary', () => { G.mode = 'logros'; Snd.click(); }, 12); c.restore();
    return r;
  };
  G.Logros = { L: LL, pending, claim, tier, val };
})(window);
