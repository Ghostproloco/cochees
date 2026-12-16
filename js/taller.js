// Garaje (taller en 3D hecho con Blender), piezas del motor, centralita, reglajes y banco de potencia.
(function (root) {
  'use strict';
  const G = root.G, W = 640, H = 360, S = G.screens;
  const go = m => { G.mode = m; Snd.click(); };
  const ui = { part: 'ecu', tab: 'turbo', run: null };
  G.WorkshopUI = ui;
  const NAR = G.COL.ORANGE, CIAN = '#5fd4ff';

  // ---------- Ayudantes ----------
  function bg(key, dim) {
    const c = G.ctx, im = Scenes.img(key);
    if (im) c.drawImage(im, 0, 0, W, H); else { c.fillStyle = G.COL.BG; c.fillRect(0, 0, W, H); }
    if (dim) { c.fillStyle = `rgba(5,9,14,${dim})`; c.fillRect(0, 0, W, H); }
  }
  function car(cfg, cx, gy, maxW, ang, refl) {
    const b = Cars.BODIES[cfg.body], P = Math.min(2.6, maxW / (b.L * Cars.K)), c = G.ctx, Lp = b.L * Cars.K * P;
    if (refl) { c.save(); c.beginPath(); c.rect(cx - Lp, gy, Lp * 2, 20); c.clip(); c.globalAlpha = 0.16; c.translate(0, 2 * gy + 2); c.scale(1, -1); Cars.draw(c, cfg, cx + Lp / 2, gy, P, ang || 0, {}); c.restore(); }
    Cars.draw(c, cfg, cx + Lp / 2, gy, P, ang || 0, {});
    return { x: cx + Lp / 2, P };
  }
  function card(x, y, w, h, a) { const c = G.ctx; c.fillStyle = `rgba(7,12,19,${a || 0.82})`; G.rr(x, y, w, h, 10); c.fill(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(255,122,47,.35)'; c.stroke(); }
  function icon(key, cx, cy, size) {
    const im = key && Scenes.img(key); if (!im) { if (icon.emo) { G.ctx.font = Math.round(size * 0.8) + 'px sans-serif'; G.ctx.textAlign = 'center'; G.ctx.textBaseline = 'middle'; G.ctx.fillText(icon.emo, cx, cy + 1); G.ctx.textBaseline = 'alphabetic'; } return; }
    const k = size / Math.max(im.width, im.height); G.ctx.drawImage(im, cx - im.width * k / 2, cy - im.height * k / 2, im.width * k, im.height * k);
  }
  const cur = () => G.save.cur, own = () => Save.car();
  const spec = () => Cars.spec(cur(), own().up);
  const tune = () => Cars.tuneOf(own().up);
  const set = (k, v) => Save.tune(k, v);
  const kmh = (rpm, ratio, sp) => rpm / (ratio * sp.finalDrive) * 2 * Math.PI * sp.wheelR / 60 * 3.6;
  // Rodillos del banco bajo las ruedas
  function rollers(cfg, x, gy, P, spin) {
    const c = G.ctx, { xs, r } = Cars.wheelXs(cfg, x, P);
    for (const wx of xs) {
      c.fillStyle = '#0c1118'; G.rr(wx - r * 1.25, gy - 3, r * 2.5, 12, 4); c.fill();
      for (const dx of [-0.55, 0.55]) {
        const rx = wx + dx * r, rr = r * 0.42;
        c.fillStyle = '#2b3138'; c.beginPath(); c.arc(rx, gy + 4, rr, Math.PI, 0); c.fill();
        c.strokeStyle = NAR; c.lineWidth = 1.5; c.beginPath(); c.arc(rx, gy + 4, rr, Math.PI, 0); c.stroke();
        c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1;
        for (let k = 0; k < 3; k++) { const a = Math.PI + ((spin * (dx < 0 ? 1 : 1) + k / 3) % 1) * Math.PI; c.beginPath(); c.moveTo(rx, gy + 4); c.lineTo(rx + Math.cos(a) * rr, gy + 4 + Math.sin(a) * rr); c.stroke(); }
      }
    }
  }
  // Pantalla de cristal (como la de un banco de pruebas)
  function lcd(x, y, w, h) {
    const c = G.ctx; c.fillStyle = 'rgba(3,10,16,.9)'; G.rr(x, y, w, h, 8); c.fill();
    c.lineWidth = 1.5; c.strokeStyle = 'rgba(95,212,255,.45)'; c.stroke();
    c.fillStyle = 'rgba(95,212,255,.05)'; for (let yy = y + 3; yy < y + h; yy += 3) c.fillRect(x + 2, yy, w - 4, 1);
  }
  function graph(x, y, w, h, pts, upto, limit) { // curvas de CV (naranja) y Nm (cian)
    const c = G.ctx; if (!pts.length) return;
    const r0 = 1500, r1 = Math.max(limit, pts[pts.length - 1][0]) + 200, mx = Math.max(...pts.map(p => Math.max(p[1], p[2]))) * 1.1;
    c.strokeStyle = 'rgba(95,212,255,.12)'; c.lineWidth = 1;
    for (let r = 2000; r < r1; r += 1000) { const gx = x + (r - r0) / (r1 - r0) * w; c.beginPath(); c.moveTo(gx, y); c.lineTo(gx, y + h); c.stroke(); G.text((r / 1000) + 'k', gx, y + h + 9, 8, '#5b7a90', 'center', 700); }
    for (const [i, col] of [[1, CIAN], [2, NAR]]) {
      c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); let first = true;
      for (const p of pts) { if (p[0] > upto) break; const gx = x + (p[0] - r0) / (r1 - r0) * w, gy = y + h - p[i] / mx * h; if (first) { c.moveTo(gx, gy); first = false; } else c.lineTo(gx, gy); }
      c.stroke();
    }
    const lx = x + (limit - r0) / (r1 - r0) * w; c.strokeStyle = 'rgba(255,90,110,.7)'; c.setLineDash([3, 3]); c.beginPath(); c.moveTo(lx, y); c.lineTo(lx, y + h); c.stroke(); c.setLineDash([]);
  }
  function statsLine(y) {
    const sp = spec(), id = cur(), up = own().up;
    G.text(`${Cars.power(id, up)} CV · ${Math.round(sp.mass)} kg · ¼ milla ${G.fmt(Cars.estimate(id, up), 2)} s`, W / 2, y, 12, '#ffffff', 'center', 800);
  }

  // ---------- Garaje: el taller en 3D ----------
  S.garage = () => {
    const c = G.ctx; bg('taller3d');
    const ids = Object.keys(G.save.cars), id = cur(), o = own(), b = Cars.BODIES[id], sp = spec();
    const cr = car(o.look, 297, 266, 330, 0, true);
    const mec = +o.up.mec || 0;
    if (mec >= 0.6) Cars.drawSteam(c, o.look, cr.x, 266, cr.P, 0, mec, 'steam:taller');
    G.header('GARAJE', () => { const b = G.backTo || 'home'; G.backTo = null; go(b); });
    // nombre y cambio de coche
    card(10, 50, 250, 46, 0.7);
    Cars.logo(c, b.brand, 28, 73, 10);
    G.text(Cars.fullName(id), 44, 72, 16, '#ffffff', 'left', 800, true);
    G.text(Cars.BRANDS[b.brand].from + ' · ' + b.desc, 44, 88, 9.5, G.COL.MUTED, 'left', 600);
    if (ids.length > 1) {
      const sw = d => { G.save.cur = ids[(ids.indexOf(id) + d + ids.length) % ids.length]; Save.write(); Snd.click(); };
      G.button(10, 196, 30, 54, '‹', 'ghost', () => sw(-1), 24); G.button(560, 196, 30, 54, '›', 'ghost', () => sw(1), 24);
      G.text((ids.indexOf(id) + 1) + ' / ' + ids.length, 254, 72, 10, G.COL.MUTED, 'right', 700);
    }
    // ficha
    card(452, 50, 180, 130, 0.78);
    const curve = Cars.dynoCurve(id, o.up, 100), nm = Math.max(...curve.map(p => p[1]));
    const rows = [['POTENCIA', Cars.power(id, o.up) + ' CV'], ['PAR', Math.round(nm) + ' Nm'], ['PESO', Math.round(sp.mass) + ' kg'], ['TURBO', sp.maxBoost ? G.fmt(sp.maxBoost, 2) + ' bar' : 'No'],
      ['TRACCIÓN', sp.awd ? '4x4' : 'Trasera'], ['¼ DE MILLA', G.fmt(Cars.estimate(id, o.up), 2) + ' s']];
    rows.forEach(([k, v], i) => { G.text(k, 464, 70 + i * 19, 10, G.COL.MUTED, 'left', 700); G.text(v, 622, 70 + i * 19, 13, i === 5 ? NAR : '#ffffff', 'right', 800, true); });
    if (mec >= 0.15 || (o.look.dmg || 0) >= 0.08) { // v0.33: aviso de avería con acceso directo a REPARAR
      const bad = mec >= 0.6, p = 0.5 + 0.5 * Math.sin(G.clock * 5);
      card(10, 102, 250, 36, 0.85); if (bad) { c.lineWidth = 2; c.strokeStyle = `rgba(255,64,88,${0.4 + 0.6 * p})`; G.rr(10, 102, 250, 36, 10); c.stroke(); }
      G.text(mec >= 0.15 ? (bad ? '⚠ MOTOR AVERIADO ' : '🔧 Motor tocado ') + Math.round(mec * 100) + ' %' : '🔧 Chapa ' + Math.round(o.look.dmg * 100) + ' % dañada', 22, 117, 11, bad ? G.COL.RED : '#ffb347', 'left', 800);
      G.text('Toca para repararlo ›', 22, 131, 9, G.COL.MUTED, 'left', 700);
      G.hit(10, 102, 250, 36, () => { G.customTab = 'chapa'; Snd.click(); go('custom'); });
    }
    // barra de abajo
    const B = [['PIEZAS', 'culata', () => go('parts')], ['CENTRALITA', 'centralita', () => go('tune')], ['REGLAJES', 'amortiguador', () => go('setup')],
      ['BANCO', 'turbo', () => { ui.run = null; go('dyno'); }], ['ESTÉTICA', 'gomas', () => go('custom')]];
    const bw = 98;
    c.fillStyle = 'rgba(5,9,14,.75)'; c.fillRect(0, 300, W, 60);
    B.forEach(([t, ic, f], i) => {
      const x = 8 + i * (bw + 4);
      G.rr(x, 306, bw, 48, 9); c.fillStyle = '#121b26'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#2c3a4a'; c.stroke();
      c.fillStyle = NAR; c.fillRect(x + 10, 306, bw - 20, 2);
      icon(ic, x + 22, 330, 30);
      G.textFit(t, x + 40, 335, 12, bw - 44, '#ffffff', 'left', 800, true);
      G.hit(x, 306, bw, 48, f);
    });
    G.button(8 + 5 * (bw + 4), 306, W - 16 - 5 * (bw + 4), 48, '¡A CORRER!', 'primary', () => go('quick'), 16);
    G.Guia && G.Guia.foco('mejora', 8, 306, bw, 48, 'Toca PIEZAS'); // v0.83
  };

  // ---------- Piezas del motor ----------
  S.parts = () => {
    const c = G.ctx; bg('taller3d', 0.78);
    G.header('PIEZAS', () => go('garage'));
    const id = cur(), o = own(), up = o.up, ks = Object.keys(Cars.PARTS);
    if (!Cars.PARTS[ui.part]) ui.part = ks[0];
    const PER = 9, pages = Math.ceil(ks.length / PER); ui.pp = Math.max(0, Math.min(pages - 1, ui.pp | 0)); // v0.28: piezas por páginas
    G.button(8, 326, 60, 28, '‹', ui.pp ? 'ghost' : 'off', () => { ui.pp--; Snd.click(); }, 16);
    G.text('Página ' + (ui.pp + 1) + ' / ' + pages, 108, 345, 10, G.COL.INK, 'center', 800);
    G.button(148, 326, 60, 28, '›', ui.pp < pages - 1 ? 'ghost' : 'off', () => { ui.pp++; Snd.click(); }, 16);
    ks.slice(ui.pp * PER, ui.pp * PER + PER).forEach((k, i) => {
      const P = Cars.PARTS[k], y = 50 + i * 30.5, on = ui.part === k, lvl = (up.parts || {})[k] | 0;
      G.rr(8, y, 200, 28, 7); c.fillStyle = on ? '#1f3040' : 'rgba(18,27,38,.85)'; c.fill();
      if (on) { c.fillStyle = NAR; c.fillRect(8, y + 4, 3, 20); }
      icon.emo = P.emo; icon(P.icon, 28, y + 14, 22);
      G.text(P.name, 44, y + 12, 11.5, on ? '#ffffff' : G.COL.INK, 'left', 800);
      G.text(P.opts[lvl].n, 44, y + 24, 9, lvl ? G.COL.GREEN : G.COL.MUTED, 'left', 700);
      G.hit(8, y, 200, 28, () => { ui.part = k; Snd.click(); });
    });
    const P = Cars.PARTS[ui.part], lvl = (up.parts || {})[ui.part] | 0;
    card(218, 50, 414, 252, 0.6);
    icon.emo = P.emo; icon(P.icon, 425, 108, P.emo ? 80 : 104); icon.emo = null;
    G.text(P.name.toUpperCase(), 232, 72, 18, '#ffffff', 'left', 900, true);
    const base = Cars.power(id, up), baseT = Cars.estimate(id, up);
    const n = P.opts.length, gap = 6, cw = (400 - gap * (n - 1)) / n;
    let fo = false; // v0.83: la guía señala la primera pieza que te puedes comprar
    P.opts.forEach((op, i) => {
      const x = 225 + i * (cw + gap), y = 168, has = Save.ownsPiece(ui.part, i), on = lvl === i;
      if (!fo && !on && !has && G.save.money >= op.p && G.Guia) { fo = true; G.Guia.foco('mejora', x + 6, y + 100, cw - 12, 22, null, true); }
      G.rr(x, y, cw, 128, 9); c.fillStyle = on ? 'rgba(255,122,47,.14)' : 'rgba(12,18,26,.9)'; c.fill(); c.lineWidth = on ? 2 : 1; c.strokeStyle = on ? NAR : '#2c3a4a'; c.stroke();
      G.wrap(op.n, x + cw / 2, y + 17, cw - 12, 12, '#ffffff', 13, 'center', 800);
      G.wrap(op.d || 'Lo que trae de fábrica', x + cw / 2, y + 48, cw - 12, 9.5, G.COL.MUTED, 11, 'center', 600);
      const tryUp = Object.assign({}, up, { parts: Object.assign({}, up.parts || {}, { [ui.part]: i }) });
      const dcv = Cars.power(id, tryUp) - base, dt = Cars.estimate(id, tryUp) - baseT;
      if (!on) G.text((dcv >= 0 ? '+' : '') + dcv + ' CV · ' + (dt <= 0 ? '' : '+') + G.fmt(dt, 2) + ' s', x + cw / 2, y + 92, 10, dt < 0 ? G.COL.GREEN : dt > 0 ? G.COL.RED : G.COL.MUTED, 'center', 800);
      const lbl = on ? 'PUESTA' : has ? 'PONER' : G.money(op.p);
      G.button(x + 6, y + 100, cw - 12, 22, lbl, on ? 'off' : has ? 'ghost' : G.save.money >= op.p ? 'green' : 'off', () => { if (Save.piece(ui.part, i)) { if (has) Snd.click(); else { Snd.cash(); Snd.fx(ui.part === 'turbokit' ? 'turbo_grande' : 'pieza', 0.6); } } }, 11);
    });
    statsLine(326);
    if (ui.part === 'ecu' && lvl === 3) G.text('Ajusta la centralita en GARAJE → CENTRALITA', W / 2, 346, 10, CIAN, 'center', 700);
  };

  // ---------- Centralita (en la sala del banco) ----------
  const TT = { turbo: 'TURBO', salida: 'SALIDA', corte: 'CORTE', petardeo: 'PETARDEO', cambio: 'CAMBIO' };
  function onDyno(cfg, spin) { const gy = 268, cx = 222, r = car(cfg, cx, gy, 300, spin * 6, false); rollers(cfg, r.x, gy, r.P, spin); return r; }
  S.tune = () => {
    const c = G.ctx; bg('dyno');
    const o = own(), sp = spec(), T = tune(), id = cur();
    onDyno(o.look, 0);
    G.header('CENTRALITA', () => go('garage'));
    if (!sp.prog) {
      card(150, 110, 340, 130, 0.9);
      icon('centralita', 205, 160, 70);
      G.text('Hace falta la centralita', 250, 145, 15, '#ffffff', 'left', 800, true);
      G.text('programable', 250, 163, 15, '#ffffff', 'left', 800, true);
      G.wrap('Con ella regulas el turbo por marcha, la salida, el corte y el petardeo.', 250, 182, 225, 10, G.COL.MUTED, 12);
      G.button(250, 204, 220, 28, 'IR A PIEZAS', 'primary', () => { ui.part = 'ecu'; go('parts'); }, 13);
      return;
    }
    const ks = Object.keys(TT), tw = 400 / ks.length;
    lcd(12, 50, 250, 104);
    card(392, 50, 240, 250, 0.84);
    const X = 404, Wd = 216, pts = Cars.dynoCurve(id, o.up, 150);
    if (ui.tab === 'turbo') {
      if (!sp.maxBoost) { G.wrap('Este motor no lleva turbo. Ponle uno en ESTÉTICA Y MEJORAS → MEJORAS o cambia de motor.', X, 76, Wd, 11, G.COL.INK, 14); }
      else {
        G.text('PRESIÓN POR MARCHA', X, 70, 11, G.COL.MUTED, 'left', 800);
        T.boost.forEach((v, i) => {
          const y = 88 + i * Math.min(26, 156 / T.boost.length); G.text((i + 1) + 'ª', X, y + 4, 11, '#ffffff', 'left', 800);
          G.slider(X + 24, y, 150, v, 0.3, 1, 0.05, nv => { const a = tune().boost.slice(); a[i] = nv; set('boost', a); });
          G.text(G.fmt(sp.maxBoost * v, 2) + ' bar', X + Wd, y + 4, 10, '#ffffff', 'right', 800);
        });
        G.text('ANTILAG EN LA SALIDA', X, 252, 11, G.COL.MUTED, 'left', 800);
        G.slider(X + 4, 270, 160, T.antilag, 0, 1, 0.1, nv => set('antilag', nv));
        G.text(Math.round(T.antilag * 100) + ' %', X + Wd, 274, 11, '#ffffff', 'right', 800);
        // pantalla: barras por marcha
        G.text('TURBO ' + G.fmt(sp.maxBoost, 2) + ' BAR MÁX.', 22, 66, 11, CIAN, 'left', 800);
        const bs = Math.min(36, 216 / T.boost.length); T.boost.forEach((v, i) => { const bh = v * 62; c.fillStyle = i ? CIAN : NAR; c.fillRect(30 + i * bs, 138 - bh, bs * 0.62, bh); G.text(String(i + 1), 30 + i * bs + bs * 0.31, 149, 9, '#5b7a90', 'center', 700); });
      }
    } else if (ui.tab === 'salida') {
      G.text('VUELTAS DE SALIDA', X, 70, 11, G.COL.MUTED, 'left', 800);
      G.slider(X + 4, 92, 160, T.launch, 2500, 7000, 100, nv => set('launch', nv));
      G.text(T.launch + ' rpm', X + Wd, 96, 11, '#ffffff', 'right', 800);
      // ¿patina en primera?
      const r1 = sp.gears[0] * sp.finalDrive, tq = sp.peakTorque * Phys.torqueAt(T.launch) * Phys.shape(sp, T.launch) * (1 + sp.boostGain * (sp.maxBoost || 0) * (sp.antilag || 0));
      const drive = tq * r1 * sp.eff / sp.wheelR, grip = sp.mu * sp.mass * 9.81 * sp.rearWeight, k = drive / grip;
      G.wrap('Más vueltas: sale con más fuerza, pero si pasa del agarre las ruedas patinan y pierdes tiempo.', X, 124, Wd, 10, G.COL.MUTED, 12);
      G.text('Agarre en la salida', X, 180, 11, '#ffffff', 'left', 800);
      c.fillStyle = '#1c2632'; G.rr(X, 188, Wd, 10, 5); c.fill(); c.fillStyle = k > 1 ? G.COL.RED : k > 0.85 ? G.COL.GREEN : G.COL.GOLD; G.rr(X, 188, Math.min(1.3, k) / 1.3 * Wd, 10, 5); c.fill();
      c.fillStyle = '#ffffff'; c.fillRect(X + Wd / 1.3, 185, 2, 16);
      G.text(k > 1 ? 'PATINARÁ' : k > 0.85 ? 'JUSTO EN EL LÍMITE' : 'LE SOBRA AGARRE', X, 216, 12, k > 1 ? G.COL.RED : k > 0.85 ? G.COL.GREEN : G.COL.GOLD, 'left', 800, true);
      G.text('RPM SALIDA', 22, 70, 11, CIAN, 'left', 800); G.outlined(String(T.launch), 22, 120, 40, '#ffffff', 'left', 4);
      G.text(sp.awd ? 'Tracción 4x4' : 'Tracción trasera', 22, 142, 11, '#5b7a90', 'left', 700);
    } else if (ui.tab === 'corte') {
      const mx = Cars.maxRpm(o.up);
      G.text('CORTE DE INYECCIÓN', X, 70, 11, G.COL.MUTED, 'left', 800);
      G.slider(X + 4, 92, 160, Math.min(T.limit, mx), 6500, mx, 50, nv => set('limit', nv));
      G.text(Math.min(T.limit, mx) + ' rpm', X + Wd, 96, 11, '#ffffff', 'right', 800);
      G.wrap('Máximo ' + mx + ' rpm. Culata, levas y pistones mejores dejan estirar más.', X, 118, Wd, 10, G.COL.MUTED, 12);
      G.text('TIPO DE CORTE', X, 160, 11, G.COL.MUTED, 'left', 800);
      G.choice(X, 168, Wd, 28, { combustible: 'Combustible', encendido: 'Encendido' }, T.cut, v => { set('cut', v); Snd.click(); });
      G.wrap('Por encendido: el motor petardea y escupe llamas al tocar el corte.', X, 214, Wd, 10, G.COL.MUTED, 12);
      graph(24, 64, 226, 74, pts, 1e9, sp.limiter);
    } else if (ui.tab === 'petardeo') {
      G.text('PETARDEO', X, 70, 11, G.COL.MUTED, 'left', 800);
      G.choice(X, 78, Wd, 26, { 1: 'Activado', 0: 'Apagado' }, T.bangs, v => { set('bangs', +v); Snd.click(); });
      G.text('TAMAÑO DE LA LLAMA', X, 126, 11, G.COL.MUTED, 'left', 800);
      G.slider(X + 4, 144, 160, T.flame, 0.5, 1.6, 0.1, nv => set('flame', nv));
      G.text(Math.round(T.flame * 100) + ' %', X + Wd, 148, 11, '#ffffff', 'right', 800);
      G.text('LLAMARADA AL CAMBIAR', X, 178, 11, G.COL.MUTED, 'left', 800);
      G.choice(X, 186, Wd, 26, { 1: 'Sí', 0: 'No' }, T.shot, v => { set('shot', +v); Snd.click(); });
      G.button(X, 228, Wd, 32, '¡PRUÉBALO!', 'primary', () => { if (T.bangs) ui.pop = { t: 0, n: 0 }; }, 14);
      G.text('ESCAPE', 22, 70, 11, CIAN, 'left', 800); G.text(T.bangs ? 'PETARDEO ACTIVADO' : 'SIN PETARDEO', 22, 100, 16, T.bangs ? NAR : '#5b7a90', 'left', 800, true);
      G.text('Llama ' + Math.round(T.flame * 100) + ' % · al cambiar: ' + (T.shot ? 'sí' : 'no'), 22, 120, 10, '#8fb0c6', 'left', 700);
    } else if (ui.tab === 'cambio') {
      G.text('LUZ DE CAMBIO', X, 70, 11, G.COL.MUTED, 'left', 800);
      G.slider(X + 4, 92, 160, Math.min(T.shiftAt, sp.limiter - 150), 5000, sp.limiter - 150, 50, nv => set('shiftAt', nv));
      G.text(sp.shiftLo + ' rpm', X + Wd, 96, 11, '#ffffff', 'right', 800);
      G.wrap('Desde aquí parpadean las luces del cuentavueltas y el cambio cuenta como perfecto.', X, 118, Wd, 10, G.COL.MUTED, 12);
      G.text('LUCES', 22, 70, 11, CIAN, 'left', 800);
      for (let i = 0; i < 10; i++) { c.fillStyle = i < 5 ? G.COL.GREEN : i < 8 ? G.COL.GOLD : G.COL.RED; c.globalAlpha = (G.clock * 3 | 0) % 2 ? 1 : 0.35; c.beginPath(); c.arc(32 + i * 22, 104, 7, 0, 7); c.fill(); }
      c.globalAlpha = 1;
    }
    G.button(X + Wd - 90, 300 - 34, 90, 24, 'DE FÁBRICA', 'ghost', () => {
      Save.resetTune({ turbo: ['boost', 'antilag'], salida: ['launch'], corte: ['limit', 'cut'], petardeo: ['bangs', 'flame', 'shot'], cambio: ['shiftAt'] }[ui.tab]); Snd.click();
    }, 10);
    // pestañas abajo
    ks.forEach((k, i) => { G.button(8 + i * (tw + 2), 312, tw - 2, 40, TT[k], ui.tab === k ? 'on' : 'ghost', () => { ui.tab = k; Snd.click(); }, 13); });
    G.text(Cars.power(id, o.up) + ' CV · ¼ milla ' + G.fmt(Cars.estimate(id, o.up), 2) + ' s', 520, 336, 12, '#ffffff', 'center', 800);
    popTest(o.look);
  };
  function popTest(cfg) { // prueba del petardeo en el banco
    const p = ui.pop; if (!p) return;
    p.t += 1 / 60; const T = tune();
    if (!cfg.diesel && p.n < 6 && p.t > p.n * 0.16) { p.n++; Snd.init(); Snd.bang((0.7 + Math.random() * 0.5) * (0.75 + 0.25 * T.flame), -0.1, 0.5); p.f = 0; }
    p.f = (p.f || 0) + 1 / 60;
    const b = Cars.BODIES[cfg.body], P = Math.min(2.6, 300 / (b.L * Cars.K)), x = 222 + b.L * Cars.K * P / 2, e = Cars.exhaustAt(cfg, x, 268, P);
    if (p.f < 0.25 && !cfg.diesel) Cars.drawBackfire(G.ctx, e.x, e.y, P, p.f / 0.25, T.flame, e.angle);
    if (p.t > 1.4) ui.pop = null;
  }

  // ---------- Reglajes: caja, suspensión y neumáticos ----------
  S.setup = () => {
    const c = G.ctx; bg('taller3d', 0.8);
    G.header('REGLAJES', () => go('garage'));
    const o = own(), T = tune(), sp = spec();
    card(8, 50, 386, 252, 0.7);
    G.text('CAJA DE CAMBIOS', 20, 70, 12, NAR, 'left', 800, true);
    G.text('velocidad máx. en cada marcha', 382, 70, 9.5, G.COL.MUTED, 'right', 700);
    const rowY = i => 92 + i * Math.min(29, 176 / T.gears.length); // v0.34: con 7 u 8 marchas, más juntas
    G.text('Grupo', 20, rowY(0) + 4, 11, '#ffffff', 'left', 800);
    G.slider(70, rowY(0), 220, T.final, 2.5, 5.5, 0.05, nv => set('final', nv));
    G.text(G.fmt(T.final, 2), 382, rowY(0) + 4, 11, '#ffffff', 'right', 800);
    T.gears.forEach((g, i) => {
      const y = rowY(i + 1); G.text((i + 1) + 'ª', 20, y + 4, 11, '#ffffff', 'left', 800);
      const lo = i ? 0.45 : 1.8, hi = i ? T.gears[i - 1] - 0.05 : 4.8;
      G.slider(70, y, 220, g, lo, Math.max(lo + 0.05, hi), 0.01, nv => { const a = tune().gears.slice(); a[i] = nv; for (let j = i + 1; j < a.length; j++) a[j] = Math.min(a[j], a[j - 1] - 0.05); set('gears', a); });
      G.text(G.fmt(g, 2), 326, y + 4, 11, '#ffffff', 'right', 800);
      G.text(Math.round(kmh(sp.limiter, g, sp)) + ' km/h', 382, y + 4, 10, G.COL.MUTED, 'right', 700);
    });
    G.button(250, 276, 132, 22, 'CAJA DE FÁBRICA', 'ghost', () => { Save.resetTune(['final', 'gears']); Snd.click(); }, 10);
    // suspensión y neumáticos
    card(402, 50, 230, 252, 0.7);
    G.text('SUSPENSIÓN', 414, 70, 12, NAR, 'left', 800, true);
    G.text('Altura', 414, 92, 11, '#ffffff', 'left', 800);
    G.slider(458, 88, 110, T.ride, -30, 40, 5, nv => { set('ride', nv); const L = own().look, h = nv <= -20 ? 2 : nv <= -5 ? 1 : 0; if (L.height !== h) { L.height = h; Save.write(); } });
    G.text((T.ride > 0 ? '+' : '') + T.ride + ' mm', 622, 92, 11, '#ffffff', 'right', 800);
    car(o.look, 517, 168, 140, 0, false);
    G.wrap('Más bajo: menos aire y algo más de agarre (y saca chispas).', 414, 190, 206, 9.5, G.COL.MUTED, 11);
    G.text('NEUMÁTICOS', 414, 226, 12, NAR, 'left', 800, true);
    G.text('Presión', 414, 248, 11, '#ffffff', 'left', 800);
    G.slider(462, 244, 106, T.tyre, 0.8, 2.6, 0.05, nv => set('tyre', nv));
    G.text(G.fmt(T.tyre, 2) + ' bar', 622, 248, 11, '#ffffff', 'right', 800);
    G.wrap('Poca presión agarra más al salir, pero frena el coche lanzado.', 414, 266, 206, 9.5, G.COL.MUTED, 11);
    G.button(414, 284, 206, 14, 'SUSPENSIÓN Y RUEDAS DE FÁBRICA', 'ghost', () => { Save.resetTune(['ride', 'tyre']); own().look.height = 0; Save.write(); Snd.click(); }, 9);
    statsLine(326);
    G.text('Velocidad punta con el corte a ' + sp.limiter + ' rpm: ' + Math.round(kmh(sp.limiter, T.gears[T.gears.length - 1], sp)) + ' km/h', W / 2, 346, 10, G.COL.MUTED, 'center', 700);
  };

  // ---------- Banco de potencia ----------
  S.dyno = () => {
    const c = G.ctx; bg('dyno');
    const o = own(), id = cur(), sp = spec(), pts = Cars.dynoCurve(id, o.up, 100), R = ui.run;
    let rpm = sp.idle, spin = 0;
    if (R) {
      R.t += 1 / 60; const dur = 4.2;
      if (R.t < dur) rpm = 1500 + (sp.limiter - 1500) * Math.pow(R.t / dur, 1.15);
      else if (R.t < dur + 0.7) { rpm = sp.limiter - (((R.t * 14) | 0) % 2) * 300; if (!R.cut) { R.cut = 1; } }
      else { rpm = Math.max(sp.idle, sp.limiter - (R.t - dur - 0.7) * 6000); if (!R.pops) { R.pops = 1; const T = tune(); if (!o.look.diesel && (!sp.prog || T.bangs)) for (let i = 0; i < 6; i++) Snd.bang(0.6 + Math.random() * 0.5, -0.1, 0.5, Snd.ctx ? Snd.ctx.currentTime + 0.05 + i * (0.08 + Math.random() * 0.12) : undefined); R.fl = 0; } }
      R.ang = (R.ang || 0) + rpm / 60 / 60 * 0.4; spin = R.ang;
      G.engineHold = true;
      Snd.engine('me', rpm, R.t < dur + 0.7, R.t < dur ? (sp.maxBoost || 0) * Math.min(1, R.t / 2) : 0, true, 1.1);
      R.peak = Math.max(R.peak || 0, rpm);
      if (R.t > dur + 2.4) { ui.run = null; }
    }
    const r = onDyno(o.look, spin);
    if (R && R.fl !== undefined) { R.fl += 1 / 60; if (R.fl < 0.9 && !o.look.diesel) { const e = Cars.exhaustAt(o.look, r.x, 268, r.P); Cars.drawBackfire(c, e.x, e.y, r.P, (R.fl % 0.18) / 0.18, 1, e.angle); } }
    { const e = Cars.exhaustAt(o.look, r.x, 268, r.P); Cars.drawExhaustSmoke(c, e.x, e.y, r.P, G.clock, 0, R && R.t < 4.2 ? Cars.smokeStrength(o.look, o.up, true, sp.maxBoost) : 0, e.angle, 'dyno'); } // v0.33: al acabar, la nube se disipa sola
    G.header('BANCO DE POTENCIA', () => { ui.run = null; go('garage'); });
    lcd(392, 50, 240, 150);
    const upto = R ? rpm : (ui.done ? 1e9 : 0);
    G.text('CV', 404, 66, 10, NAR, 'left', 800); G.text('Nm', 428, 66, 10, CIAN, 'left', 800);
    graph(404, 74, 216, 104, pts, R ? (R.peak || 0) : upto, sp.limiter);
    // lectura
    let now = pts.reduce((a, p) => p[0] <= rpm ? p : a, pts[0]);
    if (R && R.t > 4.2) now = [0, Math.max(...pts.map(p => p[1])), Math.max(...pts.map(p => p[2]))]; // al terminar: los máximos
    card(392, 206, 240, 66, 0.84);
    const shown = R || ui.done;
    G.text('RPM', 404, 224, 10, G.COL.MUTED, 'left', 800); G.outlined(String(Math.round(rpm / 10) * 10), 404, 256, 26, '#ffffff', 'left', 4);
    G.text('POTENCIA', 500, 224, 10, G.COL.MUTED, 'left', 800); G.text((shown ? Math.round(R ? now[2] : Cars.power(id, o.up)) : '—') + ' CV', 620, 238, 15, NAR, 'right', 800, true);
    G.text('PAR', 500, 250, 10, G.COL.MUTED, 'left', 800); G.text((shown ? Math.round(R ? now[1] : Math.max(...pts.map(p => p[1]))) : '—') + ' Nm', 620, 262, 15, CIAN, 'right', 800, true);
    // cuentavueltas
    const k = Math.min(1, rpm / (sp.limiter + 500)), cx = 60, cy = 120;
    c.fillStyle = 'rgba(3,10,16,.85)'; c.beginPath(); c.arc(cx, cy, 46, 0, 7); c.fill(); c.lineWidth = 2; c.strokeStyle = '#2c3a4a'; c.stroke();
    c.lineWidth = 5; c.strokeStyle = '#1c2632'; c.beginPath(); c.arc(cx, cy, 38, Math.PI * 0.75, Math.PI * 2.25); c.stroke();
    c.strokeStyle = rpm > sp.shiftLo ? G.COL.RED : NAR; c.beginPath(); c.arc(cx, cy, 38, Math.PI * 0.75, Math.PI * (0.75 + 1.5 * k)); c.stroke();
    const a = Math.PI * (0.75 + 1.5 * k); c.strokeStyle = '#ffffff'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * 34, cy + Math.sin(a) * 34); c.stroke();
    G.text('x1000', cx, cy + 22, 9, G.COL.MUTED, 'center', 700);
    if (sp.maxBoost) { G.text(G.fmt(R && R.t < 4.2 ? sp.maxBoost * Math.min(1, R.t / 2) : 0, 1) + ' bar', cx, cy + 36, 10, CIAN, 'center', 800); }
    G.button(392, 282, 240, 34, R ? 'MIDIENDO…' : '¡A FONDO!', R ? 'off' : 'primary', () => { Snd.init(); Snd.voice('me', Cars.sndOf(id, o.up), sp.maxBoost > 0, Cars.voiceOf(id, o.up)); ui.run = { t: 0 }; ui.done = true; }, 16);
    G.text(Cars.fullName(id) + ' · ' + Cars.power(id, o.up) + ' CV a tope', 222, 330, 12, '#ffffff', 'center', 800);
    G.text('El banco mide la potencia con las piezas y la centralita que lleves puestas.', 222, 346, 9.5, G.COL.MUTED, 'center', 600);
  };
})(window);
