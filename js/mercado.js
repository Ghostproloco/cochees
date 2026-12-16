// v0.57: MERCADO ENTRE JUGADORES. Pones a la venta un coche tuyo (sale de tu garaje) y otro jugador lo compra con su dinero.
// El servidor (api.legendcourt.com, /rr/mercado) guarda los anuncios y, al venderse, te manda el dinero como regalo (−5 %).
// Nada se pierde si se corta la red: el coche o el dinero quedan «en el aire» (save.mventa / save.mcompra) y se arreglan
// la próxima vez que abres el mercado, según lo que diga el servidor.
(function (root) {
  'use strict';
  const G = root.G, S = G.screens, W = 640, H = 360;
  const go = m => { G.mode = m; Snd.click(); };
  const M = { d: null, at: 0, busy: false, tab: 'comprar', page: 0, sel: 0, price: 0, priceFor: '', sure: null, err: '' };
  const r50 = v => Math.max(0, Math.round(v / 50) * 50);
  const clean = t => String(t || '').replace(/[^\p{L}\p{N} _.\-]/gu, '').trim().slice(0, 16);
  const UPK = Object.keys(Cars.UPGRADES);
  const upValue = (id, up) => UPK.reduce((a, k) => { let v = 0; for (let l = 0; l < ((up || {})[k] || 0); l++) v += Cars.upPrice(id, k, l); return a + v; }, 0);
  const value = (id, up) => Cars.BODIES[id].price + upValue(id, up);
  const secret = id => G.Secretos && G.Secretos.SECRETS && G.Secretos.SECRETS[id];
  // coche que llega del servidor: solo modelos que existen, aspecto con los tipos de siempre y mejoras dentro de sus límites
  function safeCar(o) {
    if (!o || !Cars.BODIES[o.body]) return null;
    const def = Cars.defaultCfg(o.body), look = Object.assign({}, def), L = o.look && typeof o.look === 'object' ? o.look : {};
    for (const k of Object.keys(L).slice(0, 40)) { const v = L[k], d = def[k];
      if (!/^[A-Za-z]{1,16}$/.test(k) || k === 'body' || (typeof v !== 'string' && typeof v !== 'number' && typeof v !== 'boolean')) continue;
      if (typeof v === 'string' && v.length > 24) continue; if (d !== undefined && typeof d !== typeof v) continue;
      if (typeof d === 'string' && d[0] === '#' && !/^#[0-9a-f]{6}$/i.test(v)) continue; look[k] = v; }
    look.body = o.body;
    const up = {}, U = o.up && typeof o.up === 'object' ? o.up : {};
    for (const k of UPK) if (U[k] !== undefined) up[k] = Math.max(0, Math.min(Cars.UPGRADES[k].max, U[k] | 0));
    if (Cars.ENGINES[U.engine]) up.engine = U.engine; if (Cars.EXHAUSTS[U.exhaust]) up.exhaust = U.exhaust;
    return { look, up };
  }
  function giveCar(body, car) { if (!G.save.cars[body]) { G.save.cars[body] = car; G.Metas && G.Metas.ev && G.Metas.ev('coche'); } }
  // arregla compras y ventas que se quedaron a medias (red cortada)
  function reconcile(d) {
    const C = G.save.mcompra, V = G.save.mventa;
    if (C) {
      const got = d.compras.find(x => x.id === C.id);
      if (got) { const car = safeCar(got); if (car) giveCar(got.body, car); G.toast('🛒 Compra completada: ' + Cars.fullName(got.body), G.COL.GREEN); }
      else { G.save.money += C.price; G.toast('La compra no se hizo: te devolvemos ' + G.money(C.price), '#ffb347'); }
      G.save.mcompra = null; Save.write();
    }
    if (V) {
      const listed = d.mine.concat(d.sold).some(x => x.body === V.body && x.at >= V.at - 120000);
      if (!listed) { giveCar(V.body, V.car); G.toast('El anuncio no se publicó: el ' + Cars.fullName(V.body) + ' vuelve a tu garaje', '#ffb347'); }
      G.save.mventa = null; Save.write();
    }
  }
  function load(force) {
    if (M.busy || (!force && Date.now() - M.at < 20000)) return;
    M.busy = true; M.at = Date.now();
    G.Net.api('/rr/mercado').then(d => { M.busy = false; M.d = d; M.err = ''; reconcile(d); }, e => { M.busy = false; M.err = e.message; });
  }
  const fail = (e, undo) => { M.busy = false; if (e && e.status) { undo(); G.toast(e.message, G.COL.RED); } else G.toast('Sin conexión: se arreglará al volver a abrir el mercado', '#ffb347'); load(true); };
  function buy(o) {
    const price = o.price;
    if (M.busy || G.save.cars[o.body] || G.save.mcompra) return;
    if (!Save.spend(price)) { G.toast('Te falta dinero', G.COL.RED); return; }
    G.save.mcompra = { id: o.id, price, body: o.body }; Save.write(); M.busy = true; G.toast('⏳ Guardando y comprobando en la nube…', '#9fd8ff');
    G.Net.guardar().then(() => G.Net.api('/rr/mercado/comprar', { id: o.id })).then(r => {
      M.busy = false; const car = safeCar(r.car); if (car) giveCar(r.car.body, car);
      G.save.mcompra = null; Save.write(); Snd.cash && Snd.cash(); G.toast('🛒 ¡El ' + Cars.fullName(o.body) + ' ya es tuyo!', G.COL.GREEN); load(true);
    }, e => fail(e, () => { G.save.money += price; G.save.mcompra = null; Save.write(); }));
  }
  function sell(id, price) {
    const ids = Object.keys(G.save.cars).filter(k => k !== id);
    if (M.busy || !ids.length || G.save.mventa) return;
    const car = JSON.parse(JSON.stringify(G.save.cars[id]));
    G.save.mventa = { body: id, car, price, at: Date.now() };
    delete G.save.cars[id]; if (G.save.cur === id) G.save.cur = ids.find(k => !G.save.cars[k].cliente) || ids[0];
    Save.write(); M.busy = true; G.toast('⏳ Guardando y comprobando en la nube…', '#9fd8ff');
    G.Net.guardar().then(() => G.Net.api('/rr/mercado/vender', { body: id, car: { look: car.look, up: car.up }, price })).then(() => {
      M.busy = false; G.save.mventa = null; Save.write(); G.toast('📢 Tu ' + Cars.fullName(id) + ' está a la venta', G.COL.GREEN); M.tab = 'mios'; load(true);
    }, e => fail(e, () => { giveCar(id, car); G.save.mventa = null; Save.write(); }));
  }
  function retirar(o) {
    if (M.busy) return;
    if (G.save.cars[o.body]) { G.toast('Ya tienes un ' + Cars.fullName(o.body) + ': véndelo antes de recuperar este', G.COL.RED); return; }
    M.busy = true;
    G.Net.api('/rr/mercado/retirar', { id: o.id }).then(r => {
      M.busy = false; const car = safeCar(r.car); if (car) giveCar(o.body, car); Save.write(); G.toast('El ' + Cars.fullName(o.body) + ' vuelve a tu garaje', G.COL.GREEN); load(true);
    }, e => { M.busy = false; G.toast(e.message, G.COL.RED); load(true); });
  }
  function mini(c, cfg, cx, gy, maxW) { const b = Cars.BODIES[cfg.body], P = Math.min(1.2, maxW / (b.L * Cars.K)); Cars.draw(c, cfg, cx + b.L * Cars.K * P / 2, gy, P, 0, {}); }
  function card(c, x, y, w, h, o, foot) {
    const car = safeCar(o); if (!car) return null;
    G.rr(x, y, w, h, 12); c.fillStyle = '#101923'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#26364a'; c.stroke();
    G.text(Cars.fullName(o.body), x + 10, y + 19, 12, '#ffffff', 'left', 800, true);
    G.text(foot, x + 10, y + 33, 9.5, G.COL.MUTED, 'left', 700);
    mini(c, car.look, x + w / 2, y + 88, 150);
    const ups = UPK.filter(k => car.up[k]).length;
    G.text(Cars.power(o.body, car.up) + ' CV · ¼ ~' + G.fmt(Cars.estimate(o.body, car.up), 2) + ' s' + (ups ? ' · preparado' : ''), x + 10, y + h - 34, 9, '#9fe8c4', 'left', 700);
    return car;
  }
  function tabs() {
    [['comprar', 'COMPRAR'], ['vender', 'VENDER'], ['mios', 'MIS ANUNCIOS']].forEach(([k, t], i) => G.button(184 + i * 100, 8, 96, 26, t, M.tab === k ? 'on' : 'ghost', () => { M.tab = k; M.sure = null; M.page = 0; Snd.click(); }, 11));
  }
  S.mercado = () => {
    const c = G.ctx; c.fillStyle = G.COL.BG; c.fillRect(0, 0, W, H);
    G.header('MERCADO', () => go('usados'));
    if (G.Net && G.Net.gate(c, W, H)) return;
    tabs(); G.moneyBadge(W - 10, 8); load();
    const D = M.d; if (!D) { G.text(M.err || 'Cargando…', W / 2, 180, 13, M.err ? G.COL.RED : G.COL.MUTED, 'center', 700); return; }
    if (M.tab === 'vender') return vender(c, D);
    if (M.tab === 'mios') return mios(c, D);
    G.text('Coches que venden otros jugadores. Tu dinero va al vendedor (el juego se queda un ' + Math.round(D.fee * 100) + ' %).', 14, 56, 10.5, G.COL.MUTED, 'left', 700);
    const L = D.list.filter(o => Cars.BODIES[o.body]), pages = Math.max(1, Math.ceil(L.length / 6)); M.page = Math.max(0, Math.min(pages - 1, M.page));
    if (!L.length) G.wrap('Ahora mismo no hay coches a la venta. Vuelve más tarde o pon tú el primero en VENDER.', 60, 170, 520, 13, G.COL.INK, 18);
    L.slice(M.page * 6, M.page * 6 + 6).forEach((o, i) => {
      const x = 10 + (i % 3) * 210, y = 64 + Math.floor(i / 3) * 136, w = 202, h = 130;
      if (!card(c, x, y, w, h, o, 'Vende ' + clean(o.seller))) return;
      const have = !!G.save.cars[o.body], lock = secret(o.body) && G.Secretos.locked(o.body), can = !have && !lock && G.save.money >= o.price && !M.busy, s = M.sure === o.id;
      G.button(x + 8, y + h - 28, w - 16, 22, have ? 'YA LO TIENES' : lock ? '🔒 SECRETO' : s ? '¿SEGURO? ' + G.money(o.price) : 'COMPRAR · ' + G.money(o.price), can ? (s ? 'primary' : 'green') : 'off', () => {
        if (!can) { if (!have && !lock && G.save.money < o.price) G.toast('Te falta dinero', G.COL.RED); return; }
        if (!s) { M.sure = o.id; Snd.click(); return; } M.sure = null; buy(o);
      }, 10.5);
    });
    if (pages > 1) { G.button(10, 336, 70, 20, '‹', M.page ? 'ghost' : 'off', () => { if (M.page) M.page--; }, 13); G.button(560, 336, 70, 20, '›', M.page < pages - 1 ? 'ghost' : 'off', () => { if (M.page < pages - 1) M.page++; }, 13); G.text((M.page + 1) + ' / ' + pages, W / 2, 350, 10, G.COL.MUTED, 'center', 700); }
  };
  function vender(c, D) {
    const ids = Object.keys(G.save.cars).filter(id => !G.save.cars[id].cliente && !secret(id) && Cars.BODIES[id]).sort((a, b) => Cars.BODIES[b].price - Cars.BODIES[a].price);
    if (Object.keys(G.save.cars).length < 2 || !ids.length) { G.wrap('Necesitas al menos 2 coches para vender uno (no se venden los de clientes ni los secretos).', 60, 170, 520, 13, G.COL.INK, 18); return; }
    M.sel = (M.sel + ids.length) % ids.length;
    const id = ids[M.sel], car = G.save.cars[id], val = value(id, car.up), lo = Math.max(D.min, r50(val * 0.3)), hi = Math.min(D.max, r50(val * 1.5));
    if (M.priceFor !== id) { M.priceFor = id; M.price = Math.max(lo, Math.min(hi, r50(val * 0.8))); M.sure = null; }
    M.price = Math.max(lo, Math.min(hi, M.price));
    G.panel(12, 44, 616, 306, 0.92);
    G.button(20, 140, 30, 60, '‹', 'ghost', () => { M.sel--; Snd.click(); }, 20); G.button(286, 140, 30, 60, '›', 'ghost', () => { M.sel++; Snd.click(); }, 20);
    G.text(Cars.fullName(id), 168, 72, 14, '#ffffff', 'center', 900, true);
    G.text((M.sel + 1) + ' de ' + ids.length + (G.save.cur === id ? ' · el que llevas' : ''), 168, 90, 10, G.COL.MUTED, 'center', 700);
    mini(c, car.look, 168, 206, 220);
    G.text(Cars.power(id, car.up) + ' CV · ¼ ~' + G.fmt(Cars.estimate(id, car.up), 2) + ' s', 168, 232, 11, G.COL.INK, 'center', 700);
    G.text('Vale unos ' + G.money(val) + ' (nuevo + mejoras)', 168, 250, 10.5, G.COL.GOLD, 'center', 800);
    G.wrap('Se vende con su pintura, sus mejoras, motor y escape. Las piezas sueltas y los reglajes no viajan.', 30, 272, 280, 9.5, G.COL.MUTED, 13);
    G.text('PRECIO', 474, 76, 11, G.COL.MUTED, 'center', 900);
    G.outlined(G.money(M.price), 474, 112, 28, G.COL.GOLD, 'center', 4);
    [['−10 %', -0.1], ['−1.000', -1000], ['+1.000', 1000], ['+10 %', 0.1]].forEach(([t, k], i) => G.button(340 + i * 68, 128, 64, 26, t, 'ghost', () => { M.price = r50(Math.abs(k) < 1 ? M.price * (1 + k) : M.price + k); M.sure = null; Snd.click(); }, 11));
    G.text('Entre ' + G.money(lo) + ' y ' + G.money(hi), 474, 174, 10, G.COL.MUTED, 'center', 700);
    G.text('Recibirás ' + G.money(Math.round(M.price * (1 - D.fee))) + ' (−' + Math.round(D.fee * 100) + ' %) cuando alguien lo compre', 474, 194, 10.5, '#9fe8c4', 'center', 800);
    G.wrap('El coche sale de tu garaje mientras está a la venta (' + D.days + ' días). Puedes retirarlo cuando quieras si nadie lo ha comprado.', 346, 214, 256, 9.5, G.COL.MUTED, 13);
    const s = M.sure === 'v:' + id;
    G.button(346, 276, 256, 44, s ? '¿SEGURO? TOCA OTRA VEZ' : '📢 PONER A LA VENTA', M.busy ? 'off' : s ? 'green' : 'primary', () => { if (M.busy) return; if (!s) { M.sure = 'v:' + id; Snd.click(); return; } M.sure = null; sell(id, M.price); }, s ? 13 : 15);
  }
  function mios(c, D) {
    G.text('Tus coches a la venta (máximo 5). Cuando se vende, el dinero te llega solo como regalo.', 14, 56, 10.5, G.COL.MUTED, 'left', 700);
    if (!D.mine.length) G.text('No tienes nada a la venta.', W / 2, 120, 13, G.COL.INK, 'center', 700);
    D.mine.filter(o => Cars.BODIES[o.body]).slice(0, 5).forEach((o, i) => {
      const x = 10 + (i % 3) * 210, y = 64 + Math.floor(i / 3) * 136, w = 202, h = 130;
      if (!card(c, x, y, w, h, o, o.expired ? 'CADUCADO · nadie lo compró' : 'A la venta · ' + G.money(o.price))) return;
      G.button(x + 8, y + h - 28, w - 16, 22, 'RETIRAR (vuelve al garaje)', M.busy ? 'off' : 'ghost', () => retirar(o), 10.5);
    });
    if (D.sold.length) G.text('Vendidos: ' + D.sold.slice(0, 4).map(o => (Cars.BODIES[o.body] ? Cars.BODIES[o.body].name : o.body) + ' ' + G.money(o.price)).join(' · '), 14, 350, 10, '#9fe8c4', 'left', 700);
  }
  G.Mercado = { M, load, reconcile, safeCar, buy, sell };
})(window);
