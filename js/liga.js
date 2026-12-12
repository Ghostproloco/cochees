// v0.56: LIGA ONLINE POR PUNTOS. Las partidas rápidas del directo dan y quitan puntos (ELO, lo calcula el servidor con los
// tiempos ya comprobados). Divisiones de Bronce a Leyenda, temporada de un mes y premio en diamantes según dónde acabes.
(function (root) {
  'use strict';
  const G = root.G, S = G.screens, W = 640, H = 360;
  const go = m => { G.mode = m; Snd.click(); };
  const DIV = [['Bronce', '#d08a52', '🥉'], ['Plata', '#d3dde8', '🥈'], ['Oro', '#ffd36b', '🥇'], ['Platino', '#7fe8ff', '💠'], ['Diamante', '#a9b8ff', '💎'], ['Leyenda', '#ff5ec8', '👑']];
  const L = { d: null, at: 0, page: 0, busy: false };
  const clean = t => String(t || '').replace(/[^\p{L}\p{N} _.\-]/gu, '').trim().slice(0, 16);
  function load(force) {
    if (L.busy || (!force && Date.now() - L.at < 30000)) return;
    L.busy = true; L.at = Date.now();
    G.Net.api('/rr/liga').then(r => { L.d = r; L.busy = false; }, e => { L.busy = false; L.err = e.message; });
  }
  // escudo de la división
  function badge(c, x, y, r, i) {
    const d = DIV[i] || DIV[0];
    c.save(); c.translate(x, y);
    c.beginPath(); c.moveTo(0, -r); c.lineTo(r * 0.86, -r * 0.55); c.lineTo(r * 0.76, r * 0.35); c.lineTo(0, r); c.lineTo(-r * 0.76, r * 0.35); c.lineTo(-r * 0.86, -r * 0.55); c.closePath();
    const g = c.createLinearGradient(0, -r, 0, r); g.addColorStop(0, d[1]); g.addColorStop(1, 'rgba(10,14,20,.9)');
    c.fillStyle = g; c.fill(); c.lineWidth = 3; c.strokeStyle = d[1]; c.stroke(); c.restore();
    G.text(d[2], x, y + r * 0.28, r * 0.85, '#ffffff', 'center', 900);
  }
  const daysLeft = ends => Math.max(0, Math.ceil((ends - Date.now()) / 864e5));
  S.liga = () => {
    const c = G.ctx; c.fillStyle = G.COL.BG; c.fillRect(0, 0, W, H);
    G.header('LIGA ONLINE', () => go('vivo')); G.moneyBadge(W - 10, 8);
    if (G.Net && G.Net.gate(c, W, H)) return;
    load();
    const D = L.d; if (!D) { G.text(L.err || 'Cargando…', W / 2, 180, 13, L.err ? G.COL.RED : G.COL.MUTED, 'center', 700); return; }
    const me = D.me, dv = DIV[me.div] || DIV[0], next = D.divs[me.div + 1];
    // izquierda: tu división
    G.panel(12, 46, 228, 304, 0.92);
    badge(c, 126, 100, 38, me.div);
    G.outlined(dv[0].toUpperCase(), 126, 160, 22, dv[1], 'center', 4);
    G.text(me.elo + ' puntos', 126, 180, 14, '#ffffff', 'center', 900);
    if (next) { const a = D.divs[me.div][1], k = Math.max(0, Math.min(1, (me.elo - a) / (next[1] - a)));
      G.rr(36, 190, 180, 8, 4); c.fillStyle = '#1b2532'; c.fill(); G.rr(36, 190, Math.max(8, 180 * k), 8, 4); c.fillStyle = dv[1]; c.fill();
      G.text('Faltan ' + (next[1] - me.elo) + ' para ' + next[0], 126, 212, 10, G.COL.MUTED, 'center', 700); }
    else G.text('La división más alta', 126, 212, 10, G.COL.MUTED, 'center', 700);
    G.text(me.w + ' ganadas · ' + me.l + ' perdidas' + (me.pos ? ' · ' + me.pos + 'º' : ''), 126, 232, 11, G.COL.INK, 'center', 800);
    G.text('Temporada ' + D.season + ' · acaba en ' + daysLeft(D.ends) + ' días', 126, 250, 9.5, G.COL.MUTED, 'center', 700);
    if (D.premio) {
      const p = D.premio, pd = DIV[p.div] || DIV[0];
      G.button(24, 262, 204, 34, '🎁 COBRAR ' + p.gems + ' ♦ (' + pd[0] + ')', 'green', () => {
        if (L.busy) return; L.busy = true;
        G.Net.api('/rr/liga/premio', {}).then(r => { L.busy = false; Save.gemsEarn(r.gems); Snd.cash && Snd.cash(); G.toast('🎁 Premio de la temporada ' + r.season + ': +' + r.gems + ' ♦', G.COL.GREEN); load(true); }, e => { L.busy = false; G.toast(e.message, G.COL.RED); load(true); });
      }, 11);
    } else G.wrap('Premio al acabar el mes (mín. ' + D.minGames + ' partidas): ' + D.divs.map(d => d[2]).join(' / ') + ' ♦ según la división.', 26, 270, 200, 9, G.COL.MUTED, 12);
    G.button(24, 304, 204, 38, '⚡ JUGAR PARTIDA DE LIGA', 'primary', () => { Snd.click(); G.mode = 'vivo'; if (G.Vivo) G.Vivo.open('quick', 'RAPIDA'); }, 12.5);
    // derecha: clasificación de la temporada
    G.panel(250, 46, 378, 304, 0.92);
    G.text('CLASIFICACIÓN DEL MES', 266, 66, 11, G.COL.GOLD, 'left', 900);
    G.button(W - 120, 52, 104, 20, 'VICTORIAS ›', 'ghost', () => go('ranking'), 9.5);
    const per = 8, pages = Math.max(1, Math.ceil(D.top.length / per)); L.page = Math.max(0, Math.min(pages - 1, L.page));
    if (!D.top.length) G.wrap('Aún no ha jugado nadie este mes. Gana una partida rápida y estrenas la clasificación.', 270, 120, 340, 12, G.COL.INK, 16);
    const mine = (G.Net.N.me || {}).uid;
    D.top.slice(L.page * per, L.page * per + per).forEach((p, k) => {
      const i = L.page * per + k, y = 78 + k * 30, d = DIV[p.div] || DIV[0];
      G.rr(262, y, 354, 27, 7); c.fillStyle = p.id === mine ? 'rgba(255,122,47,.22)' : i < 3 ? 'rgba(255,211,107,.09)' : 'rgba(255,255,255,.04)'; c.fill();
      G.text(String(i + 1), 280, y + 18, 12, i === 0 ? '#ffd36b' : '#ffffff', 'center', 900);
      G.text(d[2], 302, y + 18, 12, d[1], 'center', 900);
      G.text(clean(p.name), 318, y + 18, 11.5, '#ffffff', 'left', 800);
      G.text(p.w + '-' + p.l, 548, y + 18, 9.5, G.COL.MUTED, 'right', 700);
      G.text(String(p.elo), 606, y + 18, 12, d[1], 'right', 900);
      if (G.Social) G.hit(262, y, 354, 27, () => G.Social.visit(p.id));
    });
    if (pages > 1) {
      G.button(262, 322, 40, 22, '‹', L.page ? 'ghost' : 'off', () => { if (L.page) { L.page--; Snd.click(); } }, 13);
      G.text((L.page + 1) + '/' + pages, 439, 337, 10, G.COL.MUTED, 'center', 700);
      G.button(576, 322, 40, 22, '›', L.page < pages - 1 ? 'ghost' : 'off', () => { if (L.page < pages - 1) { L.page++; Snd.click(); } }, 13);
    } else G.text('Solo cuentan las partidas rápidas (no las salas con código).', 439, 337, 9.5, G.COL.MUTED, 'center', 700);
  };
  // resultado de liga que manda la sala tras cada partida rápida
  function onResult(m) {
    if (!m) return;
    if (!m.counted) { G.toast('Esta partida no cuenta para la liga (ya jugasteis 3 veces hoy)', G.COL.MUTED); return; }
    const d = DIV[m.div] || DIV[0]; L.last = m; L.at = 0;
    G.toast((m.d >= 0 ? '🏅 +' : '🏅 ') + m.d + ' puntos de liga · ' + m.elo + ' (' + d[0] + ')', m.d >= 0 ? G.COL.GREEN : '#ffb347');
  }
  G.Liga = { DIV, badge, onResult, load, L };
})(window);
