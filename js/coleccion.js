// v0.29: ideas de la lista de ChatGPT que encajan con el juego:
// · ÁLBUM de coches (todos los coches que has tenido; premios cada 5)
// · PROYECTO DE RESTAURACIÓN (un coche abandonado que arreglas por fases jugando)
// · TIENDA ♦ solo estética: humo de color y celebraciones al ganar (nada de potencia ni agarre)
// · 8 coches secretos más con retos (se añaden a G.Secretos)
(function (root) {
  'use strict';
  const G = root.G, S = G.screens, W = 640, H = 360;
  const cnt = k => ((G.save && G.save.cnt) || {})[k] || 0;
  const go = m => { G.mode = m; Snd.click(); };

  // ---------- Coches secretos nuevos ----------
  const albumN = () => Object.keys(alb().ids).length;
  const NEW_SECRETS = {
    chaser:  { how: 'Haz 30 cambios perfectos', ok: () => cnt('pshift') >= 30, prog: () => [cnt('pshift'), 30] },
    mini:    { how: 'Haz 20 salidas perfectas', ok: () => cnt('pstart') >= 20, prog: () => [cnt('pstart'), 20] },
    camaro:  { how: 'Gana 50 carreras', ok: () => cnt('win') >= 50, prog: () => [cnt('win'), 50] },
    samurai: { how: 'Recorre 100 km en LIBRE', ok: () => cnt('km') >= 100, prog: () => [Math.floor(cnt('km')), 100] },
    c10:     { how: 'Recorre 15 km por SALINAS BLANCAS en libre', ok: () => cnt('km_salinas') >= 15, prog: () => [Math.floor(cnt('km_salinas')), 15] },
    alpine:  { how: 'Recorre 15 km por el BOSQUE DE LA NIEBLA en libre', ok: () => cnt('km_niebla') >= 15, prog: () => [Math.floor(cnt('km_niebla')), 15] },
    testa:   { how: 'Junta 25 coches en tu ÁLBUM (COCHES › ÁLBUM)', ok: () => albumN() >= 25, prog: () => [albumN(), 25] },
    brisatd: { how: 'Termina el PROYECTO DE RESTAURACIÓN (COCHES › RESTAURAR)', ok: () => !!(G.save.resto && G.save.resto.done), prog: () => [(G.save.resto || {}).st || 0, 5] },
  };
  function addSecrets() { if (!G.Secretos) return; for (const k in NEW_SECRETS) if (Cars.BODIES[k]) G.Secretos.SECRETS[k] = NEW_SECRETS[k]; }
  addSecrets();

  // ---------- ÁLBUM ----------
  function alb() { const s = G.save; if (!s.album) s.album = { ids: {}, r: {} }; for (const id in s.cars) if (!s.album.ids[id] && !s.cars[id].cliente) s.album.ids[id] = 1; return s.album; }
  const STEP = 5;
  const albRew = n => ({ g: 3 + n / STEP * 2 | 0, m: n * 1500 }); // premio del hito n (5, 10, 15…)
  function claimAlb(n) {
    const A = alb(); if (A.r[n] || albumN() < n) return false; A.r[n] = 1; const r = albRew(n);
    Save.gemsEarn(r.g); Save.earn(r.m); Snd.fx('fanfarria', 0.6) || Snd.cash(); Save.write(); G.toast('Álbum: +' + r.g + ' ♦ y +' + G.money(r.m), '#ffd36b'); return true;
  }
  const albPending = () => { let n = 0; const A = alb(), have = albumN(); for (let k = STEP; k <= have; k += STEP) if (!A.r[k]) n++; return n; };
  const ua = { page: 0 };
  S.album = () => {
    const c = G.ctx, A = alb(), ids = Object.keys(Cars.BODIES), have = albumN(), per = 12, pages = Math.ceil(ids.length / per);
    c.fillStyle = '#0d1219'; c.fillRect(0, 0, W, H);
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,180,80,.08)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    G.header('ÁLBUM DE COCHES', () => go('dealer')); G.moneyBadge(W - 10, 8);
    // progreso y premio
    const next = Math.min(ids.length, (Math.floor(have / STEP) + 1) * STEP), pend = (() => { for (let k = STEP; k <= have; k += STEP) if (!A.r[k]) return k; return 0; })();
    G.text(have + ' / ' + ids.length + ' coches', 14, 62, 14, '#ffffff', 'left', 900, true);
    c.fillStyle = '#1c2632'; G.rr(150, 52, 250, 12, 6); c.fill(); c.fillStyle = G.COL.GOLD; G.rr(150, 52, Math.max(12, 250 * have / ids.length), 12, 6); c.fill();
    if (pend) G.button(412, 44, 218, 28, 'RECOGER ' + pend + ' COCHES · +' + albRew(pend).g + ' ♦', 'green', () => claimAlb(pend), 11);
    else G.text('Siguiente premio a los ' + next + ' coches: +' + albRew(next).g + ' ♦ y ' + G.money(albRew(next).m), 620, 62, 10, G.COL.MUTED, 'right', 700);
    ua.page = Math.max(0, Math.min(pages - 1, ua.page));
    ids.slice(ua.page * per, ua.page * per + per).forEach((id, i) => {
      const x = 10 + (i % 4) * 156, y = 78 + Math.floor(i / 4) * 80, b = Cars.BODIES[id], got = !!A.ids[id], own = !!G.save.cars[id];
      const sec = G.Secretos && G.Secretos.SECRETS[id], locked = sec && !own;
      G.rr(x, y, 150, 74, 9); c.fillStyle = got ? 'rgba(255,211,107,.10)' : 'rgba(255,255,255,.035)'; c.fill(); c.lineWidth = 1; c.strokeStyle = got ? 'rgba(255,211,107,.45)' : '#243140'; c.stroke();
      const P = Math.min(0.62, 118 / (b.L * Cars.K)), cfg = got && own ? G.save.cars[id].look : Cars.defaultCfg(id), cx = x + 75 + b.L * Cars.K * P / 2;
      try {
        if (got) Cars.draw(c, cfg, cx, y + 50, P, 0, {});
        else if (G.Secretos) G.Secretos.silhouette(c, cfg, cx, y + 50, P);
      } catch (e) {}
      if (locked && !got) G.outlined('?', x + 75, y + 40, 22, '#7fe8ff', 'center', 3);
      G.text(got || !sec ? Cars.fullName(id) : '? ? ?', x + 8, y + 66, 9.5, got ? '#ffffff' : '#7a8a9a', 'left', 800);
      G.text(got ? (own ? '✓' : 'tuviste') : sec ? 'SECRETO' : G.money(b.price), x + 142, y + 66, 8.5, got ? G.COL.GREEN : sec ? '#7fe8ff' : '#7a8a9a', 'right', 800);
      if (sec && !own) G.hit(x, y, 150, 74, () => { G.toast('🔒 ' + sec.how, '#7fe8ff'); Snd.click(); });
    });
    G.button(10, 322, 60, 30, '‹', ua.page ? 'ghost' : 'off', () => { ua.page--; Snd.click(); }, 18);
    G.text('Página ' + (ua.page + 1) + ' / ' + pages + ' · los coches que vendes siguen en el álbum', W / 2, 342, 10, G.COL.INK, 'center', 700);
    G.button(W - 70, 322, 60, 30, '›', ua.page < pages - 1 ? 'ghost' : 'off', () => { ua.page++; Snd.click(); }, 18);
  };

  // ---------- PROYECTO DE RESTAURACIÓN ----------
  const RID = 'brisatd';
  const STAGES = [
    { t: 'Sacarlo del granero', d: 'Paga la grúa para llevarlo al taller', pay: 500 },
    { t: 'Chapa y bajos', d: 'Haz 3 trabajos para pagar las piezas (EVENTOS › TRABAJOS)', k: 'trabajo', n: 3, pay: 3000 },
    { t: 'Interior y asientos', d: 'Recorre 10 km en LIBRE buscando piezas', k: 'km', n: 10, pay: 1500 },
    { t: 'Motor diésel', d: 'Gana 5 carreras para probar el motor', k: 'win', n: 5, pay: 4000 },
    { t: 'Pintura final', d: 'Elige el color y píntalo', pay: 2500 },
  ];
  function resto() { if (!G.save.resto) G.save.resto = { st: 0, base: 0, done: 0 }; return G.save.resto; }
  const stProg = (Rs) => { const s = STAGES[Rs.st]; if (!s || !s.k) return [1, 1]; return [Math.min(s.n, Math.floor(cnt(s.k) - Rs.base)), s.n]; };
  function advance() {
    const Rs = resto(), s = STAGES[Rs.st]; if (!s || Rs.done) return;
    const [p, n] = stProg(Rs); if (p < n) { G.toast('Aún no: ' + s.d, '#ff9a52'); return; }
    if (!Save.spend(s.pay)) { G.toast('Te faltan ' + G.money(s.pay - G.save.money), '#ff6b6b'); return; }
    Snd.fx('pieza', 0.7) || Snd.cash(); Rs.st++; const nx = STAGES[Rs.st]; Rs.base = nx && nx.k ? cnt(nx.k) : 0; ur.at = G.clock;
    if (Rs.st >= STAGES.length) {
      Rs.done = 1; if (!G.save.cars[RID]) { const look = Cars.defaultCfg(RID); look.paint = ur.col; look.plateTxt = 'BRUMA77'; G.save.cars[RID] = { look, up: {} }; }
      Snd.fx('fanfarria', 0.8); G.toast('🔧 ¡RESTAURADO! El ' + Cars.fullName(RID) + ' «Bruma 77» ya está en tu garaje', '#ffd36b');
    }
    Save.write();
  }
  const ur = { at: -9, col: '#2f6d9a' };
  S.restaurar = () => {
    const c = G.ctx, Rs = resto(); c.fillStyle = '#121010'; c.fillRect(0, 0, W, H);
    const bg = Scenes.img('ui/taller3d'); if (bg) { c.globalAlpha = 0.35; c.drawImage(bg, 0, 0, W, H); c.globalAlpha = 1; }
    G.header('PROYECTO DE RESTAURACIÓN', () => go('dealer')); G.moneyBadge(W - 10, 8);
    // el coche: oxidado, sucio y abollado al principio; cada fase lo deja mejor
    const k = Rs.done ? 0 : Math.max(0, (STAGES.length - Rs.st) / STAGES.length), b = Cars.BODIES[RID];
    const cfg = Object.assign(Cars.defaultCfg(RID), { paint: Rs.st >= 4 || Rs.done ? (Rs.done ? (G.save.cars[RID] || {}).look?.paint || ur.col : ur.col) : '#8a5a3a', mud: k * 0.9, dmg: Rs.st >= 2 ? 0 : 0.8 - Rs.st * 0.3 });
    G.panel(10, 48, 300, 302, 0.8);
    const P = Math.min(2.2, 270 / (b.L * Cars.K)); try { Cars.draw(c, cfg, 160 + b.L * Cars.K * P / 2, 226, P, 0, {}); } catch (e) {}
    if (G.clock - ur.at < 1) { c.globalAlpha = 1 - (G.clock - ur.at); for (let i = 0; i < 14; i++) { c.fillStyle = '#ffd36b'; c.beginPath(); c.arc(160 + Math.cos(i * 2.4) * 120 * (G.clock - ur.at + 0.2), 170 + Math.sin(i * 2.4) * 60 * (G.clock - ur.at + 0.2), 3, 0, 7); c.fill(); } c.globalAlpha = 1; }
    G.outlined('«BRUMA 77»', 160, 84, 20, G.COL.GOLD, 'center', 4);
    G.text(Rs.done ? '¡Restaurado! Ya lo tienes en el garaje' : 'Un compacto diésel olvidado en un granero', 160, 102, 10.5, G.COL.INK, 'center', 700);
    c.fillStyle = '#1c2632'; G.rr(40, 240, 240, 10, 5); c.fill(); c.fillStyle = G.COL.GREEN; G.rr(40, 240, Math.max(10, 240 * Rs.st / STAGES.length), 10, 5); c.fill();
    G.text(Math.round(100 * Rs.st / STAGES.length) + ' % restaurado', 160, 266, 11, '#ffffff', 'center', 800);
    if (Rs.st === 4 && !Rs.done) { // elegir color
      ['#2f6d9a', '#c9442c', '#1f8a5a', '#e8b83a', '#f2efe8', '#202428'].forEach((col, i) => { const x = 40 + i * 40; c.fillStyle = col; G.rr(x, 282, 32, 22, 6); c.fill(); if (ur.col === col) { c.lineWidth = 2.5; c.strokeStyle = '#ffffff'; c.stroke(); } G.hit(x, 282, 32, 22, () => { ur.col = col; Snd.click(); }); });
    }
    // fases
    G.panel(318, 48, 312, 302, 0.88);
    STAGES.forEach((s, i) => {
      const y = 58 + i * 56, done = i < Rs.st || Rs.done, cur = i === Rs.st && !Rs.done;
      G.rr(328, y, 292, 50, 9); c.fillStyle = done ? 'rgba(31,158,92,.22)' : cur ? 'rgba(255,122,47,.14)' : 'rgba(255,255,255,.03)'; c.fill();
      G.text((done ? '✓ ' : (i + 1) + '. ') + s.t, 340, y + 18, 12, done ? G.COL.GREEN : cur ? '#ffffff' : '#7a8a9a', 'left', 900);
      G.wrap(s.d, 340, y + 33, cur ? 170 : 260, 9, G.COL.MUTED, 11, 'left', 600);
      if (cur) {
        const [p, n] = stProg(Rs), ready = p >= n;
        if (s.k) G.text(p + '/' + n, 515, y + 46, 9, ready ? G.COL.GREEN : G.COL.ORANGE, 'left', 800);
        G.button(530, y + 10, 82, 30, ready ? G.money(s.pay) : 'EN CURSO', ready && G.save.money >= s.pay ? 'green' : 'off', advance, 11);
      }
    });
  };

  // ---------- TIENDA ♦ (solo estética) ----------
  const SMOKES = { rojo: '#ff3b3b', azul: '#3b8bff', verde: '#3bff8b', rosa: '#ff5ec8', morado: '#9b5bff', amarillo: '#ffd23b' };
  const CELEBS = { confeti: { n: 'Confeti', g: 20 }, fuegos: { n: 'Fuegos artificiales', g: 35 }, rayos: { n: 'Rayos de neón', g: 30 } };
  const SMOKE_G = 25;
  function tienda() { if (!G.save.tienda) G.save.tienda = { own: {}, cel: '' }; return G.save.tienda; }
  function buy(key, gems, after) {
    const T = tienda(); if (T.own[key]) { after(); Snd.click(); return; }
    if (!Save.gemsSpend(gems)) { G.toast('Te faltan diamantes: gánalos en misiones, el pase, el álbum y los cofres', '#ff6b6b'); return; }
    T.own[key] = 1; after(); Snd.fx('fanfarria', 0.6) || Snd.gem(); Save.write();
  }
  const ut = { at: -9, prev: '' };
  S.tienda = () => {
    const c = G.ctx, T = tienda(), look = Save.car().look; c.fillStyle = '#0c1018'; c.fillRect(0, 0, W, H);
    const g = c.createRadialGradient(W / 2, 0, 20, W / 2, 0, 420); g.addColorStop(0, 'rgba(127,232,255,.14)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    G.header('TIENDA ♦', () => go(ut.back || 'home')); G.moneyBadge(W - 10, 8);
    G.text('Solo estética: nada de potencia, agarre ni ventajas. Lo que compras es para todos tus coches.', W / 2, 60, 10, G.COL.MUTED, 'center', 700);
    // humo de color con vista previa
    G.panel(10, 70, 360, 280, 0.85);
    G.text('HUMO DE COLOR · ' + SMOKE_G + ' ♦ cada uno', 24, 92, 13, '#ffffff', 'left', 900, true);
    G.text('Para el coche actual: ' + Cars.fullName(G.save.cur), 24, 108, 9.5, G.COL.MUTED, 'left', 700);
    const b = Cars.BODIES[look.body], P = Math.min(1.6, 200 / (b.L * Cars.K)), x = 200 + b.L * Cars.K * P / 2, gy = 220;
    try { Cars.draw(c, look, x, gy, P, 0, {}); const e = Cars.exhaustAt(look, x, gy, P); Cars.drawExhaustSmoke(c, e.x, e.y, P, G.clock, 30, look.smokeCol ? 1.2 : 0, e.angle, 'tienda', look.smokeCol); } catch (e) {}
    const ks = ['', ...Object.keys(SMOKES)];
    ks.forEach((k, i) => {
      const bx = 22 + (i % 4) * 86, by = 248 + Math.floor(i / 4) * 48, has = !k || T.own['humo:' + k], on = (look.smokeCol || '') === (k ? SMOKES[k] : '');
      G.rr(bx, by, 80, 42, 8); c.fillStyle = on ? 'rgba(255,255,255,.14)' : 'rgba(255,255,255,.04)'; c.fill(); c.lineWidth = on ? 2 : 1; c.strokeStyle = on ? '#ffffff' : '#2c3a4a'; c.stroke();
      c.fillStyle = k ? SMOKES[k] : '#8a96a4'; c.beginPath(); c.arc(bx + 16, by + 21, 9, 0, 7); c.fill();
      G.text(k ? k[0].toUpperCase() + k.slice(1) : 'Normal', bx + 30, by + 18, 10, '#ffffff', 'left', 800);
      G.text(has ? (on ? 'PUESTO' : 'TUYO') : SMOKE_G + ' ♦', bx + 30, by + 32, 9, has ? G.COL.GREEN : '#bff1ff', 'left', 800);
      G.hit(bx, by, 80, 42, () => { if (!k) { delete look.smokeCol; Save.write(); Snd.click(); return; } buy('humo:' + k, SMOKE_G, () => { look.smokeCol = SMOKES[k]; Save.write(); }); });
    });
    // celebraciones
    G.panel(378, 70, 252, 280, 0.85);
    G.text('CELEBRACIÓN AL GANAR', 392, 92, 13, '#ffffff', 'left', 900, true);
    Object.keys(CELEBS).forEach((k, i) => {
      const y = 104 + i * 58, C = CELEBS[k], has = T.own['cel:' + k], on = T.cel === k;
      G.rr(390, y, 228, 50, 9); c.fillStyle = on ? 'rgba(255,211,107,.16)' : 'rgba(255,255,255,.04)'; c.fill(); c.lineWidth = on ? 2 : 1; c.strokeStyle = on ? G.COL.GOLD : '#2c3a4a'; c.stroke();
      G.text(C.n, 402, y + 21, 12, '#ffffff', 'left', 800);
      G.text(has ? (on ? 'PUESTA' : 'TUYA · toca para ponerla') : C.g + ' ♦', 402, y + 38, 9.5, has ? G.COL.GREEN : '#bff1ff', 'left', 800);
      G.button(560, y + 12, 50, 26, 'VER', 'ghost', () => { ut.prev = k; ut.at = G.clock; Snd.click(); }, 10);
      G.hit(390, y, 165, 50, () => buy('cel:' + k, C.g, () => { T.cel = on ? '' : k; Save.write(); ut.prev = k; ut.at = G.clock; }));
    });
    G.button(390, 284, 228, 26, 'PASE ORO ★', 'primary', () => go('pase'), 11);
    G.text('Cambia 10 ♦ por ' + G.money(25000) + ':', 392, 330, 10, G.COL.INK, 'left', 700);
    G.button(540, 316, 78, 24, '10 ♦ → €', G.save.gems >= 10 ? 'green' : 'off', () => { if (Save.gemsSpend(10)) { Save.earn(25000); Snd.cash(); Save.write(); } }, 10);
    if (G.clock - ut.at < 3) celebrate(c, G.clock - ut.at, ut.prev);
  };
  // dibujo de la celebración (t en segundos desde que empieza)
  function celebrate(c, t, kind) {
    if (!kind || t > 3.2) return; const a = Math.min(1, (3.2 - t) * 2); c.save(); c.globalAlpha = a;
    if (kind === 'confeti') {
      const cols = ['#ff5ec8', '#ffd36b', '#7fe8ff', '#6dffa8', '#ff7a2f'];
      for (let i = 0; i < 90; i++) { const x = (i * 71 % W) + Math.sin(t * 3 + i) * 14, y = -20 + ((t * (90 + i % 7 * 22) + i * 37) % (H + 40)); c.save(); c.translate(x, y); c.rotate(t * 5 + i); c.fillStyle = cols[i % cols.length]; c.fillRect(-4, -2, 8, 4); c.restore(); }
    } else if (kind === 'fuegos') {
      for (let f = 0; f < 4; f++) {
        const t0 = f * 0.55, tt = t - t0; if (tt < 0) continue; const cx = 110 + f * 140, cy = 90 + (f % 2) * 50, col = ['#ff5ec8', '#ffd36b', '#7fe8ff', '#6dffa8'][f];
        if (tt < 0.4) { c.fillStyle = col; c.beginPath(); c.arc(cx, H - (H - cy) * tt / 0.4, 3, 0, 7); c.fill(); continue; }
        const r = Math.min(1, (tt - 0.4) * 1.6) * 70; c.globalAlpha = a * Math.max(0, 1 - (tt - 0.4) / 1.6);
        for (let i = 0; i < 24; i++) { const an = i / 24 * 6.283; c.fillStyle = col; c.beginPath(); c.arc(cx + Math.cos(an) * r, cy + Math.sin(an) * r + (tt - 0.4) * 14, 2.6, 0, 7); c.fill(); }
        c.globalAlpha = a;
      }
    } else if (kind === 'rayos') {
      c.translate(W / 2, H / 2); c.rotate(t * 0.8);
      for (let i = 0; i < 16; i++) { c.rotate(Math.PI / 8); c.fillStyle = i % 2 ? 'rgba(127,232,255,.22)' : 'rgba(255,94,200,.2)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-26, -420); c.lineTo(26, -420); c.fill(); }
    }
    c.restore();
  }
  const winCelebration = (c, t) => { const T = G.save && G.save.tienda; if (T && T.cel) celebrate(c, t, T.cel); };
  // al tocar los diamantes (fuera de las carreras) se abre la tienda
  const gb = G.gemBadge;
  G.gemBadge = (xr, y) => { const w = gb(xr, y); if (!['race', 'libre', 'tienda'].includes(G.mode)) G.hit(xr - w, y - 4, w, 26, () => { ut.back = G.mode; go('tienda'); }); return w; };

  G.Coleccion = { alb, albPending, resto, STAGES, NEW_SECRETS, SMOKES, CELEBS, winCelebration, addSecrets };
})(window);
