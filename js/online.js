// v0.19: ONLINE · amigos y retos. v0.32: ahora en el servidor del juego (api.legendcourt.com, js/net.js) con tu cuenta,
// con cuenta: perfiles públicos, amigos (te añaden → petición), retos con fantasma comprobados por el servidor.
// Datos públicos de cada piloto: apodo, código, coche (aspecto y piezas), nivel, club, km y hasta 8 coches del garaje.
(function (root) {
  'use strict';
  const G = root.G, S = G.screens, W = 640, H = 360;
  const go = m => { G.mode = m; Snd.click(); };
  const O = { st: 'off', me: null, code: '', perf: {}, names: {}, mine: [], fans: {}, retosIn: [], retosOut: [], tab: 'amigos', found: null, q: '', scroll: 0, busy: false, lastLoad: 0, lastPub: '', pubAt: 0 };
  const LOOK_KEYS = ['body', 'paint', 'finish', 'wheel', 'rim', 'size', 'sticker', 'stickerColor', 'num', 'height', 'caliper', 'tire', 'lights', 'neon', 'neonMode', 'kit', 'kitColor', 'tip', 'decal', 'outlet', 'smoke', 'diesel', 'plate', 'plateTxt'];
  const pickLook = l => { const o = {}; for (const k of LOOK_KEYS) if (l[k] !== undefined) o[k] = l[k]; return o; };
  const codeOf = id => { let h = 2166136261; for (const ch of id) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; h >>>= 0; for (let i = 0; i < 6; i++) { s += A[h % 32]; h = Math.floor(h / 32) ^ (i * 2654435761 >>> 0); h >>>= 0; } return s; };
  const clean = t => String(t || '').replace(/[^\p{L}\p{N} _.\-]/gu, '').trim().slice(0, 16);
  const safeBody = b => Cars.BODIES[b] ? b : Cars.DEF;

  const Net = () => G.Net;
  const toPerf = p => Object.assign({ apodo: p.name, code: p.code, club: p.club || '', ts: p.seen || 0, vivo: p.vivo || 0 }, p.prof || {});
  function take(list) { for (const p of list || []) if (p && p.id) O.perf[p.id] = toPerf(p); }
  async function init() {
    if (O.st === 'ok' || O.busy) return;
    const n = Net(); if (!n || !n.signed()) return;
    O.busy = true;
    try {
      const me = await n.refresh(true);
      if (!me || n.N.st !== 'ok') return; const u = n.N.uid;
      O.me = me.uid; O.code = me.code; O.st = 'ok';
      await publish(true); if (n.N.uid === u) await load(true);
    } finally { O.busy = false; }
  }
  async function load(force) {
    if (O.st !== 'ok' || (!force && Date.now() - O.lastLoad < 12000) || O.loading) return;
    O.loading = true; O.lastLoad = Date.now();
    try {
      const [f, r] = await Promise.all([Net().api('/rr/friends'), Net().api('/rr/retos')]);
      take(f.mine); take(f.fans); O.mine = f.mine.map(p => p.id); O.fans = {}; for (const p of f.fans) O.fans[p.id] = 1;
      const all = r.list || []; for (const x of all) { O.names[x.de] = x.deName; O.names[x.para] = x.paraName; }
      O.retosIn = all.filter(x => x.para === O.me); O.retosOut = all.filter(x => x.de === O.me);
      rewards();
    } catch (e) { if (e.status === 403 || e.status === 401) O.st = 'off'; }
    O.loading = false;
  }
  async function search(q) {
    O.q = q; O.found = null;
    try { const r = await Net().api('/rr/search?q=' + encodeURIComponent(q || '')); take(r.list); O.found = r.list.map(p => p.id); } catch (e) { O.found = []; G.toast(e.message, G.COL.RED); }
  }
  // perfil público: apodo, coche, tiempos, club, km, garaje; y saldo (el servidor vigila que no crezca imposible)
  async function publish(force) {
    const n = Net(); if (!n || !n.signed() || n.N.st !== 'ok') return;
    const own = Save.car(), body = G.save.cur;
    const prof = { body, look: pickLook(own.look), up: JSON.parse(JSON.stringify(own.up || {})), cv: Cars.power(body, own.up), et: Math.round(Cars.estimate(body, own.up) * 100) / 100, lvl: G.Metas ? G.Metas.lvl() : 0, face: G.Vida ? G.Vida.pilot() : null };
    if (G.Social) Object.assign(prof, G.Social.pub()); // club, semana, km totales y garaje
    const key = JSON.stringify([n.name(), prof]);
    if (!force && key === O.lastPub && Date.now() - O.pubAt < 90000) return;
    O.lastPub = key; O.pubAt = Date.now();
    const u = n.N.uid; try { const r = await n.api('/rr/profile', { name: n.name(), prof, money: Math.floor(G.save.money), gems: Math.floor(G.save.gems) }); if (r && r.code && n.N.uid === u) O.code = r.code; return true; }
    catch (e) { O.lastPub = ''; return false; }
  }
  async function setFriend(id, on) { try { await Net().api('/rr/friend', { id, on }); await load(true); } catch (e) { G.toast(e.message, G.COL.RED); } }
  function add(id) { if (id === O.me || O.mine.includes(id)) return; O.mine = O.mine.concat([id]); setFriend(id, true); G.toast('Añadido: ' + apodo(id), G.COL.GREEN); }
  function remove(id) { O.mine = O.mine.filter(x => x !== id); setFriend(id, false); }
  // premios de los retos terminados (cada uno se cobra una vez)
  function rewards() {
    const seen = G.save.retosVistos = G.save.retosVistos || {}; let any = false;
    for (const r of O.retosIn.concat(O.retosOut)) {
      if (!r.resp || seen[r.id]) continue; seen[r.id] = 1; any = true;
      const mine = r.de === O.me ? 'de' : 'para', win = r.resp.gana === mine;
      if (win) { Save.earn(1500); Save.gemsEarn(2); G.toast('¡Ganaste el reto contra ' + apodo(mine === 'de' ? r.para : r.de) + '! +1500 € +2 ♦', G.COL.GREEN); }
    }
    if (any) Save.write();
  }
  const apodo = id => clean((O.perf[id] || {}).apodo || O.names[id]) || 'Piloto';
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
        const own = Save.car(), data = { body: G.save.cur, look: pickLook(own.look), up: JSON.parse(JSON.stringify(own.up || {})), map, rt: gh.rt, et: gh.et, tr: gh.tr };
        try { await Net().api('/rr/reto', { para: fid, data }); G.Metas && G.Metas.ev('amigo'); G.toast('Reto enviado: ' + fmtT(gh.rt + gh.et) + ' s', G.COL.GREEN); O.tab = 'retos'; load(true); }
        catch (e) { G.toast('No se pudo enviar el reto: ' + e.message, G.COL.RED); }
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
        try { await Net().api('/rr/reto/resp', { id: r.id, rt: gh.rt, et: gh.et, tr: gh.tr }); G.Metas && G.Metas.ev('amigo'); load(true); }
        catch (e) { G.toast('No se pudo guardar el resultado: ' + e.message, G.COL.RED); }
        void res; void w;
      } });
  }

  // ---------- Pantalla ----------
  function row(y, h, col) { const c = G.ctx; G.rr(20, y, 600, h, 10); c.fillStyle = col || 'rgba(255,255,255,.05)'; c.fill(); }
  function carMini(c, p, x, y, s) { const body = safeBody(p.body), cfg = Object.assign(Cars.defaultCfg(body), p.look || {}, { body }); Cars.draw(c, cfg, x + Cars.BODIES[body].L * Cars.K * s, y, s, 0, {}); }
  S.amigos = () => {
    const c = G.ctx; c.fillStyle = G.COL.BG; c.fillRect(0, 0, W, H);
    G.header('AMIGOS · ONLINE', () => go(G.SOLO_MOTOS ? 'home' : 'vivo')); G.moneyBadge(W - 10, 8);
    if (O.st !== 'ok') {
      if (G.Net.gate(c, W, H)) return;
      if (!O.busy && Date.now() - (O.tried || 0) > 8000) { O.tried = Date.now(); init(); }
      G.text('Conectando' + '.'.repeat(1 + ((G.clock * 3) | 0) % 3), W / 2, 180, 15, '#ffffff', 'center', 800); return;
    }
    const me = G.save.online = G.save.online || {}; if (!me.apodo) me.apodo = G.Net.name();
    load(); publish();
    // tu ficha
    G.rr(14, 46, 612, 52, 10); c.fillStyle = 'rgba(255,122,47,.16)'; c.fill();
    if (G.Vida) G.Vida.drawPilot(c, 172, 72, 30);
    G.text(me.apodo, 26, 68, 16, '#ffffff', 'left', 900, true); G.text('Tu código: ' + O.code, 26, 86, 11, G.COL.GOLD, 'left', 800);
    G.text(Cars.fullName(G.save.cur) + ' · ' + Cars.power(G.save.cur, Save.car().up) + ' CV', 200, 68, 11, G.COL.INK, 'left', 700);
    G.button(200, 74, 90, 20, 'CAMBIAR APODO', 'ghost', () => G.ask('Tu apodo (máx. 16)', me.apodo, t => { t = clean(t); if (t && t.length >= 2) { me.apodo = t; Save.write(); publish(true); } }), 9);
    G.button(296, 74, 74, 20, '📤 MI CÓDIGO', 'ghost', () => shareCode(), 9);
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
    G.button(20, 86 + 26, 200, 30, '🔍 BUSCAR APODO O CÓDIGO', 'primary', () => G.ask('Apodo o código de tu amigo', O.q || '', t => { if (t === null) return; O.scroll = 0; search(clean(t)); }), 11);
    if (O.found === null && !O.searching) { O.searching = true; search(O.q).then(() => { O.searching = false; }); }
    const all = (O.found || []).filter(id => id !== O.me && O.perf[id]);
    G.text(O.found === null ? 'Buscando…' : O.q ? all.length + ' resultado(s) para «' + O.q + '»' : 'Pilotos que han jugado online hace poco', 230, 132, 11, G.COL.INK, 'left', 700);
    const off = pager(all.length, 5);
    all.slice(off, off + 5).forEach((id, i) => {
      const p = O.perf[id], y = 150 + i * 36; row(y, 32);
      G.text(clean(p.apodo), 32, y + 15, 12, '#ffffff', 'left', 800); G.text(Cars.fullName(safeBody(p.body)) + ' · ' + (p.cv | 0) + ' CV · Nv ' + (p.lvl | 0) + ' · ' + (p.code || ''), 32, y + 27, 9.5, G.COL.MUTED, 'left', 700);
      carMini(c, p, 300, y + 29, 0.4);
      if (G.Social) { G.hit(20, y, 270, 32, () => G.Social.visit(id)); }
      if (O.mine.includes(id)) G.text('✓ Amigo', 600, y + 21, 11, G.COL.GREEN, 'right', 800); else G.button(512, y + 5, 100, 22, 'AÑADIR', 'green', () => add(id), 11);
    });
    if (O.found && !all.length) G.text(O.q ? 'Nadie con ese nombre. Revisa el código (6 letras).' : 'Todavía no hay nadie más.', W / 2, 220, 12, G.COL.MUTED, 'center', 700);
  }
  function shareCode() {
    const t = 'Añádeme en Zona Azul: ONLINE › AMIGOS Y RETOS › BUSCAR y pon mi código ' + O.code + '\nhttps://legendcourt.com/';
    if (navigator.share) navigator.share({ text: t }).catch(() => {});
    else if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => G.toast('Copiado: pásaselo a tus amigos', G.COL.GREEN), () => {});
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
  G.Online = { O, init, publish, challenge, play, codeOf, load, apodo,
    badge: () => O.st !== 'ok' ? 0 : O.retosIn.filter(r => !r.resp).length + Object.keys(O.fans).filter(id => !O.mine.includes(id) && O.perf[id]).length };
  // con la sesión iniciada se conecta solo (para avisar de retos y peticiones) y publica el perfil de vez en cuando
  // v0.96: en el modo motos los amigos y retos de coches no se ven: cada 5 min y solo el perfil (el servidor vigila con él los saldos)
  let tick = 0;
  setInterval(() => { const n = Net(); if (!n || !n.signed()) { O.st = 'off'; return; } const solo = G.SOLO_MOTOS && G.mode !== 'vivo'; if (solo && tick++ % 15) return;
    if (O.st !== 'ok') { if (n.N.st === 'ok') init(); return; } publish(); if (!solo) load(); }, 20000);
})(window);
