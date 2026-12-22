// v0.38: TIENDA (diamantes, dinero, pack de inicio y VIP), rareza de los coches y ENTREGA del coche nuevo (la animación
// que sale cada vez que te compras uno). Pagos con dinero real: aún no hay app, así que en la web solo se enseñan los precios;
// en «modo prueba» (la cuenta administradora, que la decide el servidor, o el juego abierto en este ordenador) se simulan
// sin cobrar nada. Cuando haya app, Pagos.comprar pasará por Apple/Google y el servidor comprobará cada compra.
(function (root) {
  'use strict';
  const G = root.G, S = G.screens, W = 640, H = 360;
  const go = m => { G.mode = m; Snd.click(); };
  const eur = v => v.toFixed(2).replace('.', ',') + ' €';
  const hoy = () => Save.dayOf(Date.now()); // v0.74: día local

  // ---------- Productos ----------
  // Diamantes: 0,99 € ≈ 12 ♦; los paquetes grandes llevan más de regalo. La primera compra de cada uno (menos el mayor) va doble.
  const GEMAS = [
    { id: 'gemas1', n: 'Puñado', g: 12, p: 0.99 },
    { id: 'gemas2', n: 'Bolsa', g: 65, p: 4.99, extra: '+8 %' },
    { id: 'gemas3', n: 'Cofre', g: 140, p: 9.99, extra: '+17 %', tag: root.G.SOLO_MOTOS ? '' : 'MÁS VENDIDO' },
    { id: 'gemas4', n: 'Maletín', g: 300, p: 19.99, extra: '+25 %' },
    { id: 'gemas5', n: 'Caja fuerte', g: 800, p: 49.99, extra: '+33 %' },
    { id: 'gemas6', n: 'Cámara acorazada', g: 1700, p: 99.99, extra: '+42 %', tag: 'MEJOR PRECIO', noDoble: 1 },
  ];
  // Dinero del juego a cambio de diamantes (cuanto más grande, mejor cambio). Máx. 750.000 por cambio (el guardado en la nube acepta 1 M por escritura)
  const RATE = 1500; // € por diamante en el cambio más pequeño (y en «te faltan X €» del concesionario)
  const DINERO = [
    { id: 'din1', n: 'Fajo', g: 10, m: 15000 },
    { id: 'din2', n: 'Sobre', g: 50, m: 80000 },
    { id: 'din3', n: 'Maleta', g: 150, m: 260000 },
    { id: 'din4', n: 'Furgón', g: 400, m: 750000 },
  ];
  const INICIO = { id: 'inicio', n: 'Pack de inicio', p: 1.99, g: 150, m: 100000 }; // + neón dorado exclusivo
  const VIP = [{ id: 'vip7', n: 'VIP 7 días', p: 2.99, d: 7 }, { id: 'vip30', n: 'VIP 30 días', p: 8.99, d: 30, extra: '−25 %' }];
  const VIP_GEMAS = 20;

  const compras = () => (G.save.compras = G.save.compras || {});
  const doble = P => /^gemas/.test(P.id) && !P.noDoble && !compras()[P.id]; // solo los paquetes de diamantes
  G.vip = () => !!(G.save && G.save.vip && G.save.vip.until > Date.now());
  G.vipDays = () => G.vip() ? Math.ceil((G.save.vip.until - Date.now()) / 864e5) : 0;

  // ---------- Pagos ----------
  const Pagos = {
    modo() {
      if (root.NATIVE_IAP) return 'real';
      if (root.RR_APP) return 'web'; // v0.52: app de Android sin compras con dinero real (todavía)
      const h = root.location ? location.hostname : '';
      if (!root.location || location.protocol === 'file:' || h === 'localhost' || h === '127.0.0.1') return 'prueba';
      if (G.Net && G.Net.N && G.Net.N.admin) return 'prueba';
      return 'web';
    },
    // entrega lo comprado (en la app, solo después de que el servidor confirme el pago)
    dar(P) {
      const s = G.save, C = compras(), out = [];
      if (P.g) { const g = doble(P) ? P.g * 2 : P.g; s.gems += g; out.push('+' + g + ' ♦'); }
      if (P.m) { s.money += P.m; out.push('+' + G.money(P.m)); }
      if (P.id === 'inicio') { s.unlocks['neon:oro'] = 1; out.push('Neón DORADO'); }
      if (P.d) { const v = s.vip = s.vip || {}; v.until = Math.max(Date.now(), v.until || 0) + P.d * 864e5; out.push('VIP ' + P.d + ' días'); }
      C[P.id] = (C[P.id] || 0) + 1; s.pagos = (s.pagos || 0) + P.p;
      Save.write(); flush();
      return out;
    },
  };
  G.Pagos = Pagos;
  const flush = () => { if (root.AccountCloud && root.AccountCloud.flush) root.AccountCloud.flush(); };

  // ---------- Rareza (según el precio; los secretos aparte) ----------
  const RAREZAS = [[10000, 'COMÚN', '#a9b6c4'], [30000, 'RARO', '#3d9bff'], [100000, 'ÉPICO', '#b35cff'], [300000, 'LEGENDARIO', '#ffc53d'], [Infinity, 'MÍTICO', '#ff3d6e']];
  G.rareza = id => {
    if (G.Secretos && G.Secretos.SECRETS && G.Secretos.SECRETS[id]) return { n: 'SECRETO', c: '#7fe8ff', i: 5 };
    const p = (Cars.BODIES[id] || {}).price || 0, i = RAREZAS.findIndex(r => p < r[0]);
    return { n: RAREZAS[i][1], c: RAREZAS[i][2], i };
  };
  G.rarezaBadge = (id, x, y, align) => { // etiqueta de color con brillo
    const c = G.ctx, R = G.rareza(id); c.font = `italic 900 11px 'Saira Condensed', system-ui, sans-serif`;
    const w = c.measureText(G.L(R.n)).width + 16, x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
    c.save(); c.shadowColor = R.c; c.shadowBlur = 8 + 4 * Math.sin(G.clock * 4);
    G.rr(x0, y, w, 17, 8.5); c.fillStyle = R.c + '33'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = R.c; c.stroke(); c.restore();
    G.text(R.n, x0 + w / 2, y + 12.5, 11, R.c, 'center', 900, true);
    return w;
  };

  // ---------- Abrir la tienda ----------
  const ui = { tab: 'gemas', conf: null, cele: null, back: 'home' };
  G.abrirTienda = (tab, back) => { ui.tab = G.SOLO_MOTOS ? 'gemas' : tab || ui.tab; /* v2.0: en motos los diamantes son para lucirse: ni se cambian por dinero ni hay VIP */ ui.back = back || (G.mode !== 'tienda' ? G.mode : ui.back); ui.conf = null; go('tienda'); };

  function comprar(P) { ui.conf = P; Snd.click(); }
  function confirmar() {
    const P = ui.conf; ui.conf = null; if (!P) return;
    if (P.p) { // dinero real
      const m = Pagos.modo();
      if (m === 'web') return;
      if (m === 'real') { root.NATIVE_IAP.buy(P.id).then(ok => ok && celebrar(Pagos.dar(P))).catch(() => G.toast('No se ha podido completar la compra', G.COL.RED)); return; }
      celebrar(Pagos.dar(P)); return;
    }
    // cambio de diamantes por dinero
    if (!Save.gemsSpend(P.g)) { G.toast('Te faltan diamantes', G.COL.RED); ui.tab = 'gemas'; return; }
    G.save.money += P.m; Save.write(); flush(); celebrar(['+' + G.money(P.m)]);
  }
  function celebrar(lines) {
    ui.cele = { t0: G.clock, lines, parts: [] };
    for (let i = 0; i < 70; i++) { const a = Math.random() * 7, v = 120 + Math.random() * 260; ui.cele.parts.push({ x: W / 2, y: 170, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 140, r: Math.random() * 7, vr: (Math.random() - 0.5) * 14, s: 3 + Math.random() * 4, gem: Math.random() < 0.5 }); }
    Snd.fx('cofre', 0.7) || Snd.cash(); Snd.cash(); G.vib && G.vib([30, 40, 30, 40, 90]);
  }

  // ---------- Dibujo de la tienda ----------
  function gemPile(cx, cy, n) { // montón de diamantes (más grande cuanto mejor el paquete)
    const pos = [[0, 0], [-11, 6], [11, 6], [-5, -9], [6, -8], [-17, -3], [17, -2], [0, 12], [-22, 10], [22, 10]];
    for (let i = Math.min(pos.length, 1 + n * 2) - 1; i >= 0; i--) G.gemIcon(cx + pos[i][0], cy + pos[i][1], 9 - Math.min(3, i * 0.4));
  }
  function cashPile(cx, cy, n) {
    const c = G.ctx;
    for (let i = 0; i < 2 + n * 2; i++) {
      const x = cx - 22 + (i % 3) * 15, y = cy + 10 - Math.floor(i / 3) * 7;
      G.rr(x - 9, y - 4, 26, 11, 2); c.fillStyle = i % 2 ? '#2f9e5b' : '#3bbf6e'; c.fill(); c.strokeStyle = '#0f3d22'; c.lineWidth = 1; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x - 5, y - 1, 6, 5);
    }
  }
  function card(x, y, w, h, hot) {
    const c = G.ctx, g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, hot ? '#2a1f3a' : '#18222e'); g.addColorStop(1, '#0c121a');
    G.rr(x, y, w, h, 12); c.fillStyle = g; c.fill(); c.lineWidth = hot ? 2 : 1.2; c.strokeStyle = hot ? '#ffc53d' : 'rgba(140,170,200,.28)'; c.stroke();
    // brillo que recorre la tarjeta
    const t = (G.clock * 0.35 + x * 0.003) % 1.6; if (t < 1) { c.save(); G.rr(x, y, w, h, 12); c.clip(); const sx = x - 60 + (w + 120) * t; const sg = c.createLinearGradient(sx - 30, 0, sx + 30, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,.07)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = sg; c.fillRect(sx - 30, y, 60, h); c.restore(); }
  }
  function ribbon(x, y, txt, col) { const c = G.ctx; c.font = `italic 900 10px 'Saira Condensed', system-ui, sans-serif`; const w = c.measureText(G.L(txt)).width + 14; G.rr(x - w / 2, y - 8, w, 16, 8); c.fillStyle = col; c.fill(); G.text(txt, x, y + 4, 10, '#160c02', 'center', 900, true); }

  function tabGemas() {
    const cw = (W - 28 - 16) / 3, ch = 116;
    GEMAS.forEach((P, i) => {
      const x = 14 + (i % 3) * (cw + 8), y = 86 + Math.floor(i / 3) * (ch + 8), d = doble(P);
      card(x, y, cw, ch, !!P.tag);
      gemPile(x + 44, y + 44, i);
      G.outlined(String(d ? P.g * 2 : P.g), x + cw - 14, y + 44, 30, '#bff1ff', 'right');
      if (d) { G.text(String(P.g), x + cw - 14, y + 60, 12, '#6f8396', 'right', 800); const c = G.ctx; c.strokeStyle = '#ff5a6e'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + cw - 34, y + 56); c.lineTo(x + cw - 12, y + 56); c.stroke(); }
      G.text(P.n + (P.extra ? ' · ' + P.extra + ' gratis' : ''), x + 12, y + 76, 10.5, '#c7d2de', 'left', 800);
      if (P.tag) ribbon(x + cw / 2, y, P.tag, '#ffc53d');
      if (d) ribbon(x + cw - 34, y + 14, 'x2 1.ª VEZ', '#4dff9a');
      G.button(x + 10, y + ch - 34, cw - 20, 26, eur(P.p), 'primary', () => comprar(P), 14);
    });
  }
  function tabDinero() {
    const cw = (W - 28 - 24) / 4, ch = 144;
    G.text('Cambia diamantes por dinero del juego: cuanto más grande, mejor cambio.', 14, 90, 11, G.COL.MUTED, 'left', 700);
    DINERO.forEach((P, i) => {
      const x = 14 + i * (cw + 8), y = 98;
      card(x, y, cw, ch, i === 3);
      cashPile(x + cw / 2, y + 36, i);
      G.outlined('+' + G.money(P.m), x + cw / 2, y + 82, P.m >= 100000 ? 19 : 21, G.COL.GOLD, 'center');
      G.text(P.n + ' · ' + Math.round(P.m / P.g).toLocaleString('es-ES') + ' €/♦', x + cw / 2, y + 100, 9.5, '#c7d2de', 'center', 800);
      const ok = G.save.gems >= P.g;
      G.button(x + 10, y + ch - 34, cw - 20, 26, P.g + ' ♦', ok ? 'green' : 'off', () => comprar(P), 14);
      if (!ok) G.hit(x + 10, y + ch - 34, cw - 20, 26, () => { ui.tab = 'gemas'; G.toast('Te faltan diamantes', G.COL.RED); Snd.click(); });
    });
    // qué coche te podrías comprar
    const ids = Object.keys(Cars.BODIES).filter(k => !G.save.cars[k] && !(G.Secretos && G.Secretos.locked(k)));
    const goal = ids.filter(k => Cars.BODIES[k].price > G.save.money).sort((a, b) => Cars.BODIES[a].price - Cars.BODIES[b].price);
    const P = DINERO.find(p => G.save.money + p.m >= (goal[0] ? Cars.BODIES[goal[0]].price : Infinity));
    if (goal[0] && !G.SOLO_MOTOS) { // v0.90: con solo motos no se anuncian coches
      const id = goal.filter(k => DINERO.some(p => G.save.money + p.m >= Cars.BODIES[k].price)).pop() || goal[0], b = Cars.BODIES[id];
      const c = G.ctx; G.rr(14, 252, W - 28, 76, 12); c.fillStyle = 'rgba(8,14,22,.85)'; c.fill(); c.strokeStyle = 'rgba(255,197,61,.35)'; c.lineWidth = 1.2; c.stroke();
      const P2 = DINERO.find(p => G.save.money + p.m >= b.price);
      const Pc = Math.min(1.1, 150 / (b.L * Cars.K)); Cars.draw(c, Cars.defaultCfg(id), 36 + b.L * Cars.K * Pc, 312, Pc, 0, {});
      G.rarezaBadge(id, 200, 262);
      G.outlined(Cars.fullName(id), 200, 300, 19, '#ffffff');
      G.text(G.money(b.price) + (P2 ? ' · te llega con el ' + P2.n.toLowerCase() + ' (' + P2.g + ' ♦)' : ''), 200, 318, 11, G.COL.GOLD, 'left', 800);
      G.button(W - 136, 272, 112, 36, 'VERLO', 'ghost', () => { G.verCoche && G.verCoche(id); }, 14);
    }
    void P;
  }
  function tabVip() {
    const c = G.ctx, C = compras();
    // pack de inicio
    const x = 14, y = 84, w = 296, h = 246;
    card(x, y, w, h, true); ribbon(x + w / 2, y, 'SOLO UNA VEZ · −85 %', '#4dff9a');
    G.outlined('PACK DE INICIO', x + 16, y + 34, 24, '#ffffff');
    gemPile(x + 50, y + 80, 3); cashPile(x + 150, y + 76, 2);
    // neón dorado de muestra
    c.save(); c.globalCompositeOperation = 'lighter'; const ng = c.createRadialGradient(x + 240, y + 84, 2, x + 240, y + 84, 40); ng.addColorStop(0, 'rgba(255,207,64,.9)'); ng.addColorStop(1, 'rgba(255,207,64,0)'); c.fillStyle = ng; c.save(); c.translate(x + 240, y + 84); c.scale(1, 0.35); c.fillRect(-40, -40, 80, 80); c.restore(); c.restore();
    c.fillStyle = '#ffcf40'; G.rr(x + 212, y + 82, 56, 4, 2); c.fill(); c.fillStyle = '#fff6d0'; G.rr(x + 216, y + 83, 48, 1.5, 1); c.fill();
    G.text('NEÓN', x + 240, y + 70, 10, '#ffe7a0', 'center', 900);
    [['💎', INICIO.g + ' diamantes'], ['💶', G.money(INICIO.m)], ['✨', 'Neón DORADO exclusivo (no se vende)']].forEach(([i, t], k) => G.text(i + '  ' + t, x + 18, y + 128 + k * 20, 12.5, '#e6eef6', 'left', 800));
    G.text('Valdría más de 12 € por separado', x + 18, y + 192, 10.5, G.COL.MUTED, 'left', 700);
    if (C.inicio) G.button(x + 14, y + h - 44, w - 28, 34, '✔ YA LO TIENES', 'off', null, 15);
    else G.button(x + 14, y + h - 44, w - 28, 34, eur(INICIO.p), 'primary', () => comprar(INICIO), 17);
    // VIP
    const X = 322, w2 = W - X - 14;
    card(X, y, w2, h, G.vip());
    G.outlined('👑 VIP', X + 16, y + 34, 26, '#ffc53d');
    if (G.vip()) G.text('ACTIVO · quedan ' + G.vipDays() + ' días', X + w2 - 14, y + 30, 11, G.COL.GREEN, 'right', 900);
    [['×2', 'Dinero doble en carreras y en libre'], ['💎', VIP_GEMAS + ' diamantes cada día'], ['⛽', 'Gasolina y lavado gratis'], ['👑', 'Corona VIP junto a tu dinero']].forEach(([i, t], k) => { G.text(i, X + 26, y + 64 + k * 22, 13, '#ffc53d', 'center', 900); G.text(t, X + 44, y + 64 + k * 22, 12, '#e6eef6', 'left', 800); });
    const v = G.save.vip || {};
    if (G.vip()) G.button(X + 14, y + 150, w2 - 28, 30, v.day === hoy() ? '✔ Diamantes de hoy recogidos' : 'RECOGER ' + VIP_GEMAS + ' ♦ DE HOY', v.day === hoy() ? 'off' : 'green', () => { if (!Save.clockOK()) { G.toast('⏰ La hora del móvil no cuadra', '#ffb347'); return; } v.day = hoy(); Save.gemsEarn(VIP_GEMAS); Snd.gem(); flush(); G.toast('👑 +' + VIP_GEMAS + ' diamantes', '#bff1ff'); }, 13);
    VIP.forEach((P, k) => {
      const bx = X + 14 + k * ((w2 - 34) / 2 + 6), bw = (w2 - 34) / 2;
      G.button(bx, y + h - 50, bw, 40, '', k ? 'primary' : 'ghost', () => comprar(P));
      G.text(P.d + ' días', bx + bw / 2, y + h - 34, 12, k ? '#1a0d05' : '#e6eef6', 'center', 900, true);
      G.text(eur(P.p) + (P.extra ? ' (' + P.extra + ')' : ''), bx + bw / 2, y + h - 18, 11, k ? '#1a0d05' : G.COL.GOLD, 'center', 800);
    });
  }
  function overlayConf() {
    const c = G.ctx, P = ui.conf, m = Pagos.modo(), real = !!P.p;
    G.hit(0, 0, W, H, () => {}); c.fillStyle = 'rgba(0,0,0,.66)'; c.fillRect(0, 0, W, H);
    G.panel(W / 2 - 170, 80, 340, 190, 0.97);
    G.outlined(P.n, W / 2, 116, 24, '#ffffff', 'center');
    const what = (P.g && real ? (doble(P) ? P.g * 2 : P.g) + ' ♦' : '') + (P.m && real ? ' + ' + G.money(P.m) : '') + (P.d ? P.d + ' días de VIP' : '') + (P.id === 'inicio' ? ' + neón dorado' : '');
    G.text(real ? what : P.g + ' ♦  →  ' + G.money(P.m), W / 2, 142, 14, '#bff1ff', 'center', 800);
    if (real && m === 'web') {
      G.wrap('Las compras con dinero real llegarán con la app de Android y iPhone. Mientras tanto, consigue diamantes jugando: premio diario, misiones, cofres, el pase y la historia.', W / 2 - 150, 166, 300, 11.5, '#e6eef6', 15, 'left');
      G.button(W / 2 - 60, 228, 120, 32, 'VALE', 'ghost', () => { ui.conf = null; Snd.click(); }, 14);
      return;
    }
    G.text(real ? 'Precio: ' + eur(P.p) : 'Tienes ' + G.save.gems + ' ♦', W / 2, 168, 13, G.COL.GOLD, 'center', 800);
    if (real && m === 'prueba') G.text('MODO PRUEBA: no se cobra nada', W / 2, 190, 11, G.COL.GREEN, 'center', 900);
    G.button(W / 2 - 150, 220, 140, 36, 'CANCELAR', 'ghost', () => { ui.conf = null; Snd.click(); }, 14);
    G.button(W / 2 + 10, 220, 140, 36, real ? 'COMPRAR' : 'CAMBIAR', 'primary', confirmar, 15);
  }
  function overlayCele(dt) {
    const c = G.ctx, e = ui.cele, t = G.clock - e.t0;
    if (t > 2.6) { ui.cele = null; return; }
    G.hit(0, 0, W, H, () => { ui.cele = null; });
    c.fillStyle = `rgba(0,0,0,${Math.min(0.6, t * 2)})`; c.fillRect(0, 0, W, H);
    c.save(); c.globalCompositeOperation = 'lighter'; c.translate(W / 2, 170); c.rotate(G.clock * 0.6);
    for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.fillStyle = 'rgba(255,210,90,.07)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-30, -360); c.lineTo(30, -360); c.fill(); }
    c.restore();
    for (const p of e.parts) { p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; if (p.gem) G.gemIcon(p.x, p.y, p.s + 1); else { c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.fillStyle = G.COL.GOLD; c.fillRect(-p.s, -p.s / 2, p.s * 2, p.s); c.restore(); } }
    const k = Math.min(1, t * 4), sc = 1 + (1 - k) * 0.8;
    c.save(); c.translate(W / 2, 160); c.scale(sc, sc);
    e.lines.forEach((l, i) => G.outlined(l, 0, i * 34, i ? 22 : 34, i ? G.COL.GOLD : '#bff1ff', 'center', 6));
    c.restore();
    G.text('¡GRACIAS POR TU APOYO!', W / 2, 300, 13, '#ffffff', 'center', 900, true);
  }

  let lastT = 0;
  S.tienda = () => {
    const c = G.ctx, dt = Math.min(0.05, Math.max(0, G.clock - lastT)); lastT = G.clock;
    const bg = c.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#0d1320'); bg.addColorStop(1, '#1a0f1f'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
    G.header('TIENDA', () => { go(S[ui.back] ? ui.back : 'home'); });
    if (G.vip()) G.text('👑', 160, 30, 18, '#ffc53d', 'left', 900);
    const tabs = G.SOLO_MOTOS ? [] : [['gemas', '💎 DIAMANTES'], ['dinero', '💶 DINERO'], ['vip', '👑 VIP Y PACKS']], tw = (W - 28) / 3;
    if (G.SOLO_MOTOS) { ui.tab = 'gemas'; G.text('Con diamantes: ropa, pinturas y luces. Nunca motos ni ventaja.', 20, 70, 12, G.COL.MUTED, 'left', 700); if (G.Temp && G.Temp.on) { G.button(W - 236, 50, 108, 30, 'ROPERO', 'blue', () => G.Ropero.abre('moto'), 13); G.button(W - 122, 50, 108, 30, 'FILA ORO', 'primary', () => G.Temp.abre('tienda'), 13); } }
    tabs.forEach(([k, t], i) => {
      const x = 14 + i * tw, on = ui.tab === k;
      G.rr(x + 2, 48, tw - 4, 26, 8); c.fillStyle = on ? '#2a3a4c' : '#121a23'; c.fill();
      if (on) { c.fillStyle = G.COL.ORANGE; c.fillRect(x + 10, 71, tw - 20, 3); }
      G.text(t, x + tw / 2, 66, 12, on ? '#ffffff' : G.COL.MUTED, 'center', 900, true);
      G.hit(x, 46, tw, 30, () => { ui.tab = k; Snd.click(); });
    });
    if (ui.tab === 'gemas') tabGemas(); else if (ui.tab === 'dinero') tabDinero(); else tabVip();
    const m = Pagos.modo();
    G.text(m === 'prueba' ? 'MODO PRUEBA · las compras con dinero son simuladas y no se cobra nada' : m === 'web' ? (root.RR_APP ? 'Compras con dinero real: próximamente' : 'Compras con dinero real: llegarán con la app de Android y iPhone') : 'Pagos seguros con tu cuenta de la tienda de apps', W / 2, 350, 10, m === 'prueba' ? G.COL.GREEN : G.COL.MUTED, 'center', 800);
    if (ui.conf) overlayConf();
    if (ui.cele) overlayCele(dt);
  };

  // ---------- Te faltan X € (concesionario): se completa con diamantes ----------
  G.falta = (id, onBuy) => {
    const miss = Cars.BODIES[id].price - G.save.money;
    if (miss <= 0) return onBuy();
    const n = Math.ceil(miss / RATE);
    if (miss > 1e6) { G.toast('Te faltan ' + G.money(miss) + ': cambia diamantes en la tienda', G.COL.GOLD); G.abrirTienda('dinero'); return; }
    G.faltaUi = { id, miss, n, onBuy };
  };
  G.drawFalta = () => {
    const F = G.faltaUi; if (!F) return;
    const c = G.ctx, ok = G.save.gems >= F.n;
    G.hit(0, 0, W, H, () => {}); c.fillStyle = 'rgba(0,0,0,.66)'; c.fillRect(0, 0, W, H);
    G.panel(W / 2 - 180, 76, 360, 200, 0.97);
    G.outlined('¡LO QUIERES YA!', W / 2, 110, 24, G.COL.GOLD, 'center');
    G.text('Te faltan ' + G.money(F.miss) + ' para el ' + Cars.fullName(F.id), W / 2, 136, 13, '#ffffff', 'center', 800);
    G.gemIcon(W / 2 - 40, 166, 11); G.outlined(String(F.n), W / 2 - 24, 176, 28, '#bff1ff', 'left');
    G.text('Tienes ' + G.save.gems + ' ♦', W / 2, 200, 11.5, ok ? G.COL.MUTED : '#ff8a9a', 'center', 800);
    G.button(W / 2 - 170, 222, 130, 40, 'AHORA NO', 'ghost', () => { G.faltaUi = null; Snd.click(); }, 13);
    if (ok) G.button(W / 2 - 30, 222, 200, 40, 'CAMBIAR Y COMPRAR', 'primary', () => {
      if (!Save.gemsSpend(F.n)) return; G.save.money += F.n * RATE; Save.write(); flush(); G.faltaUi = null; F.onBuy();
    }, 15);
    else G.button(W / 2 - 30, 222, 200, 40, 'CONSEGUIR DIAMANTES', 'primary', () => { G.faltaUi = null; G.abrirTienda('gemas'); }, 14);
  };

  // ---------- ENTREGA: tu coche nuevo ----------
  let E = null;
  G.entrega = (id, from) => {
    E = { id, from: from || 'dealer', t0: G.clock, last: 0, conf: [], shake: 0, lastClock: G.clock };
    const own = G.save.cars[id], up = own ? own.up : {};
    try { Snd.voice('me', Cars.sndOf(id, up), Cars.spec(id, up).maxBoost > 0, Cars.voiceOf(id, up)); } catch (e) { /* sin sonido */ }
    G.mode = 'entrega';
  };
  const ease = k => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 3);
  S.entrega = () => {
    const c = G.ctx; if (!E || !Cars.BODIES[E.id]) { G.mode = 'garage'; return; }
    const id = E.id, b = Cars.BODIES[id], own = G.save.cars[id], look = own ? own.look : Cars.defaultCfg(id), R = G.rareza(id);
    const dt = Math.min(0.05, Math.max(0, G.clock - E.lastClock)); E.lastClock = G.clock;
    const t = G.clock - E.t0, at = s => E.last < s && t >= s; // pasa por el instante s (una vez)
    // sonidos y vibración en su momento
    if (at(0.55)) Snd.fx('persiana', 0.6);
    if (at(1.35)) Snd.fx('arranque', 0.6);
    if (at(3.0)) { Snd.fx('frenazo', 0.35); E.shake = 1; G.vib && G.vib([40, 60, 120]); for (let i = 0; i < 120; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.6, v = 160 + Math.random() * 320; E.conf.push({ x: W / 2 + (Math.random() - 0.5) * 120, y: 210, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 7, vr: (Math.random() - 0.5) * 16, s: 2.5 + Math.random() * 3.5, col: Math.random() < 0.55 ? R.c : ['#ffffff', '#ffd36b', '#ff7a2f'][i % 3] }); } }
    if (at(3.25)) Snd.fx('fanfarria', 0.8) || Snd.cash();
    E.last = t;
    // motor: entra acelerando, frena y se queda al ralentí
    G.engineHold = true;
    const rpm = t < 1.35 ? 0 : t < 2.5 ? 3500 + 3500 * (t - 1.35) / 1.15 : t < 3.0 ? 7000 - 6000 * (t - 2.5) / 0.5 : t < 3.6 ? 1000 + 5200 * Math.sin((t - 3.0) / 0.6 * Math.PI) : 950;
    Snd.engine('me', rpm, (t > 1.35 && t < 2.5) || (t > 3.0 && t < 3.35), 0, t > 1.35, 0.85);
    E.shake = Math.max(0, E.shake - dt * 2.5);
    c.save(); if (E.shake) c.translate((Math.random() - 0.5) * 8 * E.shake, (Math.random() - 0.5) * 6 * E.shake);
    // sala de exposición a oscuras
    c.fillStyle = '#05070b'; c.fillRect(-10, -10, W + 20, H + 20);
    const lit = ease((t - 0.1) / 0.5);
    const wall = c.createLinearGradient(0, 40, 0, 262); wall.addColorStop(0, '#0b1018'); wall.addColorStop(1, '#151c27'); c.globalAlpha = lit; c.fillStyle = wall; c.fillRect(0, 40, W, 222);
    const fl = c.createLinearGradient(0, 262, 0, H); fl.addColorStop(0, '#1d2531'); fl.addColorStop(1, '#07090d'); c.fillStyle = fl; c.fillRect(0, 262, W, H - 262); c.globalAlpha = 1;
    // rayos de color de la rareza (giran detrás del coche)
    const gy = 262, cx = W / 2;
    if (t > 2.9) {
      const k = ease((t - 2.9) / 0.6);
      c.save(); c.globalCompositeOperation = 'lighter'; c.translate(cx, gy - 40); c.rotate(G.clock * 0.25);
      for (let i = 0; i < 14; i++) { c.rotate(Math.PI / 7); c.fillStyle = R.c + Math.round(18 * k).toString(16).padStart(2, '0'); c.beginPath(); c.moveTo(0, 0); c.lineTo(-38, -420); c.lineTo(38, -420); c.fill(); }
      c.restore();
    }
    // focos desde el techo
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const [sx, a] of [[150, 0.35], [W - 150, -0.35], [cx, 0]]) {
      const sw = Math.sin(G.clock * 0.8 + sx) * 0.08, tx = sx + Math.sin(a + sw) * 260;
      const g = c.createLinearGradient(sx, 40, tx, gy); g.addColorStop(0, `rgba(255,244,220,${0.22 * lit})`); g.addColorStop(1, 'rgba(255,244,220,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(sx - 6, 40); c.lineTo(sx + 6, 40); c.lineTo(tx + 70, gy + 10); c.lineTo(tx - 70, gy + 10); c.fill();
    }
    // plataforma giratoria con luz de la rareza
    const pl = c.createRadialGradient(cx, gy, 10, cx, gy, 210); pl.addColorStop(0, R.c + (t > 2.9 ? '70' : '30')); pl.addColorStop(1, R.c + '00');
    c.save(); c.translate(cx, gy); c.scale(1, 0.16); c.fillStyle = pl; c.beginPath(); c.arc(0, 0, 210, 0, 7); c.fill(); c.restore();
    c.restore();
    c.strokeStyle = R.c + '88'; c.lineWidth = 2; c.beginPath(); c.ellipse(cx, gy, 170, 22, 0, 0, 7); c.stroke();
    // el coche entra desde la izquierda y frena en el centro
    const P = Math.min(2.1, 330 / (b.L * Cars.K)), L = b.L * Cars.K * P;
    const k = ease((t - 1.35) / 1.65), xF = -40 + (cx + L / 2 + 40) * k, dist = xF / P, ang = dist / (b.R * Cars.K || 10);
    if (t > 1.3) {
      c.save(); c.beginPath(); c.rect(0, gy, W, 60); c.clip(); c.globalAlpha = 0.25; c.translate(0, 2 * gy + 2); c.scale(1, -1); Cars.draw(c, look, xF, gy, P, ang, {}); c.restore();
      const brake = t > 2.5 && t < 3.1, pitch = brake ? -0.012 * Math.sin((t - 2.5) / 0.6 * Math.PI) : t < 2.5 ? 0.006 : 0;
      Cars.draw(c, look, xF, gy, P, ang, { beam: true, brake, pitch, rspd: t < 3 ? 60 : 0, wspd: t < 3 ? 60 : 0 });
    }
    // persiana que sube (tapa todo al principio)
    if (t < 1.6) {
      const kd = Math.max(0, Math.min(1, (t - 0.55) / 0.95)), up = kd * kd * (3 - 2 * kd) * 300, top = 40; // sube despacio y luego de golpe
      c.save(); c.beginPath(); c.rect(0, top, W, gy - top + 4); c.clip(); c.translate(0, -up);
      for (let y = top; y < gy + 4; y += 12) { const g = c.createLinearGradient(0, y, 0, y + 12); g.addColorStop(0, '#5c6573'); g.addColorStop(0.5, '#8a94a3'); g.addColorStop(1, '#3a414c'); c.fillStyle = g; c.fillRect(0, y, W, 11); c.fillStyle = '#20252d'; c.fillRect(0, y + 11, W, 1); }
      c.restore();
      if (t < 0.55) G.outlined('TU NUEVO COCHE', cx, 156, 30, '#ffffff', 'center');
    }
    c.restore();
    // destello al parar
    if (t > 3.0 && t < 3.4) { c.fillStyle = `rgba(255,255,255,${0.7 * (1 - (t - 3.0) / 0.4)})`; c.fillRect(0, 0, W, H); }
    // confeti
    for (const p of E.conf) { p.vy += 380 * dt; p.vx *= 1 - dt * 0.6; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.fillStyle = p.col; c.fillRect(-p.s, -p.s * 0.4, p.s * 2, p.s * 0.8); c.restore(); }
    E.conf = E.conf.filter(p => p.y < H + 20);
    // nombre, rareza y datos
    if (t > 3.05) {
      const kk = ease((t - 3.05) / 0.45), B = Cars.BRANDS[b.brand];
      c.globalAlpha = kk;
      G.rarezaBadge(id, cx, 18 - (1 - kk) * 20, 'center');
      Cars.logo(c, b.brand, cx - 150, 58, 11);
      G.text(B.name.toUpperCase() + ' · ' + B.from, cx - 134, 63, 11, B.color, 'left', 800);
      G.outlined(b.name, cx, 98 - (1 - kk) * 14, 34, '#ffffff', 'center', 6);
      c.globalAlpha = 1;
      // sello «¡ES TUYO!»
      const ks = ease((t - 3.4) / 0.25);
      if (t > 3.4) { c.save(); c.translate(W - 96, 148); c.rotate(-0.18); c.scale(2 - ks, 2 - ks); c.globalAlpha = ks; G.rr(-70, -20, 140, 40, 8); c.lineWidth = 4; c.strokeStyle = R.c; c.stroke(); G.outlined('¡ES TUYO!', 0, 11, 26, R.c, 'center'); c.restore(); }
      // datos que cuentan hacia arriba
      const kc = ease((t - 3.3) / 0.9), sp = Cars.spec(id, own ? own.up : {}), cv = Cars.power(id, own ? own.up : {}), et = Cars.estimate(id, own ? own.up : {});
      [['POTENCIA', Math.round(cv * kc) + ' CV'], ['PESO', Math.round(sp.mass * kc) + ' kg'], ['¼ DE MILLA', kc < 1 ? '—' : G.fmt(et, 2) + ' s']].forEach(([l, v], i) => {
        const x = 16 + i * 122; G.rr(x, 296, 114, 50, 10); c.fillStyle = 'rgba(8,12,18,.85)'; c.fill(); c.strokeStyle = R.c + '66'; c.lineWidth = 1; c.stroke();
        G.text(l, x + 10, 313, 10, G.COL.MUTED, 'left', 800); G.outlined(v, x + 10, 338, 19, '#ffffff');
      });
    } else G.text('Toca para saltar', W - 14, H - 12, 10, '#4f5d6c', 'right', 700);
    if (t < 3.05) { G.hit(0, 0, W, H, () => { E.t0 = G.clock - 3.05; E.last = 2.99; }); return; }
    if (t > 3.7) {
      G.button(392, 296, 118, 50, '🏁 PROBARLO', 'primary', () => { G.save.cur = id; Save.write(); E = null; go('quick'); }, 15);
      G.button(516, 296, 110, 24, '🎨 TUNEAR', 'ghost', () => { G.save.cur = id; Save.write(); E = null; G.customTab = 'pintura'; go('custom'); }, 12);
      G.button(516, 322, 110, 24, 'GARAJE', 'ghost', () => { E = null; go('garage'); }, 12);
    }
  };
})(window);
