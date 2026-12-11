// v0.19: ONLINE · amigos y retos. Usa la base de datos compartida de la página publicada en Claude (claude.use('db') y claude.use('user')).
// Sin ella (abriendo index.html a pelo o en otra web) la pantalla AMIGOS explica cómo jugar online.
// Datos (todos visibles para quien abre el juego; nada privado):
//   perfiles/<id>  { apodo, code, body, look, up, cv, et, lvl, ts }        (cada uno escribe solo el suyo)
//   amigos/<id>    { list: [ids] }                                         (cada uno escribe solo el suyo)
//   retos/<rid>    { de, para, body, look, up, map, rt, et, tr, ts, resp } (el retado escribe la respuesta)
(function (root) {
  'use strict';
  const G = root.G, S = G.screens, W = 640, H = 360;
  const go = m => { G.mode = m; Snd.click(); };
  const O = { st: 'off', why: '', me: null, db: null, perf: {}, mine: [], fans: {}, retosIn: [], retosOut: [], subs: [], tab: 'amigos', found: null, scroll: 0, busy: false };
  const LOOK_KEYS = ['body', 'paint', 'finish', 'wheel', 'rim', 'size', 'sticker', 'stickerColor', 'num', 'height', 'caliper', 'tire', 'lights', 'neon', 'neonMode', 'kit', 'kitColor', 'tip', 'decal', 'outlet', 'smoke', 'diesel', 'plate', 'plateTxt'];
  const pickLook = l => { const o = {}; for (const k of LOOK_KEYS) if (l[k] !== undefined) o[k] = l[k]; return o; };
  const codeOf = id => { let h = 2166136261; for (const ch of id) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; h >>>= 0; for (let i = 0; i < 6; i++) { s += A[h % 32]; h = Math.floor(h / 32) ^ (i * 2654435761 >>> 0); h >>>= 0; } return s; };
  const clean = t => String(t || '').replace(/[^\p{L}\p{N} _.\-]/gu, '').trim().slice(0, 16);
  const safeBody = b => Cars.BODIES[b] ? b : 'lince';

  async function init() {
    if (O.st !== 'off') return; O.st = 'cargando';
    const cl = root.claude;
    if (!cl || !cl.use) { O.st = 'sin'; O.why = 'local'; return; }
    const timer = setTimeout(() => { if (O.st === 'cargando') { O.st = 'sin'; O.why = 'tarda'; } }, 15000);
    try {
      const [db, user] = await Promise.all([cl.use('db'), cl.use('user')]);
      if (!db || !user) { O.st = 'sin'; O.why = 'nodb'; clearTimeout(timer); return; }
      const id = await user.id(); if (!id) { O.st = 'sin'; O.why = 'noid'; clearTimeout(timer); return; }
      O.db = db; O.me = id; O.code = codeOf(id); O.canWrite = user.can ? await user.can('data.write') : null;
      listen(); clearTimeout(timer); O.st = 'ok';
      publish();
    } catch (e) { clearTimeout(timer); O.st = 'sin'; O.why = 'error'; }
  }
  function listen() {
    const db = O.db, err = () => {};
    O.subs.push(db.collection('perfiles').limit(500).onSnapshot(s => { const p = {}; for (const d of s.docs) { const v = d.data(); if (v && v.apodo) p[d.id] = v; } O.perf = p; }, err));
    O.subs.push(db.doc('amigos/' + O.me).onSnapshot(s => { O.mine = (s.exists && Array.isArray(s.data().list) ? s.data().list : []).filter(x => typeof x === 'string').slice(0, 200); O.mineLoaded = !s.metadata.fromCache; }, err));
    O.subs.push(db.collection('amigos').limit(500).onSnapshot(s => { const f = {}; for (const d of s.docs) { const l = (d.data() || {}).list; if (Array.isArray(l) && l.includes(O.me) && d.id !== O.me) f[d.id] = 1; } O.fans = f; }, err));
    O.subs.push(db.collection('retos').where('para', '==', O.me).limit(100).onSnapshot(s => { O.retosIn = s.docs.map(d => Object.assign({ id: d.id }, d.data())).sort((a, b) => (b.ts || 0) - (a.ts || 0)); rewards(); }, err));
    O.subs.push(db.collection('retos').where('de', '==', O.me).limit(100).onSnapshot(s => { O.retosOut = s.docs.map(d => Object.assign({ id: d.id }, d.data())).sort((a, b) => (b.ts || 0) - (a.ts || 0)); rewards(); }, err));
  }
  // perfil público: apodo, coche y tiempos (se sube al entrar y cuando cambia el coche)
  async function publish() {
    if (O.st !== 'ok' || !G.save.online || !G.save.online.apodo || O.canWrite === false) return;
    const own = Save.car(), body = G.save.cur;
    const p = { apodo: G.save.online.apodo, code: O.code, body, look: pickLook(own.look), up: JSON.parse(JSON.stringify(own.up || {})), cv: Cars.power(body, own.up), et: Math.round(Cars.estimate(body, own.up) * 100) / 100, lvl: G.Metas ? G.Metas.lvl() : 0, ts: Date.now() };
    if (G.Social) Object.assign(p, G.Social.pub()); // v0.30: club, semana, km totales y garaje
    const key = JSON.stringify([p.apodo, p.body, p.look, p.up, p.lvl, p.club, p.wk, p.kmT, p.garaje]); if (key === O.lastPub) return; O.lastPub = key;
    try { await O.db.doc('perfiles/' + O.me).set(p); } catch (e) { O.lastPub = ''; if (e && e.code === 'invalid_argument') O.canWrite = false; }
  }
  async function setFriends(list) { try { await O.db.doc('amigos/' + O.me).set({ list: list.slice(0, 200) }); } catch (e) { G.toast('No se pudo guardar (¿tienes permiso para jugar online?)', G.COL.RED); } }
  function add(id) { if (id === O.me || O.mine.includes(id)) return; setFriends(O.mine.concat([id])); G.toast('Añadido: ' + (O.perf[id] || {}).apodo, G.COL.GREEN); }
  function remove(id) { setFriends(O.mine.filter(x => x !== id)); }
  // premios de los retos terminados (cada uno se cobra una vez en este dispositivo)
  function rewards() {
    const seen = G.save.retosVistos = G.save.retosVistos || {};
    for (const r of O.retosIn.concat(O.retosOut)) {
      if (!r.resp || seen[r.id]) continue; seen[r.id] = 1;
      const mine = r.de === O.me ? 'de' : 'para', win = r.resp.gana === mine;
      if (win) { Save.earn(1500); Save.gemsEarn(2); G.toast('¡Ganaste el reto contra ' + apodo(mine === 'de' ? r.para : r.de) + '! +1500 € +2 ♦', G.COL.GREEN); }
    }
    Save.write();
  }
  const apodo = id => clean((O.perf[id] || {}).apodo) || 'Piloto';
  const fmtT = t => (typeof t === 'number' && t < 90 ? t.toFixed(3) : '—');

  // ---------- Retos ----------
  // 1) quien reta corre su ¼ de milla (contra el coche de su amigo, que corre la máquina) y se guarda su carrera
  function challenge(fid) {
    const p = O.perf[fid]; if (!p) return;
    const map = Scenes.ids[Math.random() * Scenes.ids.length | 0], body = safeBody(p.body), cfg = Object.assign(Cars.defaultCfg(body), p.look || {}, { body });
    G.raceVs({ rivalName: clean(p.apodo), rivalFace: null, rivalCfg: cfg, rivalUp: p.up || {}, rivalSpec: Object.assign(Cars.spec(body, p.up || {}), { name: Cars.fullName(body) }), skill: Phys.LEVELS.normal,
      reward: 0, map, career: -1, back: 'amigos', dist: 'cuarto', pack: [], afterLabel: 'ENVIAR EL RETO A ' + clean(p.apodo).toUpperCase(),
      after: async (w, gh) => {
        G.mode = 'amigos'; if (!gh || !gh.tr || !gh.tr.length || !(gh.et > 0)) { G.toast('Reto cancelado', G.COL.MUTED); return; }
        const own = Save.car(), doc = { de: O.me, para: fid, body: G.save.cur, look: pickLook(own.look), up: JSON.parse(JSON.stringify(own.up || {})), map, rt: gh.rt, et: gh.et, tr: gh.tr, ts: Date.now(), resp: null };
        try { await O.db.collection('retos').add(doc); G.Metas && G.Metas.ev('amigo'); G.toast('Reto enviado: ' + fmtT(gh.rt + gh.et) + ' s', G.COL.GREEN); O.tab = 'retos'; }
        catch (e) { G.toast(e && e.code === 'quota_exceeded' ? 'La base de datos está llena' : 'No se pudo enviar el reto', G.COL.RED); }
      } });
  }
  // 2) el retado corre contra el fantasma (su carrera grabada); gana el menor tiempo total (reacción + ¼)
  function play(r) {
    const body = safeBody(r.body), cfg = Object.assign(Cars.defaultCfg(body), r.look || {}, { body }), tr = (Array.isArray(r.tr) ? r.tr : []).map(Number).filter(isFinite).slice(0, 1200);
    if (tr.length < 20) { G.toast('Este reto está dañado', G.COL.RED); return; }
    G.raceVs({ rivalName: apodo(r.de) + ' (fantasma)', rivalFace: null, rivalCfg: cfg, rivalUp: r.up || {}, rivalSpec: Object.assign(Cars.spec(body, r.up || {}), { name: Cars.fullName(body) }), skill: Phys.LEVELS.normal,
      ghost: { rt: +r.rt || 0.3, et: +r.et || 20, tr }, reward: 0, map: Scenes.SCENES[r.map] ? r.map : Scenes.ids[0], career: -1, back: 'amigos', dist: 'cuarto', pack: [], afterLabel: 'GUARDAR EL RESULTADO',
      after: async (w, gh, res) => {
        G.mode = 'amigos'; if (!gh || !(gh.et > 0)) { G.toast('Reto sin terminar: puedes jugarlo otra vez', G.COL.MUTED); return; }
        const mine = gh.rt + gh.et, theirs = (+r.rt) + (+r.et), resp = { rt: gh.rt, et: gh.et, gana: mine < theirs ? 'para' : 'de', ts: Date.now() };
        try { await O.db.doc('retos/' + r.id).update({ resp }); G.Metas && G.Metas.ev('amigo'); } catch (e) { G.toast('No se pudo guardar el resultado', G.COL.RED); }
        void res;
      } });
  }

  // ---------- Pantalla ----------
  function row(y, h, col) { const c = G.ctx; G.rr(20, y, 600, h, 10); c.fillStyle = col || 'rgba(255,255,255,.05)'; c.fill(); }
  function carMini(c, p, x, y, s) { const body = safeBody(p.body), cfg = Object.assign(Cars.defaultCfg(body), p.look || {}, { body }); Cars.draw(c, cfg, x + Cars.BODIES[body].L * Cars.K * s, y, s, 0, {}); }
  S.amigos = () => {
    const c = G.ctx; c.fillStyle = G.COL.BG; c.fillRect(0, 0, W, H);
    G.header('AMIGOS · ONLINE', () => go('vivo')); G.moneyBadge(W - 10, 8);
    init();
    if (O.st === 'cargando') { G.text('Conectando…', W / 2, 180, 16, '#ffffff', 'center', 800); return; }
    if (O.st === 'sin') {
      G.panel(40, 60, 560, 270, 0.92);
      G.outlined('ONLINE', W / 2, 100, 26, G.COL.ORANGE, 'center');
      const msg = O.why === 'local' ? 'El modo online funciona en el enlace del juego en Claude (claude.ai). Ábrelo desde ahí, con tu cuenta iniciada.'
        : O.why === 'noid' ? 'Inicia sesión en Claude para jugar online.' : 'No se ha podido conectar con la base de datos del juego. Prueba más tarde.';
      G.wrap(msg, 70, 140, 500, 14, '#ffffff', 22);
      G.wrap('Tus amigos necesitan abrir el mismo enlace con permiso para usar el juego (la persona dueña lo comparte con ellos como «Colaborador» o a toda su organización).', 70, 210, 500, 12, G.COL.MUTED, 18);
      return;
    }
    const me = G.save.online = G.save.online || {};
    if (!me.apodo) {
      G.panel(60, 70, 520, 250, 0.92);
      G.outlined('ELIGE TU APODO', W / 2, 116, 24, G.COL.ORANGE, 'center');
      G.wrap('Es lo que verán tus amigos. Tu código para que te encuentren: ' + O.code, 90, 150, 460, 13, '#ffffff', 20);
      G.wrap('Se comparte: tu apodo, tu coche (aspecto y piezas), tu nivel y los tiempos de tus retos. Nada más.', 90, 196, 460, 11, G.COL.MUTED, 16);
      G.button(200, 250, 240, 46, 'ESCRIBIR APODO', 'primary', () => G.ask('Tu apodo (máx. 16)', '', t => { t = clean(t); if (t) { me.apodo = t; Save.write(); O.lastPub = ''; publish(); } }), 18);
      return;
    }
    publish();
    // tu ficha
    G.rr(14, 46, 612, 52, 10); c.fillStyle = 'rgba(255,122,47,.16)'; c.fill();
    if (G.Vida) G.Vida.drawPilot(c, 172, 72, 30);
    G.text(me.apodo, 26, 68, 16, '#ffffff', 'left', 900, true); G.text('Tu código: ' + O.code, 26, 86, 11, G.COL.GOLD, 'left', 800);
    G.text(Cars.fullName(G.save.cur) + ' · ' + Cars.power(G.save.cur, Save.car().up) + ' CV', 200, 68, 11, G.COL.INK, 'left', 700);
    G.button(200, 74, 90, 20, 'CAMBIAR APODO', 'ghost', () => G.ask('Tu apodo (máx. 16)', me.apodo, t => { t = clean(t); if (t) { me.apodo = t; Save.write(); O.lastPub = ''; publish(); } }), 9);
    if (O.canWrite === false) G.text('Solo puedes mirar: pide permiso de Colaborador para jugar online', 616, 88, 9.5, G.COL.RED, 'right', 800);
    const nIn = O.retosIn.filter(r => !r.resp).length, nReq = Object.keys(O.fans).filter(id => !O.mine.includes(id) && O.perf[id]).length;
    [['amigos', 'AMIGOS' + (nReq ? ' (' + nReq + ')' : '')], ['buscar', 'BUSCAR'], ['retos', 'RETOS' + (nIn ? ' (' + nIn + ')' : '')]].forEach(([k, t], i) => G.button(390 + i * 80, 52, 76, 24, t, O.tab === k ? 'on' : 'ghost', () => { O.tab = k; O.scroll = 0; }, 10));
    if (O.tab === 'amigos') tabAmigos(c); else if (O.tab === 'buscar') tabBuscar(c); else tabRetos(c);
  };
  function pager(n, per) {
    const pages = Math.max(1, Math.ceil(n / per)); O.scroll = Math.max(0, Math.min(pages - 1, O.scroll));
    if (pages > 1) { G.button(540, 326, 36, 26, '‹', O.scroll ? 'ghost' : 'off', () => O.scroll--, 16); G.button(584, 326, 36, 26, '›', O.scroll < pages - 1 ? 'ghost' : 'off', () => O.scroll++, 16); G.text((O.scroll + 1) + '/' + pages, 530, 344, 10, G.COL.MUTED, 'right', 700); }
    return O.scroll * per;
  }
  function tabAmigos(c) {
    const req = Object.keys(O.fans).filter(id => !O.mine.includes(id) && O.perf[id]);
    const fr = O.mine.filter(id => O.perf[id]).sort((a, b) => (O.perf[a].et || 99) - (O.perf[b].et || 99));
    const items = req.map(id => ({ id, req: true })).concat(fr.map(id => ({ id })));
    if (!items.length) { G.wrap('Aún no tienes amigos aquí. Ve a BUSCAR y escribe su apodo o su código. Pásales el tuyo: ' + O.code, 30, 140, 580, 13, G.COL.INK, 20); return; }
    G.text('Clasificación por ¼ de milla estimado', 24, 116, 10, G.COL.MUTED, 'left', 700);
    const off = pager(items.length, 5);
    items.slice(off, off + 5).forEach((it, i) => {
      const p = O.perf[it.id], y = 122 + i * 40; row(y, 36, it.req ? 'rgba(255,211,107,.14)' : null);
      if (!it.req) G.text('#' + (off + i + 1 - req.length > 0 ? off + i + 1 - req.length : ''), 30, y + 23, 11, G.COL.GOLD, 'left', 900);
      G.text(clean(p.apodo), 56, y + 16, 12.5, '#ffffff', 'left', 800); G.text(Cars.fullName(safeBody(p.body)) + ' · ' + (p.cv | 0) + ' CV · ¼ ~' + (+p.et || 0).toFixed(2) + ' s · Nv ' + (p.lvl | 0), 56, y + 30, 9.5, G.COL.MUTED, 'left', 700);
      carMini(c, p, 330, y + 32, 0.45);
      if (p.look && p.look.plateTxt) Cars.drawPlate(c, 200, y + 5, 56, String(p.look.plate || 'normal'), p.look.plateTxt, G.clock); // v0.20
      if (it.req) { G.text('Te ha añadido', 470, y + 22, 10, G.COL.GOLD, 'right', 800); G.button(480, y + 6, 132, 24, 'AÑADIR TAMBIÉN', 'green', () => add(it.id), 10.5); }
      else { if (G.Social) { G.hit(56, y, 400, 36, () => G.Social.visit(it.id)); G.text('👁 garaje', 470, y + 31, 8.5, G.COL.MUTED, 'right', 700); } G.button(480, y + 6, 70, 24, 'RETAR', 'primary', () => challenge(it.id), 11); G.button(556, y + 6, 56, 24, 'QUITAR', 'ghost', () => remove(it.id), 9.5); }
    });
  }
  function tabBuscar(c) {
    G.button(20, 86 + 26, 200, 30, '🔍 BUSCAR APODO O CÓDIGO', 'primary', () => G.ask('Apodo o código de tu amigo', O.q || '', t => { if (t === null) return; O.q = clean(t); O.scroll = 0; }), 11);
    const q = (O.q || '').toLowerCase();
    const all = Object.keys(O.perf).filter(id => id !== O.me && (!q || clean(O.perf[id].apodo).toLowerCase().includes(q) || String(O.perf[id].code || '').toLowerCase() === q))
      .sort((a, b) => (O.perf[b].ts || 0) - (O.perf[a].ts || 0));
    G.text(q ? all.length + ' resultado(s) para «' + O.q + '»' : 'Pilotos que han jugado online hace poco', 230, 132, 11, G.COL.INK, 'left', 700);
    const off = pager(all.length, 5);
    all.slice(off, off + 5).forEach((id, i) => {
      const p = O.perf[id], y = 150 + i * 36; row(y, 32);
      G.text(clean(p.apodo), 32, y + 15, 12, '#ffffff', 'left', 800); G.text(Cars.fullName(safeBody(p.body)) + ' · ' + (p.cv | 0) + ' CV · Nv ' + (p.lvl | 0), 32, y + 27, 9.5, G.COL.MUTED, 'left', 700);
      carMini(c, p, 300, y + 29, 0.4);
      if (O.mine.includes(id)) G.text('✓ Amigo', 600, y + 21, 11, G.COL.GREEN, 'right', 800); else G.button(512, y + 5, 100, 22, 'AÑADIR', 'green', () => add(id), 11);
    });
    if (!all.length) G.text(q ? 'Nadie con ese nombre. Revisa el código (6 letras).' : 'Todavía no hay nadie más.', W / 2, 220, 12, G.COL.MUTED, 'center', 700);
  }
  function tabRetos(c) {
    const pend = x => x.in && !x.r.resp ? 1 : 0;
    const list = O.retosIn.map(r => ({ r, in: true })).concat(O.retosOut.map(r => ({ r, in: false }))).sort((a, b) => pend(b) - pend(a) || (b.r.ts || 0) - (a.r.ts || 0));
    if (!list.length) { G.wrap('Sin retos todavía. En AMIGOS pulsa RETAR: corres tu ¼ de milla y tu amigo tendrá que batir tu fantasma.', 30, 140, 580, 13, G.COL.INK, 20); return; }
    const off = pager(list.length, 5);
    list.slice(off, off + 5).forEach(({ r, in: inc }, i) => {
      const y = 112 + i * 42, other = inc ? r.de : r.para, mineT = inc ? (r.resp ? r.resp.rt + r.resp.et : null) : r.rt + r.et, theirT = inc ? r.rt + r.et : (r.resp ? r.resp.rt + r.resp.et : null);
      const won = r.resp && r.resp.gana === (inc ? 'para' : 'de');
      row(y, 38, r.resp ? (won ? 'rgba(31,158,92,.2)' : 'rgba(230,57,70,.16)') : inc ? 'rgba(255,211,107,.14)' : null);
      G.text((inc ? 'De ' : 'Para ') + apodo(other), 32, y + 16, 12.5, '#ffffff', 'left', 800);
      G.text('Tú ' + fmtT(mineT) + ' s · ' + apodo(other) + ' ' + (theirT === null ? (inc ? fmtT(r.rt + r.et) + ' s' : 'aún no ha corrido') : fmtT(theirT) + ' s'), 32, y + 31, 9.5, G.COL.MUTED, 'left', 700);
      if (r.resp) G.outlined(won ? 'GANASTE' : 'PERDISTE', 600, y + 25, 15, won ? G.COL.GREEN : G.COL.RED, 'right', 3);
      else if (inc) G.button(500, y + 7, 112, 24, '¡CORRER!', 'primary', () => play(r), 12);
      else G.text('Esperando…', 600, y + 24, 11, G.COL.MUTED, 'right', 700);
    });
  }
  G.Online = { O, init, publish, challenge, play, codeOf,
    badge: () => O.st !== 'ok' ? 0 : O.retosIn.filter(r => !r.resp).length + Object.keys(O.fans).filter(id => !O.mine.includes(id) && O.perf[id]).length };
  setTimeout(() => { if (root.claude && root.claude.use) init(); }, 2500); // conecta solo dentro de Claude, para avisar de retos y peticiones
  setInterval(() => { if (O.st === 'ok') publish(); }, 20000);
})(window);
