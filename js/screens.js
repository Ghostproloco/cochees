// Pantallas: inicio, garaje, concesionario, modo carrera, carrera rápida, cara a cara y ajustes.
(function (root) {
  'use strict';
  const G = root.G, W = 360, H = 640, S = G.screens, K = () => Cars.K;
  const SND_NAME = { i4: '4 cilindros turbo', i4hi: '4 cilindros de alto régimen', i6: '6 en línea', v6: 'V6', v8: 'V8', v8sc: 'V8 con compresor', flat4: 'Bóxer de 4', flat6: 'Bóxer de 6', rotary: 'Rotativo', v12: 'V12' };
  const ui = { tab: 'pintura', dealer: 0, tier: null, level: G.level, map: 'aleatorio', confirm: 0 };
  const go = m => { G.mode = m; Snd.click(); };
  const byPrice = () => Object.keys(Cars.BODIES).sort((a, b) => Cars.BODIES[a].price - Cars.BODIES[b].price);

  function showroom(y0, y1, spot) {
    const c = G.ctx, g = c.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, '#0e151d'); g.addColorStop(1, '#1d2834'); c.fillStyle = g; c.fillRect(0, y0, W, y1 - y0);
    c.fillStyle = 'rgba(255,255,255,.04)'; for (let y = y0 + 10; y < y1 - 60; y += 10) for (let x = 14; x < W; x += 10) c.fillRect(x, y, 2, 2);
    const l = c.createRadialGradient(180, y0 + 10, 4, 180, y0 + 10, 230); l.addColorStop(0, spot || 'rgba(200,235,255,.22)'); l.addColorStop(1, 'rgba(200,235,255,0)');
    c.fillStyle = l; c.fillRect(0, y0, W, y1 - y0);
    const f = c.createLinearGradient(0, y1 - 50, 0, y1); f.addColorStop(0, '#2a3440'); f.addColorStop(1, '#141a21'); c.fillStyle = f; c.fillRect(0, y1 - 50, W, 50);
  }
  function bigCar(cfg, gy, maxW, ang) {
    const b = Cars.BODIES[cfg.body], P = Math.min(2, maxW / (b.L * K())), c = G.ctx;
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(180, gy + 2, b.L * K() * P * 0.54, 11, 0, 0, 7); c.fill();
    Cars.draw(c, cfg, 180 + b.L * K() * P / 2, gy, P, ang || 0, {});
  }

  // ---------- Inicio ----------
  S.home = () => {
    const c = G.ctx, cam = G.clock * 16, L = { W, top: 0, horizon: 300, roadTop: 352, bottom: 470 };
    Scenes.draw(c, G.save.map, cam, 32, G.clock, L);
    Scenes.poles(c, G.save.map, cam, 32, d => 180 + (d - cam) * 32, L);
    const own = Save.car(), b = Cars.BODIES[G.save.cur];
    Cars.draw(c, own.look, 180 + b.L * K() / 2, 452, 1, cam / 0.32, { beam: true, pitch: Math.sin(G.clock * 3) * 0.004 });
    const vg = c.createLinearGradient(0, 0, 0, 200); vg.addColorStop(0, 'rgba(5,9,14,.85)'); vg.addColorStop(1, 'rgba(5,9,14,0)'); c.fillStyle = vg; c.fillRect(0, 0, W, 200);
    G.outlined('REDLINE', 22, 92, 54, '#ffffff', 'left', 7);
    G.outlined('RUSH', 22, 140, 54, G.COL.ORANGE, 'left', 7);
    G.text('Arrancones de 1/4 de milla', 24, 162, 14, '#d5e0ea', 'left', 700);
    G.moneyBadge(W - 12, 18);
    c.fillStyle = '#0b1118'; c.fillRect(0, 470, W, H - 470); c.fillStyle = G.COL.LINE; c.fillRect(0, 470, W, 2);
    Cars.logo(c, b.brand, 26, 494, 10);
    G.text(Cars.fullName(G.save.cur), 42, 499, 16, '#ffffff', 'left', 800, true);
    G.text(Cars.power(G.save.cur, own.up) + ' CV · ¼ milla ' + G.fmt(Cars.estimate(G.save.cur, own.up), 2) + ' s', W - 16, 499, 12, G.COL.MUTED, 'right', 700);
    const done = G.save.career >= CAREER.length;
    G.button(16, 512, W - 32, 52, done ? 'CARRERA · COMPLETADA' : 'CARRERA · RIVAL ' + (G.save.career + 1) + ' DE ' + CAREER.length, 'primary', () => { ui.tier = null; go('career'); }, 20);
    G.button(16, 572, 160, 26, 'CARRERA RÁPIDA', 'ghost', () => go('quick'), 14);
    G.button(184, 572, 160, 26, 'GARAJE', 'ghost', () => go('garage'), 14);
    G.button(16, 604, 160, 26, 'CONCESIONARIO', 'ghost', () => go('dealer'), 14);
    G.button(184, 604, 160, 26, 'AJUSTES', 'ghost', () => go('settings'), 14);
  };

  // ---------- Garaje ----------
  const TABS = { pintura: 'PINTURA', llantas: 'LLANTAS', vinilos: 'VINILOS', piezas: 'PIEZAS', mejoras: 'MEJORAS' };
  function choose(key, val) { Save.car().look[key] = val; Save.write(); Snd.click(); }
  function seg(x, y, w, h, opts, key, cols) {
    const look = Save.car().look, ks = Object.keys(opts), n = cols || ks.length, bw = (w - (n - 1) * 6) / n;
    ks.forEach((k, i) => {
      const bx = x + (i % n) * (bw + 6), by = y + Math.floor(i / n) * (h + 6);
      G.button(bx, by, bw, h, opts[k], String(look[key]) === k ? 'on' : 'ghost', () => choose(key, typeof look[key] === 'number' ? Number(k) : k), 13.5);
    });
  }
  function swatches(y, cols, key) {
    const c = G.ctx, look = Save.car().look, sz = 36, gap = (W - 36 - 8 * sz) / 7;
    cols.forEach((col, i) => {
      const x = 18 + (i % 8) * (sz + gap), yy = y + Math.floor(i / 8) * (sz + 6), on = look[key] === col;
      G.rr(x, yy, sz, sz, 8); c.fillStyle = col; c.fill(); c.lineWidth = on ? 3 : 1.5; c.strokeStyle = on ? '#ffffff' : 'rgba(255,255,255,.18)'; c.stroke();
      G.hit(x, yy, sz, sz, () => choose(key, col));
    });
  }
  const label = (t, y) => G.text(t, 18, y, 12, G.COL.MUTED, 'left', 700);
  S.garage = () => {
    const c = G.ctx; c.fillStyle = G.COL.BG; c.fillRect(0, 0, W, H);
    showroom(55, 268);
    G.header('GARAJE', () => go('home'));
    const ids = Object.keys(G.save.cars), id = G.save.cur, own = Save.car(), b = Cars.BODIES[id];
    Cars.logo(c, b.brand, 26, 78, 10);
    G.text(Cars.fullName(id), 42, 84, 18, '#ffffff', 'left', 800, true);
    G.text(ids.indexOf(id) + 1 + ' / ' + ids.length, W - 16, 84, 12, G.COL.MUTED, 'right', 700);
    bigCar(own.look, 246, 300, G.clock * 0.6);
    if (ids.length > 1) {
      const sw = d => { G.save.cur = ids[(ids.indexOf(id) + d + ids.length) % ids.length]; Save.write(); Snd.click(); };
      G.button(6, 150, 30, 50, '‹', 'ghost', () => sw(-1), 24); G.button(W - 36, 150, 30, 50, '›', 'ghost', () => sw(1), 24);
    }
    const sp = Cars.spec(id, own.up);
    G.text(`${Cars.power(id, own.up)} CV · ${Math.round(sp.mass)} kg · ${SND_NAME[b.snd]} · ¼ milla ${G.fmt(Cars.estimate(id, own.up), 2)} s`, W / 2, 284, 11.5, G.COL.INK, 'center', 700);
    const ks = Object.keys(TABS), tw = (W - 24) / ks.length;
    ks.forEach((k, i) => {
      const x = 12 + i * tw, on = ui.tab === k;
      G.rr(x + 2, 294, tw - 4, 32, 8); c.fillStyle = on ? '#2a3a4c' : '#121a23'; c.fill();
      if (on) { c.fillStyle = G.COL.ORANGE; c.fillRect(x + 10, 322, tw - 20, 3); }
      G.text(TABS[k], x + tw / 2, 315, 12, on ? '#ffffff' : G.COL.MUTED, 'center', 800, true);
      G.hit(x, 294, tw, 32, () => { ui.tab = k; Snd.click(); });
    });
    const y0 = 340, T = ui.tab;
    if (T === 'pintura') {
      label('Color (el primero es el de fábrica)', y0 + 12); swatches(y0 + 20, [Cars.BODIES[id].color].concat(Cars.PAINTS.slice(0, 15)), 'paint');
      label('Acabado', y0 + 116); seg(18, y0 + 124, W - 36, 36, Cars.FINISHES, 'finish');
    } else if (T === 'llantas') {
      label('Diseño', y0 + 12); seg(18, y0 + 20, W - 36, 36, Cars.WHEELS, 'wheel', 3);
      label('Color', y0 + 116); swatches(y0 + 124, Cars.RIM_COLORS, 'rim');
      label('Tamaño', y0 + 178); seg(18, y0 + 186, W - 36, 34, Cars.SIZES, 'size');
    } else if (T === 'vinilos') {
      label('Vinilo', y0 + 12); seg(18, y0 + 20, W - 36, 36, Cars.STICKERS, 'sticker', 4);
      label('Color', y0 + 116); swatches(y0 + 124, Cars.STICKER_COLORS, 'stickerColor');
      label('Número (para el vinilo "Número")', y0 + 178);
      const nums = {}; for (let i = 0; i < 10; i++) nums[i] = String(i);
      seg(18, y0 + 186, W - 36, 34, nums, 'num');
    } else if (T === 'piezas') {
      [['Altura', Cars.HEIGHTS, 'height'], ['Faros', Cars.LIGHTS, 'lights'], ['Neón', Cars.NEONS, 'neon']]
        .forEach(([l, o, k], i) => { const y = y0 + 4 + i * 44; G.text(l, 18, y + 23, 13, '#9fb2c6', 'left', 700); seg(78, y, W - 96, 36, o, k); });
    } else if (T === 'mejoras') {
      Object.keys(Cars.UPGRADES).forEach((k, i) => {
        const U = Cars.UPGRADES[k], lvl = own.up[k] || 0, y = y0 + 2 + i * 39, max = lvl >= U.max, price = Cars.upPrice(id, k, lvl);
        G.text(U.name, 18, y + 15, 14, '#ffffff', 'left', 800, true);
        G.text(U.desc, 18, y + 30, 10.5, G.COL.MUTED, 'left', 600);
        for (let p = 0; p < U.max; p++) { c.fillStyle = p < lvl ? G.COL.ORANGE : '#24303d'; G.rr(150 + p * 13, y + 7, 10, 10, 3); c.fill(); }
        G.button(236, y + 2, 106, 32, max ? 'MÁXIMO' : G.money(price), max ? 'off' : G.save.money >= price ? 'green' : 'off',
          () => { if (Save.upgrade(k)) Snd.cash(); }, 14);
      });
    }
    G.button(18, 594, W - 36, 38, 'CARRERA RÁPIDA', 'primary', () => go('quick'), 17);
  };

  // ---------- Concesionario ----------
  S.dealer = () => {
    const c = G.ctx, list = byPrice(); ui.dealer = (ui.dealer + list.length) % list.length;
    const id = list[ui.dealer], b = Cars.BODIES[id], B = Cars.BRANDS[b.brand], owned = !!G.save.cars[id];
    c.fillStyle = G.COL.BG; c.fillRect(0, 0, W, H);
    showroom(55, 330, B.color + '40');
    G.header('CONCESIONARIO', () => go('home'));
    Cars.logo(c, b.brand, 34, 90, 18);
    G.text(B.name.toUpperCase() + ' · ' + B.from, 60, 84, 12, B.color, 'left', 800);
    G.outlined(b.name, 60, 110, 28, '#ffffff');
    G.text(b.desc, 18, 136, 13, G.COL.INK, 'left', 600);
    const look = owned ? G.save.cars[id].look : Cars.defaultCfg(id);
    bigCar(look, 300, 300, G.clock * 0.6);
    G.button(6, 190, 30, 60, '‹', 'ghost', () => { ui.dealer--; Snd.click(); }, 24);
    G.button(W - 36, 190, 30, 60, '›', 'ghost', () => { ui.dealer++; Snd.click(); }, 24);
    G.text((ui.dealer + 1) + ' / ' + list.length, W / 2, 324, 11, G.COL.MUTED, 'center', 700);
    const sp = Cars.spec(id), cv = Cars.power(id), et = Cars.estimate(id);
    G.bar(18, 352, W - 36, cv / 700, G.COL.ORANGE, 'Potencia', cv + ' CV');
    G.bar(18, 378, W - 36, (2000 - sp.mass) / 1100, '#7fe8ff', 'Ligereza', Math.round(sp.mass) + ' kg');
    G.bar(18, 404, W - 36, (sp.mu - 1.3) / 0.75, G.COL.GREEN, 'Agarre', sp.mu >= 1.75 ? 'Excelente' : sp.mu >= 1.55 ? 'Bueno' : 'Normal');
    G.bar(18, 430, W - 36, (13 - et) / 3.6, G.COL.GOLD, '¼ de milla (de serie)', G.fmt(et, 2) + ' s');
    G.text('Motor: ' + SND_NAME[b.snd] + (sp.maxBoost ? ' · sobrealimentado' : ' · atmosférico'), 18, 470, 12, G.COL.MUTED, 'left', 700);
    G.outlined(G.money(b.price), 18, 516, 30, owned ? G.COL.MUTED : G.COL.GOLD);
    if (owned) G.button(18, 540, W - 36, 50, G.save.cur === id ? 'ES TU COCHE ACTUAL' : 'ES TUYO · USAR', G.save.cur === id ? 'off' : 'green', () => { G.save.cur = id; Save.write(); Snd.click(); }, 18);
    else G.button(18, 540, W - 36, 50, G.save.money >= b.price ? 'COMPRAR' : 'TE FALTAN ' + G.money(b.price - G.save.money), G.save.money >= b.price ? 'primary' : 'off', () => { if (Save.buy(id)) { Snd.cash(); go('garage'); } }, 20);
    G.text('Marcas y modelos inventados.', W / 2, 620, 11, '#4f5d6c', 'center', 600);
  };

  // ---------- Modo carrera ----------
  function raceVs(o) { ui.vs = o; go('vs'); }
  S.career = () => {
    const c = G.ctx; c.fillStyle = G.COL.BG; c.fillRect(0, 0, W, H);
    G.header('CARRERA', () => go('home'));
    const cur = G.save.career, curTier = Math.min(2, Math.floor(cur / 5));
    if (ui.tier === null) ui.tier = curTier;
    TIERS.forEach((t, i) => {
      const open = i <= curTier, x = 12 + i * 113;
      G.button(x, 64, 109, 34, (open ? '' : '× ') + t.toUpperCase(), ui.tier === i ? 'on' : open ? 'ghost' : 'off', () => { ui.tier = i; Snd.click(); }, 14);
    });
    for (let j = 0; j < 5; j++) {
      const i = ui.tier * 5 + j, r = Save.rival(i), cr = CAREER[i], y = 108 + j * 102, beaten = i < cur, next = i === cur, locked = i > cur;
      G.rr(12, y, W - 24, 94, 12); c.fillStyle = next ? '#1a2634' : '#121a23'; c.fill();
      c.lineWidth = r.boss ? 2.5 : 1.5; c.strokeStyle = r.boss ? G.COL.GOLD : next ? G.COL.ORANGE : '#26323f'; c.stroke();
      c.save(); G.rr(14, y + 2, W - 28, 90, 11); c.clip();
      c.globalAlpha = locked ? 0.35 : 1;
      const b = Cars.BODIES[cr.body]; Cars.draw(c, r.cfg, 22 + b.L * K() * 0.6, y + 84, 0.6, 0, {});
      c.restore(); c.globalAlpha = 1;
      if (r.boss) { G.rr(W - 66, y + 8, 46, 18, 9); c.fillStyle = G.COL.GOLD; c.fill(); G.text('JEFE', W - 43, y + 21, 12, '#3a2a00', 'center', 900); }
      G.text((i + 1) + '. ' + r.name, 124, y + 30, 19, locked ? '#5b6b7c' : '#ffffff', 'left', 800, true);
      G.text(Cars.fullName(cr.body), 124, y + 48, 12, G.COL.MUTED, 'left', 700);
      G.text('Premio ' + G.money(beaten ? r.reward * 0.3 : r.reward) + ' · ' + Scenes.SCENES[r.map].name, 124, y + 64, 11.5, beaten ? G.COL.MUTED : G.COL.GOLD, 'left', 700);
      const o = { rivalName: r.name, rivalCfg: r.cfg, rivalSpec: r.spec, skill: r.skill, reward: r.reward, map: r.map, career: i, boss: r.boss, back: 'career' };
      if (next) G.button(W - 120, y + 70 - 14, 100, 30, 'CORRER', 'primary', () => raceVs(o), 15);
      else if (beaten) G.button(W - 120, y + 70 - 14, 100, 30, 'REPETIR', 'ghost', () => raceVs(o), 14);
      else G.text('BLOQUEADO', W - 70, y + 76, 12, '#4f5d6c', 'center', 800);
    }
    if (cur >= CAREER.length) G.text('¡Has ganado la carrera! Puedes repetir cualquier rival.', W / 2, 626, 12, G.COL.GREEN, 'center', 700);
  };

  // ---------- Carrera rápida ----------
  S.quick = () => {
    const c = G.ctx; c.fillStyle = G.COL.BG; c.fillRect(0, 0, W, H);
    G.header('CARRERA RÁPIDA', () => go('home'));
    G.text('Rival con un coche igual de rápido que el tuyo.', 18, 78, 13, G.COL.INK, 'left', 600);
    G.text('Dificultad', 18, 106, 12, G.COL.MUTED, 'left', 700);
    Object.keys(Phys.LEVELS).forEach((k, i) => G.button(18 + i * 110, 114, 104, 40, Phys.LEVELS[k].name, G.save.level === k ? 'on' : 'ghost', () => { G.save.level = k; Save.write(); Snd.click(); }, 16));
    G.text('Escenario', 18, 180, 12, G.COL.MUTED, 'left', 700);
    const maps = Scenes.ids.concat('aleatorio');
    maps.forEach((m, i) => {
      const x = 18 + (i % 3) * 110, y = 188 + Math.floor(i / 3) * 104, on = ui.map === m;
      c.save(); G.rr(x, y, 104, 80, 10); c.clip();
      if (m === 'aleatorio') { c.fillStyle = '#1a2430'; c.fillRect(x, y, 104, 80); G.outlined('?', x + 52, y + 54, 40, G.COL.ORANGE, 'center'); }
      else { c.translate(x, y); c.scale(104 / 360, 80 / 230); Scenes.draw(c, m, G.clock * 10, 32, G.clock, { W: 360, top: 0, horizon: 150, roadTop: 190, bottom: 230 }); }
      c.restore();
      G.rr(x, y, 104, 80, 10); c.lineWidth = on ? 3 : 1.5; c.strokeStyle = on ? G.COL.ORANGE : '#33404e'; c.stroke();
      G.text(m === 'aleatorio' ? 'Aleatorio' : Scenes.SCENES[m].name, x + 52, y + 96, 12, on ? '#ffffff' : G.COL.INK, 'center', 800);
      G.hit(x, y, 104, 100, () => { ui.map = m; Snd.click(); });
    });
    const reward = { facil: 300, normal: 700, dificil: 1500 }[G.save.level] + Math.round(Cars.BODIES[G.save.cur].price * 0.02);
    G.text('Premio si ganas: ' + G.money(reward), W / 2, 524, 15, G.COL.GOLD, 'center', 800);
    G.button(18, 544, W - 36, 56, 'BUSCAR RIVAL', 'primary', () => {
      const own = Save.car(), map = ui.map === 'aleatorio' ? Scenes.ids[Math.random() * Scenes.ids.length | 0] : ui.map;
      const names = ['Toni', 'Rocío', 'Iker', 'Nerea', 'Bruno', 'Carla', 'Diego', 'Sara', 'Hugo', 'Alba'];
      const cfg = Cars.randomCfg(), L = Phys.LEVELS[G.save.level];
      raceVs({ rivalName: names[Math.random() * names.length | 0], rivalCfg: cfg, rivalSpec: Object.assign(Cars.spec(G.save.cur, own.up), { name: Cars.fullName(cfg.body) }), skill: L, reward, map, career: -1, back: 'quick' });
    }, 22);
  };

  // ---------- Cara a cara ----------
  S.vs = () => {
    const c = G.ctx, o = ui.vs, L = { W, top: 0, horizon: 250, roadTop: 300, bottom: 470 };
    Scenes.draw(c, o.map, G.clock * 3, 32, G.clock, L);
    c.fillStyle = 'rgba(5,9,14,.55)'; c.fillRect(0, 0, W, H);
    G.outlined(Scenes.SCENES[o.map].name.toUpperCase(), W / 2, 40, 22, '#ffffff', 'center');
    const rb = Cars.BODIES[o.rivalCfg.body], mb = Cars.BODIES[G.save.cur], own = Save.car();
    Cars.draw(c, o.rivalCfg, 180 + rb.L * K() / 2, 200, 1, 0, {});
    G.outlined(o.rivalName.toUpperCase(), 18, 90, 26, '#9fc4ff');
    G.text(Cars.fullName(o.rivalCfg.body) + (o.career >= 0 ? ' · ¼ milla ~' + G.fmt(Cars.estimate(o.rivalCfg.body, CAREER[o.career].up), 2) + ' s' : ''), 18, 110, 12, G.COL.INK, 'left', 700);
    G.outlined('VS', W / 2, 262, 56, G.COL.ORANGE, 'center', 7);
    Cars.draw(c, own.look, 180 + mb.L * K() / 2, 400, 1, 0, {});
    G.outlined('TÚ', 18, 440, 26, G.COL.ORANGE);
    G.text(Cars.fullName(G.save.cur) + ' · ¼ milla ~' + G.fmt(Cars.estimate(G.save.cur, own.up), 2) + ' s', 18, 460, 12, G.COL.INK, 'left', 700);
    G.text('Premio: ' + G.money(o.career >= 0 && o.career < G.save.career ? o.reward * 0.3 : o.reward), W / 2, 500, 16, G.COL.GOLD, 'center', 800);
    G.text('Acelera en verde · Sube de marcha con las luces azules', W / 2, 522, 12, G.COL.MUTED, 'center', 600);
    G.button(18, 540, W - 36, 54, '¡A CORRER!', 'primary', () => { Snd.click(); G.Race.start(o); }, 24);
    G.button(18, 600, W - 36, 30, 'VOLVER', 'ghost', () => go(o.back), 14);
  };

  // ---------- Ajustes ----------
  S.settings = () => {
    const c = G.ctx, s = G.save; c.fillStyle = G.COL.BG; c.fillRect(0, 0, W, H);
    G.header('AJUSTES', () => { ui.confirm = 0; go('home'); });
    G.text('Sonido', 18, 96, 15, '#ffffff', 'left', 800);
    G.button(150, 74, 92, 34, 'SÍ', s.sound ? 'on' : 'ghost', () => { s.sound = true; Snd.setOn(true); Save.write(); });
    G.button(250, 74, 92, 34, 'NO', !s.sound ? 'on' : 'ghost', () => { s.sound = false; Snd.setOn(false); Save.write(); });
    G.text('Velocidad', 18, 142, 15, '#ffffff', 'left', 800);
    G.button(150, 120, 92, 34, 'km/h', s.units === 'kmh' ? 'on' : 'ghost', () => { s.units = 'kmh'; Save.write(); });
    G.button(250, 120, 92, 34, 'mph', s.units === 'mph' ? 'on' : 'ghost', () => { s.units = 'mph'; Save.write(); });
    G.text('Escenario del menú', 18, 188, 15, '#ffffff', 'left', 800);
    Scenes.ids.forEach((m, i) => G.button(18 + (i % 3) * 110, 200 + Math.floor(i / 3) * 40, 104, 34, Scenes.SCENES[m].name, s.map === m ? 'on' : 'ghost', () => { s.map = m; Save.write(); }, 12.5));
    G.panel(18, 296, W - 36, 150, 1);
    G.text('Estadísticas', 32, 322, 14, '#ffffff', 'left', 800);
    const rows = [['Carreras', s.stats.races], ['Victorias', s.stats.wins], ['Dinero ganado', G.money(s.stats.earned)], ['Coches', Object.keys(s.cars).length + ' de ' + Object.keys(Cars.BODIES).length], ['Rivales de carrera', s.career + ' de ' + CAREER.length]];
    rows.forEach((r, i) => { G.text(r[0], 32, 346 + i * 20, 13, G.COL.MUTED, 'left', 600); G.text(String(r[1]), W - 32, 346 + i * 20, 13, '#ffffff', 'right', 800); });
    G.button(18, 470, W - 36, 42, ui.confirm ? '¿SEGURO? TOCA OTRA VEZ PARA BORRAR' : 'BORRAR PROGRESO', ui.confirm ? 'primary' : 'ghost', () => {
      if (ui.confirm) { Save.reset(); ui.confirm = 0; go('home'); } else ui.confirm = 1;
    }, 14);
    G.text('Controles: ACELERAR (o Espacio), SUBIR (→), BAJAR (←), NITRO (N).', W / 2, 548, 11.5, G.COL.MUTED, 'center', 600);
    G.text('Redline Rush · marcas y modelos inventados', W / 2, 600, 11.5, '#4f5d6c', 'center', 600);
  };
})(window);
