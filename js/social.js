// v0.30: más sistemas de la lista de ChatGPT
// · RUMORES (el móvil del juego): pistas que duran 3 días (coches secretos, quedadas y piezas escondidas en un mapa)
// · DISTRITOS: reputación en cada mapa (km y victorias allí); al nivel 3 puedes retar al JEFE del distrito
// · CLUB de amigos: crear o unirse, emblema, objetivos semanales entre todos los miembros
// · GARAJE de amigos: ver los coches de otro jugador
// · OBRA ENTRE TODOS: los km en libre de todos los jugadores construyen el «Circuito del Puerto» por etapas
// v0.32: club (con chat), garajes y obra van en el servidor del juego (js/net.js) con tu cuenta.
(function (root) {
  'use strict';
  const G = root.G, S = G.screens, W = 640, H = 360;
  const go = m => { G.mode = m; Snd.click(); };
  const cnt = k => ((G.save && G.save.cnt) || {})[k] || 0;
  const hash = s => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
  const day = () => Math.floor(Date.now() / 864e5);
  const week = () => Math.floor((day() + 3) / 7); // semanas que empiezan en lunes
  const clean = t => String(t || '').replace(/[^\p{L}\p{N} _.\-!]/gu, '').trim().slice(0, 18);
  function soc() {
    const s = G.save; if (!s.soc) s.soc = {}; const o = s.soc;
    if (o.w !== week()) { o.w = week(); o.km0 = cnt('km'); o.win0 = cnt('win'); o.cr = {}; }
    return o;
  }
  const wkStats = () => { const o = soc(); return { w: o.w, km: Math.round((cnt('km') - o.km0) * 10) / 10, win: cnt('win') - o.win0 }; };
  const online = () => G.Online && G.Online.O && G.Online.O.st === 'ok' ? G.Online.O : null;
  const Net = () => G.Net;
  const mapName = m => (Scenes.SCENES[m] || {}).name ? Scenes.SCENES[m].name.split(' (')[0] : m;

  // ================= RUMORES =================
  function rumors() {
    const o = soc(), b = Math.floor(day() / 3), maps = Scenes.ids;
    if (!o.rum || o.rum.b !== b) {
      const base = {}; for (const m of maps) base[m] = cnt('km_' + m);
      o.rum = { b, base, got: {} };
    }
    const h = hash('rum' + b), m1 = maps[h % maps.length], m2 = maps[(h >>> 5) % maps.length];
    const sec = G.Secretos ? Object.keys(G.Secretos.SECRETS).filter(id => !G.save.cars[id] && Cars.BODIES[id]) : [];
    const sid = sec.length ? sec[(h >>> 9) % sec.length] : null;
    const wl = Object.keys(Cars.WHEEL_PRICE || {}).filter(k => !(Cars.WHEEL_PRICE[k].gems)), wk = wl[(h >>> 13) % wl.length];
    const done = (m, n) => (cnt('km_' + m) - (o.rum.base[m] || 0)) >= n, prog = (m, n) => Math.min(n, Math.floor((cnt('km_' + m) - (o.rum.base[m] || 0)) * 10) / 10);
    const list = [];
    list.push({ id: 'q', from: 'Rata', t: 'Esta semana hay quedada en ' + mapName(m1) + '. Date una vuelta de 3 km por allí y te presento a la gente.', n: 3, m: m1, ok: done(m1, 3), p: prog(m1, 3), rew: { g: 8 }, rt: '+8 ♦' });
    list.push({ id: 'p', from: 'Chatarrero', t: 'Alguien ha dejado unas llantas ' + ((Cars.WHEELS || {})[wk] || wk) + ' tiradas en ' + mapName(m2) + '. Recorre 5 km por allí y son tuyas.', n: 5, m: m2, ok: done(m2, 5), p: prog(m2, 5), rew: { wheel: wk, m: 15000 }, rt: 'Llantas' });
    if (sid) list.push({ id: 's', from: '???', t: 'Me han dicho que hay un coche escondido… «' + G.Secretos.SECRETS[sid].how + '». No digas que te lo he contado yo.', info: true, sid });
    return list;
  }
  function claimRumor(r) {
    const o = soc(); if (o.rum.got[r.id] || !r.ok) return;
    o.rum.got[r.id] = 1;
    if (r.rew.g) Save.gemsEarn(r.rew.g);
    if (r.rew.wheel) { if (!G.save.unlocks['wheel:' + r.rew.wheel]) G.save.unlocks['wheel:' + r.rew.wheel] = 1; else Save.earn(r.rew.m); }
    Snd.fx('fanfarria', 0.6) || Snd.cash(); Save.write(); G.toast('📱 ¡Conseguido! ' + r.rt, '#ffd36b');
  }
  const rumPending = () => { try { const o = soc(); return rumors().filter(r => r.ok && !o.rum.got[r.id]).length; } catch (e) { return 0; } };
  S.movil = () => {
    const c = G.ctx; c.fillStyle = '#0a0d12'; c.fillRect(0, 0, W, H);
    G.header('RUMORES', () => go('home')); G.moneyBadge(W - 10, 8);
    // el móvil
    const px = 150, py = 46, pw = 340, ph = 306;
    G.rr(px - 8, py - 4, pw + 16, ph + 20, 26); c.fillStyle = '#1b1f27'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#3a4250'; c.stroke();
    G.rr(px, py + 4, pw, ph, 18); const g = c.createLinearGradient(0, py, 0, py + ph); g.addColorStop(0, '#13233a'); g.addColorStop(1, '#0c1420'); c.fillStyle = g; c.fill();
    G.text('Mensajes · cambian cada 3 días', px + pw / 2, py + 22, 10, '#9fb2c6', 'center', 800);
    const o = soc(), L = rumors(), left = 3 - (day() % 3);
    L.forEach((r, i) => {
      const y = py + 34 + i * 88, got = o.rum.got[r.id];
      G.rr(px + 10, y, pw - 20, 80, 12); c.fillStyle = r.id === 's' ? 'rgba(127,232,255,.10)' : 'rgba(255,255,255,.07)'; c.fill();
      G.text(r.from, px + 22, y + 16, 11, r.id === 's' ? '#7fe8ff' : G.COL.ORANGE, 'left', 900);
      G.wrap(r.t, px + 22, y + 31, pw - (r.info ? 44 : 130), 9.5, '#e6edf5', 12, 'left', 600);
      if (r.info) return;
      if (got) G.text('✓ HECHO', px + pw - 24, y + 22, 11, G.COL.GREEN, 'right', 900);
      else if (r.ok) G.button(px + pw - 104, y + 26, 84, 28, 'COGER ' + r.rt, 'green', () => claimRumor(r), 9.5);
      else { G.text(r.p + ' / ' + r.n + ' km', px + pw - 24, y + 36, 10, G.COL.ORANGE, 'right', 800); G.button(px + pw - 104, y + 46, 84, 24, 'IR', 'primary', () => { Snd.click(); G.Libre.start(r.m, {}); }, 11); }
    });
    G.text('Nuevos mensajes en ' + left + (left === 1 ? ' día' : ' días'), px + pw / 2, py + ph + 4, 9.5, '#7a8a9a', 'center', 700);
  };

  // ================= DISTRITOS =================
  const rep = m => Math.floor(cnt('km_' + m) * 10 + cnt('win_' + m) * 25);
  const LV = [0, 60, 180, 400, 800, 1500];
  const lvOf = p => { let l = 0; while (l < 5 && p >= LV[l + 1]) l++; return l; };
  const BOSS_NAMES = ['El Duque', 'La Reina del Óxido', 'Toro', 'Sombra', 'Kaito', 'La Jefa', 'Doc', 'Cuervo', 'El Abuelo', 'Nieve', 'Coyote', 'Faro', 'Zorro'];
  function boss(m) {
    const h = hash('jefe' + m), ids = Object.keys(Cars.BODIES).filter(id => !Cars.BODIES[id].stats.ev && Cars.BODIES[id].price >= 20000 && Cars.BODIES[id].price <= 160000);
    const body = ids[h % ids.length], cfg = Object.assign(Cars.defaultCfg(body), { paint: ['#111318', '#e63946', '#ffc53d', '#2a3fbf', '#f2efe8'][h % 5], sticker: 'fuego' });
    const up = { motor: 4, turbo: 4, caja: 3, gomas: 3, peso: 3, nitro: 2 };
    return { name: BOSS_NAMES[h % BOSS_NAMES.length], body, cfg, up };
  }
  function bossRace(m) {
    const B = boss(m), sp = Object.assign(Cars.spec(B.body, B.up), { name: Cars.fullName(B.body) });
    Snd.click();
    G.Race.start({ rivalName: B.name, rivalCfg: B.cfg, rivalUp: B.up, rivalSpec: sp, skill: Phys.LEVELS.dificil, reward: 0, map: m, career: -1, back: 'distritos', dist: 'cuarto', pack: [],
      afterLabel: 'VOLVER A DISTRITOS', after: w => {
        const D = G.save.dist = G.save.dist || {};
        if (w && !D[m]) { D[m] = 1; Save.gemsEarn(15); Save.earn(40000); Save.write(); G.toast('👑 ¡Has vencido a ' + B.name + '! +15 ♦ y +' + G.money(40000) + ' · eres el rey de ' + mapName(m), '#ffd36b'); }
        G.mode = 'distritos';
      } });
  }
  const ud = { page: 0 };
  S.distritos = () => {
    const c = G.ctx; c.fillStyle = '#0d1219'; c.fillRect(0, 0, W, H);
    G.header('DISTRITOS', () => go('home')); G.moneyBadge(W - 10, 8);
    G.text('Gana reputación en cada mapa: 1 km en libre = 10 · cada victoria allí = 25. Al nivel 3 reta a su JEFE.', W / 2, 60, 10, G.COL.MUTED, 'center', 700);
    const maps = Scenes.ids, per = 6, pages = Math.ceil(maps.length / per); ud.page = Math.max(0, Math.min(pages - 1, ud.page));
    const D = G.save.dist || {};
    maps.slice(ud.page * per, ud.page * per + per).forEach((m, i) => {
      const x = 10 + (i % 2) * 312, y = 70 + Math.floor(i / 2) * 84, p = rep(m), l = lvOf(p), B = boss(m), beat = !!D[m];
      G.rr(x, y, 306, 78, 10); c.save(); c.clip();
      c.translate(x, y); c.scale(306 / 640, 78 / 300); try { Scenes.draw(c, m, G.clock * 6, 40, G.clock, { W: 640, top: 0, horizon: 170, roadTop: 200, laneY: 250, curbY: 290, bottom: 300 }); } catch (e) {}
      c.restore(); c.fillStyle = 'rgba(5,9,14,.62)'; G.rr(x, y, 306, 78, 10); c.fill();
      c.lineWidth = beat ? 2 : 1; c.strokeStyle = beat ? G.COL.GOLD : '#33404e'; c.stroke();
      G.text((beat ? '👑 ' : '') + mapName(m), x + 12, y + 20, 13, '#ffffff', 'left', 900, true);
      G.text('Nivel ' + l + (l < 5 ? ' · ' + p + '/' + LV[l + 1] : ' · MÁXIMO'), x + 12, y + 36, 10, G.COL.GOLD, 'left', 800);
      c.fillStyle = '#1c2632'; G.rr(x + 12, y + 42, 170, 7, 3.5); c.fill(); c.fillStyle = G.COL.ORANGE; G.rr(x + 12, y + 42, Math.max(7, 170 * (l < 5 ? (p - LV[l]) / (LV[l + 1] - LV[l]) : 1)), 7, 3.5); c.fill();
      G.text('Jefe: ' + B.name + ' · ' + Cars.fullName(B.body), x + 12, y + 66, 9, '#c9d6e3', 'left', 700);
      if (beat) G.text('VENCIDO', x + 294, y + 66, 10, G.COL.GOLD, 'right', 900);
      else G.button(x + 200, y + 50, 96, 22, l >= 3 ? 'RETAR AL JEFE' : '🔒 Nivel 3', l >= 3 ? 'primary' : 'off', () => { if (l >= 3) bossRace(m); }, 9.5);
      G.button(x + 200, y + 10, 96, 22, 'IR EN LIBRE', 'ghost', () => { Snd.click(); G.Libre.start(m, {}); }, 9.5);
    });
    G.button(10, 326, 60, 28, '‹', ud.page ? 'ghost' : 'off', () => { ud.page--; Snd.click(); }, 16);
    G.text((ud.page + 1) + ' / ' + pages + ' · reyes de ' + Object.keys(D).length + ' distritos', W / 2, 345, 10, G.COL.INK, 'center', 800);
    G.button(W - 70, 326, 60, 28, '›', ud.page < pages - 1 ? 'ghost' : 'off', () => { ud.page++; Snd.click(); }, 16);
  };

  // ================= Datos del servidor: perfil ampliado, clubes =================
  const CL = { list: [], club: null, members: [], msgs: [], at: 0, listAt: 0, busy: false, tab: 'obj', err: '' };
  // lo que se añade al perfil público (lo llama G.Online.publish)
  function pub() {
    const ids = Object.keys(G.save.cars).slice(0, 8);
    const keep = ['body', 'paint', 'finish', 'wheel', 'rim', 'size', 'sticker', 'stickerColor', 'num', 'height', 'caliper', 'tire', 'lights', 'neon', 'kit', 'kitColor', 'decal', 'plate', 'plateTxt', 'spoiler', 'smokeCol'];
    const garaje = ids.map(id => { const l = G.save.cars[id].look || {}, o = { body: id }; for (const k of keep) if (l[k] !== undefined) o[k] = l[k]; return o; });
    return { wk: wkStats(), kmT: Math.round(cnt('km') * 10) / 10, ncar: Object.keys(G.save.cars).length, garaje };
  }
  const EMO = ['🔥', '⚡', '🐺', '🦅', '💀', '👑', '🏁', '🐍', '🌙', '⭐', '🐉', '🚀'];
  const COLS = ['#e63946', '#ff7a2f', '#ffc53d', '#1fbf75', '#1fb5c9', '#3d8bff', '#9b5bff', '#ff5ec8'];
  function emblem(c, cl, x, y, r) {
    c.fillStyle = cl.col || '#ff7a2f'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.lineWidth = r * 0.14; c.strokeStyle = 'rgba(255,255,255,.85)'; c.stroke();
    c.font = Math.round(r * 1.05) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(cl.ico || '🏁', x, y + 1); c.textBaseline = 'alphabetic';
  }
  // club: mi club (miembros, chat) cada 5 s mientras se mira; la lista de clubes cada 20 s
  async function loadClub(force) {
    const n = Net(); if (!n || CL.busy) return;
    const myClub = (n.N.me && n.N.me.club) || '';
    if (!force && Date.now() - CL.at < (myClub ? 5000 : 20000)) return;
    CL.busy = true; CL.at = Date.now();
    try {
      const me = await n.refresh(true); const id = me && me.club;
      if (id) { const r = await n.api('/rr/club?id=' + encodeURIComponent(id)); CL.club = r.club; CL.members = r.members; CL.msgs = r.msgs; }
      else { CL.club = null; CL.members = []; CL.msgs = []; const r = await n.api('/rr/clubs'); CL.list = r.list; }
      CL.err = '';
    } catch (e) { CL.err = e.message; if (e.status === 404) { CL.club = null; if (n.N.me) n.N.me.club = ''; } }
    CL.busy = false;
  }
  async function act(path, body, ok) {
    try { const r = await Net().api(path, body || {}); if (ok) ok(r); CL.at = 0; await loadClub(true); return r; }
    catch (e) { G.toast(e.message, G.COL.RED); return null; }
  }
  function createClub() {
    G.ask('Nombre del club (3 a 18 letras)', '', t => {
      t = clean(t); if (!t) return;
      act('/rr/club/create', { name: t }, () => { Snd.fx('fanfarria', 0.6); G.toast('Club «' + t + '» creado. ¡Invita a tus amigos!', G.COL.GREEN); });
    });
  }
  const joinClub = id => act('/rr/club/join', { id }, () => Snd.fx('fanfarria', 0.5));
  const leaveClub = () => G.confirm ? G.confirm('¿Seguro que quieres salir del club?', () => act('/rr/club/leave')) : act('/rr/club/leave');
  function restyle(cl) { const i = (EMO.indexOf(cl.ico) + 1) % EMO.length, j = (COLS.indexOf(cl.col) + (i === 0 ? 1 : 0)) % COLS.length; act('/rr/club/edit', { ico: EMO[i], col: COLS[j] }); }
  function sendMsg() { G.ask('Mensaje para tu club (máx. 140)', '', t => { t = String(t || '').trim().slice(0, 140); if (t) act('/rr/club/msg', { txt: t }, () => Snd.click()); }); }
  const members = () => CL.members.map(m => m.id);
  const mStats = m => { const w = m.wk && m.wk.w === week() ? m.wk : { km: 0, win: 0 }; return { p: { apodo: m.name }, km: +w.km || 0, win: +w.win || 0 }; };
  const GOALS = [{ k: 'km', n: 30, g: 5 }, { k: 'win', n: 15, g: 5 }, { k: 'km', n: 120, g: 10 }, { k: 'win', n: 50, g: 10 }, { k: 'km', n: 300, g: 20 }];
  const uc = { page: 0 };
  const ago = t => { const m = Math.max(0, Math.round((Date.now() - t) / 60000)); return m < 1 ? 'ahora' : m < 60 ? m + ' min' : m < 1440 ? Math.round(m / 60) + ' h' : Math.round(m / 1440) + ' d'; };
  S.club = () => {
    const c = G.ctx; c.fillStyle = '#0d1219'; c.fillRect(0, 0, W, H);
    G.header('CLUB', () => go('home')); G.moneyBadge(W - 10, 8);
    if (Net().gate(c, W, H)) return;
    loadClub();
    const myId = Net().N.me && Net().N.me.club, cl = CL.club;
    if (myId && !cl) { G.text(CL.err || 'Cargando tu club…', W / 2, 180, 13, G.COL.MUTED, 'center', 700); return; }
    if (!cl) { // lista de clubes
      G.text('Únete a un club o crea el tuyo. Los objetivos de la semana se completan entre todos y hay chat.', W / 2, 62, 11, G.COL.INK, 'center', 700);
      G.button(W / 2 - 110, 72, 220, 30, '+ CREAR MI CLUB', 'primary', createClub, 12);
      const ids = CL.list, per = 5, pages = Math.max(1, Math.ceil(ids.length / per)); uc.page = Math.min(uc.page, pages - 1);
      if (!ids.length) G.text(CL.err || 'Todavía no hay clubes. ¡Crea el primero!', W / 2, 160, 12, G.COL.MUTED, 'center', 700);
      ids.slice(uc.page * per, uc.page * per + per).forEach((C, i) => {
        const y = 112 + i * 42; G.rr(20, y, 600, 38, 9); c.fillStyle = 'rgba(255,255,255,.05)'; c.fill();
        emblem(c, C, 42, y + 19, 14); G.text(clean(C.name), 66, y + 17, 12.5, '#ffffff', 'left', 900); G.text(C.n + (C.n === 1 ? ' miembro' : ' miembros'), 66, y + 31, 9.5, G.COL.MUTED, 'left', 700);
        G.button(520, y + 7, 92, 24, C.n >= 30 ? 'LLENO' : 'UNIRME', C.n >= 30 ? 'off' : 'green', () => { if (C.n < 30) joinClub(C.id); }, 11);
      });
      if (pages > 1) { G.button(20, 326, 50, 26, '‹', uc.page ? 'ghost' : 'off', () => uc.page--, 16); G.button(570, 326, 50, 26, '›', uc.page < pages - 1 ? 'ghost' : 'off', () => uc.page++, 16); }
      return;
    }
    // mi club
    const meId = Net().N.me.uid;
    const ms = CL.members.map(m => Object.assign({ id: m.id }, mStats(m))).sort((a, b) => b.km + b.win * 5 - a.km - a.win * 5);
    const tot = { km: ms.reduce((a, m) => a + m.km, 0), win: ms.reduce((a, m) => a + m.win, 0) }, o = soc();
    G.panel(10, 48, 300, 302, 0.9);
    emblem(c, cl, 52, 92, 30); G.outlined(clean(cl.name), 92, 88, 17, '#ffffff', 'left', 4); G.text(ms.length + ' miembros · semana ' + (week() % 52 + 1), 92, 106, 10, G.COL.MUTED, 'left', 700);
    if (cl.owner === meId) G.button(240, 116, 62, 20, 'EMBLEMA', 'ghost', () => restyle(cl), 8.5);
    ms.slice(0, 7).forEach((m, i) => {
      const y = 132 + i * 26; G.text((i + 1) + '. ' + clean(m.p.apodo || '?') + (m.id === cl.owner ? ' 👑' : ''), 24, y + 14, 11, m.id === meId ? G.COL.ORANGE : '#ffffff', 'left', 800);
      G.text(G.fmt(m.km, 1) + ' km · ' + m.win + ' vict.', 298, y + 14, 10, G.COL.MUTED, 'right', 700);
      if (m.id !== meId) G.hit(20, y, 200, 24, () => visit(m.id));
    });
    G.button(24, 318, 120, 24, 'SALIR DEL CLUB', 'ghost', leaveClub, 9.5);
    G.panel(318, 48, 312, 302, 0.9);
    [['obj', 'OBJETIVOS'], ['chat', '💬 CHAT' + (CL.msgs.length ? ' (' + CL.msgs.length + ')' : '')]].forEach(([k, t], i) => G.button(328 + i * 148, 56, 142, 24, t, CL.tab === k ? 'on' : 'ghost', () => { CL.tab = k; Snd.click(); }, 10.5));
    if (CL.tab === 'chat') {
      const L = CL.msgs.slice(-8);
      if (!L.length) G.wrap('Nadie ha escrito todavía. ¡Saluda al club!', 336, 120, 280, 11, G.COL.MUTED, 16);
      L.forEach((m, i) => {
        const y = 88 + i * 28, mine = m.uid === meId;
        G.rr(328, y, 292, 25, 6); c.fillStyle = mine ? 'rgba(255,122,47,.16)' : 'rgba(255,255,255,.05)'; c.fill();
        G.text(clean(m.name) + ':', 334, y + 11, 9, mine ? G.COL.ORANGE : G.COL.GOLD, 'left', 900);
        G.text(ago(m.at), 614, y + 11, 8, G.COL.MUTED, 'right', 700);
        G.text(String(m.txt).slice(0, 62), 334, y + 21, 9.5, '#ffffff', 'left', 600);
      });
      G.button(328, 318, 292, 26, '✏️ ESCRIBIR UN MENSAJE', 'primary', sendMsg, 11);
      return;
    }
    G.text('Entre todos: ' + G.fmt(tot.km, 1) + ' km · ' + tot.win + ' victorias', 332, 96, 10, G.COL.INK, 'left', 700);
    GOALS.forEach((gl, i) => {
      const y = 104 + i * 48, v = tot[gl.k], ok = v >= gl.n, key = cl.id + ':' + i, got = o.cr && o.cr[key];
      G.rr(328, y, 292, 42, 8); c.fillStyle = got ? 'rgba(31,158,92,.2)' : 'rgba(255,255,255,.04)'; c.fill();
      G.text((gl.k === 'km' ? gl.n + ' km en libre' : gl.n + ' victorias'), 340, y + 17, 11.5, '#ffffff', 'left', 800);
      c.fillStyle = '#1c2632'; G.rr(340, y + 25, 150, 7, 3.5); c.fill(); c.fillStyle = ok ? G.COL.GREEN : G.COL.ORANGE; G.rr(340, y + 25, Math.max(7, 150 * Math.min(1, v / gl.n)), 7, 3.5); c.fill();
      if (got) G.text('✓', 608, y + 26, 14, G.COL.GREEN, 'right', 900);
      else G.button(530, y + 9, 82, 24, '+' + gl.g + ' ♦', ok ? 'green' : 'off', () => { if (!ok) return; o.cr = o.cr || {}; o.cr[key] = 1; Save.gemsEarn(gl.g); Snd.gem(); Save.write(); }, 11);
    });
  };

  // ================= GARAJE de otro piloto =================
  const uv = { id: null, p: null, err: '', back: 'amigos' };
  function visit(id) {
    uv.id = id; uv.p = null; uv.err = ''; uv.back = G.mode === 'club' ? 'club' : 'amigos'; go('visita');
    Net().api('/rr/player?id=' + encodeURIComponent(id)).then(p => { if (uv.id === id) uv.p = Object.assign({ apodo: p.name, club: p.clubInfo || null, code: p.code, vivo: p.vivo }, p.prof || {}); }, e => { uv.err = e.message; });
  }
  S.visita = () => {
    const c = G.ctx; const bg = Scenes.img('ui/menu3d') || Scenes.img('ui/taller3d');
    c.fillStyle = '#0b0f16'; c.fillRect(0, 0, W, H); if (bg) { c.globalAlpha = 0.55; c.drawImage(bg, 0, 0, W, H); c.globalAlpha = 1; }
    const p = uv.p; G.header(p ? 'GARAJE DE ' + clean(p.apodo).toUpperCase() : 'GARAJE', () => go(uv.back));
    if (!p) { G.text(uv.err || 'Abriendo el garaje…', W / 2, 180, 13, G.COL.MUTED, 'center', 700); return; }
    const cars = (Array.isArray(p.garaje) && p.garaje.length ? p.garaje : [Object.assign({ body: p.body }, p.look || {})]).filter(l => Cars.BODIES[l.body]).slice(0, 8);
    const cl = p.club;
    if (cl) { emblem(c, cl, 30, 66, 12); G.text('Club ' + clean(cl.name), 48, 70, 11, '#ffffff', 'left', 800); }
    G.text((p.ncar || cars.length) + ' coches · Nv ' + (p.lvl | 0) + ' · ' + G.fmt(+p.kmT || 0, 1) + ' km · ' + (p.vivo | 0) + ' victorias en directo', W - 14, 70, 10.5, G.COL.GOLD, 'right', 800);
    cars.forEach((l, i) => {
      const x = 14 + (i % 4) * 154, y = 84 + Math.floor(i / 4) * 128, b = Cars.BODIES[l.body], cfg = Object.assign(Cars.defaultCfg(l.body), l, { body: l.body });
      c.fillStyle = 'rgba(8,12,18,.55)'; G.rr(x, y, 146, 120, 10); c.fill();
      const g = c.createRadialGradient(x + 73, y + 92, 4, x + 73, y + 92, 70); g.addColorStop(0, 'rgba(127,232,255,.25)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x, y, 146, 120);
      const P = Math.min(0.85, 130 / (b.L * Cars.K)); try { Cars.draw(c, cfg, x + 73 + b.L * Cars.K * P / 2, y + 92, P, 0, {}); } catch (e) {}
      G.text(Cars.fullName(l.body), x + 73, y + 112, 9.5, '#ffffff', 'center', 800);
    });
    const O = online();
    if (O && uv.id !== O.me && !O.mine.includes(uv.id)) G.button(W / 2 - 80, 326, 160, 28, '+ AÑADIR DE AMIGO', 'green', () => { G.Online.O.mine.push(uv.id); Net().api('/rr/friend', { id: uv.id, on: true }).then(() => G.toast('Añadido', G.COL.GREEN), e => G.toast(e.message, G.COL.RED)); }, 11);
    else if (uv.id !== (Net().N.me || {}).uid) G.button(W / 2 - 110, 326, 220, 28, '⚠ DENUNCIAR (trampas, nombre…)', 'ghost', () => G.ask('¿Qué ha hecho? (trampas, nombre feo, insultos…)', '', t => { if (t) Net().api('/rr/report', { target: uv.id, reason: 'otro', detail: t }).then(() => G.toast('Denuncia enviada. Gracias.', G.COL.GREEN), e => G.toast(e.message, G.COL.RED)); }), 9.5);
  };

  // ================= OBRA ENTRE TODOS =================
  const OBRA = [{ n: 100, t: 'Vallas y máquinas' }, { n: 400, t: 'Asfalto nuevo' }, { n: 1000, t: 'Gradas' }, { n: 2500, t: 'Luces y pancartas' }, { n: 5000, t: '¡Inauguración!' }];
  const OB = { km: 0, n: 0, at: 0 };
  function obraKm() {
    const n = Net();
    if (n && n.N.st === 'ok' && Date.now() - OB.at > 30000) { OB.at = Date.now(); n.api('/rr/obra').then(r => { OB.km = r.km; OB.n = r.n; }, () => {}); }
    return Math.floor(Math.max(OB.km, cnt('km')));
  }
  function drawObra(c, st, x, y, w, h) {
    const sky = c.createLinearGradient(0, y, 0, y + h); sky.addColorStop(0, st >= 5 ? '#1a1240' : '#7fb2e6'); sky.addColorStop(1, st >= 5 ? '#ff7a5a' : '#e8d2b0'); c.fillStyle = sky; c.fillRect(x, y, w, h);
    const gy = y + h * 0.72; c.fillStyle = '#7a6a52'; c.fillRect(x, gy, w, h - (gy - y)); // tierra
    if (st >= 2) { c.fillStyle = '#2a2d34'; c.fillRect(x, gy + 8, w, h * 0.16); c.fillStyle = '#fff'; for (let i = 0; i < w; i += 30) c.fillRect(x + i, gy + 8 + h * 0.08, 16, 2); }
    if (st >= 1) { c.fillStyle = '#ff7a2f'; for (let i = 6; i < w; i += 22) c.fillRect(x + i, gy - 10, 4, 12); c.fillRect(x, gy - 8, w, 2); // vallas
      if (st < 5) { c.fillStyle = '#ffc53d'; c.fillRect(x + w * 0.7, gy - 26, 36, 18); c.fillStyle = '#222'; c.beginPath(); c.arc(x + w * 0.7 + 8, gy - 6, 6, 0, 7); c.arc(x + w * 0.7 + 30, gy - 6, 6, 0, 7); c.fill(); c.strokeStyle = '#ffc53d'; c.lineWidth = 4; c.beginPath(); c.moveTo(x + w * 0.7 + 30, gy - 24); c.lineTo(x + w * 0.7 + 60, gy - 50); c.lineTo(x + w * 0.7 + 72, gy - 30); c.stroke(); } }
    if (st >= 3) { c.fillStyle = '#5a6a7a'; for (let i = 0; i < 4; i++) c.fillRect(x + 20 + i * 16, gy - 30 - i * 10, w * 0.45, 8); c.fillStyle = '#e63946'; c.fillRect(x + 20, gy - 72, w * 0.45 + 48, 6); }
    if (st >= 4) { for (const lx of [0.12, 0.5, 0.88]) { c.fillStyle = '#3a4250'; c.fillRect(x + w * lx, gy - 90, 4, 90); c.fillStyle = st >= 5 ? '#fff6c8' : '#cfd6de'; c.fillRect(x + w * lx - 8, gy - 96, 20, 8); }
      const cols = ['#ff7a2f', '#3d8bff', '#ffc53d', '#1fbf75']; for (let i = 0; i < 10; i++) { c.fillStyle = cols[i % 4]; c.beginPath(); c.moveTo(x + 30 + i * (w - 60) / 10, gy - 80); c.lineTo(x + 38 + i * (w - 60) / 10, gy - 70); c.lineTo(x + 46 + i * (w - 60) / 10, gy - 80); c.fill(); } }
    if (st >= 5) { for (let f = 0; f < 3; f++) { const t = (G.clock * 0.7 + f * 0.33) % 1, fx = x + w * (0.2 + f * 0.3), fy = y + h * 0.25; c.globalAlpha = 1 - t; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; c.fillStyle = ['#ff5ec8', '#ffd36b', '#7fe8ff'][f]; c.beginPath(); c.arc(fx + Math.cos(a) * t * 40, fy + Math.sin(a) * t * 40, 2.2, 0, 7); c.fill(); } } c.globalAlpha = 1; }
    if (st === 0) { G.text('SOLAR EN OBRAS', x + w / 2, gy - 20, 14, '#3a2a18', 'center', 900); }
  }
  S.obra = () => {
    const c = G.ctx; c.fillStyle = '#0d1219'; c.fillRect(0, 0, W, H);
    G.header('OBRA ENTRE TODOS', () => go('home')); G.moneyBadge(W - 10, 8);
    const live = Net() && Net().N.st === 'ok', km = obraKm(); let st = 0; while (st < OBRA.length && km >= OBRA[st].n) st++;
    c.save(); G.rr(10, 48, 400, 230, 12); c.clip(); drawObra(c, st, 10, 48, 400, 230); c.restore();
    G.outlined('CIRCUITO DEL PUERTO', 210, 76, 18, '#ffffff', 'center', 4);
    G.text(live ? 'Cada km que recorre cualquier jugador en LIBRE suma a la obra (' + OB.n + ' pilotos).' : 'Sin conexión: solo cuentan tus km. Entra con tu cuenta para sumar los de todos.', 210, 296, 10, G.COL.INK, 'center', 700);
    G.text(km.toLocaleString('es') + ' km entre todos · tú has puesto ' + Math.floor(cnt('km')) + ' km', 210, 314, 12, G.COL.GOLD, 'center', 800);
    G.button(110, 322, 200, 28, 'IR A LIBRE', 'primary', () => go('libreMenu'), 12);
    G.panel(418, 48, 212, 302, 0.9);
    const got = (G.save.soc && G.save.soc.obra) || {};
    OBRA.forEach((s, i) => {
      const y = 58 + i * 56, ok = km >= s.n;
      G.rr(428, y, 192, 50, 8); c.fillStyle = got[i] ? 'rgba(31,158,92,.2)' : ok ? 'rgba(255,211,107,.12)' : 'rgba(255,255,255,.04)'; c.fill();
      G.text((i + 1) + '. ' + s.t, 438, y + 18, 11, ok ? '#ffffff' : '#7a8a9a', 'left', 800);
      G.text(s.n.toLocaleString('es') + ' km', 438, y + 36, 9.5, G.COL.MUTED, 'left', 700);
      if (got[i]) G.text('✓', 608, y + 30, 14, G.COL.GREEN, 'right', 900);
      else G.button(540, y + 14, 72, 24, ok ? '+10 ♦' : '🔒', ok ? 'green' : 'off', () => { if (!ok) return; const o = soc(); o.obra = o.obra || {}; o.obra[i] = 1; Save.gemsEarn(10); Snd.fx('fanfarria', 0.6) || Snd.gem(); Save.write(); }, 11);
    });
  };

  // ---------- accesos en el inicio ----------
  function homeChips() {
    const c = G.ctx, rp = rumPending(), items = [['📱 RUMORES', 'movil', rp], ['🏙 DISTRITOS', 'distritos', 0], ['👥 CLUB', 'club', 0], ['🏗 OBRA', 'obra', 0]];
    items.forEach(([t, m, n], i) => {
      const x = 14 + i * 98, y = 46; /* v0.74: justo bajo el logo */ G.button(x, y, 92, 26, t, 'ghost', () => go(m), 10);
      if (n) { const p = 0.5 + 0.5 * Math.sin(G.clock * 6); c.fillStyle = `rgba(255,64,88,${0.7 + 0.3 * p})`; c.beginPath(); c.arc(x + 88, y + 3, 5, 0, 7); c.fill(); }
    });
  }
  const home = S.home; S.home = function () { const r = home.apply(this, arguments); if (G.mode === 'home' && !G.SOLO_MOTOS) homeChips(); return r; }; // v0.90: distritos, club y obra van con coches

  G.Social = { pub, visit, rumors, rep, boss, week, wkStats, CL, members, homeChips, rumPending, obraKm, loadClub };
})(window);
