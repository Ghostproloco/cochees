// Carrera: semáforo, física, cámara, marcadores, controles y resultados.
(function (root) {
  'use strict';
  const G = root.G, W = 360, H = 640, PPM = 32, FRONT_X = 214, DT = 1 / 240;
  const L = { W, top: 64, horizon: 230, roadTop: 258, bottom: 374 };
  const LANE = { rv: 318, me: 370 };
  const BTN = { up: { x: 12, y: 392, w: 80, h: 116 }, down: { x: 12, y: 516, w: 80, h: 76 }, nos: { x: 12, y: 600, w: 80, h: 32 }, gas: { x: 268, y: 392, w: 80, h: 238 } };
  const inB = (b, x, y) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
  let R = null, acc = 0;
  const input = { gas: false, gasId: null };

  function start(o) {
    const own = Save.car(), spec = Cars.spec(G.save.cur, own.up);
    R = {
      o, phase: 'lights', clock: 0, lights: 0, seq: [0.9, 1.4, 1.9], greenAt: 2.4 + Math.random() * 1.1, greenWall: 0,
      cfg: own.look, rcfg: o.rivalCfg, map: o.map,
      me: Phys.makeRacer(spec, 1), rv: Phys.makeRacer(o.rivalSpec, o.skill.perf || 1), ai: Phys.makeAI(o.skill),
      parts: [], flame: { me: 0, rv: 0 }, shake: 0, msg: null, result: null, shifts: { p: 0, t: 0 }, shown: 0,
    };
    input.gas = false; input.gasId = null; acc = 0;
    Snd.voice('me', Cars.BODIES[G.save.cur].snd, spec.maxBoost > 0);
    Snd.voice('rv', Cars.BODIES[o.rivalCfg.body].snd, o.rivalSpec.maxBoost > 0);
    say('PREPARADOS', '#ffffff');
    G.mode = 'race';
  }
  function say(t, c) { R.msg = { t, c, at: R.clock }; }

  // ---------- Entrada ----------
  function gasDown(id) {
    if (!R || R.phase !== 'race' || input.gas) return; // antes del verde el acelerador no hace nada
    input.gas = true; input.gasId = id;
    const m = R.me;
    if (!m.launched) {
      m.launched = true; m.rt = Math.max(0, performance.now() / 1000 - R.greenWall); R.shake = 0.35;
      const rt = m.rt;
      say(rt < 0.15 ? '¡SALIDA PERFECTA!' : rt < 0.25 ? 'BUENA SALIDA' : rt < 0.45 ? 'SALIDA OK' : 'SALIDA LENTA', rt < 0.25 ? G.COL.GREEN : rt < 0.45 ? '#ffffff' : '#ffb347');
    }
  }
  function upShift() {
    if (!R || R.phase !== 'race') return;
    const q = Phys.shiftUp(R.me); if (!q) return;
    R.shifts.t++; if (q === 'perfect') R.shifts.p++;
    R.flame.me = 0.12;
    if (R.me.boost > 0.3) Snd.pssh(q === 'perfect' ? 1 : 0.6);
    Snd.pop(Cars.BODIES[G.save.cur].snd);
    const M = { perfect: ['CAMBIO PERFECTO', G.COL.GREEN], good: ['BUEN CAMBIO', '#ffffff'], early: ['CAMBIO PRONTO', '#ffb347'], late: ['CAMBIO TARDE', G.COL.RED] };
    say(M[q][0], M[q][1]);
  }
  function nos() { if (R && R.phase === 'race' && Phys.nitro(R.me)) { Snd.nos(); R.shake = 0.5; say('¡NITRO!', '#7fe8ff'); } }
  function press(x, y, id) {
    if (inB(BTN.gas, x, y)) gasDown(id);
    else if (inB(BTN.up, x, y)) upShift();
    else if (inB(BTN.down, x, y)) { if (R.phase === 'race') Phys.shiftDown(R.me); }
    else if (inB(BTN.nos, x, y)) nos();
  }
  function release(id) { if (id === input.gasId) { input.gas = false; input.gasId = null; } }
  function key(k, down) {
    if (k === ' ' || k === 'ArrowUp' || k === 'w') { if (down) gasDown('key'); else release('key'); }
    else if (!down) return;
    else if (k === 'ArrowRight' || k === 'e' || k === 'd') upShift();
    else if ((k === 'ArrowLeft' || k === 'q' || k === 'a') && R.phase === 'race') Phys.shiftDown(R.me);
    else if (k === 'n' || k === 'Shift') nos();
  }

  // ---------- Lógica ----------
  function finish() {
    const m = R.me, r = R.rv, o = R.o;
    const mine = m.rt + m.finishT, theirs = R.ai.rt + r.finishT, win = mine < theirs;
    const replay = o.career >= 0 && o.career < G.save.career;
    let base = win ? o.reward * (replay ? 0.3 : 1) : Math.round(o.reward * 0.08);
    const bonus = [];
    if (win && m.rt < 0.15) bonus.push(['Salida perfecta', Math.round(base * 0.1)]);
    if (win && R.shifts.p) bonus.push([`${R.shifts.p} cambios perfectos`, Math.round(base * 0.04 * R.shifts.p)]);
    const total = Math.round(base + bonus.reduce((a, b) => a + b[1], 0));
    const id = G.save.cur, best = G.save.best[id], record = !best || m.finishT < best;
    if (record) G.save.best[id] = m.finishT;
    G.save.stats.races++; if (win) G.save.stats.wins++;
    const unlocked = win && o.career >= 0 && o.career === G.save.career;
    if (unlocked) G.save.career++;
    Save.earn(total);
    R.result = { win, mine, theirs, record, base: Math.round(base), bonus, total, unlocked };
    R.phase = 'done'; R.doneAt = R.clock;
    if (win) Snd.cash();
  }
  function update(dt) {
    if (!R) return;
    R.clock += dt;
    if (R.phase === 'lights') {
      while (R.lights < 3 && R.clock >= R.seq[R.lights]) { R.lights++; Snd.beep(620, 0.12); }
      if (R.clock >= R.greenAt) { R.phase = 'race'; R.lights = 4; R.greenWall = performance.now() / 1000; Snd.beep(1040, 0.3); say('¡YA!', G.COL.GREEN); }
    }
    if (R.phase !== 'lights') {
      R.me.throttle = input.gas;
      acc += dt;
      while (acc >= DT) {
        acc -= DT;
        if (R.phase === 'race') Phys.driveAI(R.ai, R.rv, R.clock - R.greenAt);
        const g = R.rv.gear; Phys.step(R.rv, DT);
        if (R.rv.gear !== g) { R.flame.rv = 0.12; }
        Phys.step(R.me, DT);
      }
      if (R.phase === 'race' && R.me.finished && (R.rv.finished || R.me.t > R.rv.t + 4)) { if (!R.rv.finished) R.rv.finishT = 99; finish(); }
      for (const [r, lane] of [[R.me, 'me'], [R.rv, 'rv']]) if ((r.spin || r.nos > 0) && Math.random() < 0.8) {
        const cf = lane === 'me' ? R.cfg : R.rcfg, bd = Cars.BODIES[cf.body];
        R.parts.push({ d: r.d - (bd.L - bd.wheels[0] + 2) * Cars.K / PPM, lane, r: 4, a: r.spin ? 0.6 : 0.25, y: 0, vy: -10 - Math.random() * 14, vx: -2 - Math.random() * 3 });
      }
    }
    for (const p of R.parts) { p.r += dt * 30; p.a -= dt * 0.75; p.y += p.vy * dt; p.d += p.vx * dt; }
    R.parts = R.parts.filter(p => p.a > 0);
    R.flame.me -= dt; R.flame.rv -= dt; R.shake = Math.max(0, R.shake - dt);
    const m = R.me, gap = Math.abs(R.rv.d - m.d);
    Snd.engine('me', m.rpm, input.gas && R.phase !== 'done', m.boost, true, 1);
    Snd.engine('rv', R.rv.rpm, R.rv.throttle && !R.rv.finished, R.rv.boost, true, Math.max(0, 0.45 - gap / 60));
    Snd.screech(m.spin ? 1 : 0);
  }

  // ---------- Dibujo ----------
  function drawCar(r, lane, cfg, x) {
    const shake = r.launched && !r.finished && Math.random() < 0.4 ? -1 : 0;
    Cars.draw(G.ctx, cfg, x, LANE[lane], 1, r.d / 0.32, { beam: true, fire: R.flame[lane] > 0, nos: r.nos > 0, shake, pitch: r.pitch });
  }
  function scene() {
    const c = G.ctx, cam = R.me.d;
    c.save(); c.beginPath(); c.rect(0, L.top, W, L.bottom - L.top); c.clip();
    if (R.shake > 0 || R.me.v > 40) { const k = R.shake * 6 + (R.me.v > 40 ? 0.6 : 0); c.translate((Math.random() - 0.5) * k, (Math.random() - 0.5) * k); }
    Scenes.draw(c, R.map, cam, PPM, R.clock, L);
    const sx = d => FRONT_X + (d - cam) * PPM;
    Scenes.poles(c, R.map, cam, PPM, sx, L);
    for (const m of Phys.MARKS) {
      const x = sx(m.d); if (x < -40 || x > W + 40) continue;
      c.fillStyle = '#1b2029'; c.fillRect(x - 1, L.roadTop - 26, 2, 22);
      G.rr(x - 18, L.roadTop - 40, 36, 16, 3); c.fill(); G.text(m.l, x, L.roadTop - 28, 12, G.COL.GOLD, 'center');
    }
    const x0 = sx(0); if (x0 > -10 && x0 < W + 10) { c.fillStyle = '#f2f2f2'; c.fillRect(x0, L.roadTop + 4, 4, L.bottom - L.roadTop - 9); }
    const fx = sx(Phys.QUARTER);
    if (fx > -20 && fx < W + 20) for (let y = L.roadTop + 4; y < L.bottom - 5; y += 6) for (let k = 0; k < 2; k++) { c.fillStyle = ((y / 6 | 0) + k) % 2 ? '#111' : '#f5f5f5'; c.fillRect(fx + k * 6, y, 6, 6); }
    for (const p of R.parts) { c.fillStyle = `rgba(214,218,226,${p.a})`; c.beginPath(); c.arc(sx(p.d), LANE[p.lane] - 5 + p.y, p.r, 0, 7); c.fill(); }
    drawCar(R.rv, 'rv', R.rcfg, sx(R.rv.d));
    drawCar(R.me, 'me', R.cfg, FRONT_X);
    if (R.me.nos > 0 || R.me.v > 55) { // líneas de velocidad
      c.fillStyle = R.me.nos > 0 ? 'rgba(160,230,255,.5)' : 'rgba(255,255,255,.18)';
      for (let i = 0; i < 9; i++) { const y = L.top + 20 + ((i * 71 + R.clock * 900) % 260), x = (W - ((R.clock * 1800 + i * 137) % (W + 120))); c.fillRect(x, y, 50 + i * 4, 1.5); }
    }
    c.restore();
  }
  function dot(x, col) { const c = G.ctx; c.fillStyle = '#0b1620'; c.beginPath(); c.arc(x, 17.5, 7, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(x, 17.5, 5, 0, 7); c.fill(); }
  function top() {
    const c = G.ctx, m = R.me;
    c.fillStyle = '#0b1620'; c.fillRect(0, 0, W, L.top);
    const x0 = 18, x1 = 342, px = d => x0 + (x1 - x0) * Math.min(1, d / Phys.QUARTER);
    c.fillStyle = '#2b3a4a'; c.fillRect(x0, 16, x1 - x0, 3);
    c.fillStyle = G.COL.ORANGE; c.fillRect(x0, 16, px(m.d) - x0, 3);
    for (const k of Phys.MARKS) { c.fillStyle = '#5b6b7c'; c.fillRect(px(k.d) - 1, 12, 2, 11); G.text(k.l, px(k.d), 34, 10, G.COL.MUTED, 'center', 700); }
    dot(px(R.rv.d), G.COL.BLUE); dot(px(m.d), G.COL.ORANGE);
    const et = m.launched ? (m.finished ? m.finishT : m.t) : 0;
    G.text('ET', 18, 56, 11, G.COL.MUTED, 'left', 700); G.text(G.fmt(et), 36, 57, 19, '#ffffff', 'left', 800, true);
    G.text('RT', 104, 56, 11, G.COL.MUTED, 'left', 700); G.text(m.rt !== undefined ? G.fmt(m.rt) : '-.---', 122, 57, 19, G.COL.GOLD, 'left', 800, true);
    if (m.t200) G.text('100-200 ' + G.fmt(m.t200 - m.t100, 2) + ' s', 228, 40, 10, G.COL.MUTED, 'right', 700);
    G.rr(236, 42, 106, 20, 10); c.fillStyle = '#05090e'; c.fill();
    for (let i = 0; i < 4; i++) {
      const on = R.lights > i, col = i < 3 ? '#ffb020' : '#33ff8a';
      c.fillStyle = on ? col : '#1d2630'; c.beginPath(); c.arc(252 + i * 25, 52, 7, 0, 7); c.fill();
      if (on) { c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(250 + i * 25, 50, 2, 0, 7); c.fill(); }
    }
    // nombres y salir
    G.rr(6, L.top + 6, 54, 22, 8); c.fillStyle = 'rgba(5,9,14,.7)'; c.fill(); G.text('SALIR', 33, L.top + 21, 12, G.COL.INK, 'center', 800);
    G.hit(6, L.top + 6, 54, 22, () => { Snd.engine('me', 0, false, 0, false); Snd.engine('rv', 0, false, 0, false); Snd.screech(0); G.mode = R.o.back || 'home'; R = null; });
    G.text(R.o.rivalName, W - 8, L.top + 20, 13, '#9fc4ff', 'right', 800, true);
  }
  function tach(cx, cy, Rr, r) {
    const c = G.ctx, k = Phys.CAR, MAX = 9000, a0 = Math.PI * 0.75, sw = Math.PI * 1.5, ang = v => a0 + sw * Math.min(v, MAX) / MAX;
    const bez = c.createLinearGradient(0, cy - Rr, 0, cy + Rr); bez.addColorStop(0, '#5a6675'); bez.addColorStop(1, '#141a21');
    c.fillStyle = bez; c.beginPath(); c.arc(cx, cy, Rr + 4, 0, 7); c.fill();
    c.fillStyle = '#0a0e13'; c.beginPath(); c.arc(cx, cy, Rr, 0, 7); c.fill();
    c.lineWidth = 7; c.strokeStyle = '#e8344e'; c.beginPath(); c.arc(cx, cy, Rr - 9, ang(k.redline), ang(MAX)); c.stroke();
    c.strokeStyle = '#2fd6ff'; c.beginPath(); c.arc(cx, cy, Rr - 9, ang(k.shiftLo), ang(k.redline)); c.stroke();
    for (let v = 0; v <= MAX; v += 500) {
      const a = ang(v), big = v % 1000 === 0, r1 = Rr - (big ? 18 : 14);
      c.strokeStyle = v >= k.redline ? '#ff6b7c' : '#c8d3df'; c.lineWidth = big ? 2.5 : 1.2;
      c.beginPath(); c.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); c.lineTo(cx + Math.cos(a) * (Rr - 4), cy + Math.sin(a) * (Rr - 4)); c.stroke();
      if (big) G.text(String(v / 1000), cx + Math.cos(a) * (Rr - 29), cy + Math.sin(a) * (Rr - 29) + 5, 13, '#e3ebf3', 'center', 800);
    }
    G.text('×1000 rpm', cx, cy - 34, 9, '#6c7d90', 'center', 700);
    G.text(String(r.gear), cx, cy + 4, 40, r.shifting > 0 ? G.COL.GOLD : '#ffffff', 'center', 900, true);
    G.text(String(G.speed(r.v)), cx, cy + 40, 22, '#ffffff', 'center', 800, true);
    G.text(G.unit(), cx, cy + 54, 9, '#6c7d90', 'center', 700);
    const a = ang(r.rpm + (r.cut > 0 ? Math.random() * 150 : 0));
    c.strokeStyle = '#ff3d3d'; c.lineWidth = 3.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(cx - Math.cos(a) * 12, cy - Math.sin(a) * 12); c.lineTo(cx + Math.cos(a) * (Rr - 12), cy + Math.sin(a) * (Rr - 12)); c.stroke();
    c.lineCap = 'butt'; c.fillStyle = '#2a333d'; c.beginPath(); c.arc(cx, cy, 6, 0, 7); c.fill();
  }
  function pad(b, label, icon, on, col) {
    const c = G.ctx; G.rr(b.x, b.y, b.w, b.h, 12); c.fillStyle = on ? '#24364a' : '#1a222c'; c.fill();
    c.lineWidth = 2; c.strokeStyle = on ? col : '#33404e'; c.stroke();
    if (icon) G.text(icon, b.x + b.w / 2, b.y + b.h / 2 + 2, 22, col, 'center', 800);
    G.text(label, b.x + b.w / 2, b.y + b.h / 2 + (icon ? 24 : 5), 14, G.COL.INK, 'center', 800, true);
  }
  function dash() {
    const c = G.ctx, r = R.me, k = Phys.CAR;
    const g = c.createLinearGradient(0, L.bottom, 0, H); g.addColorStop(0, '#17202b'); g.addColorStop(1, '#090d12');
    c.fillStyle = g; c.fillRect(0, L.bottom, W, H - L.bottom); c.fillStyle = G.COL.LINE; c.fillRect(0, L.bottom, W, 2);
    const blink = (performance.now() / 70 | 0) % 2;
    for (let i = 0; i < 10; i++) {
      const th = 4600 + i * (k.shiftLo - 4600) / 9;
      let col = i < 4 ? '#3dff7a' : i < 7 ? '#ffc53d' : '#ff4058', on = r.rpm >= th;
      if (r.rpm >= k.shiftLo) { col = r.rpm >= k.limiter - 60 ? '#ff4058' : '#7fe8ff'; on = blink; }
      c.fillStyle = on ? col : '#1f2a35'; c.beginPath(); c.arc(119 + i * 13.4, 389, 4.6, 0, 7); c.fill();
    }
    tach(180, 488, 82, r);
    const maxB = r.car.maxBoost;
    G.rr(130, 590, 100, 34, 8); c.fillStyle = '#05090e'; c.fill();
    G.text('TURBO', 140, 604, 10, G.COL.MUTED, 'left', 700);
    G.text(maxB ? '+' + G.fmt(r.boost, 1) + ' bar' : 'ATMOSF.', 220, 605, 13, maxB ? '#7fe8ff' : '#5b6b7c', 'right', 800);
    c.fillStyle = '#1f2a35'; c.fillRect(140, 611, 80, 5);
    if (maxB) { c.fillStyle = '#7fe8ff'; c.fillRect(140, 611, 80 * Math.min(1, r.boost / maxB), 5); }
    pad(BTN.up, 'SUBIR', '▲', false, '#ff9a5c'); pad(BTN.down, 'BAJAR', '▼', false, '#ff9a5c');
    if (r.car.nitroPower) {
      const b = BTN.nos, left = r.nosLeft / r.car.nitroTime;
      G.rr(b.x, b.y, b.w, b.h, 10); c.fillStyle = r.nos > 0 ? '#1d5a7a' : '#14212c'; c.fill(); c.lineWidth = 2; c.strokeStyle = left > 0 ? '#7fe8ff' : '#33404e'; c.stroke();
      c.fillStyle = 'rgba(127,232,255,.35)'; G.rr(b.x + 3, b.y + 3, (b.w - 6) * left, b.h - 6, 7); c.fill();
      G.text('NITRO', b.x + b.w / 2, b.y + 21, 14, left > 0 ? '#e8fbff' : '#4f5d6c', 'center', 900, true);
    }
    const b = BTN.gas, on = input.gas;
    G.rr(b.x, b.y, b.w, b.h, 12); c.fillStyle = on ? '#1d4a33' : '#1a222c'; c.fill();
    c.lineWidth = 2; c.strokeStyle = on ? '#4dff9a' : R.phase === 'race' && !r.launched ? (blink ? '#4dff9a' : '#33404e') : '#33404e'; c.stroke();
    c.fillStyle = on ? '#2f7a52' : '#28323e';
    for (let y = b.y + 46; y < b.y + b.h - 12; y += 14) c.fillRect(b.x + 12, y, b.w - 24, 6);
    G.text('ACELERAR', b.x + b.w / 2, b.y + 28, 15, on ? '#4dff9a' : G.COL.INK, 'center', 800, true);
  }
  function msg() {
    if (!R.msg || R.phase === 'done') return;
    const age = R.clock - R.msg.at; if (age > 1.3 && R.phase !== 'lights') return;
    const c = G.ctx, k = Math.min(1, age * 8), a = R.phase === 'lights' ? 1 : Math.max(0, Math.min(1, (1.3 - age) * 3));
    c.globalAlpha = a; c.save(); c.translate(W / 2, 100); c.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k);
    G.outlined(R.msg.t, 0, 0, 28, R.msg.c, 'center'); c.restore(); c.globalAlpha = 1;
  }
  function results() {
    const c = G.ctx, res = R.result, m = R.me, r = R.rv, t = R.clock - R.doneAt;
    if (t < 0.8) return; // deja ver la llegada
    c.fillStyle = 'rgba(3,6,10,.55)'; c.fillRect(0, 0, W, H);
    G.panel(18, 70, W - 36, 420, 0.94);
    G.outlined(res.win ? '¡GANASTE!' : 'PERDISTE', W / 2, 116, 40, res.win ? G.COL.GREEN : G.COL.RED, 'center');
    let y = 136;
    if (res.unlocked) { G.text(R.o.boss ? '¡Jefe derrotado! Nueva zona abierta' : 'Siguiente rival desbloqueado', W / 2, y, 13, G.COL.GOLD, 'center', 800); y += 16; }
    if (res.record) { G.text('Nuevo récord con este coche', W / 2, y, 12, '#9fc4ff', 'center', 700); }
    const rows = [['', 'TÚ', R.o.rivalName.toUpperCase()],
      ['Tiempo (ET)', G.fmt(m.finishT) + ' s', r.finishT < 90 ? G.fmt(r.finishT) + ' s' : '—'],
      ['Reacción (RT)', G.fmt(m.rt) + ' s', G.fmt(R.ai.rt) + ' s'],
      ['Total', G.fmt(res.mine) + ' s', r.finishT < 90 ? G.fmt(res.theirs) + ' s' : '—'],
      ['Vel. final', G.speed(m.finishV) + ' ' + G.unit(), r.finishV ? G.speed(r.finishV) + ' ' + G.unit() : '—'],
      ['0–100 km/h', G.fmt(m.t100, 2) + ' s', G.fmt(r.t100, 2) + ' s'],
      ['Cambios perfectos', R.shifts.p + ' de ' + R.shifts.t, '']];
    rows.forEach((row, i) => {
      const yy = 172 + i * 22, head = i === 0;
      G.text(row[0], 34, yy, 13, '#9fb2c6', 'left', 600);
      G.text(row[1], 236, yy, 14, head ? G.COL.ORANGE : '#ffffff', 'right', 800);
      G.text(row[2], 324, yy, head ? 11 : 14, head ? '#9fc4ff' : G.COL.INK, 'right', 700);
    });
    c.fillStyle = G.COL.LINE; c.fillRect(34, 330, W - 68, 1);
    G.text(res.win ? 'Premio' : 'Por participar', 34, 352, 13, '#9fb2c6', 'left', 700); G.text(G.money(res.base), 324, 352, 14, '#ffffff', 'right', 800);
    res.bonus.forEach((b, i) => { G.text(b[0], 34, 372 + i * 18, 12, '#9fb2c6', 'left', 600); G.text('+' + G.money(b[1]), 324, 372 + i * 18, 13, G.COL.GREEN, 'right', 800); });
    const shown = Math.min(res.total, Math.round(res.total * Math.min(1, (t - 0.8) / 0.8)));
    G.outlined('+' + G.money(shown), W / 2, 432, 30, G.COL.GOLD, 'center');
    G.button(30, 446, 146, 36, 'REVANCHA', 'primary', () => start(R.o));
    G.button(184, 446, 146, 36, 'SALIR', 'ghost', () => { G.mode = R.o.back || 'home'; R = null; });
  }
  function draw() {
    if (!R) return;
    scene(); top(); dash(); msg();
    if (R.phase === 'done') results();
  }
  G.Race = { start, update, draw, press, release, key, get R() { return R; }, gasDown, upShift, nos, releaseAll: () => { input.gas = false; } };
})(window);
