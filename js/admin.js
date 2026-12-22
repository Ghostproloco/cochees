// v0.32: PANEL DE ADMINISTRACIÓN (solo la cuenta administradora: lo decide el SERVIDOR con el correo verificado del token;
// ocultar o enseñar este botón no da permisos a nadie). Jugadores (buscar, marcados por trampas, suspendidos), regalar
// dinero y diamantes (el juego los cobra solo al entrar), suspender del online, quitar marcas, avisos para todos y denuncias.
(function (root) {
  'use strict';
  const G = root.G, S = G.screens, W = 640, H = 360;
  const go = m => { G.mode = m; Snd.click(); };
  const A = { tab: 'jug', f: 'recent', q: '', list: null, total: 0, page: 0, at: 0, reports: null, busy: false };
  const clean = t => String(t || '').replace(/[^\p{L}\p{N} _.\-!]/gu, '').trim().slice(0, 16);
  const isAdmin = () => !!(G.Net && G.Net.N.admin && G.Net.N.st !== 'ban');
  const api = (p, b) => G.Net.api(p, b);
  async function loadPlayers(force) {
    if (A.busy || (!force && Date.now() - A.at < 15000 && A.list)) return;
    A.busy = true; A.at = Date.now();
    try { const r = await api('/rr/admin/players?f=' + (A.f === 'recent' ? '' : A.f) + '&q=' + encodeURIComponent(A.q)); A.list = r.list; A.total = r.total; }
    catch (e) { G.toast(e.message, G.COL.RED); A.list = []; }
    A.busy = false;
  }
  async function doit(path, body, okMsg) {
    try { await api(path, body); G.toast(okMsg, G.COL.GREEN); A.at = 0; loadPlayers(true); return true; }
    catch (e) { G.toast(e.message, G.COL.RED); return false; }
  }
  const num = t => { const v = Math.floor(+String(t || '').replace(/[^\d]/g, '')); return isFinite(v) ? v : 0; };
  function gift(id, name) {
    G.ask('Dinero para ' + name + ' (máx. 1.000.000 por regalo)', '100000', m => {
      if (m === null) return;
      G.ask('Diamantes para ' + name + ' (máx. 2.000)', '0', g => {
        if (g === null) return;
        const money = Math.min(1e6, num(m)), gems = Math.min(2000, num(g));
        if (!money && !gems) { G.toast('Nada que regalar', G.COL.MUTED); return; }
        doit('/rr/admin/gift', { id, money, gems, note: 'Regalo de la administración' }, 'Regalo enviado a ' + name + ' (lo cobra al entrar)');
      });
    });
  }
  function ban(id, name) {
    G.ask('Días de suspensión del online para ' + name, '7', d => {
      if (d === null) return; const days = Math.max(1, Math.min(36500, num(d) || 7));
      G.ask('Motivo (lo verá)', 'Trampas', r => { if (r === null) return; doit('/rr/admin/ban', { id, days, reason: String(r).slice(0, 120) }, name + ' suspendido ' + days + ' días'); });
    });
  }
  async function selfGift(money, gems, times) {
    if (await doit('/rr/admin/gift', { id: 'me', money, gems, times: times || 1, note: 'Admin' }, 'Hecho: llega en unos segundos')) G.Net.refresh(true);
  }

  S.admin = () => {
    const c = G.ctx; c.fillStyle = '#0b1016'; c.fillRect(0, 0, W, H);
    G.header('🛡 ADMINISTRACIÓN', () => go('home')); G.moneyBadge(W - 10, 8);
    if (!isAdmin()) { G.text('Solo la cuenta administradora puede entrar aquí.', W / 2, 180, 13, G.COL.MUTED, 'center', 700); return; }
    [['jug', '👥 JUGADORES'], ['yo', '💰 MI CUENTA'], ['aviso', '📢 AVISO'], ['den', '⚠ DENUNCIAS']].forEach(([k, t], i) =>
      G.button(14 + i * 154, 48, 148, 26, t, A.tab === k ? 'on' : 'ghost', () => { A.tab = k; A.page = 0; Snd.click(); }, 11));
    if (A.tab === 'jug') return tabPlayers(c);
    if (A.tab === 'yo') return tabMe(c);
    if (A.tab === 'aviso') return tabNews(c);
    return tabReports(c);
  };
  function tabPlayers(c) {
    loadPlayers();
    [['recent', 'RECIENTES'], ['sus', '🚩 MARCADOS'], ['ban', '⛔ SUSPENDIDOS']].forEach(([k, t], i) =>
      G.button(14 + i * 104, 80, 98, 22, t, A.f === k && !A.q ? 'on' : 'ghost', () => { A.f = k; A.q = ''; A.page = 0; loadPlayers(true); }, 9.5));
    G.button(330, 80, 150, 22, A.q ? '🔍 «' + A.q + '»' : '🔍 BUSCAR', A.q ? 'on' : 'ghost', () => G.ask('Apodo o código', A.q, t => { if (t === null) return; A.q = clean(t); A.page = 0; loadPlayers(true); }), 9.5);
    G.text(A.total + ' pilotos', W - 14, 96, 10, G.COL.MUTED, 'right', 700);
    if (!A.list) { G.text('Cargando…', W / 2, 200, 13, G.COL.MUTED, 'center', 700); return; }
    if (!A.list.length) { G.text('Nadie en esta lista', W / 2, 200, 13, G.COL.MUTED, 'center', 700); return; }
    const per = 5, pages = Math.ceil(A.list.length / per); A.page = Math.min(A.page, pages - 1);
    A.list.slice(A.page * per, A.page * per + per).forEach((p, i) => {
      const y = 108 + i * 44, banned = !!p.ban;
      G.rr(10, y, 620, 40, 8); c.fillStyle = banned ? 'rgba(230,57,70,.18)' : p.sus ? 'rgba(255,197,61,.14)' : 'rgba(255,255,255,.05)'; c.fill();
      G.text(clean(p.name) + ' · ' + p.code + (p.sus ? '  🚩' + p.sus : '') + (banned ? '  ⛔' : ''), 20, y + 16, 11.5, '#ffffff', 'left', 900);
      G.text(G.money(p.money) + ' · ' + p.gems + ' ♦ · ' + G.fmt(+p.kmT || 0, 1) + ' km · ' + p.vivo + ' vict. · visto ' + new Date(p.seen).toLocaleDateString('es'), 20, y + 31, 9, G.COL.MUTED, 'left', 700);
      G.hit(10, y, 280, 40, () => G.Social && G.Social.visit(p.id));
      G.button(330, y + 8, 70, 24, '🎁', 'green', () => gift(p.id, p.name), 12);
      if (banned) G.button(406, y + 8, 80, 24, '✅ QUITAR', 'ghost', () => doit('/rr/admin/unban', { id: p.id }, 'Suspensión quitada'), 9.5);
      else G.button(406, y + 8, 80, 24, '⛔ SUSPENDER', 'ghost', () => ban(p.id, p.name), 9);
      G.button(492, y + 8, 64, 24, '🧹 MARCA', p.sus ? 'ghost' : 'off', () => { if (p.sus) doit('/rr/admin/clear', { id: p.id }, 'Marca quitada'); }, 8.5);
      if (/^Piloto \d{4}$/.test(p.name)) G.button(226, y + 8, 98, 24, '✅ NOMBRE BIEN', 'ghost', () => doit('/rr/admin/nombre', { id: p.id }, 'Apodo aprobado: vuelve cuando entre'), 9);
      G.button(562, y + 8, 62, 24, '📜 LOG', 'ghost', () => showLog(p), 8.5);
    });
    if (pages > 1) { G.button(14, 330, 50, 24, '‹', A.page ? 'ghost' : 'off', () => A.page--, 15); G.button(576, 330, 50, 24, '›', A.page < pages - 1 ? 'ghost' : 'off', () => A.page++, 15); G.text((A.page + 1) + ' / ' + pages, W / 2, 346, 10, G.COL.INK, 'center', 800); }
    if (A.log) {
      G.panel(60, 70, 520, 270, 0.97);
      G.text('Registro de ' + clean(A.log.name), 80, 96, 13, G.COL.GOLD, 'left', 900);
      (A.log.list || []).slice(0, 9).forEach((x, i) => G.text(new Date(x.at).toLocaleString('es').slice(0, 16) + ' · ' + x.kind + ' · ' + JSON.stringify(x.detail || {}).slice(0, 70), 80, 120 + i * 22, 9.5, '#ffffff', 'left', 600));
      if (A.log.list && !A.log.list.length) G.text('Nada apuntado', 80, 124, 11, G.COL.MUTED, 'left', 700);
      G.button(260, 300, 120, 28, 'CERRAR', 'primary', () => { A.log = null; }, 12);
    }
  }
  function showLog(p) { A.log = { name: p.name, list: null }; api('/rr/admin/log?id=' + encodeURIComponent(p.id)).then(r => { if (A.log) A.log.list = r.list; }, e => G.toast(e.message, G.COL.RED)); }
  function tabMe(c) {
    G.panel(14, 84, 612, 262, 0.9);
    G.text('Darte dinero o diamantes a ti (se cobran solos en unos segundos, de uno en uno)', W / 2, 106, 11, G.COL.INK, 'center', 700);
    const B = [['+100.000 €', 1e5, 0, 1], ['+1.000.000 €', 1e6, 0, 1], ['+5.000.000 €', 1e6, 0, 5], ['+20.000.000 €', 1e6, 0, 20], ['+500 ♦', 0, 500, 1], ['+2.000 ♦', 0, 2000, 1], ['+10.000 ♦', 0, 2000, 5], ['+1 M € y 2.000 ♦', 1e6, 2000, 1]];
    B.forEach(([t, m, g, n], i) => G.button(30 + (i % 4) * 148, 120 + Math.floor(i / 4) * 56, 140, 46, t, i < 4 ? 'primary' : 'green', () => selfGift(m, g, n), 13));
    G.button(30, 240, 290, 36, 'OTRA CANTIDAD O A OTRO JUGADOR…', 'ghost', () => { A.tab = 'jug'; }, 11);
    G.button(330, 240, 280, 36, '🎁 REGALO PERSONALIZADO A MÍ', 'ghost', () => gift('me', 'ti'), 11);
    G.wrap('Cada regalo es como mucho 1.000.000 € y 2.000 ♦ porque la nube no acepta más de golpe por guardado; los grandes se parten en varios y llegan seguidos. Todo queda apuntado en el registro del servidor.', 30, 296, 580, 9.5, G.COL.MUTED, 14);
  }
  function tabNews(c) {
    const n = G.Net.N.news;
    G.panel(14, 84, 612, 262, 0.9);
    G.text('Aviso para todos los jugadores (sale al entrar)', W / 2, 108, 12, G.COL.INK, 'center', 800);
    G.wrap(n && n.txt ? '«' + n.txt + '»' : 'No hay ningún aviso puesto.', 40, 140, 560, 14, n && n.txt ? '#ffffff' : G.COL.MUTED, 20, 'left', 800);
    G.button(120, 260, 190, 40, '✏️ ESCRIBIR AVISO', 'primary', () => G.ask('Aviso (máx. 200)', n && n.txt || '', t => { if (t === null) return; api('/rr/admin/news', { txt: String(t).slice(0, 200) }).then(() => { G.toast('Aviso publicado', G.COL.GREEN); G.Net.refresh(true); }, e => G.toast(e.message, G.COL.RED)); }), 13);
    G.button(330, 260, 190, 40, 'QUITAR AVISO', 'ghost', () => api('/rr/admin/news', { txt: '' }).then(() => { G.toast('Aviso quitado', G.COL.GREEN); G.Net.N.news = null; }, e => G.toast(e.message, G.COL.RED)), 13);
  }
  function tabReports(c) {
    if (!A.reports || Date.now() - A.repAt > 20000) { A.repAt = Date.now(); api('/rr/admin/reports').then(r => { A.reports = r.list; }, e => { A.reports = []; G.toast(e.message, G.COL.RED); }); }
    if (!A.reports) { G.text('Cargando…', W / 2, 200, 13, G.COL.MUTED, 'center', 700); return; }
    if (!A.reports.length) { G.text('Sin denuncias', W / 2, 200, 13, G.COL.MUTED, 'center', 700); return; }
    A.reports.slice(0, 6).forEach((r, i) => {
      const y = 84 + i * 44; G.rr(10, y, 620, 40, 8); c.fillStyle = 'rgba(255,255,255,.05)'; c.fill();
      G.text(clean(r.name) + ' · ' + new Date(r.at).toLocaleDateString('es'), 20, y + 16, 11.5, '#ffffff', 'left', 900);
      G.text(String(r.detail || r.reason || '').slice(0, 80), 20, y + 31, 9.5, G.COL.MUTED, 'left', 700);
      G.button(430, y + 8, 90, 24, '👁 GARAJE', 'ghost', () => G.Social && G.Social.visit(r.target), 9.5);
      G.button(526, y + 8, 98, 24, '⛔ SUSPENDER', 'ghost', () => ban(r.target, r.name), 9);
    });
  }
  // acceso: chip en el inicio, solo si el servidor dice que eres admin
  const home = S.home;
  S.home = function () {
    const r = home.apply(this, arguments);
    if (G.mode === 'home' && isAdmin()) G.button(262, 12, 84, 24, '🛡 ADMIN', 'green', () => go('admin'), 10);
    return r;
  };
  G.Admin = { A, isAdmin };
})(window);
