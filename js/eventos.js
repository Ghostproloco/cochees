// v0.19: EVENTOS · torneo eliminatorio (8 pilotos), a cara o cruz (te juegas el coche), carrera entre el tráfico y drift.
(function (root) {
  'use strict';
  const G = root.G, S = G.screens, W = 640, H = 360;
  const go = m => { G.mode = m; Snd.click(); };
  const NAMES = [['Dani', 'novato'], ['Valeria', 'rica'], ['DJ Voltio', 'dj'], ['Marta', 'periodista'], ['Tomás', 'desguace'], ['Don Ramón', 'abuelo'], ['Rosa', 'mecanica'],
    ['Ryo', 'drifter'], ['Pixel', 'hacker'], ['Bulldog', 'maton'], ['Álex Vega', 'piloto'], ['Paco', 'camionero'], ['Chispa', 'chispa'], ['Kenta', 'drifter'], ['Lola', 'gemela']];
  const ROUNDS = ['CUARTOS', 'SEMIFINAL', 'FINAL'];
  const ui = { T: null, rosa: null, sure: false };
  const mapPick = () => Scenes.ids[Math.random() * Scenes.ids.length | 0];
  const skill = (rt, sh, perf) => ({ name: 'Torneo', rt, shift: sh, perf });

  function card(x, y, w, h, title, sub, col, fn, icon) {
    const c = G.ctx, anim = G.enter ? G.enter(c, x, y, w, h) : null;
    const g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, 'rgba(20,28,38,.95)'); g.addColorStop(1, 'rgba(8,12,18,.95)');
    G.rr(x, y, w, h, 14); c.fillStyle = g; c.fill(); c.lineWidth = 2; c.strokeStyle = col; c.stroke();
    c.fillStyle = col; G.rr(x, y, 6, h, 3); c.fill();
    G.text(icon, x + w - 22, y + 38, 30, col, 'center', 900);
    G.textFit(title, x + 18, y + 30, 17, w - 66, '#ffffff', 'left', 900, true); // v0.74: no se mete bajo el icono
    G.wrap(sub, x + 18, y + 50, w - 70, 10.5, G.COL.INK, 14);
    G.shine && G.shine(x, y, w, h, 14, 0.18);
    if (anim) c.restore();
    G.hit(x, y, w, h, fn);
  }
  S.eventos = () => {
    const c = G.ctx; c.fillStyle = G.COL.BG; c.fillRect(0, 0, W, H);
    G.header('EVENTOS', () => go('home')); G.moneyBadge(W - 10, 8);
    const T = G.save.torneo || { wins: 0 };
    const cw = 148, ch = 142, cx = i => 12 + i * (cw + 6);
    card(cx(0), 52, cw, ch, 'TORNEO', '8 pilotos a ¼ de milla. Campeón: 25.000 € y 15 💎. Copas: ' + (T.wins || 0), '#ffd36b', () => newTorneo(), '🏆');
    card(cx(1), 52, cw, ch, 'POR LAS LLAVES', 'Tu coche contra el suyo: quien gana se lleva los dos.', '#ff4058', () => { ui.rosa = rosaRival(); go('rosa'); }, '🎲');
    card(cx(2), 52, cw, ch, 'TRÁFICO', '2 km contra un rival entre coches. 6.000 € y 4 💎.', '#7fe8ff', () => trafico(), '🚦');
    card(cx(3), 52, cw, ch, 'CONTRATOS', 'Prepara el coche de un cliente como lo pide y cobra.' + (G.save.contrato ? ' ¡Tienes uno en marcha!' : ''), '#ffb46b', () => { G.backContratos = 'eventos'; go('contratos'); }, '🔧');
    card(cx(0), 204, cw, ch, 'DRIFT', 'Freno de mano a más de 60 km/h y cambia de carril.', '#ff7a2f', () => { Snd.click(); G.Libre.start(Scenes.ids[Math.random() * Scenes.ids.length | 0], { drift: true }); }, '💨');
    card(cx(1), 204, cw, ch, 'TRABAJOS', 'Reparto, taxi y traslados. A tiempo y sin golpes.', '#6dffa8', () => go('trabajos'), '💼');
    card(cx(2), 204, cw, ch, 'SEGUNDA MANO', 'Usados baratos cada día (ojo a los trucados) y vende los tuyos.', '#c9a2ff', () => { G.backUsados = 'eventos'; go('usados'); }, '🔑');
    card(cx(3), 204, cw, ch, 'DISTRITOS', 'Gana reputación en cada mapa y reta a sus jefes.', '#9fd0ff', () => go('distritos'), '🏙');
  };

  // ---------- Torneo ----------
  function newTorneo() {
    const pick = NAMES.slice().sort(() => Math.random() - 0.5).slice(0, 7);
    ui.T = { round: 0, out: false, champ: false, field: [{ me: true, name: 'TÚ' }].concat(pick.map(([n, f]) => ({ name: n, face: 'cara_' + f, cfg: Cars.randomCfg() }))), lost: {} };
    G.Metas && G.Metas.ev('torneo'); go('torneo');
  }
  // rival de la ronda: en cuartos es el 2º del cuadro, en semis gana uno de su lado y en la final el del otro lado
  function opponent(T) { const f = T.field; return T.round === 0 ? f[1] : T.round === 1 ? f[2 + (T.seedA || 0)] : f[4 + (T.seedB || 0)]; }
  function runRound() {
    const T = ui.T, o = opponent(T), own = Save.car(), mine = Cars.spec(G.save.cur, own.up);
    const sk = [skill([0.24, 0.36], [6300, 7200], 0.97), skill([0.18, 0.28], [6700, 7450], 1.0), skill([0.13, 0.2], [7000, 7550], 1.03)][T.round];
    G.raceVs({ rivalName: o.name, rivalFace: o.face, rivalCfg: o.cfg, rivalUp: {}, rivalSpec: Object.assign(Cars.spec(G.save.cur, own.up), { name: Cars.fullName(o.cfg.body) }), skill: sk,
      reward: [2000, 5000, 0][T.round], map: mapPick(), career: -1, back: 'torneo', dist: 'cuarto', pack: [], afterLabel: 'VER EL CUADRO',
      after: w => { if (w) { T.round++; if (T.round > 2) { T.champ = true; G.save.torneo = G.save.torneo || { wins: 0 }; G.save.torneo.wins++; Save.earn(25000); Save.gemsEarn(15); G.Metas && G.Metas.xp(150); Snd.fx('publico', 0.8); Save.write(); } } else T.out = true; G.mode = 'torneo'; } });
    void mine;
  }
  S.torneo = () => {
    const c = G.ctx, T = ui.T; c.fillStyle = G.COL.BG; c.fillRect(0, 0, W, H);
    G.header('TORNEO', () => go('eventos'));
    if (!T) { go('eventos'); return; }
    if (T.seedA === undefined) { T.seedA = Math.random() < 0.5 ? 0 : 1; T.seedB = Math.random() * 4 | 0; const other = T.seedB < 2 ? [6, 7] : [4, 5]; T.w2 = other[Math.random() * 2 | 0]; }
    // quién va cayendo en el cuadro (lo que pasa en los otros cruces se decide al azar al empezar)
    const f = T.field, out = new Set(), sb = 4 + T.seedB, partner = sb ^ 1, otherL = T.w2 ^ 1;
    if (T.round >= 1) [1, 2 + (1 - T.seedA), partner, otherL].forEach(i => out.add(i));
    if (T.round >= 2) [2 + T.seedA, T.w2].forEach(i => out.add(i));
    if (T.champ) out.add(sb);
    if (T.out) out.add(0);
    for (let i = 0; i < 8; i++) {
      const p = f[i], y = 66 + i * 34, nm = p.me ? 'TÚ' : p.name, gone = out.has(i);
      G.rr(16, y, 150, 28, 8); c.fillStyle = p.me ? 'rgba(255,122,47,.3)' : 'rgba(255,255,255,.05)'; c.fill();
      G.text(nm, 28, y + 18, 12, gone ? '#5f6f80' : '#ffffff', 'left', 800);
      if (gone) { c.fillStyle = '#ff4058'; c.fillRect(26, y + 14, G.ctx.measureText(G.L(nm)).width + 4, 1.5); }
      if (i % 2 === 0) { c.strokeStyle = '#33404e'; c.lineWidth = 2; c.beginPath(); c.moveTo(166, y + 14); c.lineTo(186, y + 14); c.lineTo(186, y + 48); c.lineTo(166, y + 48); c.moveTo(186, y + 31); c.lineTo(206, y + 31); c.stroke(); }
    }
    const stage = ['Cuartos', 'Semifinal', 'Final'];
    G.panel(230, 70, 396, 266, 0.92);
    if (T.champ) {
      G.outlined('¡CAMPEÓN!', 428, 140, 36, G.COL.GOLD, 'center', 6); G.text('+25.000 € · +15 diamantes · +150 XP', 428, 172, 13, '#ffffff', 'center', 800, true);
      G.button(330, 270, 196, 40, 'OTRO TORNEO', 'primary', newTorneo, 15);
    } else if (T.out) {
      G.outlined('ELIMINADO', 428, 140, 32, G.COL.RED, 'center', 5); G.text('Caíste en ' + stage[T.round].toLowerCase() + '. Prepara el coche y vuelve.', 428, 172, 12, G.COL.INK, 'center', 700);
      G.button(250, 270, 170, 40, 'OTRO TORNEO', 'primary', newTorneo, 15); G.button(436, 270, 170, 40, 'TALLER', 'ghost', () => { G.backTo = 'eventos'; go('garage'); }, 15);
    } else {
      const o = opponent(T);
      G.text('Siguiente: ' + ROUNDS[T.round], 428, 104, 15, G.COL.GOLD, 'center', 900, true);
      G.text('Contra ' + o.name + ' · ' + Cars.fullName(o.cfg.body), 428, 128, 12, '#ffffff', 'center', 800);
      Cars.draw(c, o.cfg, 428 + Cars.BODIES[o.cfg.body].L * Cars.K * 0.55, 220, 1.1, 0, {});
      G.text(['Rival normal', 'Rival bueno: sale rápido', 'El mejor del torneo: no falla'][T.round], 428, 246, 11, G.COL.MUTED, 'center', 700);
      G.button(330, 270, 196, 46, 'CORRER ' + ROUNDS[T.round], 'primary', runRound, 17);
    }
  };

  // ---------- Por las llaves (v0.19 «a cara o cruz»; v0.55: rival igualado, sus mejoras van con el coche y no se puede escapar) ----------
  const isClient = id => !!(G.save.cars[id] && G.save.cars[id].cliente);
  const ORDER = ['motor', 'turbo', 'gomas', 'peso', 'caja', 'motor', 'turbo', 'peso', 'gomas', 'motor', 'turbo', 'caja', 'peso', 'motor', 'turbo', 'nitro', 'motor', 'caja', 'nitro', 'nitro'];
  // mejoras del rival hasta igualar tu tiempo estimado en el ¼ (con un poco de margen a su favor o en contra)
  function matchUp(id, target) {
    const up = {}; let est = Cars.estimate(id, up);
    for (const k of ORDER) { if (est <= target + 0.08) break; if ((up[k] || 0) >= Cars.UPGRADES[k].max) continue; up[k] = (up[k] || 0) + 1; est = Cars.estimate(id, up); }
    return { up, est };
  }
  const upValue = (id, up) => Object.keys(up).reduce((s, k) => { let v = 0; for (let l = 0; l < (up[k] | 0); l++) v += Cars.upPrice(id, k, l); return s + v; }, 0);
  function rosaRival() {
    const mine = Cars.estimate(G.save.cur, Save.car().up), p = Cars.BODIES[G.save.cur].price, own = G.save.cars, sec = (G.Secretos && G.Secretos.SECRETS) || {};
    const pool = Object.keys(Cars.BODIES).filter(id => !own[id] && !sec[id] && Cars.BODIES[id].price >= p * 0.5 && Cars.BODIES[id].price <= p * 2.6 + 20000)
      .map(id => Object.assign({ id }, matchUp(id, mine))).filter(o => Math.abs(o.est - mine) < 0.35).sort((a, b) => Math.abs(a.est - mine) - Math.abs(b.est - mine)).slice(0, 8);
    if (!pool.length) return null;
    const pk = pool[Math.random() * pool.length | 0], id = pk.id, cfg = Cars.randomCfg();
    const [n, f] = NAMES[Math.random() * NAMES.length | 0];
    return { id, up: pk.up, est: pk.est, cfg: Object.assign(Cars.defaultCfg(id), { paint: cfg.paint, wheel: cfg.wheel, rim: cfg.rim }), name: n, face: 'cara_' + f, map: mapPick() };
  }
  // la apuesta se guarda al salir el semáforo: si cierras el juego o sales a mitad, cuenta como perdida
  function resolve(win, quit) {
    const P = G.save.llaves; if (!P) return; G.save.llaves = null;
    const st = G.save.llavesRec = G.save.llavesRec || { w: 0, l: 0 };
    if (win) {
      if (!G.save.cars[P.prize]) G.save.cars[P.prize] = { look: Object.assign({}, P.cfg, { body: P.prize }), up: P.up || {} };
      st.w++; G.toast('🔑 ¡El ' + Cars.fullName(P.prize) + ' es tuyo, con sus mejoras!', G.COL.GREEN); Snd.cash && Snd.cash();
    } else {
      const keep = Object.keys(G.save.cars).filter(id => id !== P.bet);
      if (G.save.cars[P.bet] && keep.length) { delete G.save.cars[P.bet]; if (G.save.cur === P.bet || !G.save.cars[G.save.cur]) G.save.cur = keep.find(id => !G.save.cars[id].cliente) || keep[0]; }
      st.l++; G.toast((quit ? 'Abandonaste la carrera por las llaves: ' : '') + 'has perdido el ' + Cars.fullName(P.bet) + '…', G.COL.RED);
    }
    Save.write();
  }
  // si hay una apuesta sin cerrar y ya no estás en esa carrera (cerraste el juego o saliste), se pierde
  function check() { if (G.save && G.save.llaves && !(G.mode === 'race' && G.Race && G.Race.R && G.Race.R.o.llaves)) resolve(false, true); }
  for (const k of ['home', 'eventos']) { const f = S[k]; if (f) S[k] = function () { check(); return f.apply(this, arguments); }; }
  S.rosa = () => {
    check();
    const c = G.ctx, r = ui.rosa; c.fillStyle = G.COL.BG; c.fillRect(0, 0, W, H);
    G.header('POR LAS LLAVES', () => go('eventos'));
    if (!r) { G.text('No hay nadie con un coche parecido al tuyo que quiera apostar.', W / 2, 170, 14, '#ffffff', 'center', 800); G.text('Prueba con otro coche de tu garaje.', W / 2, 192, 12, G.COL.MUTED, 'center', 700); return; }
    const n = Object.keys(G.save.cars).filter(id => !isClient(id)).length, mb = Cars.BODIES[G.save.cur], rb = Cars.BODIES[r.id], st = G.save.llavesRec || { w: 0, l: 0 };
    G.panel(14, 46, 300, 236, 0.9); G.panel(326, 46, 300, 236, 0.9);
    G.text('TU COCHE', 164, 68, 12, G.COL.ORANGE, 'center', 900); G.text(Cars.fullName(G.save.cur), 164, 86, 13, '#ffffff', 'center', 800, true);
    Cars.draw(c, Save.car().look, 164 + mb.L * Cars.K * 0.5, 180, 1, 0, {});
    G.text(Cars.power(G.save.cur, Save.car().up) + ' CV · ¼ ~' + G.fmt(Cars.estimate(G.save.cur, Save.car().up), 2) + ' s', 164, 212, 11, G.COL.INK, 'center', 700);
    G.text('Valor ' + G.money(mb.price + upValue(G.save.cur, Save.car().up)), 164, 230, 11, G.COL.GOLD, 'center', 800);
    G.text('EL DE ' + r.name.toUpperCase(), 476, 68, 12, '#ff4058', 'center', 900); G.text(Cars.fullName(r.id), 476, 86, 13, '#ffffff', 'center', 800, true);
    Cars.draw(c, r.cfg, 476 + rb.L * Cars.K * 0.5, 180, 1, 0, {});
    G.text(Cars.power(r.id, r.up) + ' CV · ¼ ~' + G.fmt(r.est, 2) + ' s', 476, 212, 11, G.COL.INK, 'center', 700);
    G.text('Valor ' + G.money(rb.price + upValue(r.id, r.up)), 476, 230, 11, G.COL.GOLD, 'center', 800);
    const ups = Object.keys(r.up).map(k => Cars.UPGRADES[k].name + ' ' + r.up[k]).join(' · ');
    G.text(ups ? 'Con: ' + ups : 'De serie', 476, 248, 9.5, G.COL.MUTED, 'center', 700);
    G.text('Ganadas ' + st.w + ' · perdidas ' + st.l, 164, 266, 10, G.COL.MUTED, 'center', 700);
    if (n < 2) { G.wrap('Necesitas al menos 2 coches tuyos para apostar uno. Compra otro en COCHES.', 30, 300, 580, 12, G.COL.RED, 18); return; }
    G.button(14, 294, 150, 52, 'OTRO RIVAL', 'ghost', () => { ui.rosa = rosaRival(); ui.sure = false; Snd.click(); }, 14);
    const sure = ui.sure && ui.sure === r;
    G.button(176, 294, 450, 52, sure ? '¿SEGURO? Si pierdes o sales, el ' + mb.name + ' es suyo. TOCA OTRA VEZ' : '🔑 ME LA JUEGO: MI ' + mb.name.toUpperCase() + ' POR SU ' + rb.name.toUpperCase(), sure ? 'green' : 'primary', () => {
      if (!sure) { ui.sure = r; Snd.click(); return; }
      ui.sure = false;
      const bet = G.save.cur;
      G.raceVs({ rivalName: r.name, rivalFace: r.face, rivalCfg: r.cfg, rivalUp: r.up, rivalSpec: Object.assign(Cars.spec(r.id, r.up), { name: Cars.fullName(r.id) }), skill: skill([0.18, 0.3], [6600, 7400], 1),
        reward: 0, map: r.map, career: -1, back: 'rosa', dist: 'cuarto', pack: [], llaves: true, afterLabel: 'VER QUÉ PASA CON LOS COCHES',
        onStart: () => { G.save.llaves = { bet, prize: r.id, up: r.up, cfg: r.cfg }; Save.write(); },
        onFinish: w => resolve(w),
        after: () => { ui.rosa = rosaRival(); G.mode = 'rosa'; } });
    }, sure ? 12 : 13);
  };

  // ---------- Entre el tráfico ----------
  function trafico() {
    const [n, f] = NAMES[Math.random() * NAMES.length | 0], cfg = Cars.randomCfg(), own = Save.car();
    Snd.click();
    G.Libre.start(mapPick(), { race: { dist: 2000, name: n, face: 'cara_' + f, cfg, spec: Object.assign(Cars.spec(G.save.cur, own.up), { name: Cars.fullName(cfg.body) }), perf: 0.99, money: 6000, gems: 4 } });
  }
  G.Eventos = { ui, newTorneo, trafico, rosaRival, resolveLlaves: resolve };
})(window);
