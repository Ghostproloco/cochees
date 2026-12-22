// v2.0 · LA SEMANA y la clasificación de NOCHE DE HOY. Todo el mundo corre lo mismo: circuito, moto prestada, mejoras y viento salen de la semana (o del día) y del carnet.
// El móvil manda los mandos de la carrera (js/graba.js) y el servidor la vuelve a jugar: vale lo que le salga a él. Interruptor: ?sem=0
// En el servidor (tools/sim-servidor.cjs) este mismo archivo solo se usa para arrancar la carrera.
(function (root) {
  'use strict';
  const G = root.G || (root.G = {}), S = G.screens = G.screens || {}, on = () => !!(G.Graba && G.Graba.on), M = () => root.Motos, L = s => G.L ? G.L(s) : s, INK = '#070a14', W = 640, H = 360;
  // ---------- el calendario: cada semana, un circuito y una moto prestada por carnet, con las mismas mejoras para todos ----------
  const MOTO = [['sendasm', 'runner', 'rr', 'aerox', 'mrt', 'sr50'], ['smoto125', 'cafe125', 'pulga', 'pistera', 'semiauto'], ['grau', 'doble', 'naked400', 'fenix', 'motoneta', 'sport300', 'chopera']], UP = { escape: 1, cilindro: 1, vari: 1, carbu: 1 };
  const per = ms => Math.floor((Math.floor((ms - 6 * 36e5) / 864e5) + 3) / 7), tr = p => ((p + 1) % 3 + 3) % 3, moto = (p, l) => MOTO[l][((p % MOTO[l].length) + MOTO[l].length) % MOTO[l].length];
  const pide = (modo, p, lic) => ({ sem: 1, per: p, lic, tipo: modo, tr: modo === 'crono' ? tr(p) : 0, moto: moto(p, lic), col: 0, up: UP, des: 0, dmg: 0, hab: [0, 0, 0], wx: 'seco', name: '', st: {} });
  function corre(modo, p, lic, rival) { const P = pide(modo, p, lic); M().start(modo, modo === 'crono' ? { tr: P.tr, pique: P, rival: rival || undefined } : { v: 'dist', pique: P }); }
  function fin(r, o) { const P = r.opt.pique; r.rop = 1; r.res = { k: P.tipo, sem: 1, pq: 1, why: o.why || 'fin', t: o.t, tr: P.tr, best: P.tipo === 'cab' ? r.cabBest : 0, v: 'dist', med: 0 }; G.Moto.K.silence(); if (!G.repite && on()) { r.res.q = apunta(P.tipo + ':' + P.lic, P.per, r); if (r.res.q && r.res.q.rec) root.Snd.fx && root.Snd.fx('fanfarria', 0.6); } }

  // ---------- tus marcas y lo que falta por enviar: en este móvil, fuera de la partida (la app antigua no lo borra) ----------
  const D = { modo: 'crono', lic: null, tab: 0, pag: -1, T: {}, env: {}, mal: {}, esp: {}, ocupado: 0 }, LS = 'za.sem', N = () => G.Net, hoy = cat => cat === 'noche' ? G.Noche.dia() : per(Date.now());
  const yo = () => N() && N().signed() ? N().N.uid : '';
  let C = null, Cat = 0; function caja() { if (C && Date.now() - Cat < 60000) return C; Cat = Date.now(); let j; try { j = JSON.parse(root.localStorage.getItem(LS) || '{}'); } catch (e) { j = {}; } if (!j || typeof j !== 'object') j = {}; const ok = (c, p) => /^((crono|cab):[012]|noche)$/.test(c) && Number.isInteger(p) && p >= hoy(c) - 1; // lo caducado se tira solo
    const m = {}; for (const k in (j.m && typeof j.m === 'object' ? j.m : {})) { const q = /^(.*)\|(.+)\/(\d+)$/.exec(k); if (q && ok(q[2], +q[3]) && Number.isInteger(j.m[k])) m[k] = j.m[k]; } return C = { m, p: (Array.isArray(j.p) ? j.p : []).filter(q => q && ok(q.cat, q.per) && Number.isInteger(q.k) && typeof q.r === 'string').slice(-12) }; }
  const guarda = c => { C = c; Cat = Date.now(); try { root.localStorage.setItem(LS, JSON.stringify(c)); } catch (e) { try { root.localStorage.setItem(LS, JSON.stringify({ m: c.m, p: c.p.slice(-1) })); } catch (e2) { /* sin sitio: se envía ahora o nunca */ } } };
  const vacia = () => { D.T = {}; D.env = {}; D.mal = {}; D.esp = {}; D.pag = -1; }; // ha entrado otra cuenta en este móvil (js/net.js)
  const mejor = (cat, p) => { const q = caja(), m = q.m, u = yo(), a = m[u + '|' + cat + '/' + p], b = !u || q.p.some(z => !z.u && z.cat === cat && z.per === p) ? m['|' + cat + '/' + p] : undefined; return a === undefined ? b : b === undefined ? a : Math.min(a, b); };
  function apunta(cat, p, r) { // al acabar una carrera que cuenta → { k, ant, rec }
    if (!on() || G.repite) return null; const k = G.Graba.marca(r); if (k === null) return { k: null, cat, per: p }; const s = G.Graba.saca(r), ant = mejor(cat, p), q = { cat, per: p, k, ant, rec: !!s && (ant === undefined || k < ant), sin: !s };
    if (q.rec) { const c = caja(), u = yo(); c.m[u + '|' + cat + '/' + p] = k; c.p = c.p.filter(z => !(z.cat === cat && z.per === p && z.u === u)); c.p.push({ cat, per: p, k, f: s.f, r: s.r, u }); guarda(c); delete D.mal[cat + '/' + p]; delete D.env[cat + '/' + p]; delete D.esp[cat + '/' + p]; envia(); }
    return q;
  }
  const lista = () => { const u = yo(); return u && N().N.st === 'ok' && G.save.online && G.save.online.apodo && G.Online.O.st === 'ok' ? caja().p.filter(z => (!z.u || z.u === u) && Date.now() >= (D.esp[z.cat + '/' + z.per] || { t: 0 }).t) : []; };
  const mio = () => { const u = yo(); return u ? caja().p.some(z => !z.u || z.u === u) : false; };
  function conecta() { if (yo() && N().N.st !== 'ban' && G.Online.O.st !== 'ok' && Date.now() - (D.ini || 0) > 8000) { D.ini = Date.now(); G.Online.init(); } }
  async function envia() {
    if (D.ocupado) return; if (mio()) conecta(); const q = lista()[0]; if (!q) return; const key = q.cat + '/' + q.per, u = yo(), quita = () => { const c = caja(); c.p = c.p.filter(z => !(z.cat === q.cat && z.per === q.per && z.u === q.u && z.k === q.k)); return c; }; D.ocupado = 1; D.va = key;
    try { const r = await N().api('/rr/sem', { cat: q.cat, per: q.per, k: q.k, f: q.f, r: q.r }); const c = quita(); if (yo() === u) { if (Number.isInteger(r.k)) { c.m[u + '|' + key] = r.k; if (!q.u) delete c.m['|' + key]; D.env[key] = { p: r.rank, n: r.total, k: r.k }; } if (D.T[key]) D.T[key].at = 0; } guarda(c); }
    catch (e) { if ([400, 409, 410, 422].includes(e.status)) { const c = quita(); if (c.m[u + '|' + key] === q.k) delete c.m[u + '|' + key]; if (c.m['|' + key] === q.k) delete c.m['|' + key]; guarda(c); if (yo() === u) D.mal[key] = e.message; } else if (yo() === u) D.esp[key] = { t: Date.now() + (e.status === 426 ? 36e5 : e.status === 404 ? 6e5 : 3e4), por: e.status === 426 || e.status === 429 ? e.message : '' }; } // sin red o el servidor ocupado: se queda guardada y se vuelve a probar, sin atascar a las demás
    D.ocupado = 0; D.va = ''; if (lista().length) setTimeout(envia, 1500);
  }
  function estado(cat, p) { // en qué punto está tu marca, en una línea
    const key = cat + '/' + p; if (D.mal[key]) return D.mal[key]; const e = D.env[key]; if (e && e.p) return `Puesto ${e.p} de ${e.n}`; const c = caja(), u = yo(), pend = c.p.some(z => z.cat === cat && z.per === p && (!z.u || z.u === u));
    if (!pend) return ''; if (!u) return 'Entra con tu cuenta y saldrás en la clasificación'; if (!(G.save.online && G.save.online.apodo)) return 'Ponte un apodo y saldrás en la clasificación'; if (N().N.st === 'ban') return ''; const w = D.esp[key], espera = w && Date.now() < w.t; return espera && w.por ? w.por : D.va !== key && (espera || N().N.st === 'error') ? 'Sin conexión: se enviará sola' : 'Comprobando tu carrera…';
  }

  // ---------- la clasificación ----------
  function carga(cat, p, f) {
    const key = cat + '/' + p, T = D.T[key] || (D.T[key] = { at: 0, d: null, err: '', n: 0 }); if (T.busy || !N().signed()) return T; const espera = T.d && !T.d.casa.length && T.d.total < 12 && T.n < 6 ? 3000 : T.err ? 8000 : 45000; if (!f && Date.now() - T.at < espera) return T; const u = yo(); T.busy = 1; T.at = Date.now(); T.n++;
    const num = Number.isInteger, fila = (o, casa) => ({ id: String(o.id || ''), name: String(o.name || 'Piloto').slice(0, 16), k: o.k, p: num(o.p) ? o.p : 0, yo: !!o.yo, casa: !!casa }), arr = v => Array.isArray(v) ? v.filter(o => o && num(o.k)) : [];
    N().api(`/rr/sem?cat=${cat}&per=${p}`).then(d => { if (yo() !== u) { delete D.T[key]; return; } T.busy = 0; T.err = ''; const casa = arr(d.casa).map(o => fila(o, 1)); T.d = { total: d.total | 0, yo: d.yo && num(d.yo.k) ? d.yo : null, casa, filas: arr(d.filas).map(o => fila(o)).concat(casa).sort((a, b) => a.k - b.k), amigos: arr(d.amigos).map(o => fila(o)) }; if (T.d.yo) D.env[key] = { p: T.d.yo.p, n: T.d.total, k: T.d.yo.k }; else delete D.env[key]; }, e => { T.busy = 0; T.err = e.status === 404 ? 'El servidor se está actualizando. Vuelve en un rato.' : e.message; });
    return T;
  }
  const valor = (cat, k) => cat === 'noche' ? G.Noche.hora(Math.floor(-k / 1000) + (-k % 1000) / 999) : cat[1] === 'r' ? G.fmt(k / 1000, 2) + ' s' : G.fmt(-k / 100, 1) + ' m';
  function reta(cat, p, o) {
    if (D.pf) return; D.pf = 1; root.Snd.click(); N().api(`/rr/semghost?cat=${cat}&per=${p}&id=${encodeURIComponent(o.id)}`).then(g => { D.pf = 0; const h = g && g.ghost; if (G.mode !== 'semana') return; if (!h || !Array.isArray(h.f) || h.f.length < 40 || h.f.length % 4 || !h.f.every(Number.isFinite) || !Object.prototype.hasOwnProperty.call(root.MOTOMETA, h.key)) { G.toast('Ese fantasma no funciona', G.COL.RED); return; }
      corre('crono', p, +cat[6], { name: o.name, ms: +g.ms || o.k, k: +g.ms || o.k, ghost: { key: h.key, st: null, f: h.f } }); }, e => { D.pf = 0; G.toast(e.message, G.COL.RED); });
  }
  const NOM = { crono: 'CONTRARRELOJ', cab: 'CABALLITOS', noche: 'NOCHE DE HOY' };
  function abre(modo, lic) { if (modo) D.modo = modo; if (lic !== undefined) D.lic = lic; D.pag = -1; D.tab = 0; G.mode = 'semana'; }
  const sale = () => { G.mode = D.modo === 'noche' ? 'noche' : D.modo === 'cab' ? 'motoCab' : 'motoModos'; };
  const placa = (x, y, w, h) => G.plate(x, y, w, h, { f: '#18214a', d: '#10173a', o: INK }, { sk: 0, sh: 4, lw: 3 });
  S.semana = () => {
    const c = G.ctx, d = M().data(), max = Math.max(0, Math.min(2, d.lic | 0)); if (D.lic === null) { const l = M().licOf(d.cur); D.lic = Math.min(max, l < 0 ? 0 : l); } if (D.lic > max) D.lic = max; const noche = D.modo === 'noche', cat = noche ? 'noche' : D.modo + ':' + D.lic, p = hoy(cat), pon = (k, v) => () => { D[k] = v; D.pag = -1; root.Snd.click(); };
    G.bg(noche ? 'casco' : 'sierra'); G.header(noche ? 'NOCHE DE HOY' : 'LA SEMANA', () => { root.Snd.click(); sale(); }); envia();
    ['crono', 'cab', 'noche'].forEach((m, i) => { if (m !== 'noche' || G.Noche && G.Noche.on) G.button(14 + i * 138, 50, 134, 38, NOM[m], D.modo === m ? 'on' : 'ghost', pon('modo', m), 15); }); G.button(432, 50, 95, 38, 'TODOS', D.tab ? 'ghost' : 'on', pon('tab', 0), 15); G.button(531, 50, 95, 38, 'AMIGOS', D.tab ? 'on' : 'ghost', pon('tab', 1), 15);
    placa(14, 94, 408, 258); izquierda(c, cat, p); derecha(c, cat, p, max); if (G.Pena) G.Pena.capa();
  };
  function izquierda(c, cat, p) {
    const sin = !N() || !N().signed(), ap = !sin && !(G.save.online && G.save.online.apodo); if (sin || ap || N().N.st === 'ban') {
      if (N().N.st === 'ban' && !sin) { G.wrap(N().why(), 218, 150, 340, 16, '#ffffff', 21, 'center', 800); return; } G.outlined(ap ? '¿CÓMO TE LLAMAMOS?' : 'CORRE YA, SIN CUENTA', 218, 148, 26, G.COL.GOLD, 'center', 6); G.wrap(ap ? 'Elige un apodo. Es lo que verán los demás: no pongas tu nombre real.' : 'Tu marca se guarda aquí. Con tu cuenta, además sales en la clasificación.', 218, 180, 340, 17, '#ffffff', 23, 'center', 700);
      G.button(98, 242, 240, 54, ap ? 'PONER APODO' : 'ENTRAR CON MI CUENTA', 'blue', () => { root.Snd.click(); if (ap) G.Pena.apodo(); else if (root.AccountCloud && root.AccountCloud.open) root.AccountCloud.open(); }, 19); return; }
    conecta();
    const T = carga(cat, p), X = T.d; if (!X) { G.wrap(T.err || 'Cargando…', 218, 214, 340, 17, '#ffffff', 23, 'center', 800); return; } const l = D.tab ? X.amigos : X.filas;
    if (!l.length) { G.wrap(D.tab ? 'Ninguno de tus amigos ha corrido aquí todavía.' : 'Nadie ha corrido aquí todavía: ¡estrena la clasificación!', 218, 200, 340, 17, '#ffffff', 23, 'center', 700); return; }
    const pg = Math.max(1, Math.ceil(l.length / 5)); if (D.pag < 0) D.pag = Math.max(0, Math.floor(l.findIndex(o => o.yo) / 5)); D.pag = Math.min(D.pag, pg - 1); const crono = cat[1] === 'r';
    l.slice(D.pag * 5, D.pag * 5 + 5).forEach((o, i) => { const y = 100 + i * 41, n = D.tab ? D.pag * 5 + i + 1 : o.p; G.plate(20, y, 396, 37, { f: o.yo ? '#3a3a1c' : o.casa ? '#2a2050' : '#222d5a', d: '#141b3c', o: INK }, { sk: 4, sh: 2, lw: 2.4 });
      if (o.casa) G.textFit('CASA', 46, y + 24, 14, 46, '#c79bff', 'center', 900); else G.textFit(String(n), 46, y + 25, 17, 44, n < 4 ? G.COL.GOLD : '#9fd8ff', 'center', 900);
      G.Pena.nombre(o.name, 76, y + 25, 17, crono ? 140 : 210, o.yo ? G.COL.GOLD : '#ffffff'); G.text(valor(cat, o.k), crono ? 306 : 404, y + 25, 18, '#ffffff', 'right', 900); if (!o.yo && !o.casa && o.id && G.Pena.on) G.hit(20, y, crono ? 292 : 396, 37, () => G.Pena.ficha({ code: o.id, name: o.name })); if (crono && !o.yo) G.button(314, y + 1, 98, 35, 'RETAR', 'primary', () => reta(cat, p, o), 17); });
    if (pg > 1) { G.button(20, 308, 64, 38, '‹', D.pag ? 'blue' : 'off', () => { if (D.pag) D.pag--; }, 22); G.button(352, 308, 64, 38, '›', D.pag < pg - 1 ? 'blue' : 'off', () => { if (D.pag < pg - 1) D.pag++; }, 22); }
    G.textFit(D.tab ? '' : X.total ? `${X.total} en la clasificación` : 'CASA: fantasmas del juego', 218, 333, 15, 250, G.COL.MUTED, 'center', 800);
  }
  function derecha(c, cat, p, max) {
    const noche = cat === 'noche', id = noche ? G.Noche.hoyMoto(p).id : moto(p, D.lic), key = M().keyOf(id, 0), mt = root.MOTOMETA[key]; placa(432, 94, 194, 258);
    if (!noche) ['AM', 'A1', 'A2'].forEach((n, i) => G.button(440 + i * 60, 100, 56, 34, n, i > max ? 'off' : D.lic === i ? 'on' : 'ghost', () => { root.Snd.click(); if (i > max) G.toast('Sácate antes ese carnet', G.COL.MUTED); else { D.lic = i; D.pag = -1; } }, 16));
    if (mt) { const cab = D.modo === 'cab', e = cab ? 0.235 : 0.27; c.save(); c.beginPath(); c.rect(434, noche ? 98 : 137, 190, noche ? 110 : 72); c.clip(); G.Moto.drawBike(c, key, 529 - (mt.f[0] - mt.r[0]) * e / 2, cab ? 203 : noche ? 190 : 201, cab ? 0.3 : 0.03, e, { st: null, noRider: true, spin: G.clock * 3, pose: 0 }); c.restore(); }
    G.textFit(noche ? 'Una noche igual para todos' : D.modo === 'crono' ? G.Moto.K.CRONO[tr(p)].n : 'El caballito más largo en 60 s', 529, 222, 15, 178, '#9fd8ff', 'center', 900); G.textFit(M().fullName(id), 529, 239, 14, 178, '#ffffff', 'center', 800);
    const k = D.env[cat + '/' + p] ? D.env[cat + '/' + p].k : mejor(cat, p), es = estado(cat, p); if (k !== undefined) { G.outlined(valor(cat, k), 529, 268, 26, G.COL.GOLD, 'center', 6); G.textFit(es, 529, 285, 14, 178, D.mal[cat + '/' + p] ? G.COL.RED : '#ffffff', 'center', 800); } else G.textFit(es || (noche ? 'Hasta las 24:00' : quedan(p)), 529, 268, 16, 178, es ? G.COL.RED : G.COL.MUTED, 'center', 800);
    G.button(442, 294, 174, 50, 'CORRER', 'primary', () => { root.Snd.click(); if (noche) G.Noche.empieza('hoy'); else corre(D.modo, p, D.lic, null); }, 26);
  }
  function quedan(p) { const h = Math.max(1, Math.ceil(((((p + 1) * 7 - 3) * 24 + 6) * 36e5 - Date.now()) / 36e5)); return h > 47 ? `Quedan ${Math.round(h / 24)} días` : `Quedan ${h} h`; }
  // ---------- en carrera y al acabar ----------
  function hud(r) { const P = r.opt.pique, k = r.semK === undefined ? r.semK = mejor(P.tipo + ':' + P.lic, P.per) || 0 : r.semK; return k ? L('LA SEMANA') + ' · ' + valor(P.tipo, k) : L('LA SEMANA'); }
  function resultado(c, r, R, a) {
    const P = r.opt.pique, q = R.q || { k: null }, cat = P.tipo + ':' + P.lic, crono = P.tipo === 'crono', n = crono ? G.Graba.sucios(r) : 0, rv = r.opt.rival, gana = rv && q.k !== null && q.k < rv.k, dif = rv && q.k !== null ? G.fmt(Math.abs(q.k - rv.k) / 1000, 2) : '', es = q.k === null ? '' : q.sin ? 'Esta vez no se ha podido grabar' : q.rec || !q.ant ? estado(cat, P.per) : `Tu mejor marca: ${valor(cat, q.ant)}`;
    const B = { atras: () => { G.Resultado.nuevo(); G.Moto.fuera(); abre(P.tipo, P.lic); }, otra: () => { G.Resultado.nuevo(); corre(P.tipo, P.per === per(Date.now()) ? P.per : per(Date.now()), P.lic, P.per === per(Date.now()) ? rv : null); } }; if (q.k !== null && !yo() && root.AccountCloud && root.AccountCloud.open) B.sig = ['ENTRAR', () => root.AccountCloud.open()];
    G.Resultado.pinta(c, r, R, { a, title: q.k === null ? (crono ? 'NO LLEGASTE' : 'SIN CABALLITO') : gana ? '¡GANAS!' : q.rec ? '¡NUEVA MARCA!' : valor(cat, q.k), col: q.k === null ? G.COL.RED : gana || q.rec ? G.COL.GREEN : '#ffffff',
      razon: q.k === null ? (crono ? R.why === 'gripada' ? '¡GRIPADA!' : 'Llega a la meta para que cuente' : 'No levantaste la rueda ni 5 metros') : rv ? (gana ? `Le ganas a ${rv.name} por ${dif} s` : q.k === rv.k ? `Clavado: igual que ${rv.name}` : `${rv.name} te gana por ${dif} s`) : crono ? (n ? (n === 1 ? `${G.fmt((q.k - 1000) / 1000, 2)} s y +1 s por un fallo` : `${G.fmt((q.k - n * 1000) / 1000, 2)} s y +${n} s por ${n} fallos`) : `${valor(cat, q.k)} con todo limpio`) : `Tu caballito más largo: ${valor(cat, q.k)}`, falta: es ? [es] : null, botones: B });
  }
  function noche(q) { const e = q && D.env[q.cat + '/' + q.per]; return [e && e.p ? `PUESTO ${e.p} DE ${e.n}` : 'CLASIFICACIÓN', () => { G.Resultado.nuevo(); G.Moto.fuera(); abre('noche'); }]; } // botón del final de NOCHE DE HOY
  G.Semana = { on, vacia, per, tr, moto, pide, corre, fin, MOTO, D, apunta, envia, estado, abre, hud, resultado, noche, mejor, carga, valor, boton: (x, y, w, h, modo) => { if (on() && G.Net) G.button(x, y, w, h, 'LA SEMANA', 'blue', () => { root.Snd.click(); abre(modo, null); }, 17); } };
  if (root.setInterval) root.setInterval(() => { if (on() && G.Net && G.save && !(G.Moto && G.Moto.state && !G.Moto.state.res)) envia(); }, 20000); // lo pendiente sale solo cuando vuelve la conexión
})(typeof window !== 'undefined' ? window : globalThis);
