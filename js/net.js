// v0.32: ONLINE DE VERDAD · el servidor del juego (api.legendcourt.com, el mismo que el del fútbol) con tu cuenta.
// Amigos, retos, club con chat, obra entre todos, garajes, carreras en directo, regalos y administración.
// Sin cuenta (jugando como invitado) el online pide entrar; el servidor comprueba el token de Firebase en cada petición.
(function (root) {
  'use strict';
  const G = root.G;
  const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const BASE = (() => { try { const q = new URLSearchParams(location.search).get('api'); if (q && local && /^https?:\/\/[\w.:-]+$/.test(q)) return q; } catch (e) {} return 'https://api.legendcourt.com'; })();
  const N = { st: 'off', me: null, err: '', admin: false, ban: null, news: null, lastMe: 0, busyGift: false, seenNews: '', uid: '' };
  const acc = () => root.AccountCloud || null;
  // pruebas automáticas en localhost: token falso (el servidor de pruebas lo acepta; el real no)
  const testTok = () => (local && root.REDLINE_RR_TEST && root.REDLINE_RR_TEST.token) || null;
  // v2.0: si en este móvil entra otra cuenta, fuera todo lo de la anterior (código, amigos, peña…)
  const quien = () => testTok() ? root.REDLINE_RR_TEST.uid || 'prueba' : (acc() || {}).uid || '';
  function signed() {
    const A = acc(), si = !!testTok() || !!(A && A.ready && A.uid && !A.guest), u = si ? quien() : ''; if (u !== N.uid) { const antes = N.uid; N.uid = u; if (antes) { N.me = null; N.st = 'off'; N.err = ''; N.admin = false; N.ban = null; N.lastMe = 0; if (G.Online) Object.assign(G.Online.O, { st: 'off', me: null, code: '', mine: [], fans: {}, retosIn: [], retosOut: [], lastPub: '', lastLoad: 0, tried: 0 }); if (G.Pena) G.Pena.vacia(); if (G.Semana && G.Semana.vacia) G.Semana.vacia(); } }
    return si;
  }
  async function token(force) { if (testTok()) return testTok()(); const A = acc(); return A && A.token ? A.token(force) : null; }

  async function api(path, body, retry) {
    const t = await token(retry);
    if (!t) { const e = new Error('Entra con tu cuenta para jugar online'); e.status = 401; throw e; }
    let r;
    try {
      r = await fetch(BASE + path, { method: body === undefined ? 'GET' : 'POST', headers: Object.assign({ authorization: 'Bearer ' + t }, body === undefined ? {} : { 'content-type': 'application/json' }), body: body === undefined ? undefined : JSON.stringify(body), cache: 'no-store' });
    } catch (e) { const x = new Error('Sin conexión con el servidor'); x.status = 0; throw x; }
    let j = null; try { j = await r.json(); } catch (e) {}
    if (r.status === 401 && !retry) return api(path, body, true);   // token caducado: se pide uno nuevo
    if (!r.ok) {
      if (r.status === 403 && j && j.ban) { N.ban = j.ban; N.st = 'ban'; }
      const e = new Error((j && j.error) || 'Error del servidor (' + r.status + ')'); e.status = r.status; throw e;
    }
    return j;
  }

  // estado general: se consulta al entrar y cada minuto (regalos, avisos, suspensiones, admin)
  async function refresh(force) {
    if (!signed()) { N.st = acc() && acc().guest ? 'invitado' : 'off'; return null; }
    if (!force && Date.now() - N.lastMe < (N.me ? 55000 : 8000)) return N.me; // si acaba de fallar, espera: hay pantallas que llaman en cada fotograma
    N.lastMe = Date.now(); const u = N.uid;
    try {
      const me = await api('/rr/me'); if (!signed() || N.uid !== u) return null; // ha entrado otra cuenta mientras tanto
      N.me = me; N.admin = !!me.admin; N.ban = me.ban || null; N.news = me.news || null; N.err = '';
      N.st = N.ban ? 'ban' : 'ok';
      if (me.gifts && me.gifts.length) claimGifts(me.gifts);
      if (N.news && N.news.txt && N.seenNews !== N.news.txt && G.save) { N.seenNews = N.news.txt; G.toast('📢 ' + N.news.txt, '#7fe8ff'); }
      return me;
    } catch (e) { N.err = e.message; if (N.st !== 'ban') N.st = e.status === 401 ? 'off' : 'error'; return null; }
  }

  // regalos de la administración: uno por guardado (el guardado en la nube acepta como mucho +1 M € por escritura)
  async function claimGifts(list) {
    if (N.busyGift) return; N.busyGift = true;
    try {
      for (const g of list.slice(0, 20)) {
        const A = acc();
        for (let i = 0; A && A.dirty && i < 40; i++) { await new Promise(r => setTimeout(r, 500)); if (A.flush) await A.flush(); }
        const r = await api('/rr/gift/claim', { id: g.id });
        if (!r || !r.ok) continue;
        G.save.money += r.money; G.save.gems += r.gems; Save.write();
        if (A && A.flush) await A.flush();
        G.toast('🎁 ' + (g.note || 'Regalo') + ': ' + [r.money ? '+' + G.money(r.money) : '', r.gems ? '+' + r.gems + ' ♦' : ''].filter(Boolean).join(' '), '#ffd36b');
        Snd.cash && Snd.cash();
        await new Promise(r => setTimeout(r, 1700));
      }
    } catch (e) { /* se reintenta en el siguiente refresco */ }
    N.busyGift = false;
  }

  // texto para las pantallas del online cuando no se puede usar
  function why() {
    if (N.st === 'ban') return 'Tu cuenta está suspendida del online' + (N.ban && N.ban.until ? ' hasta el ' + new Date(N.ban.until).toLocaleDateString('es') : '') + (N.ban && N.ban.reason ? '. Motivo: ' + N.ban.reason : '') + '.';
    if (!signed()) return 'Para jugar online entra con tu cuenta (Google o correo) con el botón de abajo. Así tus amigos te encuentran y tu progreso se guarda.'; // v1.12: antes decía «botón Cuenta arriba», que en motos no existe
    if (N.st === 'error') return 'No se ha podido conectar con el servidor del juego. Revisa tu conexión y vuelve a intentarlo. (' + N.err + ')';
    return 'Conectando…';
  }
  // panel estándar «no puedes usar el online»: devuelve true si se ha dibujado
  function gate(c, W, H) {
    if (N.st === 'ok' && signed()) return false;
    if (signed() && N.st !== 'ban' && N.st !== 'error') { refresh(); G.text('Conectando' + '.'.repeat(1 + ((G.clock * 3) | 0) % 3), W / 2, 180, 15, '#ffffff', 'center', 800); return true; }
    G.panel(60, 80, W - 120, 220, 0.94);
    G.outlined(N.st === 'ban' ? 'ONLINE SUSPENDIDO' : 'ONLINE', W / 2, 122, 24, N.st === 'ban' ? G.COL.RED : G.COL.ORANGE, 'center');
    G.wrap(why(), 90, 158, W - 180, 13, '#ffffff', 20);
    if (!signed()) G.button(W / 2 - 100, 240, 200, 40, 'ENTRAR CON MI CUENTA', 'primary', () => { const A = acc(); if (A && A.open) A.open(); }, 13);
    else if (N.st === 'error') G.button(W / 2 - 80, 240, 160, 36, 'REINTENTAR', 'primary', () => refresh(true), 13);
    return true;
  }
  // v2.0: el nombre de la cuenta puede ser el de verdad: no se publica. Sin apodo, el que ya tenías en el servidor o «Piloto»
  const name = () => { return String((G.save.online && G.save.online.apodo) || (N.me && N.me.name) || 'Piloto').replace(/[^\p{L}\p{N} _.\-!]/gu, '').trim().slice(0, 16) || 'Piloto'; };

  // v0.86: antes de comprar o vender en el mercado, la partida se sube a la nube (el servidor comprueba allí el pago y la venta)
  async function guardar() {
    const C = root.AccountCloud; if (!C || !C.flush) return;
    for (let i = 0; i < 4 && C.dirty; i++) { try { await C.flush(); } catch (e) { return; } }
  }
  G.Net = { N, api, refresh, signed, token, gate, why, name, BASE, claimGifts, guardar };
  setTimeout(() => refresh(true), 4000);
  setInterval(() => refresh(), 60000);
})(window);
