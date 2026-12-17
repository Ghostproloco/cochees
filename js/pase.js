// v0.28: pase de temporada a pantalla completa, con dos filas: GRATIS y PASE ORO (se compra una vez con diamantes).
// Usa el nivel y los premios gratis de js/metas.js; aquí se añaden los premios ORO y el dibujo.
(function (root) {
  'use strict';
  const G = root.G, S = G.screens, W = 640, H = 360;
  const ORO_PRICE = 120; // diamantes
  // Premios ORO por nivel (dinero ≤ 150.000 por premio para no pasar el límite de guardado en la nube)
  const REW2 = [null,
    { g: 5 }, { m: 15000 }, { wheel: 'hojas' }, { g: 8 }, { m: 25000 }, { wheel: 'ventilador' }, { g: 10 }, { m: 40000 }, { wheel: 'aspa' }, { g: 12 },
    { m: 50000 }, { wheel: 'gota' }, { g: 12 }, { m: 60000 }, { wheel: 'carbono' }, { g: 15 }, { m: 75000 }, { wheel: 'malla2' }, { g: 15 }, { m: 90000 },
    { wheel: 'retro' }, { g: 20 }, { m: 100000 }, { wheel: 'alambre' }, { g: 25 }, { m: 120000 }, { wheel: 'bloque' }, { g: 30 }, { m: 150000 }, { car: 'dbs', g: 50 }];
  if (G.motoRew) for (let i = 1; i < REW2.length; i++) { REW2[i] = G.motoRew(REW2[i]); if (!REW2[i].m) delete REW2[i].m; if (!REW2[i].g) delete REW2[i].g; } // v0.96: motos
  const P = () => { G.Metas.lvl(); const p = G.save.pase; p.got2 = p.got2 || {}; return p; };
  const hasOro = () => !!(G.save.pase && G.save.pase.oro);
  function buyOro() {
    if (hasOro()) return false;
    if (!Save.gemsSpend(ORO_PRICE)) { G.toast && G.toast('Te faltan diamantes: consigue más en misiones, cofres y el pase gratis', '#ff6b6b'); return false; }
    P().oro = 1; Snd.fx('fanfarria', 0.8) || Snd.fx('cofre', 0.8); Save.write(); ui.fx = { at: G.clock, t: '¡PASE ORO ACTIVADO!' }; return true;
  }
  function giveCar(id) {
    if (!Cars.BODIES[id] || G.save.cars[id]) return;
    G.save.cars[id] = { look: Cars.defaultCfg(id), up: {} };
    if (G.entrega) setTimeout(() => G.entrega(id, 'pase'), 900); // v0.38
  }
  function claim2(L) {
    const p = P(); if (!hasOro() || L > G.Metas.lvl() || p.got2[L]) return false; const r = REW2[L]; p.got2[L] = 1;
    if (r.g) Save.gemsEarn(r.g); if (r.m) Save.earn(r.m);
    if (r.wheel) G.save.unlocks['wheel:' + r.wheel] = 1;
    if (r.car) giveCar(r.car);
    Snd.fx('fanfarria', 0.6) || Snd.fx('cofre', 0.6); Save.write(); ui.fx = { at: G.clock, t: text(r) }; return true;
  }
  function text(r) {
    if (!r) return '';
    if (r.car) return (Cars.BODIES[r.car] ? Cars.fullName(r.car) : r.car) + (r.g ? ' + ' + r.g + ' ♦' : '');
    if (r.wheel) return 'Llantas ' + ((Cars.WHEELS || {})[r.wheel] || r.wheel);
    return G.Metas.rewardText ? G.Metas.rewardText(r) : (r.g ? r.g + ' diamantes' : r.m ? G.money(r.m) : '');
  }
  // Fin de temporada: último día del mes
  function daysLeft() { const d = new Date(), e = new Date(d.getFullYear(), d.getMonth() + 1, 1); return Math.max(1, Math.ceil((e - d) / 864e5)); }

  // Dibujo del premio dentro de una tarjeta
  function drawRew(c, r, cx, cy, big) {
    const k = big ? 1.25 : 1;
    if (r.car && Cars.BODIES[r.car]) {
      const b = Cars.BODIES[r.car], Kc = Cars.K, Ps = Math.min(0.9, 62 / (b.L * Kc)), cfg = Cars.defaultCfg(r.car);
      try { Cars.draw(c, cfg, cx + b.L * Kc * Ps / 2, cy + 10, Ps, 0, {}); } catch (e) {}
      return;
    }
    if (r.wheel) {
      try { const ws = Cars.wheelSprite({ wheel: r.wheel, rim: '#d9dee6', size: 17, tire: 'normal' }, 13 * k, 0), N = ws.logical; c.drawImage(ws, cx - N / 2, cy - N / 2, N, N); } catch (e) {}
      return;
    }
    if (r.g) { G.gemIcon(cx, cy - 2, 9 * k); return; }
    if (r.m) { c.fillStyle = G.COL.GOLD; c.beginPath(); c.arc(cx - 4, cy, 8 * k, 0, 7); c.fill(); c.beginPath(); c.arc(cx + 5, cy - 4, 8 * k, 0, 7); c.fill(); G.text('€', cx + 5, cy, 10 * k, '#5a3d00', 'center', 900); return; }
    const emo = r.horn ? '📯' : r.gauge ? '⏱️' : r.plate ? '🪪' : '🎁';
    c.font = Math.round(18 * k) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(emo, cx, cy); c.textBaseline = 'alphabetic';
  }
  function short(r) {
    if (r.car) return 'COCHE';
    if (r.wheel) return 'LLANTAS';
    if (r.g) return r.g + ' ♦';
    if (r.m) return (r.m >= 1000 ? Math.round(r.m / 1000) + ' mil' : r.m) + ' €';
    if (r.horn) return 'BOCINA'; if (r.gauge) return 'RELOJ'; if (r.plate) return 'MATRÍC.';
    return '';
  }

  const ui = { page: -1 };
  S.pase = () => {
    const c = G.ctx, M = G.Metas, L = M.lvl(), p = P(), oro = hasOro(), per = 6, MAX = 30, pages = Math.ceil(MAX / per);
    if (ui.page < 0) ui.page = Math.min(pages - 1, Math.floor(Math.max(0, L - 1) / per));
    // fondo: degradado de neón con rayas que se mueven
    const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#1a0b2e'); g.addColorStop(0.55, '#2a0f3f'); g.addColorStop(1, '#0b1a2e'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.save(); c.globalAlpha = 0.07; c.strokeStyle = '#ff5ec8'; c.lineWidth = 18;
    for (let i = -4; i < 14; i++) { const x = ((i * 70 + G.clock * 20) % 980) - 160; c.beginPath(); c.moveTo(x, H); c.lineTo(x + 200, 0); c.stroke(); }
    c.restore();
    G.header('PASE DE TEMPORADA', () => { G.mode = 'metas'; Snd.click(); }); G.moneyBadge(W - 10, 8);
    // cabecera: temporada, nivel y XP
    const per1 = 250, into = L >= MAX ? per1 : p.xp % per1;
    G.outlined('VERANO DE NEÓN', 16, 66, 17, '#ff8be0', 'left', 4);
    G.text('Temporada 1 · quedan ' + daysLeft() + ' días', 16, 82, 10, '#c9b6e6', 'left', 700);
    c.fillStyle = 'rgba(0,0,0,.35)'; G.rr(200, 56, 190, 30, 15); c.fill();
    G.outlined(String(L), 222, 78, 18, '#ffffff', 'center', 4);
    c.fillStyle = '#0b1016'; G.rr(242, 66, 138, 10, 5); c.fill();
    const gg = c.createLinearGradient(242, 0, 380, 0); gg.addColorStop(0, '#ff5ec8'); gg.addColorStop(1, '#ffd36b'); c.fillStyle = gg; G.rr(242, 66, Math.max(10, 138 * into / per1), 10, 5); c.fill();
    G.text(L >= MAX ? '¡COMPLETA!' : into + '/' + per1 + ' XP', 311, 84, 8, '#e9dcff', 'center', 800);
    if (oro) { G.rr(404, 54, 160, 34, 10); c.fillStyle = 'rgba(255,211,107,.18)'; c.fill(); c.lineWidth = 2; c.strokeStyle = G.COL.GOLD; c.stroke(); G.outlined('★ PASE ORO', 484, 77, 15, G.COL.GOLD, 'center', 4); }
    else G.button(404, 52, 160, 38, 'PASE ORO · ' + ORO_PRICE + ' ♦', G.save.gems >= ORO_PRICE ? 'primary' : 'ghost', buyOro, 12);
    // filas
    const x0 = 70, cw = 92, top1 = 104, top2 = 222, ch = 92;
    G.text('GRATIS', 36, top1 + 50, 10, '#c9d6e3', 'center', 900);
    G.text('ORO', 36, top2 + 48, 12, G.COL.GOLD, 'center', 900); G.text('★', 36, top2 + 32, 14, G.COL.GOLD, 'center', 900);
    // línea de progreso entre filas
    const ly = top1 + ch + 12;
    c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x0, ly - 2, per * cw - 6, 4);
    for (let i = 0; i < per; i++) {
      const lv = ui.page * per + i + 1; if (lv > MAX) break;
      const x = x0 + i * cw, reached = lv <= L;
      if (reached) { c.fillStyle = '#ff5ec8'; c.fillRect(x - (i ? 6 : 0), ly - 2, cw, 4); }
      // nivel
      c.fillStyle = reached ? '#ff5ec8' : '#2a2140'; c.beginPath(); c.arc(x + cw / 2 - 3, ly, 10, 0, 7); c.fill();
      c.lineWidth = 2; c.strokeStyle = lv === L + 1 ? '#ffffff' : 'rgba(255,255,255,.25)'; c.stroke();
      G.text(String(lv), x + cw / 2 - 3, ly + 4, 10, '#ffffff', 'center', 900);
      // tarjetas
      for (const row of [0, 1]) {
        const r = row ? REW2[lv] : M.REW[lv], y = row ? top2 : top1, got = row ? !!p.got2[lv] : !!p.got[lv], locked = row && !oro, can = reached && !got && !locked;
        const big = lv % 5 === 0 || lv === MAX;
        G.rr(x, y, cw - 6, ch, 10);
        const fill = c.createLinearGradient(0, y, 0, y + ch);
        if (row) { fill.addColorStop(0, big ? '#6b4a10' : '#3e2c0e'); fill.addColorStop(1, '#1d1407'); } else { fill.addColorStop(0, big ? '#3a2a5c' : '#262038'); fill.addColorStop(1, '#151122'); }
        c.fillStyle = fill; c.fill();
        c.lineWidth = can ? 2.5 : 1.2; c.strokeStyle = can ? (Math.sin(G.clock * 6) > 0 ? '#ffffff' : (row ? G.COL.GOLD : '#ff8be0')) : row ? 'rgba(255,211,107,.45)' : 'rgba(255,139,224,.3)'; c.stroke();
        c.save(); if (!reached || locked) c.globalAlpha = 0.45;
        drawRew(c, r, x + (cw - 6) / 2, y + 36, big);
        c.restore();
        G.text(short(r), x + (cw - 6) / 2, y + 66, 9.5, row ? '#ffe3a1' : '#ffffff', 'center', 900);
        if (got) { c.fillStyle = 'rgba(31,158,92,.55)'; G.rr(x, y, cw - 6, ch, 10); c.fill(); G.outlined('✓', x + (cw - 6) / 2, y + 44, 24, '#ffffff', 'center', 3); }
        else if (can) G.button(x + 5, y + ch - 22, cw - 16, 18, 'RECOGER', 'green', () => { if (row ? claim2(lv) : M.claimLevel(lv)) ui.fx = { at: G.clock, t: text(r) }; }, 9);
        else if (locked) G.text('🔒', x + cw - 16, y + 14, 10, '#ffffff', 'center', 700);
        else G.text('Nv ' + lv, x + (cw - 6) / 2, y + ch - 8, 8.5, '#8f86a8', 'center', 800);
        G.hit(x, y, cw - 6, ch - 24, () => { ui.sel = { r, row, lv }; Snd.click(); });
      }
    }
    // paginado
    G.button(8, 322, 52, 30, '‹', ui.page ? 'ghost' : 'off', () => { ui.page = Math.max(0, ui.page - 1); Snd.click(); }, 18);
    G.button(W - 60, 322, 52, 30, '›', ui.page < pages - 1 ? 'ghost' : 'off', () => { ui.page = Math.min(pages - 1, ui.page + 1); Snd.click(); }, 18);
    const info = ui.sel ? (ui.sel.row ? 'ORO · ' : 'GRATIS · ') + 'nivel ' + ui.sel.lv + ': ' + text(ui.sel.r)
      : oro ? 'Tienes el PASE ORO: recoges las dos filas' : (G.SOLO_MOTOS ? 'El PASE ORO da una segunda fila de premios: dinero y diamantes en cada nivel' : 'El PASE ORO da el doble de premios, llantas exclusivas y un coche de leyenda al nivel 30');
    G.text(info, W / 2, 333, 10, oro ? '#ffe3a1' : '#e9dcff', 'center', 800);
    G.text('Gana XP corriendo, en libre, con misiones y trabajos · ' + (ui.page * per + 1) + '–' + Math.min(MAX, ui.page * per + per) + ' de ' + MAX, W / 2, 349, 9, '#a596c2', 'center', 700);
    // aviso del premio
    if (ui.fx && G.clock - ui.fx.at < 2.2) {
      const t = G.clock - ui.fx.at, k = Math.min(1, t * 3), a = Math.min(1, (2.2 - t) * 2);
      c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(5,3,10,.6)'; c.fillRect(0, 0, W, H);
      c.translate(W / 2, H / 2); c.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k);
      for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.fillStyle = i % 2 ? 'rgba(255,211,107,.18)' : 'rgba(255,94,200,.14)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-30, -240); c.lineTo(30, -240); c.fill(); }
      G.panel(-150, -44, 300, 88, 0.95); G.outlined('¡PREMIO!', 0, -12, 24, G.COL.GOLD, 'center', 4); G.text(ui.fx.t, 0, 22, 14, '#ffffff', 'center', 900, true);
      c.restore();
    }
  };
  G.Pase = { REW2, ORO_PRICE, hasOro, buyOro, claim2, text };
})(window);
