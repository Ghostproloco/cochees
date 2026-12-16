// v0.32: CONTRATOS DEL TALLER (idea de la lista de ChatGPT). Un cliente te deja su coche y te pide algo concreto
// («quiero 260 CV», «que haga el ¼ en menos de 13 s», «píntamelo de rojo», «llantas nuevas»). El coche entra en tu garaje
// marcado como DE CLIENTE: lo preparas en el taller (las piezas las pagas tú) y al ENTREGARLO cobras el encargo, que deja
// beneficio. Tres ofertas al día (iguales para todos), uno a la vez, 3 días de plazo. Los coches de clientes no se venden,
// no se apuestan y no cuentan en el álbum.
(function (root) {
  'use strict';
  const G = root.G, S = G.screens, W = 640, H = 360;
  const go = m => { G.mode = m; Snd.click(); };
  const day = () => Math.floor(Date.now() / 864e5);
  const hash = s => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
  const rng = seed => () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const CLIENTS = [['Valeria', 'rica'], ['Paco', 'camionero'], ['Don Ramón', 'abuelo'], ['Marta', 'periodista'], ['DJ Voltio', 'dj'], ['Dani', 'novato'], ['Rosa', 'mecanica'], ['Pixel', 'hacker'], ['Bulldog', 'maton'], ['Tomás', 'desguace']];
  const PAINTS = [['#d62828', 'rojo'], ['#111318', 'negro'], ['#f2efe8', 'blanco'], ['#2a3fbf', 'azul'], ['#ffc53d', 'amarillo'], ['#1f8a5a', 'verde'], ['#ff7a2f', 'naranja'], ['#8a8f99', 'gris']];
  const LINES = {
    cv: ['Lo quiero para subir puertos con alegría.', 'Mi cuñado dice que el suyo corre más. Eso se acaba hoy.', 'Que se note cuando piso.'],
    et: ['El sábado tengo carrera en el polígono.', 'Me han retado en la gasolinera. No puedo perder.', 'Quiero bajar mi récord.'],
    paint: ['Y el color… no lo aguanto más.', 'Mi pareja quiere otro color.', 'Que brille.'],
    wheel: ['Unas llantas bonitas, por favor.', 'Las llantas de serie me dan pena.'],
  };
  const UPS = ['motor', 'turbo', 'caja', 'gomas', 'peso', 'nitro'];
  const fmtEt = t => G.fmt ? G.fmt(t, 2) : t.toFixed(2);
  const isClient = id => !!(G.save.cars[id] && G.save.cars[id].cliente);

  // las ofertas del día: se calculan con una semilla de la fecha; el objetivo sale de unas mejoras posibles de verdad
  function offers() {
    const d = day(), r = rng(hash('contratos:' + d));
    const ids = Object.keys(Cars.BODIES).filter(id => { const b = Cars.BODIES[id]; return b.price >= 4000 && b.price <= 140000 && !(G.Secretos && G.Secretos.SECRETS[id]); });
    const out = [];
    for (let k = 0; k < 3 && ids.length; k++) {
      const body = ids.splice(Math.floor(r() * ids.length), 1)[0];
      const steps = 3 + Math.floor(r() * 6), up = {}; let cost = 0;
      for (let i = 0; i < steps; i++) {
        const opts = UPS.filter(u => (up[u] || 0) < Cars.UPGRADES[u].max); if (!opts.length) break;
        const u = opts[Math.floor(r() * opts.length)], lv = up[u] || 0; cost += Cars.upPrice(body, u, lv); up[u] = lv + 1;
      }
      const kinds = [], cv = Cars.power(body, up), et = Cars.estimate(body, up), cv0 = Cars.power(body, {});
      if (cv > cv0 + 8 && r() < 0.6) kinds.push({ k: 'cv', v: Math.floor(cv * 0.98 / 5) * 5 });
      if (!kinds.length || r() < 0.5) kinds.push({ k: 'et', v: Math.ceil((et + 0.08) * 20) / 20 });
      if (r() < 0.45) { const p = PAINTS[Math.floor(r() * PAINTS.length)]; kinds.push({ k: 'paint', v: p[0], n: p[1] }); cost += 1500; }
      else if (r() < 0.3) { kinds.push({ k: 'wheel' }); cost += 2500; }
      let ci = Math.floor(r() * CLIENTS.length); while (out.some(o => o.name === CLIENTS[ci][0])) ci = (ci + 1) % CLIENTS.length;
      const [name, face] = CLIENTS[ci];
      const pay = Math.round((cost * 1.45 + 3000 + Cars.BODIES[body].price * 0.04) / 100) * 100;
      const startPaint = PAINTS[Math.floor(r() * PAINTS.length)][0];
      const sayP = kinds.map(q => LINES[q.k][Math.floor(r() * LINES[q.k].length)]), say = sayP.join(' '); // v0.87: frases sueltas para traducirlas
      out.push({ id: d + ':' + k, body, name, face: 'cara_' + face, reqs: kinds, pay, gems: 2 + Math.floor(r() * 3), paint: startPaint, say, sayP });
    }
    return out;
  }
  // ¿cumple cada requisito el coche tal como está ahora?
  function check(body, reqs) {
    const car = G.save.cars[body]; if (!car) return reqs.map(() => false);
    const up = car.up || {}, look = car.look || {}, def = Cars.defaultCfg(body);
    return reqs.map(q => q.k === 'cv' ? Cars.power(body, up) >= q.v : q.k === 'et' ? Cars.estimate(body, up) <= q.v
      : q.k === 'paint' ? String(look.paint || '').toLowerCase() === q.v.toLowerCase() : q.k === 'wheel' ? (look.wheel || def.wheel) !== def.wheel : false);
  }
  const reqText = q => q.k === 'cv' ? 'Al menos ' + q.v + ' CV' : q.k === 'et' ? '¼ de milla en ' + fmtEt(q.v) + ' s o menos' : q.k === 'paint' ? 'Pintura ' + q.n : 'Llantas que no sean las de serie';
  const reqNow = (body, q) => { const car = G.save.cars[body], up = (car && car.up) || {}; return q.k === 'cv' ? Cars.power(body, up) + ' CV' : q.k === 'et' ? fmtEt(Cars.estimate(body, up)) + ' s' : ''; };
  function active() {
    const c = G.save.contrato; if (!c) return null;
    if (!G.save.cars[c.body] || !G.save.cars[c.body].cliente) { G.save.contrato = null; return null; }
    return c;
  }
  function removeCar(body) {
    delete G.save.cars[body];
    if (G.save.cur === body || !G.save.cars[G.save.cur]) G.save.cur = Object.keys(G.save.cars)[0];
    G.save.contrato = null;
  }
  // caducado: el cliente se lleva su coche sin pagar (lo que hayas puesto se queda en su coche)
  function expire() {
    const c = active(); if (!c || Date.now() < c.until) return;
    removeCar(c.body); Save.write(); G.toast('⌛ ' + c.name + ' se ha llevado su coche: se acabó el plazo', G.COL.RED);
  }
  function accept(o) {
    if (active()) { G.toast('Termina primero el encargo que tienes', G.COL.RED); return; }
    if (G.save.cars[o.body]) { G.toast('Ya tienes un ' + Cars.fullName(o.body) + ': no cabe otro igual', G.COL.RED); return; }
    const C = G.save.cont = G.save.cont || { done: {}, n: 0 };
    if (C.done[o.id]) return;
    C.done[o.id] = 1;
    G.save.cars[o.body] = { look: Object.assign(Cars.defaultCfg(o.body), { paint: o.paint }), up: {}, cliente: 1 };
    G.save.contrato = { id: o.id, body: o.body, name: o.name, face: o.face, reqs: o.reqs, pay: o.pay, gems: o.gems, until: Date.now() + 3 * 864e5, prev: G.save.cur };
    G.save.cur = o.body; Save.write(); Snd.fx('persiana', 0.6) || Snd.click();
    G.toast('🔧 El ' + Cars.fullName(o.body) + ' de ' + o.name + ' ya está en tu taller', G.COL.GREEN);
  }
  function deliver() {
    const c = active(); if (!c) return;
    if (!check(c.body, c.reqs).every(Boolean)) { G.toast('Todavía no cumple lo que pide ' + c.name, G.COL.RED); return; }
    const prev = c.prev; removeCar(c.body); if (prev && G.save.cars[prev]) G.save.cur = prev;
    Save.earn(c.pay); Save.gemsEarn(c.gems);
    const C = G.save.cont = G.save.cont || { done: {}, n: 0 }; C.n = (C.n || 0) + 1;
    G.Metas && G.Metas.ev('trabajo'); G.Metas && G.Metas.ev('contrato');
    Save.write(); Snd.fx('fanfarria', 0.7) || Snd.cash();
    G.toast('✅ ¡' + c.name + ' está encantado! +' + G.money(c.pay) + ' y +' + c.gems + ' ♦', '#ffd36b');
  }
  function giveBack() {
    const c = active(); if (!c) return;
    const prev = c.prev; removeCar(c.body); if (prev && G.save.cars[prev]) G.save.cur = prev; Save.write();
    G.toast('Has devuelto el coche de ' + c.name + ' sin hacer el trabajo', G.COL.MUTED);
  }

  function face(c, img, x, y, r) {
    c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip(); c.fillStyle = '#1c2632'; c.fillRect(x - r, y - r, r * 2, r * 2);
    const im = Scenes.img(img); if (im) c.drawImage(im, x - r, y - r, r * 2, r * 2); c.restore();
    c.lineWidth = 2; c.strokeStyle = G.COL.ORANGE; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
  }
  function carAt(c, body, look, x, y, maxW) { const b = Cars.BODIES[body], P = Math.min(0.9, maxW / (b.L * Cars.K)); try { Cars.draw(c, Object.assign(Cars.defaultCfg(body), look || {}, { body }), x + b.L * Cars.K * P / 2, y, P, 0, {}); } catch (e) {} }
  S.contratos = () => {
    const c = G.ctx; c.fillStyle = '#0d1219'; c.fillRect(0, 0, W, H);
    G.header('CONTRATOS DEL TALLER', () => go(G.backContratos || 'eventos')); G.moneyBadge(W - 10, 8);
    expire();
    const a = active();
    if (a) {
      const ok = check(a.body, a.reqs), all = ok.every(Boolean), left = Math.max(0, a.until - Date.now()), car = G.save.cars[a.body];
      G.panel(10, 48, 620, 300, 0.92);
      face(c, a.face, 50, 92, 28);
      G.text('Encargo de ' + a.name, 90, 82, 15, '#ffffff', 'left', 900, true);
      G.text(Cars.fullName(a.body) + ' · quedan ' + (left > 864e5 ? Math.ceil(left / 864e5) + ' días' : Math.ceil(left / 36e5) + ' h'), 90, 100, 10.5, G.COL.MUTED, 'left', 700);
      carAt(c, a.body, car.look, 470, 150, 250);
      a.reqs.forEach((q, i) => {
        const y = 128 + i * 34;
        G.rr(24, y, 300, 28, 7); c.fillStyle = ok[i] ? 'rgba(31,158,92,.22)' : 'rgba(255,255,255,.05)'; c.fill();
        G.text((ok[i] ? '✓ ' : '✗ ') + reqText(q), 34, y + 18, 11.5, ok[i] ? G.COL.GREEN : '#ffffff', 'left', 800);
        const now = reqNow(a.body, q); if (now) G.text('ahora ' + now, 316, y + 18, 9.5, G.COL.MUTED, 'right', 700);
      });
      G.text('Pago: ' + G.money(a.pay) + ' + ' + a.gems + ' ♦', 470, 196, 14, G.COL.GOLD, 'center', 900);
      G.wrap('Las piezas las pagas tú. Mejora el coche en el TALLER (motor, turbo, caja, gomas, peso, nitro), píntalo en ESTÉTICA y vuelve a entregarlo.', 340, 214, 270, 9.5, G.COL.INK, 13);
      G.button(24, 300, 170, 36, '🔧 IR AL TALLER', 'primary', () => { G.save.cur = a.body; G.backTo = 'contratos'; go('garage'); }, 13);
      G.button(204, 300, 200, 36, all ? '✅ ENTREGAR Y COBRAR' : 'AÚN NO CUMPLE', all ? 'green' : 'off', deliver, 13);
      G.button(414, 300, 200, 36, 'DEVOLVER SIN HACER', 'ghost', () => { if (ui.sure) { ui.sure = false; giveBack(); } else { ui.sure = true; setTimeout(() => { ui.sure = false; }, 2500); } }, 11);
      if (ui.sure) G.text('Toca otra vez para devolverlo', 514, 292, 9.5, G.COL.RED, 'center', 800);
      return;
    }
    const C = G.save.cont || { done: {}, n: 0 }, L = offers();
    G.text('Los clientes te dejan su coche: prepáralo como piden y cobra. Hechos: ' + (C.n || 0), W / 2, 62, 10.5, G.COL.INK, 'center', 700);
    L.forEach((o, i) => {
      const x = 10 + i * 210, y = 72, w = 200, h = 276, done = C.done && C.done[o.id], have = !!G.save.cars[o.body];
      G.rr(x, y, w, h, 12); c.fillStyle = 'rgba(20,28,38,.95)'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = done ? '#2a3442' : G.COL.ORANGE; c.stroke();
      face(c, o.face, x + 28, y + 28, 18);
      G.text(o.name, x + 54, y + 24, 12.5, '#ffffff', 'left', 900); G.text(Cars.fullName(o.body), x + 54, y + 39, 9.5, G.COL.MUTED, 'left', 700);
      carAt(c, o.body, { paint: o.paint }, x + w / 2, y + 112, 170);
      G.wrap('«' + (o.sayP ? o.sayP.map(G.L).join(' ') : G.L(o.say)) + '»', x + 12, y + 132, w - 24, 9, '#c9d6e3', 12, 'left', 600);
      o.reqs.forEach((q, j) => G.text('• ' + reqText(q), x + 12, y + 182 + j * 15, 10, '#ffffff', 'left', 800));
      G.text(G.money(o.pay) + ' + ' + o.gems + ' ♦', x + w / 2, y + 236, 14, G.COL.GOLD, 'center', 900);
      if (done) G.text('HECHO HOY', x + w / 2, y + 262, 11, G.COL.MUTED, 'center', 900);
      else G.button(x + 20, y + 244, w - 40, 26, have ? 'YA TIENES ESE COCHE' : 'ACEPTAR', have ? 'off' : 'green', () => { if (!have) accept(o); }, have ? 9.5 : 12);
    });
    G.text('Nuevos encargos mañana', W / 2, 356, 9, G.COL.MUTED, 'center', 700);
  };
  const ui = { sure: false };

  // los coches de clientes: no se venden, no se apuestan y no cuentan en el álbum
  const rosa = S.rosa;
  if (rosa) S.rosa = function () { if (isClient(G.save.cur)) { const c = G.ctx; c.fillStyle = G.COL.BG; c.fillRect(0, 0, W, H); G.header('POR LAS LLAVES', () => go('eventos')); G.text('No puedes apostar el coche de un cliente. Elige otro coche en tu garaje.', W / 2, 180, 13, '#ffffff', 'center', 800); return; } return rosa.apply(this, arguments); };
  // en el taller: aviso del encargo con acceso directo
  const garage = S.garage;
  S.garage = function () {
    expire();
    const r = garage.apply(this, arguments);
    const a = active();
    if (G.mode === 'garage' && a && a.body === G.save.cur) {
      const ok = check(a.body, a.reqs);
      G.button(W / 2 - 120, 48, 240, 22, '🔧 ENCARGO DE ' + a.name.toUpperCase() + ' · ' + ok.filter(Boolean).length + '/' + ok.length, ok.every(Boolean) ? 'green' : 'primary', () => { G.backContratos = 'garage'; go('contratos'); }, 10);
    }
    return r;
  };
  G.Contratos = { offers, accept, deliver, giveBack, active, check, isClient, expire };
})(window);
