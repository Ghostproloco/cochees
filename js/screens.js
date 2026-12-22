// Pantallas en horizontal (640×360): inicio, garaje, concesionario, modo carrera, carrera rápida, cara a cara y ajustes.
(function (root) {
  'use strict';
  const G = root.G, W = 640, H = 360, S = G.screens, K = () => Cars.K;
  const SND_NAME = { diesel: 'Turbodiésel preparado', i4: '4 cilindros turbo', i4hi: '4 cilindros de alto régimen', i5: '5 cilindros turbo', i6: '6 en línea', v6: 'V6', v8: 'V8', v8sc: 'V8 con compresor', flat4: 'Bóxer de 4', flat6: 'Bóxer de 6', rotary: 'Rotativo', v10: 'V10', v12: 'V12', w16: 'W16 de cuatro turbos', ev: 'Eléctrico' };
  const ui = { tab: 'pintura', dealer: 0, tier: null, map: 'aleatorio', confirm: 0, modo: '1v1', dist: 'cuarto' };
  G.ScreenUI = ui;
  const go = m => { G.mode = m; Snd.click(); };
  const byPrice = () => Object.keys(Cars.BODIES).sort((a, b) => Cars.BODIES[a].price - Cars.BODIES[b].price);
  const motorName = (id, up) => { const E = Cars.ENGINES[(up || {}).engine]; return E && E.tq ? E.name : SND_NAME[Cars.BODIES[id].snd]; };

  function showroom(x0, y0, x1, y1, spot, bg) {
    const c = G.ctx, im = bg && Scenes.img(bg);
    if (im) { // fondo dibujado (taller / concesionario), recortado para llenar el hueco
      const k = Math.max((x1 - x0) / im.width, (y1 - y0) / im.height), w = im.width * k, h = im.height * k;
      c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip();
      c.drawImage(im, (x0 + x1 - w) / 2, y1 - h, w, h);
      const d = c.createLinearGradient(0, y0, 0, y1); d.addColorStop(0, 'rgba(5,9,14,.55)'); d.addColorStop(0.35, 'rgba(5,9,14,.1)'); d.addColorStop(1, 'rgba(5,9,14,.35)');
      c.fillStyle = d; c.fillRect(x0, y0, x1 - x0, y1 - y0);
      if (spot) { const cx = (x0 + x1) / 2, l = c.createRadialGradient(cx, y0 + 10, 4, cx, y0 + 10, (x1 - x0) * 0.75); l.addColorStop(0, spot); l.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = l; c.fillRect(x0, y0, x1 - x0, y1 - y0); }
      c.restore(); return;
    }
    const g = c.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, '#0e151d'); g.addColorStop(1, '#1d2834'); c.fillStyle = g; c.fillRect(x0, y0, x1 - x0, y1 - y0);
    c.fillStyle = 'rgba(255,255,255,.04)'; for (let y = y0 + 10; y < y1 - 60; y += 10) for (let x = x0 + 6; x < x1; x += 10) c.fillRect(x, y, 2, 2);
    const cx = (x0 + x1) / 2, l = c.createRadialGradient(cx, y0 + 10, 4, cx, y0 + 10, (x1 - x0) * 0.75);
    l.addColorStop(0, spot || 'rgba(200,235,255,.22)'); l.addColorStop(1, 'rgba(200,235,255,0)');
    c.fillStyle = l; c.fillRect(x0, y0, x1 - x0, y1 - y0);
    const f = c.createLinearGradient(0, y1 - 54, 0, y1); f.addColorStop(0, '#2a3440'); f.addColorStop(1, '#141a21'); c.fillStyle = f; c.fillRect(x0, y1 - 54, x1 - x0, 54);
    // reflejo del suelo pulido
    c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(x0, y1 - 54, x1 - x0, 1);
  }
  function bigCar(cfg, cx, gy, maxW, ang) {
    const b = Cars.BODIES[cfg.body], P = Math.min(2.4, maxW / (b.L * K())), c = G.ctx, Lp = b.L * K() * P;
    c.save(); c.beginPath(); c.rect(cx - Lp, gy, Lp * 2, 14); c.clip(); c.globalAlpha = 0.14; c.translate(0, 2 * gy + 2); c.scale(1, -1);
    Cars.draw(c, cfg, cx + Lp / 2, gy, P, ang || 0, {}); c.restore();
    Cars.draw(c, cfg, cx + Lp / 2, gy, P, ang || 0, {});
  }

  // ---------- Portada (al abrir el juego) ----------
  S.title = () => {
    if (!ui.tImg) ui.tImg = Math.random() < 0.5 ? 'inicio' : 'inicio2'; // una de las dos portadas, al azar
    const c = G.ctx, im = Scenes.img(ui.tImg) || Scenes.img(ui.tImg === 'inicio' ? 'inicio2' : 'inicio');
    if (G.SOLO_MOTOS && G.Moto && root.MOTOMETA) portadaMoto(c); // v0.93: la portada es de motos (antes salía un coche)
    else if (!im) { if (G.clock > 3) G.mode = 'home'; c.fillStyle = G.COL.BG; c.fillRect(0, 0, W, H); }
    else c.drawImage(im, 0, 0, W, H);
    Scenes.rain(c, 'ciudad', G.clock, { W, top: 0, bottom: H }, 4);
    const vg = c.createLinearGradient(0, 0, 360, 0); vg.addColorStop(0, 'rgba(5,9,14,.65)'); vg.addColorStop(1, 'rgba(5,9,14,0)'); c.fillStyle = vg; c.fillRect(0, 0, 360, 190);
    G.logo(22, 78, 50); // v0.93: logo con la placa azul
    G.text(G.SOLO_MOTOS ? 'Motos de barrio · Caballitos · Arrancones' : 'Modo historia · Arrancones · Conducción libre', 24, 108, 13, '#ffffff', 'left', 800, true);
    { const bob = Math.sin(G.clock * 4) * 1.5, tw = 200; G.plate(22, 312 + bob, tw, 32, G.STY.primary, { sk: 9, sh: 3 }); G.iconText('▶ TOCA PARA EMPEZAR', 22 + tw / 2, 334 + bob, 16, tw - 24, '#0b0b0b', G.K.yellow); }
    G.hit(0, 0, W, H, () => go(G.Nave && G.Nave.fromHash() ? 'nave' : 'home'));
  };

  // v0.93: PORTADA DE MOTOS. Calle de neón de noche que se mueve, una deportiva haciendo un caballito con humo y lluvia.
  function portadaMoto(c) {
    const t = G.clock, L = { W, top: 0, horizon: 196, roadTop: 250, bottom: H };
    Scenes.draw(c, 'neon', t * 9, 30, t, L);
    const key = 'sport300', mt = root.MOTOMETA[key]; if (!mt) return;
    const s = 0.48, gy = 318, rx = 380, lift = 0.36 + Math.sin(t * 1.7) * 0.05;
    c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.ellipse(rx + 40, gy + 2, 120, 7, 0, 0, 7); c.fill();
    for (let i = 0; i < 14; i++) { // humo de la rueda de atrás (manchas suaves)
      const k = ((t * 0.8 + i / 14) % 1), px = rx - 6 - k * 250, py = gy - 6 - k * 52 - Math.sin(i * 7.3) * 12, r = 14 + k * 46;
      const g = c.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(215,220,235,${0.26 * (1 - k)})`); g.addColorStop(1, 'rgba(215,220,235,0)');
      c.fillStyle = g; c.fillRect(px - r, py - r, r * 2, r * 2);
    }
    c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(160,200,255,.22)'; c.lineWidth = 1.5; // rayas de velocidad
    for (let i = 0; i < 7; i++) { const y = 230 + i * 15, x = ((-t * 700 + i * 173) % (W + 200) + W + 200) % (W + 200) - 100; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 60 + i * 8, y); c.stroke(); }
    c.restore();
    G.Moto.drawBike(c, key, rx, gy, lift, s, { spin: t * 40, pose: 4 });
  }
  // ---------- Inicio (v0.13: azotea en 3D hecha con Blender) ----------
  function tile(x, y, w, h, title, sub, go, main) { G.card(x, y, w, h, title, go, { sub, main }); } // v0.93: diseño en G.card (ui.js)
  // v0.74: barra de abajo (estilo juego de móvil): accesos fijos, grandes y fáciles de tocar con el pulgar
  function navItem(x, y, w, h, icon, label, sub, fn, o) { // v0.93: barra plana, iconos dibujados
    const c = G.ctx; o = o || {};
    const pressed = G.press && G.press.x === x && G.press.y === y && G.clock - G.press.at < 0.15;
    if (o.col) { G.plate(x + 5, y + 4, w - 10, h - 8, { f: '#5865f2', d: '#4450d0', o: G.K.ink }, { sk: 7, sh: 3 }); }
    else { c.fillStyle = pressed ? 'rgba(255,210,31,.14)' : 'rgba(255,255,255,.035)'; c.fillRect(x + 3, y + 4, w - 6, h - 8); if (x > 10) { c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(x, y + 12, 1, h - 24); } }
    const ic = G.iconOf ? G.iconOf(icon) : null, ink = o.col ? '#ffffff' : G.K.paper;
    if (ic) G.icon(ic, x + w / 2, y + 17, 18, pressed ? G.K.yellow : ink, o.col ? '#5865f2' : '#0b0f15'); else G.text(icon, x + w / 2, y + 23, 17, '#ffffff', 'center', 900);
    G.textFit(label, x + w / 2, y + 38, 10.5, w - 8, pressed ? G.K.yellow : '#ffffff', 'center', 900, true);
    if (sub) G.textFit(sub, x + w / 2, y + 48, 8, w - 10, o.subCol || G.COL.MUTED, 'center', 700);
    if (o.dot) { const p = 0.5 + 0.5 * Math.sin(G.clock * 6); c.fillStyle = `rgba(255,59,82,${0.75 + 0.25 * p})`; c.fillRect(x + w - 17, y + 7, 9, 9); c.lineWidth = 1.5; c.strokeStyle = '#000'; c.strokeRect(x + w - 17, y + 7, 9, 9); }
    if (o.glow) { const p = 0.5 + 0.5 * Math.sin(G.clock * 5); c.lineWidth = 2; c.strokeStyle = `rgba(51,221,134,${0.4 + 0.6 * p})`; c.strokeRect(x + 4, y + 5, w - 8, h - 10); }
    G.hit(x, y, w, h, fn);
  }
  // CUENTA: lo que antes era la barra flotante de abajo a la derecha (tapaba botones). Abre el mismo diálogo.
  function cuenta() {
    const st = root.document && document.getElementById('cloud-status'), t = st ? st.textContent.replace(/^[☁👤]\s*/u, '') : '';
    const on = /guardad[ao] en la nube|sincroniz|✓/i.test(t) || (G.save && G.save.uid);
    return { sub: t.length > 22 ? t.slice(0, 21) + '…' : t, col: /sin cuenta|inicia/i.test(t) ? '#ffb347' : on ? G.COL.GREEN : G.COL.MUTED };
  }
  // v0.90: casilla alta de modo: icono grande arriba, nombre y detalle debajo
  function modeTile(x, y, w, h, title, sub, fn, col) { G.card(x, y, w, h, title, fn, { sub, col, tall: true }); } // v0.93
  // v0.90: INICIO SOLO MOTOS. Tu moto en el taller, la ciudad abierta y los 4 modos; abajo, motos, taller, metas, cuenta, ajustes y Discord
  function homeMotos() {
    const c = G.ctx, M = root.Motos, d = M.data();
    M.stage(c, 204, 246, 0.30);
    // Garaje a la izquierda; zona de juego y navegación siempre en el mismo sitio.
    const shade = c.createLinearGradient(0, 0, 0, H);
    shade.addColorStop(0, 'rgba(5,11,21,.78)'); shade.addColorStop(.58, 'rgba(5,11,21,.12)'); shade.addColorStop(1, 'rgba(5,11,21,.78)');
    c.fillStyle = shade; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(7,14,25,.86)'; c.fillRect(408, 42, 226, 254);
    c.fillStyle = '#2799ff'; c.fillRect(408, 42, 3, 250);
    c.fillStyle = 'rgba(255,255,255,.09)'; c.fillRect(14, 53, 378, 1);
    if (G.MotoGarage) G.MotoGarage.homeCard();
    G.button(298, 155, 94, 26, '🔧 TALLER', 'ghost', () => go('motoTaller'), 11);
    const vg = c.createLinearGradient(0, 0, 0, 92); vg.addColorStop(0, 'rgba(3,6,10,.85)'); vg.addColorStop(1, 'rgba(3,6,10,0)'); c.fillStyle = vg; c.fillRect(0, 0, W, 92);
    G.logo(14, 32, 27, G.L('MOTOS DE BARRIO')); // v0.93
    if (G.Piloto) G.Piloto.chip(252, 9);
    G.moneyBadge(W - 10, 10); // El saldo ya abre la tienda; deja espacio al piloto.
    // ficha de tu moto
    const id = d.cur, B = M.MOTOS[id], sp = M.spec(id, (d.own[id] || {}).up), fy = 252;
    G.cutBox(17, fy + 3, 386, 40, 12); c.fillStyle = 'rgba(0,0,0,.55)'; c.fill(); G.cutBox(14, fy, 386, 40, 12); c.fillStyle = 'rgba(8,11,16,.9)'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#2c3849'; c.stroke(); // v0.93
    c.fillStyle = G.K.yellow; c.fillRect(14, fy, 4, 40);
    G.textFit(M.fullName(id), 24, fy + 18, 14, 260, '#ffffff', 'left', 800, true);
    G.textFit((B.tipo === 'scooter' ? 'Automática' : '6 marchas') + ' · ' + (M.cilName ? M.cilName(id, sp.cil) : M.CIL[sp.cil]).replace(' de serie', '') + ' · punta ' + G.speed(M.topKmh(id)) + ' ' + G.unit(), 24, fy + 32, 9.5, 280, G.COL.MUTED, 'left', 700);
    G.outlined(G.fmt(sp.cv, 1), 368, fy + 28, 22, G.COL.ORANGE, 'right'); G.text('CV', 372, fy + 28, 10, G.K.mute, 'left', 800);
    G.hit(14, fy, 386, 40, () => go('motos'));
    if (!ui.dailyDone) { ui.dailyDone = true; const n = Save.daily(); if (n) Snd.gem(); if (n) G.toast('Premio diario: +' + n + ' diamantes (racha de ' + G.save.daily.streak + (G.save.daily.streak === 1 ? ' día)' : ' días)'), '#bff1ff'); }
    // modos
    const X = 418, BW = 208, sw = 101, gp = 6, th = 74; // v1.12: casillas algo más bajas para que quepa MÁS MODOS
    tile(X, 46, BW, 46, '🏙 CIUDAD ABIERTA', 'Calles, pizzas, carreras y policía', () => { Snd.click(); M.startCity(); }, true);
    const meds = M.CIRCUITOS.reduce((t, C) => t + ((d.best.salt[C.id] || {}).med || 0), 0);
    const modes = [
      ['🏁 ARRANCÓN', '⅛ de milla · rival ' + Math.min(M.RIVALES.length, d.liga + 1) + '/' + M.RIVALES.length, () => go('motoArr')],
      ['👥 4 CONTRA 4', 'Tu peña · banda ' + Math.min(M.BANDAS.length, (d.banda | 0) + 1) + '/' + M.BANDAS.length, () => go('motoBanda')],
      ['🔥 CABALLITOS', 'Récord ' + Math.round(d.best.cab || 0) + ' m', () => { Snd.click(); G.mode = 'motoCab'; }],
      ['🚀 SALTOS', '★ ' + meds + '/' + M.CIRCUITOS.length * 3, () => go('motoSaltos')],
    ];
    const MCOL = [G.K.yellow, G.K.blue, '#ff5a2a', G.K.green]; // cada modo, su color
    modes.forEach(([t, sub, fn], i) => modeTile(X + (i % 2) * (sw + gp), 98 + Math.floor(i / 2) * (th + gp), sw, th, t, sub, fn, MCOL[i]));
    // v1.12: MÁS MODOS (contrarreloj, clasificación y eliminación) a la vista en el inicio; antes solo estaba dentro de MOTOS
    if (G.screens.motoModos) G.card(X, 258, BW, 36, '⏱ MÁS MODOS', () => go('motoModos'), { sub: 'Contrarreloj, ranking y eliminación', col: G.K.blue });
    // barra de abajo
    const ny = 298, nh = 58, nx = 6, nw = (W - 12) / 6, pend = G.Metas && G.Metas.pending(), acc = cuenta();
    const bar = c.createLinearGradient(0, ny - 6, 0, H); bar.addColorStop(0, 'rgba(3,6,10,0)'); bar.addColorStop(0.15, 'rgba(3,6,10,.88)'); bar.addColorStop(1, 'rgba(3,6,10,.97)');
    c.fillStyle = bar; c.fillRect(0, ny - 6, W, H - ny + 6);
    // v0.97: menú del plan maestro: MOTOS · TALLER · RETOS · MI PEÑA · MI PILOTO (+ AJUSTES, con la cuenta y Discord dentro)
    const P = G.Piloto, pp = P ? P.points() : 0;
    const nav = [
      ['🏍', 'MOTOS', Object.keys(d.own).length + '/' + M.IDS.length, () => go('motos')],
      ['🔧', 'TALLER', 'Mejoras y estilo', () => go('motoTaller')],
      ['🎯', 'RETOS', pend ? pend + ' premios' : G.Metas ? 'Nivel ' + G.Metas.lvl() : '', () => go('metas'), { dot: !!pend, subCol: pend ? '#ff8a9a' : null }],
      ['👥', 'MI PEÑA', 'Banda ' + Math.min(M.BANDAS.length, (d.banda | 0) + 1) + '/' + M.BANDAS.length, () => go('pena')],
      ['👤', 'MI PILOTO', P ? (pp ? pp + (pp === 1 ? ' punto' : ' puntos') : 'Nivel ' + P.level()) : '', () => go('piloto'), { dot: !!pp, subCol: pp ? '#ffd36b' : null }],
      ['⚙', 'AJUSTES', acc.sub, () => go('settings'), { subCol: acc.col }],
    ];
    nav.forEach(([ic, t, sub, fn, o], i) => navItem(nx + i * nw, ny, nw, nh, ic, t, sub, fn, o));
  }
  S.home = () => {
    if (G.Inicio && G.Inicio.on) return G.Inicio.home(); // v2.0: inicio vivo (js/inicio.js)
    if (G.SOLO_MOTOS && root.Motos && root.Motos.stage) return homeMotos();
    const c = G.ctx, bg = Scenes.img('menu3d'), own = Save.car(), b = Cars.BODIES[G.save.cur];
    if (bg) c.drawImage(bg, 0, 0, W, H); else { c.fillStyle = G.COL.BG; c.fillRect(0, 0, W, H); }
    // anillo de luz que late bajo el coche
    const cx = 200, gy = 238, pulse = 0.5 + 0.5 * Math.sin(G.clock * 2.4);
    c.save(); c.globalCompositeOperation = 'lighter';
    const gl = c.createRadialGradient(cx, gy, 10, cx, gy, 150); gl.addColorStop(0, `rgba(255,120,40,${0.1 + 0.12 * pulse})`); gl.addColorStop(1, 'rgba(255,120,40,0)');
    c.fillStyle = gl; c.save(); c.translate(cx, gy); c.scale(1, 0.22); c.beginPath(); c.arc(0, 0, 150, 0, 7); c.fill(); c.restore();
    c.restore();
    const P = Math.min(1.5, 240 / (b.L * Cars.K)), Lp = b.L * Cars.K * P, ang = 0; // aparcado: las ruedas no giran
    c.save(); c.beginPath(); c.rect(0, gy, W, 30); c.clip(); c.globalAlpha = 0.3; c.translate(0, 2 * gy + 2); c.scale(1, -1); Cars.draw(c, own.look, cx + Lp / 2, gy, P, ang, {}); c.restore();
    Cars.draw(c, own.look, cx + Lp / 2, gy, P, ang, { beam: true, pitch: Math.sin(G.clock * 3) * 0.003 });
    // cabecera: logo más pequeño (deja sitio al coche) y la tienda
    const vg = c.createLinearGradient(0, 0, 0, 92); vg.addColorStop(0, 'rgba(3,6,10,.85)'); vg.addColorStop(1, 'rgba(3,6,10,0)'); c.fillStyle = vg; c.fillRect(0, 0, W, 92);
    G.outlined('ZONA', 14, 33, 28, '#ffffff', 'left', 5);
    c.font = 'italic 900 28px ' + (G.FONT || 'sans-serif'); G.outlined('AZUL', 14 + c.measureText('ZONA').width + 8, 33, 28, '#2fd6ff', 'left', 5);
    if (G.Piloto) G.Piloto.chip(252, 9); // v0.53
    { const bw = G.moneyBadge(W - 10, 10) || 180, p = 0.5 + 0.5 * Math.sin(G.clock * 3); // v0.38: TIENDA
      if (G.abrirTienda) { G.button(W - 10 - bw - 104, 6, 94, 30, '🛒 TIENDA', 'green', () => G.abrirTienda(null, 'home'), 13);
        if (!(G.save.compras || {}).inicio) { c.fillStyle = `rgba(255,64,88,${0.7 + 0.3 * p})`; c.beginPath(); c.arc(W - 10 - bw - 14, 8, 5, 0, 7); c.fill(); } } }
    // ficha del coche (más baja y compacta)
    const sp = Cars.spec(G.save.cur, own.up), fy = 252;
    G.cutBox(17, fy + 3, 386, 40, 12); c.fillStyle = 'rgba(0,0,0,.55)'; c.fill(); G.cutBox(14, fy, 386, 40, 12); c.fillStyle = 'rgba(8,11,16,.9)'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#2c3849'; c.stroke(); // v0.93
    c.fillStyle = G.K.yellow; c.fillRect(14, fy, 4, 40);
    Cars.logo(c, b.brand, 31, fy + 20, 9);
    G.textFit(Cars.fullName(G.save.cur), 47, fy + 18, 14, 250, '#ffffff', 'left', 800, true);
    G.textFit(motorName(G.save.cur, own.up) + (sp.maxBoost ? ' · ' + G.fmt(sp.maxBoost, 2) + ' bar' : '') + ' · ¼ milla ' + G.fmt(Cars.estimate(G.save.cur, own.up), 2) + ' s', 47, fy + 32, 9.5, 270, G.COL.MUTED, 'left', 700);
    G.outlined(String(Cars.power(G.save.cur, own.up)), 368, fy + 28, 22, G.COL.ORANGE, 'right'); G.text('CV', 372, fy + 28, 10, G.COL.INK, 'left', 800);
    if (!ui.dailyDone) { ui.dailyDone = true; const n = Save.daily(); if (n) Snd.gem(); if (n) G.toast('Premio diario: +' + n + ' diamantes (racha de ' + G.save.daily.streak + (G.save.daily.streak === 1 ? ' día)' : ' días)'), '#bff1ff'); }
    // columna derecha: HISTORIA y los modos de juego (2 × 3, más altos que antes: mejor para el dedo)
    const X = 418, BW = 208, sw = 101, th = 56, s = G.save.story;
    tile(X, 48, BW, 56, 'HISTORIA', s && s.fin ? 'Final: ' + (HISTORIA.FINALES[s.fin] || {}).t : s ? (HISTORIA.CAPS[(HISTORIA.E[s.esc] || {}).cap || 0] || '').split(' · ')[0] + ' · sigue donde lo dejaste' : 'Puerto Rojo te espera · 5 finales', () => go('story'), true);
    const modes = [
      ['LIGA', G.save.career >= CAREER.length ? 'Completa' : (G.save.career + 1) + '/' + CAREER.length, () => { ui.tier = null; go('career'); }],
      ['RÁPIDA', '1v1 o 1v4', () => go('quick')],
      ['LIBRE', 'Tráfico y retos', () => go('libreMenu')],
      ['EVENTOS', 'Torneo · cara o cruz', () => go('eventos')],
      ['ONLINE', G.Online && G.Online.badge() ? G.Online.badge() + ' avisos' : 'En directo · amigos', () => go('vivo')],
    ];
    const gy0 = 110, gp = 6;
    modes.forEach(([t, sub, fn], i) => tile(X + (i % 2) * (sw + gp), gy0 + Math.floor(i / 2) * (th + gp), sw, th, t, sub, fn));
    if (root.Motos) root.Motos.homeButton(X + sw + gp, gy0 + 2 * (th + gp), sw, th); // v0.59 (v0.74: dentro de la rejilla)
    // barra de abajo
    const ny = 298, nh = 58, nx = 6, nw = (W - 12) / 7, pend = G.Metas && G.Metas.pending(), acc = cuenta();
    const bar = c.createLinearGradient(0, ny - 6, 0, H); bar.addColorStop(0, 'rgba(3,6,10,0)'); bar.addColorStop(0.15, 'rgba(3,6,10,.88)'); bar.addColorStop(1, 'rgba(3,6,10,.97)');
    c.fillStyle = bar; c.fillRect(0, ny - 6, W, H - ny + 6);
    const nav = [
      ['🚗', 'COCHES', Object.keys(G.save.cars).length + '/' + Object.keys(Cars.BODIES).length, () => go('dealer')],
      ['🔧', 'TALLER', 'Tuning y piezas', () => { G.backTo = 'home'; go('garage'); }],
      ['🏠', 'MI GARAJE', 'Decora y comparte', () => { go('nave'); Snd.fx('persiana', 0.6); }],
      ['🎯', 'METAS', pend ? pend + ' premios' : G.Metas ? 'Nivel ' + G.Metas.lvl() : '', () => go('metas'), { dot: !!pend, subCol: pend ? '#ff8a9a' : null }],
      ['👤', 'CUENTA', acc.sub, () => { const bt = root.document && document.getElementById('account-button'); if (bt) bt.click(); }, { subCol: acc.col }],
      G.save.tut.race ? ['⚙', 'AJUSTES', 'Sonido y datos', () => go('settings')] : ['🏁', 'TUTORIAL', '¡Empieza aquí!', tutorialRace, { glow: true }],
      ['💬', 'DISCORD', 'Únete', () => { if (G.Share) { G.Share.open(G.Share.DISCORD); G.Metas && G.Metas.ev && G.Metas.ev('discord'); } }, { col: ['rgba(88,101,242,.95)', 'rgba(60,70,190,.95)'], ring: 'rgba(200,210,255,.5)', subCol: '#e0e4ff' }],
    ];
    nav.forEach(([ic, t, sub, fn, o], i) => navItem(nx + i * nw, ny, nw, nh, ic, t, sub, fn, o));
  };

  // ---------- Garaje ----------
  const UP_ICON = { motor: 'centralita', turbo: 'turbo', caja: 'caja', gomas: 'gomas', peso: 'peso', nitro: 'nitro' };
  const TABS = { pintura: 'PINTURA', llantas: 'LLANTAS', vinilos: 'VINILOS', kit: 'KIT', piezas: 'NEÓN', motor: 'MOTOR', escape: 'ESCAPE', mejoras: 'MEJORAS', reloj: 'RELOJ', chapa: 'REPARAR' };
  const PREP = () => G.Piloto ? G.Piloto.fx.repair() : 1; // v0.53: Mecánico
  const repairCost = (id, d) => Math.max(100, Math.round((250 + Cars.BODIES[id].price * 0.025) * (d || 0) * PREP() / 50) * 50); // v0.20
  const mecCost = (id, m) => Math.max(150, Math.round((400 + Cars.BODIES[id].price * 0.03) * (m || 0) * PREP() / 50) * 50); // v0.33: motor
  const RX = 338, RW = W - RX - 8;
  function choose(key, val) { Save.car().look[key] = val; Save.write(); Snd.click(); if (G.Guia) G.Guia.marcarEstilo(); }
  function seg(x, y, w, h, opts, key, cols, size) {
    const look = Save.car().look, ks = Object.keys(opts), n = cols || ks.length, bw = (w - (n - 1) * 5) / n;
    ks.forEach((k, i) => {
      const bx = x + (i % n) * (bw + 5), by = y + Math.floor(i / n) * (h + 5);
      G.button(bx, by, bw, h, opts[k], String(look[key]) === k ? 'on' : 'ghost', () => choose(key, typeof look[key] === 'number' ? Number(k) : k), size || 12);
    });
    return Math.ceil(ks.length / n) * (h + 5);
  }
  function swatches(y, cols, key, sz, per) {
    sz = sz || 28; per = per || 8;
    const c = G.ctx, look = Save.car().look, gap = (RW - per * sz) / (per - 1);
    cols.forEach((col, i) => {
      const x = RX + (i % per) * (sz + gap), yy = y + Math.floor(i / per) * (sz + 5), on = look[key] === col;
      G.rr(x, yy, sz, sz, 7); c.fillStyle = col; c.fill(); c.lineWidth = on ? 3 : 1.5; c.strokeStyle = on ? '#ffffff' : 'rgba(255,255,255,.18)'; c.stroke();
      G.hit(x, yy, sz, sz, () => choose(key, col));
    });
    return Math.ceil(cols.length / per) * (sz + 5);
  }
  const label = (t, y) => G.text(t, RX, y, 11, G.COL.MUTED, 'left', 700);
  // Botones de elegir con algunos bloqueados por diamantes: gems = { clave: precio }
  // v0.26: llantas en rejilla con dibujo, por páginas. Las nuevas se compran una vez (dinero o diamantes) y valen para todos los coches
  function wheelGrid(y) {
    const c = G.ctx, look = Save.car().look, ks = Object.keys(Cars.WHEELS), per = 10, pages = Math.ceil(ks.length / per);
    if (ui.wpage === undefined) ui.wpage = Math.max(0, Math.floor(ks.indexOf(look.wheel) / per));
    ui.wpage = (ui.wpage + pages) % pages;
    G.button(RX + RW - 92, y - 22, 26, 18, '‹', 'ghost', () => { ui.wpage--; Snd.click(); }, 12);
    G.text((ui.wpage + 1) + '/' + pages, RX + RW - 46, y - 9, 10, G.COL.MUTED, 'center', 800);
    G.button(RX + RW - 26, y - 22, 26, 18, '›', 'ghost', () => { ui.wpage++; Snd.click(); }, 12);
    const cw = (RW - 4 * 5) / 5, ch = 44;
    ks.slice(ui.wpage * per, ui.wpage * per + per).forEach((k, i) => {
      const x = RX + (i % 5) * (cw + 5), yy = y + Math.floor(i / 5) * (ch + 5), P = Cars.WHEEL_PRICE[k], lock = P && !Save.unlocked('wheel:' + k), on = look.wheel === k;
      G.rr(x, yy, cw, ch, 8); c.fillStyle = on ? 'rgba(255,198,26,.16)' : 'rgba(255,255,255,.05)'; c.fill(); c.lineWidth = on ? 2 : 1; c.strokeStyle = on ? G.COL.ORANGE : 'rgba(140,160,180,.25)'; c.stroke();
      try { const ws = Cars.wheelSprite({ wheel: k, rim: look.rim || '#c9ced6', size: 17, caliper: look.caliper, tire: 'normal' }, 12, 0), N = ws.logical; c.drawImage(ws, x + cw / 2 - N / 2, yy + 3, N, N); } catch (e) {}
      if (lock) { c.fillStyle = 'rgba(0,0,0,.45)'; G.rr(x, yy, cw, ch, 8); c.fill(); G.text(P.gems ? '💎' + P.gems : G.money(P.money), x + cw / 2, yy + 20, 9.5, P.gems ? '#bff1ff' : G.COL.GOLD, 'center', 900, true); }
      G.text(Cars.WHEELS[k], x + cw / 2, yy + ch - 4, 7.5, on ? '#ffffff' : '#c7d2de', 'center', 800);
      G.hit(x, yy, cw, ch, () => {
        if (!lock) { choose('wheel', k); return; }
        const ok = P.gems ? Save.unlockGems('wheel:' + k, P.gems) : (Save.spend(P.money) && (G.save.unlocks['wheel:' + k] = 1, Save.write(), true));
        if (ok) { Snd.cash(); choose('wheel', k); G.toast('¡Llanta ' + Cars.WHEELS[k] + ' comprada! Vale para todos tus coches', G.COL.GREEN); } else { G.toast(P.gems ? 'Te faltan diamantes' : 'Te falta dinero'); Snd.click(); }
      });
    });
    return 2 * (ch + 5);
  }
  function segGems(x, y, w, h, opts, key, cols, size, gems) {
    const look = Save.car().look, ks = Object.keys(opts), n = cols, bw = (w - (n - 1) * 5) / n;
    ks.forEach((k, i) => {
      const bx = x + (i % n) * (bw + 5), by = y + Math.floor(i / n) * (h + 5), price = gems[k], lock = price && !Save.unlocked(key + ':' + k);
      if (price === 'pack') { // v0.38: solo con el pack de inicio (TIENDA)
        G.button(bx, by, bw, h, lock ? '' : opts[k], String(look[key]) === k ? 'on' : lock ? 'off' : 'ghost', () => {}, size || 11);
        if (lock) G.text(opts[k], bx + (bw - 16) / 2, by + h / 2 + 4, Math.min(size || 11, 10), '#8796a8', 'center', 800);
        if (lock) G.text('🛒', bx + bw - 8, by + h / 2 + 4, 10, '#ffd36b', 'right', 800);
        G.hit(bx, by, bw, h, () => { if (lock) { G.toast('Exclusivo del PACK DE INICIO', G.COL.GOLD); G.abrirTienda && G.abrirTienda('vip', G.mode); } else choose(key, k); });
        return;
      }
      // v0.74: si está bloqueado, el nombre va a la izquierda del precio (antes el precio lo tapaba)
      G.button(bx, by, bw, h, lock ? '' : opts[k], String(look[key]) === k ? 'on' : lock ? 'off' : 'ghost', () => {}, size || 11);
      if (lock) G.text(opts[k], bx + (bw - 26) / 2, by + h / 2 + 4, Math.min(size || 11, 10), '#8796a8', 'center', 800);
      if (lock) { G.gemIcon(bx + bw - 22, by + h / 2, 5); G.text(String(price), bx + bw - 6, by + h / 2 + 4, 10, '#bff1ff', 'right', 800); }
      G.hit(bx, by, bw, h, () => {
        if (lock) { if (Save.unlockGems(key + ':' + k, price)) { Snd.cash(); choose(key, k); } else { G.toast('Te faltan diamantes'); Snd.click(); } }
        else choose(key, k);
      });
    });
    return Math.ceil(ks.length / n) * (h + 5);
  }
  S.custom = () => { // estética y mejoras rápidas (antes era el garaje)
    if (G.customTab) { ui.tab = G.customTab; G.customTab = null; } // v0.33: el garaje abre directamente REPARAR
    const c = G.ctx; c.fillStyle = G.COL.BG; c.fillRect(0, 0, W, H);
    showroom(0, 43, 330, 300, null, 'taller');
    G.header('ESTÉTICA Y MEJORAS', () => go('garage'));
    const ids = Object.keys(G.save.cars), id = G.save.cur, own = Save.car(), b = Cars.BODIES[id];
    Cars.logo(c, b.brand, 20, 62, 9);
    G.text(Cars.fullName(id), 34, 67, 16, '#ffffff', 'left', 800, true);
    G.text(ids.indexOf(id) + 1 + ' / ' + ids.length, 320, 67, 11, G.COL.MUTED, 'right', 700);
    bigCar(own.look, 165, 236, 270, 0);
    if (+own.up.mec >= 0.6) { const b = Cars.BODIES[own.look.body], P = Math.min(2.4, 270 / (b.L * K())); Cars.drawSteam(c, own.look, 165 + b.L * K() * P / 2, 236, P, 0, +own.up.mec, 'steam:garaje'); }
    Cars.drawPlate(c, 34, 74, 64, own.look.plate || 'normal', own.look.plateTxt || 'RR·000', G.clock); // v0.20
    if ((own.look.dmg || 0) >= 0.08 && ui.tab !== 'chapa') { G.text('Chapa ' + Math.round(own.look.dmg * 100) + ' % dañada', 104, 86, 9.5, '#ff8a9a', 'left', 800); G.hit(104, 76, 90, 14, () => { ui.tab = 'chapa'; }); }
    if ((+own.up.mec || 0) >= 0.15 && ui.tab !== 'chapa') { const m = +own.up.mec; G.text((m >= 0.6 ? '⚠ AVERIADO · ' : '🔧 Motor ') + Math.round(m * 100) + ' %', 104, 98, 9.5, m >= 0.6 ? G.COL.RED : '#ffb347', 'left', 800); G.hit(104, 88, 100, 14, () => { ui.tab = 'chapa'; }); }
    if (ui.tab === 'motor') { // dibujo del motor elegido (si ya tenemos su imagen)
      const ek = ui.eng || own.up.engine || 'serie', ic = Scenes.img(ek);
      const nm = ek.startsWith('escape_') ? 'Escape ' + Cars.EXHAUSTS[ek.slice(7)].name.toLowerCase() : Cars.ENGINES[ek].name;
      if (ic) { const sz = 68, k = sz / Math.max(ic.width, ic.height); c.drawImage(ic, 324 - ic.width * k, 76, ic.width * k, ic.height * k); G.text(nm, 324, 76 + ic.height * k + 11, 9.5, '#ffffff', 'right', 800, true); }
    }
    if (ids.length > 1) {
      const sw = d => { G.save.cur = ids[(ids.indexOf(id) + d + ids.length) % ids.length]; Save.write(); Snd.click(); };
      G.button(4, 120, 26, 50, '‹', 'ghost', () => sw(-1), 22); G.button(300, 120, 26, 50, '›', 'ghost', () => sw(1), 22);
    }
    const sp = Cars.spec(id, own.up);
    { const pw = Cars.power(id, own.up), cap = sp.cap || Cars.capOf(id), top = pw >= cap * 0.98;
      G.text(`${pw} CV · ${Math.round(sp.mass)} kg · ¼ milla ${G.fmt(Cars.estimate(id, own.up), 2)} s`, 165, 262, 12, '#ffffff', 'center', 800);
      c.fillStyle = '#1c2632'; G.rr(60, 268, 210, 5, 2.5); c.fill(); c.fillStyle = top ? G.COL.RED : G.COL.ORANGE; G.rr(60, 268, Math.max(5, 210 * Math.min(1, pw / cap)), 5, 2.5); c.fill();
      G.text(top ? 'AL TOPE · BLOQUE' : 'Tope ' + cap + ' CV', 274, 273, 8.5, top ? G.COL.RED : G.COL.MUTED, 'left', 800); }
    G.text(motorName(id, own.up) + (b.stats.ev ? ' · 4 motores · sin escape' : (sp.maxBoost ? ' · ' + G.fmt(sp.maxBoost, 2) + ' bar' : ' · atmosférico') + ' · escape ' + (Cars.EXHAUSTS[own.up.exhaust] || Cars.EXHAUSTS.serie).name.toLowerCase()), 165, 286, 11, G.COL.INK, 'center', 700);
    G.button(10, 310, 310, 42, 'CARRERA RÁPIDA', 'primary', () => go('quick'), 17);
    // pestañas
    const ks = Object.keys(TABS), tw = RW / ks.length;
    ks.forEach((k, i) => {
      const x = RX + i * tw, on = ui.tab === k;
      G.rr(x + 1, 48, tw - 2, 28, 7); c.fillStyle = on ? '#2a3a4c' : '#121a23'; c.fill();
      if (on) { c.fillStyle = G.COL.ORANGE; c.fillRect(x + 6, 73, tw - 12, 3); }
      G.text(TABS[k], x + tw / 2, 66, tw < 31 ? 7.8 : 9.5, on ? '#ffffff' : G.COL.MUTED, 'center', 800, true);
      G.hit(x, 46, tw, 32, () => { ui.tab = k; Snd.click(); });
    });
    let y = 96;
    const T = ui.tab;
    if (T === 'pintura') {
      label('Color (el primero es el de fábrica) · ' + (Cars.PAINTS.length + 1) + ' colores', y); y += 5;
      y += swatches(y, [b.color].concat(Cars.PAINTS), 'paint', 22, 10) + 8;
      label('Acabado (cromo y camaleón se desbloquean con diamantes)', y); y += 5; y += segGems(RX, y, RW, 26, Cars.FINISHES, 'finish', 4, 11.5, Cars.FINISH_GEMS);
    } else if (T === 'llantas') {
      label('Diseño · ' + Object.keys(Cars.WHEELS).length + ' llantas', y); y += 5; y += wheelGrid(y) + 4;
      label('Color de la llanta', y); y += 5; y += swatches(y, Cars.RIM_COLORS, 'rim', 22) + 6;
      label('Pinzas de freno', y); y += 5; y += swatches(y, Cars.CALIPERS, 'caliper', 22) + 6;
      label('Tamaño', y); G.text('Neumático', RX + RW * 0.42, y, 11, G.COL.MUTED, 'left', 700); y += 5;
      seg(RX, y, RW * 0.4 - 4, 20, Cars.SIZES, 'size', 5, 8.5);
      seg(RX + RW * 0.42, y, RW * 0.58, 20, Cars.TIRES, 'tire', 3, 8);
    } else if (T === 'vinilos') {
      label('Vinilo · ' + Object.keys(Cars.STICKERS).length, y); y += 5; y += seg(RX, y, RW, 20, Cars.STICKERS, 'sticker', 6, 8.5) + 4;
      label('Color', y); y += 5; y += swatches(y, Cars.STICKER_COLORS, 'stickerColor') + 8;
      label('Número (para el vinilo "Número")', y); y += 5;
      const nums = {}; for (let i = 0; i < 10; i++) nums[i] = String(i);
      y += seg(RX, y, RW, 26, nums, 'num', 10, 12) + 8;
      if (root.Patro) { const n = Patro.SLOTS.filter(([k]) => own.look[k]).length; c.save(); c.shadowColor = 'rgba(255,211,107,.6)'; c.shadowBlur = 8; G.button(RX, y, RW, 34, '🏷️ PATROCINADORES' + (n ? ' · ' + n + '/3' : ' · ¡NUEVO!'), 'primary', () => go('patro'), 13); c.restore(); } // v0.41
    } else if (T === 'chapa') { // v0.20: reparar daños y matrícula
      const look = own.look, d = look.dmg || 0;
      { // v0.33: mecánica. Los golpes fuertes, las carreras y el nitro gastan el motor; averiado corre menos, da tirones y cambia peor
        const m = +own.up.mec || 0, MW = RW - 112;
        label('Motor · averiado corre menos, da tirones y cambia más lento', y); y += 8;
        c.fillStyle = '#1c2632'; G.rr(RX, y, MW, 10, 5); c.fill();
        if (m > 0) { c.fillStyle = m < 0.3 ? G.COL.GOLD : m < 0.6 ? G.COL.ORANGE : G.COL.RED; G.rr(RX, y, Math.max(8, MW * m), 10, 5); c.fill(); }
        G.text(m < 0.02 ? 'Funciona perfecto' : Math.round(m * 100) + ' % de avería · −' + Math.round(35 * m) + ' % de fuerza', RX, y + 24, 11, m < 0.02 ? G.COL.GREEN : m >= 0.6 ? G.COL.RED : '#ffffff', 'left', 800);
        if (m >= 0.02) { const cost = mecCost(id, m);
          G.button(RX + RW - 104, y - 8, 104, 34, 'REPARAR', 'primary', () => { if (Save.spend(cost)) { delete own.up.mec; Save.write(); Snd.cash(); Snd.fx('golpe', 0.25, 2.2); G.toast('¡Motor revisado: va como el primer día!'); G.Metas && G.Metas.ev('reparar'); } else G.toast('Te falta dinero'); }, 13);
          G.text(G.money(cost), RX + RW - 52, y + 38, 10, G.COL.GOLD, 'center', 800); }
        y += 52;
      }
      label('Chapa · los golpes en conducción libre abollan y rayan el coche', y); y += 8;
      c.fillStyle = '#1c2632'; G.rr(RX, y, RW - 112, 10, 5); c.fill();
      if (d > 0) { c.fillStyle = d < 0.35 ? G.COL.GOLD : d < 0.7 ? G.COL.ORANGE : G.COL.RED; G.rr(RX, y, Math.max(8, (RW - 112) * d), 10, 5); c.fill(); }
      G.text(d < 0.02 ? 'Como nuevo' : Math.round(d * 100) + ' % de daños', RX, y + 24, 11, d < 0.02 ? G.COL.GREEN : '#ffffff', 'left', 800);
      if (d >= 0.02) { const cost = repairCost(id, d);
        G.button(RX + RW - 104, y - 8, 104, 34, 'REPARAR', 'primary', () => { if (Save.spend(cost)) { look.dmg = 0; Save.write(); Snd.cash(); Snd.fx('golpe', 0.3, 1.6); G.toast('¡Chapa y pintura como nuevas!'); G.Metas && G.Metas.ev('reparar'); } else G.toast('Te falta dinero'); }, 13);
        G.text(G.money(cost), RX + RW - 52, y + 38, 10, G.COL.GOLD, 'center', 800); }
      if ((look.mud || 0) > 0.05) { G.text('Barro ' + Math.round(look.mud * 100) + ' %', RX + 120, y + 24, 11, '#c89a6a', 'left', 800); G.button(RX + 178, y + 12, 70, 20, '🧽 LAVAR 40 €', 'green', () => { if (Save.spend(40)) { look.mud = 0; Save.write(); Snd.fx('lluvia', 0.4); G.toast('¡Lavado!'); } else G.toast('Te falta dinero'); }, 8.5); } // v0.27
      y += 48;
      label('Matrícula · más estilos en METAS y con las estrellas de cada mapa', y); y += 6;
      const sty = Object.keys(Cars.PLATE_STYLES).concat(Object.keys(Cars.MAP_PLATE).map(m => 'mapa_' + m)), bw = (RW - 15) / 4;
      sty.forEach((k, i) => {
        const bx = RX + (i % 4) * (bw + 5), by = y + Math.floor(i / 4) * 27, ok = G.Metas ? G.Metas.plateOk(k) : k === 'normal', on = (look.plate || 'normal') === k;
        G.rr(bx, by, bw, 23, 6); c.fillStyle = on ? '#2a3a4c' : '#121a23'; c.fill(); if (on) { c.lineWidth = 2; c.strokeStyle = G.COL.ORANGE; c.stroke(); }
        c.save(); if (!ok) c.globalAlpha = 0.35; Cars.drawPlate(c, bx + 4, by + 4, bw - 8, k, k.startsWith('mapa_') ? k.slice(5) : Cars.PLATE_STYLES[k], G.clock); c.restore();
        if (!ok) G.text('🔒', bx + bw - 8, by + 17, 10, '#ffffff', 'center', 800);
        G.hit(bx, by, bw, 23, () => { if (!ok) { G.toast(k.startsWith('mapa_') ? 'Coge las 10 estrellas de ese mapa en LIBRE' : 'Se gana en la TEMPORADA (METAS)'); return; } choose('plate', k); });
      });
      y += Math.ceil(sty.length / 4) * 27 + 6;
      Cars.drawPlate(c, RX, y, 150, look.plate || 'normal', look.plateTxt || 'RR·000', G.clock);
      G.button(RX + 160, y, RW - 160, 40, 'CAMBIAR TEXTO', 'ghost', () => G.ask('Texto de la matrícula (hasta 8 letras o números)', look.plateTxt || '', t => { if (t != null) { look.plateTxt = Cars.plateText(t); Save.write(); } }, 8), 12);
    } else if (T === 'kit') { // kits de carrocería dibujados sobre cada coche
      const look = own.look;
      label('Kit de carrocería (se compra una vez para este coche)', y); y += 5;
      Object.keys(Cars.KITS).forEach((k, i) => {
        const K2 = Cars.KITS[k], bw = (RW - 10) / 3, bx = RX + (i % 3) * (bw + 5), by = y + Math.floor(i / 3) * 37, cur = (look.kit || 'serie') === k;
        const has = k === 'serie' || (own.owned && own.owned['kit:' + k]);
        G.button(bx, by, bw, 32, '', cur ? 'on' : 'ghost', () => {}, 10);
        G.textFit(K2.name, bx + bw / 2, by + 14, 12, bw - 8, cur ? '#1a0d05' : '#ffffff', 'center', 800, true);
        if (has) G.text(cur ? 'PUESTO' : 'TUYO', bx + bw / 2, by + 27, 9, cur ? '#3a1d05' : G.COL.MUTED, 'center', 800);
        else if (K2.gems) { G.gemIcon(bx + bw / 2 - 12, by + 24, 4.5); G.text(String(K2.gems), bx + bw / 2 - 5, by + 28, 10, '#bff1ff', 'left', 800); }
        else G.text(G.money(Save.kitPrice(k)), bx + bw / 2, by + 28, 10, G.COL.GOLD, 'center', 800);
        G.hit(bx, by, bw, 32, () => { if (Save.kit(k)) { has ? Snd.click() : Snd.cash(); } else { G.toast(K2.gems ? 'Te faltan diamantes' : 'Te falta dinero'); Snd.click(); } });
      });
      y += 78;
      G.text((Cars.KITS[look.kit] || {}).desc || 'Carrocería de fábrica', RX, y, 10, G.COL.INK, 'left', 600); y += 10;
      label('Color del kit', y); y += 5;
      Cars.KIT_COLORS.forEach((col, i) => {
        const sz = 24, x = RX + i * (sz + 8), on = (look.kitColor || 'carroceria') === col;
        G.rr(x, y, sz, sz, 6); c.fillStyle = col === 'carroceria' ? look.paint : col === 'carbono' ? '#24272d' : col; c.fill();
        if (col === 'carbono') { c.save(); G.rr(x, y, sz, sz, 6); c.clip(); c.fillStyle = 'rgba(255,255,255,.12)'; for (let k = -sz; k < sz; k += 4) { c.beginPath(); c.moveTo(x + k, y + sz); c.lineTo(x + k + sz, y); c.lineTo(x + k + sz + 1.5, y); c.lineTo(x + k + 1.5, y + sz); c.fill(); } c.restore(); }
        if (col === 'carroceria') G.text('=', x + sz / 2, y + 17, 14, '#ffffff', 'center', 900, true);
        G.rr(x, y, sz, sz, 6); c.lineWidth = on ? 3 : 1.5; c.strokeStyle = on ? '#ffffff' : 'rgba(255,255,255,.18)'; c.stroke();
        G.hit(x, y, sz, sz, () => choose('kitColor', col));
      });
      y += 32;
      label('Salida de escape (en 3D)', y); y += 5; y += seg(RX, y, RW, 22, Cars.TIPS, 'tip', 5, 9.5) + 4;
      label('Pegatina', y); y += 5; y += seg(RX, y, RW, 22, Cars.DECALS, 'decal', 4, 10);
    } else if (T === 'piezas') { // neón, faros y altura
      label('Neón de los bajos', y); y += 5; y += segGems(RX, y, RW, 22, Cars.NEONS, 'neon', 5, 10.5, { arcoiris: 25, oro: 'pack' }) + 4;
      label('Efecto del neón', y); y += 5; y += segGems(RX, y, RW, 22, Cars.NEON_MODES, 'neonMode', 5, 10.5, Cars.NEON_GEMS) + 8;
      [['Altura', Cars.HEIGHTS, 'height'], ['Faros', Cars.LIGHTS, 'lights']]
        .forEach(([l, o, k], i) => { const yy = y + i * 34; G.text(l, RX, yy + 18, 12, '#9fb2c6', 'left', 700); seg(RX + 50, yy, RW - 50, 26, o, k, undefined, 12); });
      G.text('El neón se ve de noche y en la lluvia. Arcoíris, Ola y Estrobo con diamantes.', RX, y + 82, 9.5, G.COL.MUTED, 'left', 600);
    } else if (T === 'motor' && b.stats.ev) { // eléctrico: no hay motor que cambiar ni escape
      G.panel(RX - 4, y, RW + 8, 120, 0.85);
      G.text('COCHE ELÉCTRICO', RX + 8, y + 26, 15, '#7fe8ff', 'left', 900, true);
      G.wrap('Cuatro motores eléctricos y par instantáneo desde parado. No lleva motor de gasolina ni escape: sube la potencia en MEJORAS y ajusta la caja en el banco.', RX + 8, y + 48, RW - 10, 11, G.COL.INK, 15, 'left', 600);
    } else if (T === 'motor') {
      label('Cambio de motor (se compra una vez; cambiar entre los tuyos es gratis)', y - 4);
      Object.keys(Cars.ENGINES).forEach((k, i) => {
        const E = Cars.ENGINES[k], yy = y + 2 + i * 19, cur = (own.up.engine || 'serie') === k, has = Save.owns('engine', k);
        if (cur) { G.rr(RX - 3, yy - 1, RW + 6, 20, 6); c.fillStyle = '#1f3040'; c.fill(); }
        const nm = k === 'serie' ? 'De serie · ' + SND_NAME[b.snd] : E.name;
        G.text(nm, RX + 2, yy + 13, 11.5, cur ? '#ffffff' : ui.eng === k ? G.COL.GOLD : G.COL.INK, 'left', 800);
        G.hit(RX - 3, yy - 1, 190, 20, () => { ui.eng = k; Snd.click(); });
        G.text('≈' + Cars.power(id, Object.assign({}, own.up, { engine: k === 'serie' ? undefined : k })) + ' CV', RX + 186, yy + 13, 10.5, G.COL.MUTED, 'right', 700);
        const lbl = cur ? 'PUESTO' : has ? 'PONER' : G.money(E.price);
        G.button(RX + 194, yy, RW - 194, 18, lbl, cur ? 'off' : has ? 'ghost' : G.save.money >= E.price ? 'green' : 'off', () => { if (Save.part('engine', k)) { has ? Snd.click() : Snd.cash(); } }, 10.5);
      });
    } else if (T === 'escape') {
      if (b.stats.ev) { G.wrap('Este coche es eléctrico: no lleva escape, llamas de combustión ni humo negro.', RX, y + 15, RW, 15, G.COL.INK, 22); return; }
      label('Escape · compra una vez y vuelve a montarlo gratis', y); y += 12;
      Object.keys(Cars.EXHAUSTS).forEach((k, i) => {
        const E = Cars.EXHAUSTS[k], on = (own.up.exhaust || 'serie') === k, has = Save.owns('exhaust', k), bw = RW / 3;
        G.button(RX + i * bw, y, bw - 4, 32, E.name + (has ? '' : ' ' + G.money(E.price)), on ? 'on' : has ? 'ghost' : G.save.money >= E.price ? 'green' : 'off', () => { if (Save.part('exhaust', k)) Snd.cash(); }, 10);
      });
      y += 58; label('Dónde sale · tubo visible sobre el capó', y); y += 12;
      Object.keys(Cars.OUTLETS).forEach((k, i) => {
        const E = Cars.OUTLETS[k], on = (own.look.outlet || 'trasero') === k, has = !E.price || !!(own.owned || {})['outlet:' + k];
        G.button(RX + i * RW / 2, y, RW / 2 - 4, 34, E.name + (has ? '' : ' ' + G.money(E.price)), on ? 'on' : has ? 'ghost' : G.save.money >= E.price ? 'green' : 'off', () => { if (Save.outlet(k)) Snd.cash(); }, 11);
      });
      y += 62; label('Humo bajo carga · cambia con el motor, turbo y acelerador', y); y += 12;
      seg(RX, y, RW, 30, Cars.SMOKE, 'smoke', 3, 10.5);
      G.wrap('Gasolina: chorro azul con llamarada naranja al cambiar, cortar y soltar gas. Diésel preparado: humo negro espeso, sin petardazos de gasolina.', RX, y + 48, RW, 11, G.COL.MUTED, 16);
    } else if (T === 'reloj') { // v0.16: cuentavueltas para la carrera
      const Gg = G.Gauge, sel = ui.gsel || Gg.cur(), sk = Gg.SKINS[sel], t = G.clock % 3.2, rpm = t < 2.4 ? 1200 + 7400 * Math.pow(t / 2.4, 0.8) : 8600 - 7400 * (t - 2.4) / 0.8;
      c.fillStyle = 'rgba(5,9,14,.6)'; G.rr(RX, y - 4, 112, 210, 10); c.fill();
      Gg.draw(c, RX + 56, y + 58, 46, { rpm, gear: 1 + Math.min(5, rpm / 1800 | 0), v: rpm / 160, shifting: 0, cut: 0 }, Phys.CAR, sel);
      G.text(sk.n, RX + 56, y + 128, 14, '#ffffff', 'center', 900, true);
      G.wrap(sk.d, RX + 56, y + 144, 100, 9.5, G.COL.MUTED, 11, 'center');
      const own = Gg.owned(sel), on = Gg.cur() === sel;
      G.button(RX + 6, y + 176, 100, 26, on ? 'PUESTO' : own ? 'PONER' : sk.g ? sk.g + ' ♦' : G.money(sk.p), on ? 'off' : own ? 'green' : 'primary', () => Gg.buy(sel), 11);
      Object.keys(Gg.SKINS).forEach((k, i) => {
        const S2 = Gg.SKINS[k], yy = y - 4 + i * 30, mine = Gg.owned(k);
        G.button(RX + 118, yy, RW - 118, 26, '', ui.gsel === k || (!ui.gsel && Gg.cur() === k) ? 'on' : 'ghost', () => { ui.gsel = k; }, 11);
        const dark = ui.gsel === k || (!ui.gsel && Gg.cur() === k);
        G.text(S2.n, RX + 128, yy + 17, 11.5, dark ? '#1a0d05' : '#ffffff', 'left', 800, true);
        if (Gg.cur() === k) G.text('✔', RX + RW - 10, yy + 17, 12, dark ? '#1a0d05' : G.COL.GREEN, 'right', 900);
        else if (mine) G.text('tuyo', RX + RW - 10, yy + 17, 10, dark ? '#1a0d05' : G.COL.GREEN, 'right', 800);
        else if (S2.g) { G.gemIcon(RX + RW - 30, yy + 13, 5); G.text(String(S2.g), RX + RW - 10, yy + 17, 10.5, dark ? '#1a0d05' : '#bff1ff', 'right', 800); }
        else G.text(G.money(S2.p), RX + RW - 10, yy + 17, 10, dark ? '#1a0d05' : G.COL.GOLD, 'right', 800);
      });
    } else if (T === 'mejoras') {
      Object.keys(Cars.UPGRADES).forEach((k, i) => {
        const U = Cars.UPGRADES[k], lvl = own.up[k] || 0, yy = y - 8 + i * 42, max = lvl >= U.max, price = Cars.upPrice(id, k, lvl);
        const ic = Scenes.img(UP_ICON[k]), ix = 40;
        if (ic) { const k2 = 34 / Math.max(ic.width, ic.height); c.drawImage(ic, RX + 17 - ic.width * k2 / 2, yy + 19 - ic.height * k2 / 2, ic.width * k2, ic.height * k2); }
        G.text(U.name, RX + ix, yy + 15, 13, '#ffffff', 'left', 800, true);
        G.text(U.desc, RX + ix, yy + 30, 9.5, G.COL.MUTED, 'left', 600);
        for (let p = 0; p < U.max; p++) { c.fillStyle = p < lvl ? G.COL.ORANGE : '#24303d'; G.rr(RX + ix + 92 + p * 12, yy + 6, 9, 9, 3); c.fill(); }
        G.button(RX + RW - 92, yy + 4, 92, 30, max ? 'MÁXIMO' : G.money(price), max ? 'off' : G.save.money >= price ? 'green' : 'off',
          () => { if (Save.upgrade(k)) Snd.cash(); }, 13);
      });
    }
  };

  // ---------- Concesionario ----------
  S.dealer = () => {
    const c = G.ctx, list = byPrice(); ui.dealer = (ui.dealer + list.length) % list.length;
    const id = list[ui.dealer], b = Cars.BODIES[id], B = Cars.BRANDS[b.brand], owned = !!G.save.cars[id];
    c.fillStyle = G.COL.BG; c.fillRect(0, 0, W, H);
    showroom(0, 43, 370, H, B.color + '30', 'concesionario');
    G.header('CONCESIONARIO', () => go('home'));
    if (G.Vida) G.button(236, 8, 132, 28, '🔑 SEGUNDA MANO', 'ghost', () => { G.backUsados = 'dealer'; go('usados'); }, 12);
    if (G.Coleccion) { const ap = G.Coleccion.albPending(); G.button(236, 40, 64, 22, (ap ? '● ' : '') + 'ÁLBUM', ap ? 'green' : 'ghost', () => go('album'), 10); G.button(304, 40, 64, 22, '🔧 RESTAURAR', G.save.resto && G.save.resto.done ? 'ghost' : 'primary', () => go('restaurar'), 9); } // v0.29
    const look = owned ? G.save.cars[id].look : Cars.defaultCfg(id), secret = G.Secretos && G.Secretos.locked(id);
    Cars.logo(c, b.brand, 28, 74, 15);
    G.text(B.name.toUpperCase() + ' · ' + B.from, 50, 68, 11, B.color, 'left', 800);
    G.outlined(secret ? '? ? ?' : b.name, 50, 92, 24, '#ffffff');
    if (!secret && G.rarezaBadge) G.rarezaBadge(id, 14, 128); // v0.38: rareza
    G.text(secret ? 'Coche secreto: se consigue jugando, no con dinero.' : b.desc, 14, 116, 12, G.COL.INK, 'left', 600);
    if (secret) { // v0.26: coche secreto sin conseguir: silueta negra con «?»
      const P = Math.min(2.4, 300 / (b.L * K())); G.Secretos.silhouette(c, look, 185 + b.L * K() * P / 2, 290, P);
      const pul = 0.75 + 0.25 * Math.sin(G.clock * 4); c.globalAlpha = pul; G.outlined('?', 185, 236, 64, '#7fe8ff', 'center', 6); c.globalAlpha = 1;
    } else bigCar(look, 185, 290, 300, 0);
    G.button(4, 170, 28, 60, '‹', 'ghost', () => { ui.dealer--; Snd.click(); }, 22);
    G.button(338, 170, 28, 60, '›', 'ghost', () => { ui.dealer++; Snd.click(); }, 22);
    G.text((ui.dealer + 1) + ' / ' + list.length, 185, 350, 11, G.COL.MUTED, 'center', 700);
    if (secret) {
      const X = 386, BW = W - X - 14;
      const S2 = G.Secretos.SECRETS[id], pr = S2.prog ? S2.prog() : null;
      G.outlined('COCHE SECRETO', X, 100, 22, '#7fe8ff');
      G.wrap('No se compra. ' + S2.how + '.', X, 128, BW, 13, '#ffffff', 16);
      if (pr) { c.fillStyle = '#1c2632'; G.rr(X, 190, BW, 10, 5); c.fill(); c.fillStyle = '#7fe8ff'; G.rr(X, 190, BW * Math.min(1, pr[0] / pr[1]), 10, 5); c.fill(); G.text(Math.min(pr[0], pr[1]) + ' / ' + pr[1], X + BW, 214, 11, G.COL.MUTED, 'right', 800); }
      G.text('Marcas y modelos inventados.', X + BW / 2, 340, 10.5, '#4f5d6c', 'center', 600);
      return;
    }
    const sp = Cars.spec(id), cv = Cars.power(id), et = Cars.estimate(id), X = 386, BW = W - X - 14;
    G.bar(X, 70, BW, cv / 700, G.COL.ORANGE, 'Potencia', cv + ' CV');
    G.bar(X, 98, BW, (2000 - sp.mass) / 1100, '#7fe8ff', 'Ligereza', Math.round(sp.mass) + ' kg');
    G.bar(X, 126, BW, (sp.mu - 1.3) / 0.75, G.COL.GREEN, 'Agarre', sp.mu >= 1.75 ? 'Excelente' : sp.mu >= 1.55 ? 'Bueno' : 'Normal');
    G.bar(X, 154, BW, (13 - et) / 3.6, G.COL.GOLD, '¼ de milla (de serie)', G.fmt(et, 2) + ' s');
    G.textFit('Motor: ' + SND_NAME[b.snd] + (b.stats.ev ? '' : sp.maxBoost ? ' · sobrealimentado' : ' · atmosférico'), X, 192, 11.5, W - X - 10, G.COL.MUTED, 'left', 700);
    G.outlined(G.money(b.price), X, 236, 30, owned ? G.COL.MUTED : G.COL.GOLD);
    if (owned) G.button(X, 252, BW, 46, G.save.cur === id ? 'ES TU COCHE ACTUAL' : 'ES TUYO · USAR', G.save.cur === id ? 'off' : 'green', () => { G.save.cur = id; Save.write(); Snd.click(); }, 17);
    else if (G.save.money >= b.price) G.button(X, 252, BW, 46, 'COMPRAR', 'primary', () => { if (Save.buy(id)) { Snd.cash(); if (G.entrega) G.entrega(id, 'dealer'); else go('garage'); } }, 19);
    else { // v0.38: te faltan X € → completar con diamantes
      G.button(X, 252, BW, 46, '', 'ghost', () => G.falta ? G.falta(id, () => { if (Save.buy(id)) { Snd.cash(); G.entrega(id, 'dealer'); } }) : null);
      G.text('TE FALTAN ' + G.money(b.price - G.save.money), X + BW / 2, 271, 14, '#ffffff', 'center', 900, true);
      G.text('toca para conseguirlo ya 💎', X + BW / 2, 288, 10.5, '#bff1ff', 'center', 800);
    }
    G.text('Marcas y modelos inventados.', X + BW / 2, 340, 10.5, '#4f5d6c', 'center', 600);
    if (G.drawFalta) G.drawFalta();
  };
  G.verCoche = id => { const i = byPrice().indexOf(id); if (i >= 0) { ui.dealer = i; go('dealer'); } }; // v0.38

  // ---------- Modo carrera ----------
  function raceVs(o) { if (G.Clima && G.Clima.fits(o) && o.clima === undefined) o.clima = G.Clima.at(o.map); ui.vs = o; go('vs'); } // v0.54: tiempo
  G.raceVs = raceVs; // v0.19: eventos y amigos
  S.career = () => {
    const c = G.ctx; c.fillStyle = G.COL.BG; c.fillRect(0, 0, W, H);
    G.header('CARRERA', () => go('home'));
    const cur = G.save.career, curTier = Math.min(2, Math.floor(cur / 5));
    if (ui.tier === null) ui.tier = curTier;
    TIERS.forEach((t, i) => {
      const open = i <= curTier, x = 10 + i * 208;
      G.button(x, 50, 202, 30, (open ? '' : '× ') + t.toUpperCase(), ui.tier === i ? 'on' : open ? 'ghost' : 'off', () => { ui.tier = i; Snd.click(); }, 14);
    });
    for (let j = 0; j < 5; j++) {
      const i = ui.tier * 5 + j, r = Save.rival(i), cr = CAREER[i], y = 88 + j * 54, beaten = i < cur, next = i === cur, locked = i > cur;
      G.rr(10, y, W - 20, 49, 10); c.fillStyle = next ? '#1a2634' : '#121a23'; c.fill();
      c.lineWidth = r.boss ? 2.5 : 1.5; c.strokeStyle = r.boss ? G.COL.GOLD : next ? G.COL.ORANGE : '#26323f'; c.stroke();
      c.save(); G.rr(12, y + 2, 120, 45, 9); c.clip(); c.globalAlpha = locked ? 0.35 : 1;
      const b = Cars.BODIES[cr.body], P = 104 / (b.L * K()); Cars.draw(c, r.cfg, 18 + b.L * K() * P, y + 44, P, 0, {});
      c.restore(); c.globalAlpha = 1;
      const face = r.face && Scenes.img(r.face), tx = face ? 184 : 142;
      if (face) { c.save(); G.rr(136, y + 3, 43, 43, 8); c.fillStyle = '#0b1118'; c.fill(); c.clip(); c.globalAlpha = locked ? 0.35 : 1; c.drawImage(face, 133, y + 3, 49, 49); c.restore(); }
      G.text((i + 1) + '. ' + r.name, tx, y + 21, 17, locked ? '#5b6b7c' : '#ffffff', 'left', 800, true);
      if (r.boss) { G.rr(tx + G.ctx.measureText(G.L((i + 1) + '. ' + r.name)).width + 8, y + 7, 40, 17, 8); c.fillStyle = G.COL.GOLD; c.fill(); G.text('JEFE', tx + G.ctx.measureText(G.L((i + 1) + '. ' + r.name)).width + 28, y + 20, 11, '#3a2a00', 'center', 900); }
      G.text(Cars.fullName(cr.body) + ' · ' + Scenes.SCENES[r.map].name, tx, y + 39, 11, G.COL.MUTED, 'left', 700);
      const tro = beaten && Scenes.img(r.boss ? 'trofeo_oro' : 'trofeo_plata');
      if (tro) c.drawImage(tro, 474, y + 11, 28, 28 * tro.height / tro.width);
      G.text('Premio ' + G.money(beaten ? r.reward * 0.3 : r.reward), 470, y + 30, 13, beaten ? G.COL.MUTED : G.COL.GOLD, 'right', 800);
      const o = { rivalFace: r.face, rivalName: r.name, rivalCfg: r.cfg, rivalSpec: r.spec, rivalUp: r.up, skill: r.skill, reward: r.reward, map: r.map, career: i, boss: r.boss, back: 'career' };
      if (next) { G.button(W - 130, y + 9, 112, 31, 'CORRER', 'primary', () => raceVs(o), 15); G.Guia && G.Guia.foco('liga', W - 130, y + 9, 112, 31, '¡Rétale!'); } // v0.83
      else if (beaten) G.button(W - 130, y + 9, 112, 31, 'REPETIR', 'ghost', () => raceVs(o), 14);
      else G.text('BLOQUEADO', W - 74, y + 30, 12, '#4f5d6c', 'center', 800);
    }
  };

  // ---------- Carrera rápida ----------
  S.quick = () => {
    const c = G.ctx; c.fillStyle = G.COL.BG; c.fillRect(0, 0, W, H);
    G.header('CARRERA RÁPIDA', () => go('home'));
    G.text('Dificultad', 14, 62, 11, G.COL.MUTED, 'left', 700);
    Object.keys(Phys.LEVELS).forEach((k, i) => G.button(84 + i * 112, 48, 106, 26, Phys.LEVELS[k].name, G.save.level === k ? 'on' : 'ghost', () => { G.save.level = k; Save.write(); Snd.click(); }, 13));
    G.text('Rival con un coche igual de rápido que el tuyo.', W - 14, 66, 11, G.COL.INK, 'right', 600);
    if (!ui.map) ui.map = 'aleatorio';
    mapRow(Scenes.ids.concat('aleatorio'), 86, 58, 'map');
    // modo y distancia (v0.13)
    const MX = 14 + 123, MY = 172;
    G.text('Modo', MX + 8, MY + 12, 11, G.COL.MUTED, 'left', 700);
    [['1v1', '1 CONTRA 1'], ['1v4', '1 CONTRA 4']].forEach(([k, t], i) => G.button(MX + 8 + i * 122, MY + 18, 116, 30, t, ui.modo === k ? 'on' : 'ghost', () => { ui.modo = k; Snd.click(); }, 13));
    G.text('Distancia', MX + 260, MY + 12, 11, G.COL.MUTED, 'left', 700);
    Object.keys(Phys.DISTS).forEach((k, i) => G.button(MX + 260 + i * 78, MY + 18, 72, 30, Phys.DISTS[k].name, ui.dist === k ? 'on' : 'ghost', () => { ui.dist = k; Snd.click(); }, 13));
    G.text(ui.modo === '1v4' ? 'Cuatro rivales a la vez: gana el primero en cruzar la meta.' : 'Un rival, cara a cara.', MX + 8, MY + 66, 10.5, G.COL.INK, 'left', 600);
    G.text(ui.dist === 'cuarto' ? 'La clásica: salida y cambios lo son todo.' : 'Más larga: cuenta la velocidad punta (desarrollos y potencia).', MX + 260, MY + 66, 10.5, G.COL.INK, 'left', 600);
    const reward = Math.round(({ facil: 300, normal: 700, dificil: 1500 }[G.save.level] + Math.round(Cars.BODIES[G.save.cur].price * 0.02)) * (ui.modo === '1v4' ? 1.6 : 1) * { cuarto: 1, media: 1.3, milla: 1.6 }[ui.dist] / 10) * 10;
    G.text('Premio si ganas', 14, 284, 11, G.COL.MUTED, 'left', 700);
    G.outlined(G.money(reward), 14, 312, 24, G.COL.GOLD);
    G.button(250, 270, W - 264, 56, 'BUSCAR RIVAL', 'primary', () => {
      const own = Save.car(), map = ui.map === 'aleatorio' ? Scenes.ids[Math.random() * Scenes.ids.length | 0] : ui.map;
      const names = [['Dani', 'novato'], ['Valeria', 'rica'], ['DJ Voltio', 'dj'], ['Marta', 'periodista'], ['Tomás', 'desguace'], ['Don Ramón', 'abuelo'], ['Rosa', 'mecanica'], ['Ryo', 'drifter'], ['Pixel', 'hacker'], ['Bulldog', 'maton'], ['Álex Vega', 'piloto'], ['Paco', 'camionero']];
      const cfg = Cars.randomCfg(), Lv = Phys.LEVELS[G.save.level];
      const pick = names.sort(() => Math.random() - 0.5), mine = Cars.spec(G.save.cur, own.up);
      const pack = ui.modo === '1v4' ? [0.97, 0.99, 1.015].map((perf, i) => { const pc = Cars.randomCfg(); return { name: pick[i + 1][0], face: 'cara_' + pick[i + 1][1], cfg: pc, spec: Object.assign(Cars.spec(G.save.cur, own.up), { name: Cars.fullName(pc.body) }), skill: Lv, perf }; }) : [];
      raceVs({ rivalName: pick[0][0], rivalFace: 'cara_' + pick[0][1], rivalCfg: cfg, rivalUp: {}, rivalSpec: Object.assign(mine, { name: Cars.fullName(cfg.body) }), skill: Lv, reward, map, career: -1, back: 'quick', dist: ui.dist, pack });
    }, 22);
    G.text('Consejo: en las calles mojadas hay charcos; patinas menos si sales suave.', W / 2, 348, 10.5, G.COL.MUTED, 'center', 600);
  };

  // ---------- Tutorial: carrera guiada a cámara lenta ----------
  function tutorialRace() {
    const own = Save.car(), mine = Cars.spec(G.save.cur, own.up), cfg = Cars.defaultCfg(Cars.DEF);
    G.save.tut.race = 1; Save.write(); Snd.click();
    G.Race.start({ rivalName: 'Nils', rivalCfg: cfg, rivalUp: {}, rivalSpec: Object.assign(mine, { name: Cars.fullName(Cars.DEF) }), skill: Object.assign({}, SKILL.novato, { perf: 0.9 }),
      rivalFace: 'cara_nils', reward: 500, map: Scenes.ids[0], career: -1, back: 'home', dist: 'cuarto', pack: [], tutorial: true });
  }
  G.tutorialRace = tutorialRace;

  // ---------- Conducción libre: elegir mapa ----------
  // v0.31: fila de mapas por páginas (ya hay demasiados para una sola fila)
  function mapRow(maps, y, th, key) {
    const c = G.ctx, per = 5, pages = Math.ceil(maps.length / per), pk = key + 'P';
    if (ui[pk] === undefined) ui[pk] = Math.max(0, Math.floor(maps.indexOf(ui[key]) / per));
    ui[pk] = Math.max(0, Math.min(pages - 1, ui[pk]));
    const tw = (W - 80 - (per - 1) * 6) / per;
    G.button(10, y + th / 2 - 16, 24, 32, '‹', ui[pk] ? 'ghost' : 'off', () => { ui[pk]--; Snd.click(); }, 16);
    G.button(W - 34, y + th / 2 - 16, 24, 32, '›', ui[pk] < pages - 1 ? 'ghost' : 'off', () => { ui[pk]++; Snd.click(); }, 16);
    maps.slice(ui[pk] * per, ui[pk] * per + per).forEach((m, i) => {
      const x = 40 + i * (tw + 6), on = ui[key] === m, wx = key !== 'lmap' && m !== 'aleatorio' && G.Clima ? G.Clima.at(m) : null; // v0.54: tiempo de ahora
      c.save(); G.rr(x, y, tw, th, 9); c.clip();
      if (m === 'aleatorio') { c.fillStyle = '#1a2430'; c.fillRect(x, y, tw, th); G.outlined('?', x + tw / 2, y + th * 0.75, 36, G.COL.ORANGE, 'center'); }
      else { c.translate(x, y); c.scale(tw / 640, th / 300); Scenes.draw(c, m, G.clock * 10, 40, G.clock, { W: 640, top: 0, horizon: 170, roadTop: 200, laneY: 250, curbY: 290, bottom: 300 }); Scenes.rain(c, m, G.clock, { W: 640, top: 0, bottom: 300 }, 0, wx === 'lluvia' ? 0.8 : 0); }
      c.restore();
      G.rr(x, y, tw, th, 9); c.lineWidth = on ? 3 : 1.5; c.strokeStyle = on ? G.COL.ORANGE : '#33404e'; c.stroke();
      if (wx && wx !== 'seco') G.text(G.Clima.T[wx].ico, x + tw - 4, y + 15, 12, '#ffffff', 'right', 700);
      G.text(m === 'aleatorio' ? 'Aleatorio' : Scenes.SCENES[m].name.split(' (')[0], x + tw / 2, y + th + 13, 10.5, on ? '#ffffff' : G.COL.INK, 'center', 800);
      G.hit(x, y, tw, th + 18, () => { ui[key] = m; Snd.click(); });
    });
    G.text((ui[pk] + 1) + '/' + pages, W - 22, y + th + 13, 9, G.COL.MUTED, 'center', 700);
  }
  S.libreMenu = () => {
    const c = G.ctx; c.fillStyle = G.COL.BG; c.fillRect(0, 0, W, H);
    G.header('CONDUCCIÓN LIBRE', () => go('home'));
    G.moneyBadge(W - 10, 8);
    const th = 64; if (!ui.lmap) ui.lmap = Scenes.ids[0];
    mapRow(Scenes.ids, 54, th, 'lmap');
    const y0 = 54 + th + 26, F = G.save.free;
    G.panel(14, y0, 380, H - y0 - 10, 0.9);
    G.textFit('Cuatro carriles, tráfico y coches aparcados. Cuanto más corres, más se aleja la cámara.', 26, y0 + 20, 10.5, 360, G.COL.INK, 'left', 600);
    G.textFit('Pasa rozando a los coches para hacer combos y ganar dinero. Los retos dan diamantes.', 26, y0 + 36, 10.5, 360, G.COL.INK, 'left', 600);
    G.textFit('Radares: pásalos a más de 160 km/h para cobrar la foto… y cuidado, que a 240 sale la policía.', 26, y0 + 52, 10.5, 360, G.COL.INK, 'left', 600);
    G.text('Punta récord: ' + G.speed(F.best || 0) + ' ' + G.unit() + ' · ' + G.fmt((F.km || 0), 1) + ' km · radar ' + G.speed(F.radar || 0), 26, y0 + 72, 11, G.COL.GOLD, 'left', 800);
    // v0.17: bocina y caja de cambios
    G.text('BOCINA', 26, y0 + 102, 11, '#9fb2c6', 'left', 800);
    Object.keys(Snd.HORNS).forEach((k, i) => { const on = (G.save.horn || 'claxon3') === k, ok = !G.Metas || G.Metas.hornOk(k), bx = 86 + (i % 5) * 61, by = y0 + 86 + (i / 5 | 0) * 27;
      G.button(bx, by, 58, 23, (ok ? '' : '🔒') + Snd.HORNS[k], on ? 'on' : ok ? 'ghost' : 'off', () => { if (!ok) { G.toast(Snd.HORNS[k] + ': ' + Snd.HORN_LOCK[k], '#ffd36b'); Snd.horn(k, 0.4); return; } G.save.horn = k; Save.write(); Snd.horn(k); }, 9); });
    G.text('CAMBIO', 26, y0 + 160, 11, '#9fb2c6', 'left', 800);
    [['AUTOMÁTICO', false], ['MANUAL (palanca)', true]].forEach(([t, v], i) => G.button(86 + i * 152, y0 + 146, 148, 22, t, !!F.manual === v ? 'on' : 'ghost', () => { F.manual = v; Save.write(); Snd.click(); }, 10.5));
    G.text('Teclado: D gas · S freno · W/↓ carril · E/Q marchas · H bocina · N nitro · Z warnings', 26, y0 + 186, 9.5, G.COL.MUTED, 'left', 600);
    G.button(404, y0 + 20, W - 418, 70, '¡A RODAR!', 'primary', () => { Snd.click(); G.Libre.start(ui.lmap); }, 22);
    G.Guia && G.Guia.foco('libre', 404, y0 + 20, W - 418, 70, 'Recorre 1 km'); // v0.83
    { const got = ((G.save.colec || {})[ui.lmap] || 0), n = [...Array(10).keys()].filter(i => got & (1 << i)).length; // v0.19
      G.text('⭐ Coleccionables en ' + Scenes.SCENES[ui.lmap].name.split(' (')[0] + ': ' + n + '/10', 404 + (W - 418) / 2, y0 + 112, 11, G.COL.GOLD, 'center', 800);
      G.wrap('Estrellas doradas sobre los carriles. Pasa por encima. Con las 10 de un mapa: +10 diamantes.', 404, y0 + 130, W - 418, 9.5, G.COL.MUTED, 13); }
  };

  // ---------- Cara a cara ----------
  S.vs = () => {
    const c = G.ctx, o = ui.vs, L = { W, top: 0, horizon: 180, roadTop: 210, laneY: 9999, curbY: 344, bottom: H };
    Scenes.draw(c, o.map, G.clock * 3, 40, G.clock, L);
    Scenes.rain(c, o.map, G.clock, L, 0, o.clima === 'lluvia' ? 0.8 : 0);
    c.fillStyle = 'rgba(5,9,14,.5)'; c.fillRect(0, 0, W, H);
    G.outlined(Scenes.SCENES[o.map].name.toUpperCase(), W / 2, 34, 22, '#ffffff', 'center');
    const rb = Cars.BODIES[o.rivalCfg.body], mb = Cars.BODIES[G.save.cur], own = Save.car();
    Cars.draw(c, own.look, 160 + mb.L * K() * 0.6, 238, 1.2, 0, {});
    (o.pack || []).slice().reverse().forEach((p, i) => { const pb = Cars.BODIES[p.cfg.body]; Cars.draw(c, p.cfg, 420 + i * 46 + pb.L * K() * 0.4, 214 + i * 8, 0.8, 0, {}); });
    Cars.draw(c, o.rivalCfg, 480 + rb.L * K() * 0.6, 238, 1.2, 0, {});
    G.outlined('TÚ', 40, 104, 26, G.COL.ORANGE);
    G.text(Cars.fullName(G.save.cur), 40, 124, 12, G.COL.INK, 'left', 700);
    G.text('¼ milla ~' + G.fmt(Cars.estimate(G.save.cur, own.up), 2) + ' s', 40, 140, 11, G.COL.MUTED, 'left', 700);
    G.text('Carrera: ' + (Phys.DISTS[o.dist] || Phys.DISTS.cuarto).name + ((o.pack || []).length ? ' · 1 contra 4' : ''), W / 2, 62, 13, G.COL.GOLD, 'center', 800);
    const face = o.rivalFace && Scenes.img(o.rivalFace);
    if (face) {
      const g = c.createRadialGradient(W - 84, 46, 4, W - 84, 46, 60); g.addColorStop(0, 'rgba(159,196,255,.35)'); g.addColorStop(1, 'rgba(159,196,255,0)');
      c.fillStyle = g; c.fillRect(W - 150, 0, 140, 90); c.drawImage(face, W - 128, 0, 86, 86);
    }
    G.outlined((o.pack || []).length ? o.rivalName.toUpperCase() + ' +' + o.pack.length : o.rivalName.toUpperCase(), W - 40, 104, 26, '#9fc4ff', 'right');
    G.text(Cars.fullName(o.rivalCfg.body), W - 40, 124, 12, G.COL.INK, 'right', 700);
    if (o.career >= 0) G.text('¼ milla ~' + G.fmt(Cars.estimate(o.rivalCfg.body, CAREER[o.career].up), 2) + ' s', W - 40, 140, 11, G.COL.MUTED, 'right', 700);
    G.outlined('VS', W / 2, 150, 56, G.COL.ORANGE, 'center', 7);
    if (G.Clima) { G.Clima.vsChip(o, 68); G.Clima.vsTyres(o, W - 156, 306, 146, 34); }
    G.text('Premio: ' + G.money(o.career >= 0 && o.career < G.save.career ? o.reward * 0.3 : o.reward), W / 2, 270, 15, G.COL.GOLD, 'center', 800);
    G.text('Acelera en verde · Sube de marcha con las luces azules', W / 2, 288, 11, G.COL.INK, 'center', 600);
    G.button(170, 298, 300, 46, '¡A CORRER!', 'primary', () => { Snd.click(); G.Race.start(o); }, 22);
    G.button(14, 306, 120, 34, 'VOLVER', 'ghost', () => go(o.back), 13);
  };

  // ---------- Ajustes ----------
  S.settings = () => {
    const c = G.ctx, s = G.save; G.bg('poligono');
    G.header('AJUSTES', () => { ui.confirm = 0; go('home'); });
    G.panel(4, 50, 320, 306, 1);
    if (G.SOLO_MOTOS && S.mezcla) G.button(14, 56, 86, 30, '🔊 SONIDO', 'ghost', () => go('mezcla'), 11); // v1.05: mezclador y cámara
    else G.text('Sonido', 14, 76, 14, '#ffffff', 'left', 800);
    const snd = (on, mus) => { s.sound = on; s.musica = mus; Snd.setOn(on); Snd.music && Snd.music(true); Save.write(); }; // v0.25: música aparte
    G.button(104, 56, 68, 30, 'TODO', s.sound && s.musica !== false ? 'on' : 'ghost', () => snd(true, true), 12);
    G.button(176, 56, 78, 30, 'SIN MÚSICA', s.sound && s.musica === false ? 'on' : 'ghost', () => snd(true, false), 11);
    G.button(258, 56, 60, 30, 'NADA', !s.sound ? 'on' : 'ghost', () => snd(false, s.musica), 12);
    G.text('Velocidad', 14, 114, 14, '#ffffff', 'left', 800);
    G.button(104, 94, 66, 30, 'km/h', s.units === 'kmh' ? 'on' : 'ghost', () => { s.units = 'kmh'; Save.write(); });
    G.button(174, 94, 62, 30, 'mph', s.units === 'mph' ? 'on' : 'ghost', () => { s.units = 'mph'; Save.write(); });
    G.button(240, 94, 78, 30, s.vibra === false ? '📳 NO' : '📳 VIBRAR', s.vibra === false ? 'ghost' : 'on', () => { s.vibra = s.vibra === false; Save.write(); if (s.vibra) G.vib([30]); }, 11); // v0.33
    if (G.Vida) G.Vida.pilotPanel(c, 14, 146);
    const app = root.navigator && (navigator.standalone || (root.matchMedia && matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches));
    const av = G.Avisos && G.Avisos.button(170, 276, 148, 22, 11); // v0.79: notificaciones (solo en la app de Android)
    G.textFit(av ? '📲 Jugando en la app' : app ? '📲 Estás jugando en la app.' : '📲 Hazlo app: en Safari pulsa Compartir › «Añadir a pantalla de inicio».', 14, 290, 11, 310, app ? G.COL.GREEN : '#bff1ff', 'left', 700);
    const D = root.DEVICE; // v0.35: solo horizontal y dispositivo detectado
    G.textFit(D ? '📱 ' + D.name + ' · ' + 'calidad ' + (['mínima', 'ahorro', 'alta'][G.calidad ? G.calidad() : D.low ? 1 : 2]) + ' · solo en horizontal' : 'Se juega solo en horizontal.', 14, 306, 11, 310, G.COL.MUTED, 'left', 600); // v0.96: si es automática lo dice la fila «Gráficos»
    G.button(14, 314, 150, 22, '🎬 CLIPS: ' + (s.clips === false ? 'NO' : 'SÍ'), s.clips === false ? 'ghost' : 'on', () => { s.clips = s.clips === false; Save.write(); if (!s.clips) G.Clip && G.Clip.reset(); }, 11); // v0.70
    if (G.Share) G.Share.discordButton(170, 314, 148, 22, 11);
    G.text('Zona Azul · marcas y modelos inventados', 14, 352, 11, '#4f5d6c', 'left', 600);
    G.panel(330, 54, 296, 148, 1);
    if (G.setCalidad) { // v0.96: gráficos a mano o automáticos (BAJO = menos resolución y efectos; para móviles que se calientan)
      const f = G.calidadFija(); G.text('Gráficos', 334, 224, 12, '#ffffff', 'left', 800);
      [[-1, 'AUTO'], [0, 'BAJO'], [1, 'MEDIO'], [2, 'ALTO']].forEach(([v, n], i) => G.button(392 + i * 59, 207, 56, 24, n, f === v ? 'on' : 'ghost', () => { G.setCalidad(v); Snd.click(); }, 10));
    }
    G.text('Estadísticas', 344, 78, 14, '#ffffff', 'left', 800);
    const rows = [['Carreras', s.stats.races], ['Victorias', s.stats.wins], ['Dinero ganado', G.money(s.stats.earned)], ['Coches', Object.keys(s.cars).length + ' de ' + Object.keys(Cars.BODIES).length], ['Rivales de carrera', s.career + ' de ' + CAREER.length]];
    if (G.SOLO_MOTOS && root.Motos) { const M = root.Motos, d = M.data(); rows.splice(3, 2, ['Motos', Object.keys(d.own).length + ' de ' + M.IDS.length], ['Rivales del arrancón', d.liga + ' de ' + M.RIVALES.length]); } // v0.90
    rows.forEach((r, i) => { G.text(r[0], 344, 104 + i * 22, 12.5, G.COL.MUTED, 'left', 600); G.text(String(r[1]), 612, 104 + i * 22, 12.5, '#ffffff', 'right', 800); });
    const CU = G.SOLO_MOTOS && root.AccountCloud && AccountCloud.open; if (CU) G.button(482, 280, 144, 34, 'CUENTA', AccountCloud.guest ? 'primary' : 'blue', () => { Snd.click(); AccountCloud.open(); }, 15); // v2.0: guardar la partida, salir o borrar la cuenta
    if (root.ZA) G.button(330, 280, CU ? 144 : 296, 34, CU ? '🌐 ' + ZA.name : '🌐 ' + G.L('IDIOMA') + ': ' + ZA.name, 'ghost', () => go('idioma'), 13); // v0.87
    if (G.SOLO_MOTOS && S.mandos) G.button(330, 238, 296, 36, '⚙ MANDOS Y MARCADOR', 'ghost', () => go('mandos'), 14); // v0.98 (el burnout de antes de salir es de coches)
    else G.button(330, 282, 296, 28, '🔥 BURNOUT ANTES DE SALIR: ' + (s.burnOff ? 'NO' : 'SÍ'), s.burnOff ? 'ghost' : 'on', () => { s.burnOff = !s.burnOff; Save.write(); Snd.click(); }, 11); // v0.40
    G.button(G.SOLO_MOTOS ? 400 : 330, G.SOLO_MOTOS ? 324 : 236, G.SOLO_MOTOS ? 226 : 296, G.SOLO_MOTOS ? 26 : 40, 'BORRAR PROGRESO', 'ghost', () => { ui.confirm = G.clock || 0.001; }, 13);
    if (ui.confirm && G.clock - ui.confirm > 20) ui.confirm = 0;
    if (ui.confirm) borrar(c);
  };
  // v2.0: borrar pide confirmar en un cuadro aparte, con BORRAR lejos del dedo y apagado el primer segundo (antes, un doble toque se llevaba la partida entera)
  function borrar(c) {
    const listo = G.clock - ui.confirm > 1; G.ui.length = 0; G.hit(G.X0, G.Y0, G.X1 - G.X0, G.Y1 - G.Y0, () => {}); c.fillStyle = 'rgba(5,7,20,.78)'; c.fillRect(G.X0, G.Y0, G.X1 - G.X0, G.Y1 - G.Y0);
    G.panel(110, 84, 420, 196, 1); G.outlined('¿BORRAR TU PARTIDA?', 320, 130, 30, '#ffffff', 'center', 7);
    G.wrap('Pierdes tus motos, tu dinero, tus récords y tus medallas. No se puede deshacer.', 320, 160, 370, 15, '#ffffff', 19, 'center', 700);
    G.button(130, 212, 130, 46, 'BORRAR', listo ? 'ghost' : 'off', () => { if (!listo) return; Save.reset(); ui.confirm = 0; go('home'); }, 16);
    G.button(280, 208, 230, 54, 'NO, VOLVER', 'primary', () => { ui.confirm = 0; Snd.click(); }, 22);
  }
  // v0.87: elegir idioma (los nombres van en su propio idioma; al elegir se guarda y se recarga)
  S.idioma = () => { ui.confirm = 0;
    const c = G.ctx; G.bg('poligono');
    G.header('IDIOMA', () => go('settings'));
    if (!root.ZA) return;
    ZA.langs.forEach(([code, name], i) => {
      const x = 40 + (i % 2) * 284, y = 60 + Math.floor(i / 2) * 52;
      G.button(x, y, 272, 42, name, ZA.lang === code ? 'on' : 'ghost', () => { if (ZA.lang !== code) { G.toast('…'); ZA.set(code); } }, 15);
    });
    G.text('El juego cambia de idioma al momento. Tu partida no se toca.', W / 2, 346, 11, G.COL.MUTED, 'center', 600);
  };
})(window);
