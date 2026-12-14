// v0.24: VIDA DE PILOTO · coches de segunda mano (comprar y vender), trabajos en conducción libre y tu piloto (cara y casco).
(function (root) {
  'use strict';
  const G = root.G, S = G.screens, W = 640, H = 360;
  const go = m => { G.mode = m; Snd.click(); };
  const ui = { tab: 'comprar', sel: null, sure: null };
  const today = () => Save.dayOf(Date.now()); // v0.74: día local
  const hash = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
  const rng = seed => () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  const SELLERS = [['Manolo', 'abuelo', '«Solo lo sacaba los domingos para ir a misa.»'], ['Yeray', 'novato', '«Corre que se mata, te lo juro.»'], ['Puri', 'rica', '«Me lo compré por el color, pero no me pega.»'],
    ['El Rata', 'rata', '«Ni un golpe. Bueno, uno. Pequeñito.»'], ['Toño', 'camionero', '«Motor de hierro. Esto no se rompe.»'], ['Vane', 'mecanica', '«Revisado por mí misma. Lo vendo porque me mudo.»'],
    ['Chema', 'desguace', '«Precio de amigo, pero sin factura.»'], ['Lucía', 'periodista', '«Kilómetros de autopista, que es lo que menos gasta.»']];
  const UPK = ['motor', 'turbo', 'gomas', 'caja'];
  const upValue = (id, up) => UPK.reduce((a, k) => { let v = 0; for (let l = 0; l < ((up || {})[k] || 0); l++) v += Cars.upPrice(id, k, l); return a + v; }, 0);
  const r50 = v => Math.max(0, Math.round(v / 50) * 50);

  // ---------- Segunda mano ----------
  function offers() {
    const st = G.save.usados && G.save.usados.day === today() ? G.save.usados : (G.save.usados = { day: today(), sold: {} });
    const r = rng(hash('usados:' + today())), ids = Object.keys(Cars.BODIES).filter(id => Cars.BODIES[id].price <= 120000 && !Cars.BODIES[id].stats.ev && !(G.Secretos && G.Secretos.SECRETS[id]));
    const list = [];
    for (let i = 0; i < 6; i++) {
      const id = ids[r() * ids.length | 0], b = Cars.BODIES[id], km = 15000 + Math.round(r() * 280) * 1000;
      const dmg = r() < 0.45 ? Math.round(5 + r() * 50) / 100 : 0, tuned = r() < 0.4, trucado = r() < 0.2;
      const up = tuned ? { motor: 1 + (r() * 3 | 0), turbo: r() < 0.5 ? 1 + (r() * 2 | 0) : 0, gomas: r() < 0.6 ? 1 + (r() * 2 | 0) : 0 } : {};
      const look = Cars.defaultCfg(id); if (r() < 0.55) look.paint = Cars.PAINTS[r() * Cars.PAINTS.length | 0];
      if (tuned && r() < 0.7) look.wheel = Object.keys(Cars.WHEELS)[r() * Object.keys(Cars.WHEELS).length | 0];
      const realDmg = trucado ? Math.max(0.45, dmg) : dmg, shownKm = trucado ? Math.round(km * 0.3 / 1000) * 1000 : km;
      // el precio se calcula con lo que se ve (por eso el trucado parece una ganga)
      const price = Math.max(400, r50(b.price * Math.max(0.25, 0.85 - shownKm / 650000 - (trucado ? 0 : dmg) * 0.4) + upValue(id, up) * 0.6));
      list.push({ i, id, km, shownKm, dmg: realDmg, shownDmg: trucado ? 0 : dmg, trucado, up, look, price, seller: SELLERS[r() * SELLERS.length | 0] });
    }
    return list;
  }
  function buy(o) {
    if (G.save.cars[o.id]) { G.toast('Ya tienes ese coche'); return; }
    if (!Save.spend(o.price)) { G.toast('Te falta dinero'); return; }
    const look = Object.assign({}, o.look, { dmg: o.dmg }), up = {}; for (const k in o.up) if (o.up[k]) up[k] = o.up[k];
    { const m = Math.min(0.9, (o.dmg || 0) * 0.7 + Math.min(0.15, o.km / 1500000) + (o.trucado ? 0.25 : 0)); if (m >= 0.03) up.mec = Math.round(m * 100) / 100; } // v0.33: motor gastado
    G.save.cars[o.id] = { look, up, km: o.km }; G.save.usados.sold[o.i] = 1; G.save.cur = o.id; Save.write(); Snd.cash();
    if (o.trucado) { Snd.fx('golpe', 0.5); G.toast('¡Te la han colado! Tenía ' + Math.round(o.km / 1000) + '.000 km y ' + Math.round(o.dmg * 100) + ' % de daños. El motor también está tocado: TALLER › REPARAR'); }
    else G.toast('¡' + Cars.fullName(o.id) + ' ya es tuyo!');
    G.Metas && G.Metas.ev('usado');
    if (G.entrega) G.entrega(o.id, 'usados'); // v0.38
  }
  // te lo compran por debajo de lo que lo vende la segunda mano (cuentan los km y los golpes): comprar y revender nunca da dinero
  const sellPrice = id => { const c = G.save.cars[id], b = Cars.BODIES[id], kmF = Math.max(0.25, 0.85 - (c.km || 0) / 650000); return r50(b.price * kmF * 0.6 * (1 - (c.look.dmg || 0) * 0.4) * (1 - (+c.up.mec || 0) * 0.3) + upValue(id, c.up) * 0.4); };
  function sell(id) {
    if (G.save.cars[id] && G.save.cars[id].cliente) { G.toast('Ese coche es de un cliente: entrégalo en CONTRATOS'); return; } // v0.32
    const ids = Object.keys(G.save.cars).filter(k => !G.save.cars[k].cliente); if (ids.length < 2) { G.toast('No puedes vender tu único coche'); return; }
    const p = sellPrice(id); delete G.save.cars[id];
    if (G.save.cur === id) G.save.cur = Object.keys(G.save.cars)[0];
    Save.earn(p); Save.write(); Snd.cash(); G.toast('Vendido por ' + G.money(p));
    if (root.AccountCloud && root.AccountCloud.flush) root.AccountCloud.flush(); // que no se junten varias ventas en un solo guardado
  }
  function mini(c, cfg, cx, gy, maxW) { const b = Cars.BODIES[cfg.body], P = Math.min(1.2, maxW / (b.L * Cars.K)); Cars.draw(c, cfg, cx + b.L * Cars.K * P / 2, gy, P, 0, {}); }
  function tabs(c) {
    [['comprar', 'COMPRAR'], ['vender', 'VENDER']].forEach(([k, t], i) => G.button(250 + i * 98, 8, 92, 26, t, ui.tab === k ? 'on' : 'ghost', () => { ui.tab = k; ui.sure = null; }, 12));
    if (G.Mercado) G.button(W - 134, 45, 124, 20, '🌐 JUGADORES', 'primary', () => go('mercado'), 10); // v0.57: mercado entre jugadores · v0.74: bajo la cabecera (tapaba el dinero)
  }
  S.usados = () => {
    const c = G.ctx; c.fillStyle = G.COL.BG; c.fillRect(0, 0, W, H);
    G.header('SEGUNDA MANO', () => go(G.backUsados || 'eventos')); tabs(c);
    if (ui.tab === 'vender') return vender(c);
    const L = offers(), sold = G.save.usados.sold;
    G.text('Ofertas de hoy (cambian cada día). Ojo: alguno esconde kilómetros y golpes.', 14, 60, 10.5, G.COL.MUTED, 'left', 700);
    L.forEach((o, i) => {
      const x = 10 + (i % 3) * 210, y = 68 + Math.floor(i / 3) * 142, w = 202, h = 136, b = Cars.BODIES[o.id], have = !!G.save.cars[o.id], gone = sold[o.i];
      G.rr(x, y, w, h, 12); c.fillStyle = '#101923'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#26364a'; c.stroke();
      const face = Scenes.img('cara_' + o.seller[1]); if (face) { c.save(); G.rr(x + 8, y + 8, 26, 26, 8); c.clip(); c.drawImage(face, x + 8, y + 8, 26, 26); c.restore(); }
      G.text(o.seller[0] + ' vende', x + 40, y + 19, 10, G.COL.MUTED, 'left', 700); G.text(Cars.fullName(o.id), x + 40, y + 32, 12, '#ffffff', 'left', 800, true);
      c.save(); if (gone) c.globalAlpha = 0.35; mini(c, Object.assign({}, o.look, { dmg: o.shownDmg }), x + w / 2, y + 86, 150); c.restore();
      G.wrap(o.seller[2], x + 8, y + 100, w - 16, 9, '#9fb2c6', 11);
      const tags = [Math.round(o.shownKm / 1000) + '.000 km', o.shownDmg ? Math.round(o.shownDmg * 100) + ' % golpes' : 'sin golpes', Object.keys(o.up).some(k => o.up[k]) ? 'preparado' : 'de serie'];
      G.text(tags.join(' · '), x + 8, y + 46, 9, o.shownDmg ? '#ffb3bd' : '#9fe8c4', 'left', 700);
      if (gone) { G.outlined('VENDIDO', x + w / 2, y + 74, 20, G.COL.RED, 'center'); return; }
      G.button(x + w - 96, y + h - 26, 88, 22, have ? 'YA LO TIENES' : G.money(o.price), have ? 'off' : G.save.money >= o.price ? 'green' : 'off', () => { if (!have) buy(o); }, 11);
      G.text(r50(b.price) > o.price ? 'nuevo ' + G.money(b.price) : '', x + 8, y + h - 10, 9, G.COL.MUTED, 'left', 700);
    });
  };
  function vender(c) {
    const ids = Object.keys(G.save.cars).filter(id => !G.save.cars[id].cliente).sort((a, b) => Cars.BODIES[b].price - Cars.BODIES[a].price);
    G.text('Te pagan la mitad del precio nuevo + parte de lo invertido. Los golpes bajan el precio.', 14, 60, 10.5, G.COL.MUTED, 'left', 700);
    ui.off = Math.max(0, Math.min(ui.off || 0, Math.max(0, ids.length - 6)));
    ids.slice(ui.off, ui.off + 6).forEach((id, i) => {
      const x = 10 + (i % 3) * 210, y = 68 + Math.floor(i / 3) * 132, w = 202, h = 126, car = G.save.cars[id], p = sellPrice(id), cur = G.save.cur === id;
      G.rr(x, y, w, h, 12); c.fillStyle = cur ? '#172433' : '#101923'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = cur ? G.COL.ORANGE : '#26364a'; c.stroke();
      G.text(Cars.fullName(id), x + 10, y + 20, 12, '#ffffff', 'left', 800, true); G.text(cur ? 'EL QUE LLEVAS' : Cars.power(id, car.up) + ' CV', x + w - 10, y + 20, 9.5, cur ? G.COL.ORANGE : G.COL.MUTED, 'right', 800);
      mini(c, car.look, x + w / 2, y + 82, 150);
      const s = ui.sure === id;
      G.button(x + 10, y + h - 30, w - 20, 24, s ? '¿SEGURO? ' + G.money(p) : 'VENDER · ' + G.money(p), s ? 'primary' : 'ghost', () => { if (s) { sell(id); ui.sure = null; } else ui.sure = id; }, 11);
    });
    if (ids.length > 6) { G.button(10, 334, 80, 22, '‹', 'ghost', () => { ui.off -= 6; }, 14); G.button(550, 334, 80, 22, '›', 'ghost', () => { ui.off += 6; }, 14); G.text((ui.off / 6 + 1 | 0) + ' / ' + Math.ceil(ids.length / 6), W / 2, 350, 11, G.COL.MUTED, 'center', 700); }
  }

  // ---------- Trabajos (en conducción libre: ver opts.job en js/libre.js) ----------
  const JOBS = [
    { k: 'reparto', n: 'REPARTO URGENTE', icon: '📦', col: '#ffd36b', dist: 2200, time: 95, pay: 3500, txt: 'Lleva el paquete a 2,2 km antes de que acabe el tiempo. Cada golpe descuenta un 15 %.' },
    { k: 'taxi', n: 'TAXI', icon: '🚕', col: '#7fe8ff', dist: 2600, time: 160, pay: 4200, txt: 'Lleva al pasajero 2,6 km. Si pasas de 140 km/h o chocas, se queja y baja la propina.' },
    { k: 'traslado', n: 'TRASLADO SIN UN RASGUÑO', icon: '🛡', col: '#6dffa8', dist: 1800, time: 120, pay: 6000, txt: 'Lleva el coche de un cliente 1,8 km. Un solo golpe y no cobras.' },
  ];
  S.trabajos = () => {
    const c = G.ctx; c.fillStyle = G.COL.BG; c.fillRect(0, 0, W, H);
    G.header('TRABAJOS', () => go('eventos'));
    G.text('Gana dinero conduciendo por la ciudad con tu coche. Puedes repetirlos las veces que quieras.', 14, 62, 11.5, G.COL.MUTED, 'left', 700);
    const done = G.save.jobs || {};
    JOBS.forEach((j, i) => {
      const x = 14, y = 76 + i * 92, w = 612, h = 84;
      G.rr(x, y, w, h, 14); c.fillStyle = '#101923'; c.fill(); c.lineWidth = 2; c.strokeStyle = j.col; c.stroke(); c.fillStyle = j.col; G.rr(x, y, 6, h, 3); c.fill();
      G.text(j.icon, x + 38, y + 52, 30, j.col, 'center', 900);
      G.text(j.n, x + 70, y + 28, 17, '#ffffff', 'left', 900, true);
      G.wrap(j.txt, x + 70, y + 48, 360, 11, G.COL.INK, 14);
      G.text('Hasta ' + G.money(j.pay) + ' · ' + j.time + ' s · hechos: ' + (done[j.k] || 0), x + 440, y + 30, 11, G.COL.GOLD, 'left', 800);
      G.button(x + 470, y + 42, 128, 30, 'EMPEZAR', 'primary', () => { Snd.click(); G.Libre.start(j.k === 'taxi' ? 'ciudad' : Scenes.ids[Math.random() * Scenes.ids.length | 0], { job: Object.assign({}, j) }); }, 14);
    });
  };
  // al acabar un trabajo (lo llama js/libre.js)
  function jobDone(k) { G.save.jobs = G.save.jobs || {}; G.save.jobs[k] = (G.save.jobs[k] || 0) + 1; G.Metas && G.Metas.ev('trabajo'); Save.write(); }

  // ---------- Tu piloto ----------
  const FACES = ['piloto', 'novato', 'drifter', 'gemela', 'chispa', 'mecanica', 'rica', 'dj', 'hacker', 'periodista', 'reinajoven', 'rubio', 'kato', 'lupe', 'nova', 'nils', 'vidal', 'camionero', 'abuelo', 'maton', 'desguace', 'sombra', 'rata', 'toro', 'reina'];
  const HELMETS = ['#ff7a2f', '#e63946', '#ffc53d', '#1fbf75', '#3d8bff', '#8f4dff', '#f4f4f4', '#1b1e23'];
  const pilot = () => { const p = G.save.piloto || (G.save.piloto = { face: 'piloto', casco: '#ff7a2f' }); if (!FACES.includes(p.face)) p.face = 'piloto'; return p; };
  function drawPilot(c, x, y, s, p) { // cara con un aro del color del casco
    p = p || pilot(); const im = Scenes.img('cara_' + (FACES.includes(p.face) ? p.face : 'piloto'));
    c.save(); c.beginPath(); c.arc(x, y, s / 2 + 3, 0, 7); c.fillStyle = /^#[0-9a-f]{6}$/i.test(p.casco || '') ? p.casco : '#ff7a2f'; c.fill();
    c.beginPath(); c.arc(x, y, s / 2, 0, 7); c.clip(); c.fillStyle = '#0b1620'; c.fillRect(x - s / 2, y - s / 2, s, s);
    if (im) c.drawImage(im, x - s / 2, y - s / 2, s, s); c.restore();
  }
  function pilotPanel(c, x, y) { // en AJUSTES
    const p = pilot(), i = FACES.indexOf(p.face);
    G.text('Tu piloto', x, y, 14, '#ffffff', 'left', 800);
    drawPilot(c, x + 150, y + 52, 64, p);
    G.button(x + 92, y + 34, 26, 36, '‹', 'ghost', () => { p.face = FACES[(i - 1 + FACES.length) % FACES.length]; Save.write(); }, 18);
    G.button(x + 182, y + 34, 26, 36, '›', 'ghost', () => { p.face = FACES[(i + 1) % FACES.length]; Save.write(); }, 18);
    G.text('Casco', x, y + 104, 11, G.COL.MUTED, 'left', 700);
    HELMETS.forEach((col, k) => { const bx = x + 44 + k * 30; G.rr(bx, y + 92, 24, 18, 6); c.fillStyle = col; c.fill(); if (p.casco === col) { c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); } G.hit(bx, y + 90, 26, 22, () => { p.casco = col; Save.write(); }); });
    G.text('Sale en la foto de llegada y en AMIGOS.', x, y + 126, 10, G.COL.MUTED, 'left', 600);
  }
  G.Vida = { offers, buy, sell, sellPrice, JOBS, jobDone, pilot, drawPilot, pilotPanel, FACES };
})(window);
