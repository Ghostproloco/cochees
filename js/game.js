// Redline Rush · prototipo. Lienzo lógico de 360×640 escalado a la pantalla.
(function () {
  'use strict';
  const W = 360, H = 640, PPM = 32, FRONT_X = 214, DT = 1 / 240;
  const SCENE_TOP = 64, HORIZON = 230, ROAD_TOP = 262, DASH_TOP = 374;
  const LANE_Y = { rival: 318, player: 368 };
  const COL = { player: '#ff7a2f', rival: '#3d8bff' };
  const cv = document.getElementById('game'), ctx = cv.getContext('2d');
  let scale = 1;

  // ---------- Utilidades ----------
  const store = {
    get(k, d) { try { const v = localStorage.getItem('rr.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('rr.' + k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ } },
  };
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
  function text(s, x, y, size, color, align, weight, italic) {
    ctx.font = `${italic ? 'italic ' : ''}${weight || 800} ${size}px "Saira Condensed", "Arial Narrow", sans-serif`;
    ctx.textAlign = align || 'left'; ctx.fillStyle = color; ctx.fillText(s, x, y);
  }
  function outlined(s, x, y, size, color, align) {
    ctx.font = `italic 900 ${size}px "Saira Condensed", "Arial Narrow", sans-serif`;
    ctx.textAlign = align || 'left'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = '#0a0f16'; ctx.strokeText(s, x, y);
    ctx.fillStyle = color; ctx.fillText(s, x, y);
  }
  const fmt = (v, n) => v.toFixed(n === undefined ? 3 : n);

  // ---------- Fondos pre-dibujados (capas con paralaje) ----------
  function layer(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }
  let seed = 7; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const FAR = layer(720, 100, (g, w, h) => { // ciudad al otro lado de la bahía + grúas del puerto
    for (let x = 0; x < w;) {
      const bw = 14 + rand() * 26, bh = 18 + rand() * 46;
      g.fillStyle = '#1c3550'; g.fillRect(x, h - bh, bw, bh);
      g.fillStyle = 'rgba(255,214,140,.55)';
      for (let wy = h - bh + 4; wy < h - 3; wy += 5) for (let wx = x + 3; wx < x + bw - 3; wx += 4) if (rand() < 0.28) g.fillRect(wx, wy, 1.5, 2);
      x += bw + rand() * 6;
    }
    for (let i = 0; i < 4; i++) { // grúas portacontenedores
      const cx = 60 + i * 180 + rand() * 40, top = 8 + rand() * 10;
      g.fillStyle = '#112437';
      g.fillRect(cx, top, 3, h - top); g.fillRect(cx + 26, top, 3, h - top);
      g.fillRect(cx - 34, top + 6, 96, 4); g.fillRect(cx - 2, top - 6, 33, 6);
      g.fillRect(cx, top + 30, 29, 2);
      g.fillStyle = '#ff4d5e'; g.fillRect(cx + 13, top - 9, 3, 3);
    }
  });
  const MID = layer(900, 64, (g, w, h) => { // muelle: pilas de contenedores y naves
    const cols = ['#b5473a', '#2f6f8f', '#c98a2e', '#3f7a52', '#7a4a8c', '#9aa3ad'];
    for (let x = 10; x < w - 60;) {
      if (rand() < 0.45) { // nave
        const bw = 60 + rand() * 50, bh = 22 + rand() * 14;
        g.fillStyle = '#2a3442'; g.fillRect(x, h - bh, bw, bh);
        g.fillStyle = '#323e4f'; g.fillRect(x, h - bh, bw, 4);
        g.fillStyle = 'rgba(255,200,120,.7)'; g.fillRect(x + bw * 0.3, h - bh + 10, 10, 4);
        x += bw + 30 + rand() * 50;
      } else { // contenedores
        const n = 2 + (rand() * 4 | 0);
        for (let i = 0; i < n; i++) {
          const stack = 1 + (rand() * 3 | 0);
          for (let s = 0; s < stack; s++) {
            const c = cols[rand() * cols.length | 0];
            g.fillStyle = c; g.fillRect(x + i * 26, h - 9 - s * 9, 25, 8);
            g.fillStyle = 'rgba(0,0,0,.25)'; for (let k = 3; k < 25; k += 3) g.fillRect(x + i * 26 + k, h - 9 - s * 9, 1, 8);
          }
        }
        x += n * 26 + 40 + rand() * 60;
      }
    }
  });

  // ---------- Estado ----------
  const S = {
    mode: 'menu', level: store.get('level', 'normal'), best: store.get('best', {}), sound: store.get('sound', true),
    clock: 0, lights: 0, greenAt: 0, greenWall: 0, msg: null, parts: [],
  };
  S.car = Object.assign(Cars.defaultCfg(), store.get('car', {}));
  if (!Cars.BODIES[S.car.body]) S.car = Cars.defaultCfg();
  S.tab = 'coche';
  Snd.on = S.sound;
  let me, rival, ai, result, acc = 0, shifts, flame = { player: 0, rival: 0 }, rivalCfg = Cars.randomCfg();
  const saveCar = () => store.set('car', S.car);

  function newRace() {
    const spec = Cars.spec(S.car.body);
    me = Phys.makeRacer(spec, 1);
    rival = Phys.makeRacer(spec, Phys.LEVELS[S.level].perf); // mismo coche por dentro, otro aspecto
    rivalCfg = Cars.randomCfg();
    ai = Phys.makeAI(S.level);
    shifts = { perfect: 0, total: 0 };
    S.mode = 'lights'; S.clock = 0; S.lights = 0; S.msg = null; S.parts = []; result = null;
    S.seq = [0.9, 1.4, 1.9]; S.greenAt = 1.9 + 0.5 + Math.random() * 1.1;
    input.gas = false;
    say('PREPARADOS', '#ffffff');
  }
  function say(t, c) { S.msg = { t, c, at: S.clock }; }

  // ---------- Entrada ----------
  const input = { gas: false, gasId: null };
  const BTN = {
    up: { x: 12, y: 392, w: 80, h: 116 }, down: { x: 12, y: 516, w: 80, h: 76 },
    snd: { x: 12, y: 600, w: 80, h: 30 }, gas: { x: 268, y: 392, w: 80, h: 238 },
  };
  let ui = []; // botones de las pantallas de menú/resultados, se rellenan al dibujar
  const hit = (b, x, y) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;

  function gasDown() {
    if (input.gas) return;
    input.gas = true;
    if (S.mode === 'lights') { foul(); return; }
    if (S.mode === 'race' && !me.launched) {
      me.launched = true;
      me.rt = Math.max(0, performance.now() / 1000 - S.greenWall);
      const rt = me.rt;
      say(rt < 0.12 ? '¡SALIDA PERFECTA!' : rt < 0.22 ? 'BUENA SALIDA' : rt < 0.4 ? 'SALIDA OK' : 'SALIDA LENTA',
        rt < 0.22 ? '#6dffa8' : rt < 0.4 ? '#ffffff' : '#ffb347');
    }
  }
  function upShift() {
    if (S.mode !== 'race') return;
    const q = Phys.shiftUp(me); if (!q) return;
    shifts.total++; if (q === 'perfect') shifts.perfect++;
    flame.player = 0.12; Snd.pssh(q === 'perfect' ? 1 : 0.6);
    const M = { perfect: ['CAMBIO PERFECTO', '#6dffa8'], good: ['BUEN CAMBIO', '#ffffff'], early: ['CAMBIO PRONTO', '#ffb347'], late: ['CAMBIO TARDE', '#ff5a6e'] };
    say(M[q][0], M[q][1]);
  }
  function press(x, y, id) {
    Snd.init();
    for (const b of ui) if (hit(b, x, y)) { b.go(); return; }
    if (hit(BTN.snd, x, y)) { S.sound = !S.sound; Snd.setOn(S.sound); store.set('sound', S.sound); return; }
    if (hit(BTN.gas, x, y)) { input.gasId = id; gasDown(); return; }
    if (hit(BTN.up, x, y)) { upShift(); return; }
    if (hit(BTN.down, x, y) && S.mode === 'race') Phys.shiftDown(me);
  }
  const toLogical = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / scale, (e.clientY - r.top) / scale]; };
  cv.addEventListener('pointerdown', e => { e.preventDefault(); const [x, y] = toLogical(e); press(x, y, e.pointerId); });
  const release = e => { if (e.pointerId === input.gasId) { input.gas = false; input.gasId = null; } };
  cv.addEventListener('pointerup', release); cv.addEventListener('pointercancel', release);
  document.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('keydown', e => {
    if (e.repeat) return;
    Snd.init();
    const k = e.key;
    if (k === ' ' || k === 'ArrowUp' || k === 'w') { e.preventDefault(); gasDown(); }
    else if (k === 'ArrowRight' || k === 'e' || k === 'd') upShift();
    else if ((k === 'ArrowLeft' || k === 'q' || k === 'a') && S.mode === 'race') Phys.shiftDown(me);
    else if (k === 'Enter' && (S.mode === 'menu' || S.mode === 'done')) newRace();
  });
  addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w') input.gas = false; });

  // ---------- Lógica ----------
  function foul() {
    S.mode = 'done'; S.lights = -1;
    result = { foul: true };
    say('SALIDA EN FALSO', '#ff5a6e'); Snd.beep(180, 0.5);
  }
  function finish() {
    const mine = me.rt + me.finishT, theirs = ai.rt + rival.finishT;
    const best = S.best[S.level];
    const record = !best || me.finishT < best;
    if (record) { S.best[S.level] = me.finishT; store.set('best', S.best); }
    result = { win: mine < theirs, mine, theirs, record };
    S.mode = 'done';
  }
  function update(dt) {
    S.clock += dt;
    if (S.mode === 'lights') {
      while (S.lights < 3 && S.clock >= S.seq[S.lights]) { S.lights++; Snd.beep(620, 0.12); }
      if (S.clock >= S.greenAt) {
        S.mode = 'race'; S.lights = 4; S.greenWall = performance.now() / 1000; Snd.beep(1040, 0.3);
        if (input.gas) { input.gas = false; gasDown(); }
      }
    }
    if (S.mode === 'race' || (S.mode === 'done' && !result.foul)) {
      me.throttle = input.gas;
      acc += dt;
      while (acc >= DT) {
        acc -= DT;
        if (S.mode === 'race') Phys.driveAI(ai, rival, S.clock - S.greenAt);
        const g = rival.gear; Phys.step(rival, DT); if (rival.gear !== g) flame.rival = 0.12;
        Phys.step(me, DT);
      }
      if (S.mode === 'race' && me.finished && (rival.finished || me.t > rival.t + 4)) {
        if (!rival.finished) rival.finishT = 99;
        finish();
      }
      for (const r of [me, rival]) if (r.spin && Math.random() < 0.7) {
        const cf = r === me ? S.car : rivalCfg, bd = Cars.BODIES[cf.body];
        S.parts.push({ d: r.d - (bd.L - bd.wheels[0] + 3) * Cars.K / PPM, lane: r === me ? 'player' : 'rival', r: 3, a: 0.55, vy: -8 - Math.random() * 10 });
      }
    }
    for (const p of S.parts) { p.r += dt * 26; p.a -= dt * 0.8; p.y = (p.y || 0) + p.vy * dt; }
    S.parts = S.parts.filter(p => p.a > 0);
    flame.player -= dt; flame.rival -= dt;
    const r = me || { rpm: 900, boost: 0 };
    Snd.engine(r.rpm, input.gas && S.mode !== 'menu', r.boost || 0, S.mode !== 'menu');
  }

  // ---------- Dibujo: escena ----------
  function drawScene() {
    const cam = me ? me.d : 0;
    const sky = ctx.createLinearGradient(0, SCENE_TOP, 0, HORIZON);
    sky.addColorStop(0, '#0b2238'); sky.addColorStop(0.55, '#1f4a63'); sky.addColorStop(0.85, '#e97a58'); sky.addColorStop(1, '#ffc977');
    ctx.fillStyle = sky; ctx.fillRect(0, SCENE_TOP, W, HORIZON - SCENE_TOP);
    const sun = ctx.createRadialGradient(250, 214, 4, 250, 214, 70);
    sun.addColorStop(0, '#fff3c4'); sun.addColorStop(0.3, 'rgba(255,214,140,.85)'); sun.addColorStop(1, 'rgba(255,170,110,0)');
    ctx.fillStyle = sun; ctx.fillRect(160, 140, 180, 90);
    ctx.fillStyle = '#fff1c7'; ctx.beginPath(); ctx.arc(250, 218, 20, Math.PI, 0); ctx.fill();
    ctx.imageSmoothingEnabled = false;
    tile(FAR, cam * PPM * 0.04, HORIZON - FAR.height);
    // agua de la bahía con reflejos
    const sea = ctx.createLinearGradient(0, HORIZON, 0, ROAD_TOP);
    sea.addColorStop(0, '#d97b5f'); sea.addColorStop(1, '#183a52');
    ctx.fillStyle = sea; ctx.fillRect(0, HORIZON, W, ROAD_TOP - HORIZON);
    ctx.fillStyle = 'rgba(255,236,180,.7)';
    for (let i = 0; i < 6; i++) { const w = 34 - i * 5, y = HORIZON + 3 + i * 4; ctx.fillRect(250 - w / 2 + Math.sin(S.clock * 2 + i) * 3, y, w, 1.5); }
    tile(MID, cam * PPM * 0.3, ROAD_TOP - MID.height + 2);
    // pista
    ctx.fillStyle = '#9ba3ad'; ctx.fillRect(0, ROAD_TOP - 4, W, 8);
    ctx.fillStyle = '#d33a3a';
    const off = (cam * PPM) % 40;
    for (let x = -off; x < W; x += 40) ctx.fillRect(x, ROAD_TOP - 4, 20, 3);
    ctx.fillStyle = '#26282f'; ctx.fillRect(0, ROAD_TOP + 4, W, DASH_TOP - ROAD_TOP - 4);
    ctx.fillStyle = '#2d3038'; ctx.fillRect(0, ROAD_TOP + 4, W, 50);
    ctx.fillStyle = '#e9e9e9';
    const off2 = (cam * PPM) % 60;
    for (let x = -off2; x < W; x += 60) ctx.fillRect(x, 318, 30, 3);
    ctx.fillRect(0, DASH_TOP - 5, W, 2);
    const sx = d => FRONT_X + (d - cam) * PPM;
    // farolas cada 25 m
    for (let d = Math.floor((cam - 10) / 25) * 25; d < cam + 20; d += 25) {
      const x = sx(d);
      ctx.fillStyle = '#3a4250'; ctx.fillRect(x, 186, 3, ROAD_TOP - 186); ctx.fillRect(x - 12, 186, 15, 3);
      const glow = ctx.createRadialGradient(x - 10, 191, 1, x - 10, 191, 26);
      glow.addColorStop(0, 'rgba(255,220,150,.9)'); glow.addColorStop(1, 'rgba(255,200,120,0)');
      ctx.fillStyle = glow; ctx.fillRect(x - 40, 165, 60, 55);
    }
    // carteles de distancia, salida y meta
    for (const m of Phys.MARKS) {
      const x = sx(m.d); if (x < -40 || x > W + 40) continue;
      ctx.fillStyle = '#1b2029'; ctx.fillRect(x - 1, 236, 2, 22);
      rr(x - 18, 222, 36, 16, 3); ctx.fill(); text(m.l, x, 234, 12, '#ffd36b', 'center');
    }
    line(sx(0), '#f2f2f2');
    const fx = sx(Phys.QUARTER);
    if (fx > -20 && fx < W + 20) for (let y = ROAD_TOP + 4; y < DASH_TOP - 5; y += 6) for (let k = 0; k < 2; k++) {
      ctx.fillStyle = ((y / 6 | 0) + k) % 2 ? '#111' : '#f5f5f5'; ctx.fillRect(fx + k * 6, y, 6, 6);
    }
    // humo
    for (const p of S.parts) {
      ctx.fillStyle = `rgba(210,214,222,${p.a})`;
      ctx.beginPath(); ctx.arc(sx(p.d), LANE_Y[p.lane] - 4 + p.y, p.r, 0, 7); ctx.fill();
    }
    if (rival) drawCar(sx(rival.d), LANE_Y.rival, rivalCfg, rival, flame.rival > 0);
    drawCar(sx(me ? me.d : 0), LANE_Y.player, S.car, me, flame.player > 0);
  }
  function line(x, c) { if (x > -10 && x < W + 10) { ctx.fillStyle = c; ctx.fillRect(x, ROAD_TOP + 4, 4, DASH_TOP - ROAD_TOP - 9); } }
  function tile(img, offset, y) {
    let x = -(offset % img.width);
    for (; x < W; x += img.width) ctx.drawImage(img, Math.round(x), y);
  }

  function drawCar(x, y, cfg, r, fire) {
    const shake = r && r.launched && !r.finished && Math.random() < 0.5 ? -1 : 0;
    Cars.draw(ctx, cfg, x, y, 1, r ? r.d / 0.32 : 0, { beam: true, fire, shake });
  }

  // ---------- Dibujo: marcadores ----------
  function drawTop() {
    ctx.fillStyle = '#0b1620'; ctx.fillRect(0, 0, W, SCENE_TOP);
    const x0 = 18, x1 = 342, px = d => x0 + (x1 - x0) * Math.min(1, d / Phys.QUARTER);
    ctx.fillStyle = '#2b3a4a'; ctx.fillRect(x0, 16, x1 - x0, 3);
    if (me) { ctx.fillStyle = COL.player; ctx.fillRect(x0, 16, px(me.d) - x0, 3); }
    for (const m of Phys.MARKS) { ctx.fillStyle = '#5b6b7c'; ctx.fillRect(px(m.d) - 1, 12, 2, 11); text(m.l, px(m.d), 34, 10, '#7f90a3', 'center', 700); }
    if (rival) dot(px(rival.d), COL.rival);
    dot(px(me ? me.d : 0), COL.player);
    const et = me && me.launched ? (me.finished ? me.finishT : me.t) : 0;
    text('ET', 18, 56, 11, '#7f90a3', 'left', 700); text(fmt(et), 36, 57, 19, '#ffffff', 'left', 800, true);
    text('RT', 110, 56, 11, '#7f90a3', 'left', 700);
    text(me && me.rt !== undefined ? fmt(me.rt) : '-.---', 128, 57, 19, '#ffd36b', 'left', 800, true);
    rr(236, 42, 106, 20, 10); ctx.fillStyle = '#05090e'; ctx.fill();
    for (let i = 0; i < 4; i++) {
      const on = S.lights === -1 ? i === 3 : S.lights > i, c = i < 3 ? '#ffb020' : (S.lights === -1 ? '#ff3b4f' : '#33ff8a');
      ctx.fillStyle = on ? c : '#1d2630'; ctx.beginPath(); ctx.arc(252 + i * 25, 52, 7, 0, 7); ctx.fill();
      if (on) { ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.arc(250 + i * 25, 50, 2, 0, 7); ctx.fill(); }
    }
  }
  function dot(x, c) { ctx.fillStyle = '#0b1620'; ctx.beginPath(); ctx.arc(x, 17.5, 7, 0, 7); ctx.fill(); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, 17.5, 5, 0, 7); ctx.fill(); }

  function drawDash() {
    const g = ctx.createLinearGradient(0, DASH_TOP, 0, H);
    g.addColorStop(0, '#17202b'); g.addColorStop(1, '#090d12');
    ctx.fillStyle = g; ctx.fillRect(0, DASH_TOP, W, H - DASH_TOP);
    ctx.fillStyle = '#2c3a4a'; ctx.fillRect(0, DASH_TOP, W, 2);
    const r = me || { rpm: 900, gear: 1, v: 0, boost: 0 }, c = Phys.CAR;
    // luces de cambio
    const now = performance.now(), blink = (now / 70 | 0) % 2;
    for (let i = 0; i < 10; i++) {
      const th = 4600 + i * (c.shiftLo - 4600) / 9;
      let col = i < 4 ? '#3dff7a' : i < 7 ? '#ffc53d' : '#ff4058';
      let on = r.rpm >= th;
      if (r.rpm >= c.shiftLo) { col = r.rpm >= c.limiter - 60 ? '#ff4058' : '#7fe8ff'; on = blink; }
      ctx.fillStyle = on ? col : '#1f2a35'; ctx.beginPath(); ctx.arc(119 + i * 13.4, 389, 4.6, 0, 7); ctx.fill();
    }
    drawTach(180, 488, 82, r);
    // turbo
    rr(130, 590, 100, 34, 8); ctx.fillStyle = '#05090e'; ctx.fill();
    text('TURBO', 140, 604, 10, '#7f90a3', 'left', 700);
    const maxB = me ? me.car.maxBoost : Cars.spec(S.car.body).maxBoost;
    text(maxB ? '+' + fmt(r.boost, 1) + ' bar' : 'ATMOSF.', 220, 605, 13, maxB ? '#7fe8ff' : '#5b6b7c', 'right', 800);
    ctx.fillStyle = '#1f2a35'; ctx.fillRect(140, 611, 80, 5);
    if (maxB) { ctx.fillStyle = '#7fe8ff'; ctx.fillRect(140, 611, 80 * Math.min(1, r.boost / maxB), 5); }
    button(BTN.up, 'SUBIR', '▲', false);
    button(BTN.down, 'BAJAR', '▼', false);
    rr(BTN.snd.x, BTN.snd.y, BTN.snd.w, BTN.snd.h, 8); ctx.fillStyle = '#121a23'; ctx.fill();
    text(S.sound ? 'SONIDO SÍ' : 'SONIDO NO', BTN.snd.x + BTN.snd.w / 2, BTN.snd.y + 20, 12, S.sound ? '#9fb2c6' : '#5b6b7c', 'center', 700);
    // pedal
    const b = BTN.gas, on = input.gas;
    rr(b.x, b.y, b.w, b.h, 12); ctx.fillStyle = on ? '#1d4a33' : '#1a222c'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = on ? '#4dff9a' : '#33404e'; ctx.stroke();
    ctx.fillStyle = on ? '#2f7a52' : '#28323e';
    for (let y = b.y + 46; y < b.y + b.h - 12; y += 14) ctx.fillRect(b.x + 12, y, b.w - 24, 6);
    text('ACELERAR', b.x + b.w / 2, b.y + 28, 15, on ? '#4dff9a' : '#c5d2df', 'center', 800, true);
  }
  function button(b, label, icon, active) {
    rr(b.x, b.y, b.w, b.h, 12); ctx.fillStyle = active ? '#24364a' : '#1a222c'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#33404e'; ctx.stroke();
    text(icon, b.x + b.w / 2, b.y + b.h / 2 + 2, 22, '#ff9a5c', 'center', 800);
    text(label, b.x + b.w / 2, b.y + b.h / 2 + 24, 14, '#c5d2df', 'center', 800, true);
  }
  function drawTach(cx, cy, R, r) {
    const c = Phys.CAR, MAX = 9000, a0 = Math.PI * 0.75, sw = Math.PI * 1.5, ang = v => a0 + sw * Math.min(v, MAX) / MAX;
    const bez = ctx.createLinearGradient(0, cy - R, 0, cy + R);
    bez.addColorStop(0, '#5a6675'); bez.addColorStop(1, '#141a21');
    ctx.fillStyle = bez; ctx.beginPath(); ctx.arc(cx, cy, R + 4, 0, 7); ctx.fill();
    ctx.fillStyle = '#0a0e13'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
    ctx.lineWidth = 7; ctx.strokeStyle = '#e8344e'; ctx.beginPath(); ctx.arc(cx, cy, R - 9, ang(c.redline), ang(MAX)); ctx.stroke();
    ctx.strokeStyle = '#2fd6ff'; ctx.beginPath(); ctx.arc(cx, cy, R - 9, ang(c.shiftLo), ang(c.redline)); ctx.stroke();
    for (let v = 0; v <= MAX; v += 500) {
      const a = ang(v), big = v % 1000 === 0, r1 = R - (big ? 18 : 14);
      ctx.strokeStyle = v >= c.redline ? '#ff6b7c' : '#c8d3df'; ctx.lineWidth = big ? 2.5 : 1.2;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); ctx.lineTo(cx + Math.cos(a) * (R - 4), cy + Math.sin(a) * (R - 4)); ctx.stroke();
      if (big) text(String(v / 1000), cx + Math.cos(a) * (R - 29), cy + Math.sin(a) * (R - 29) + 5, 13, '#e3ebf3', 'center', 800);
    }
    text('×1000 rpm', cx, cy - 34, 9, '#6c7d90', 'center', 700);
    text(String(r.gear), cx, cy + 4, 40, r.shifting > 0 ? '#ffd36b' : '#ffffff', 'center', 900, true);
    text(String(Math.round(r.v * 3.6)), cx, cy + 40, 22, '#ffffff', 'center', 800, true);
    text('km/h', cx, cy + 54, 9, '#6c7d90', 'center', 700);
    const a = ang(r.rpm);
    ctx.strokeStyle = '#ff3d3d'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - Math.cos(a) * 12, cy - Math.sin(a) * 12); ctx.lineTo(cx + Math.cos(a) * (R - 12), cy + Math.sin(a) * (R - 12)); ctx.stroke();
    ctx.lineCap = 'butt'; ctx.fillStyle = '#2a333d'; ctx.beginPath(); ctx.arc(cx, cy, 6, 0, 7); ctx.fill();
  }

  // ---------- Dibujo: pantallas ----------
  function panel(y, h) {
    ctx.fillStyle = 'rgba(6,12,20,.86)'; rr(20, y, W - 40, h, 14); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#2c3a4a'; ctx.stroke();
  }
  function uiButton(x, y, w, h, label, on, go, big) {
    rr(x, y, w, h, 10); ctx.fillStyle = on ? COL.player : '#1a2430'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = on ? '#ffb08a' : '#33404e'; ctx.stroke();
    text(label, x + w / 2, y + h / 2 + (big ? 8 : 5), big ? 22 : 15, on ? '#1a0d05' : '#c5d2df', 'center', 800, true);
    ui.push({ x, y, w, h, go });
  }
  function drawMenu() {
    panel(76, 290);
    outlined('REDLINE', W / 2, 120, 40, '#ffffff', 'center');
    outlined('RUSH', W / 2, 154, 40, COL.player, 'center');
    text('Arrancones de 1/4 de milla', W / 2, 174, 13, '#9fb2c6', 'center', 600);
    const lv = Object.keys(Phys.LEVELS);
    lv.forEach((k, i) => uiButton(36 + i * 98, 186, 92, 34, Phys.LEVELS[k].name, S.level === k, () => { S.level = k; store.set('level', k); }));
    uiButton(36, 228, 288, 48, '¡A CORRER!', true, newRace, true);
    uiButton(36, 284, 288, 40, 'TALLER · ' + Cars.BODIES[S.car.body].name, false, () => { S.mode = 'garage'; });
    const b = S.best[S.level];
    text(b ? `Tu récord (${Phys.LEVELS[S.level].name}): ${fmt(b)} s` : 'Acelera en verde. Cambia cuando parpadeen las luces.', W / 2, 346, 12, '#7f90a3', 'center', 600);
  }
  function drawResult() {
    if (result.foul) {
      panel(110, 200);
      outlined('SALIDA EN FALSO', W / 2, 160, 34, '#ff5a6e', 'center');
      text('Pisaste el acelerador antes del verde.', W / 2, 192, 14, '#c5d2df', 'center', 600);
      uiButton(36, 216, 140, 48, 'REVANCHA', true, newRace);
      uiButton(184, 216, 140, 48, 'MENÚ', false, () => { S.mode = 'menu'; me = rival = null; S.lights = 0; });
      return;
    }
    panel(78, 284);
    outlined(result.win ? '¡GANASTE!' : 'PERDISTE', W / 2, 120, 38, result.win ? '#6dffa8' : '#ff5a6e', 'center');
    if (result.record) text('¡Nuevo récord personal!', W / 2, 140, 13, '#ffd36b', 'center', 800);
    const rows = [
      ['', 'TÚ', 'RIVAL'],
      ['Tiempo (ET)', fmt(me.finishT) + ' s', rival.finishT < 90 ? fmt(rival.finishT) + ' s' : '—'],
      ['Reacción (RT)', fmt(me.rt) + ' s', fmt(ai.rt) + ' s'],
      ['Total', fmt(result.mine) + ' s', rival.finishT < 90 ? fmt(result.theirs) + ' s' : '—'],
      ['Vel. final', Math.round(me.finishV * 3.6) + ' km/h', rival.finishV ? Math.round(rival.finishV * 3.6) + ' km/h' : '—'],
      ['0–100 km/h', fmt(me.t100, 2) + ' s', fmt(rival.t100, 2) + ' s'],
      ['Cambios perfectos', shifts.perfect + ' de ' + shifts.total, ''],
    ];
    rows.forEach((row, i) => {
      const y = 166 + i * 21, head = i === 0;
      text(row[0], 36, y, 13, '#9fb2c6', 'left', 600);
      text(row[1], 238, y, 14, head ? COL.player : '#ffffff', 'right', 800);
      text(row[2], 322, y, 14, head ? COL.rival : '#c5d2df', 'right', 700);
    });
    uiButton(36, 302, 140, 46, 'REVANCHA', true, newRace);
    uiButton(184, 302, 140, 46, 'MENÚ', false, () => { S.mode = 'menu'; me = rival = null; S.lights = 0; });
  }
  function drawMsg() {
    if (!S.msg || S.mode === 'menu' || S.mode === 'done') return;
    const age = S.clock - S.msg.at; if (age > 1.4 && S.mode !== 'lights') return;
    ctx.globalAlpha = Math.max(0, Math.min(1, (1.4 - age) * 3)) || (S.mode === 'lights' ? 1 : 0);
    if (S.mode === 'lights') ctx.globalAlpha = 1;
    outlined(S.msg.t, W / 2, 98, 26, S.msg.c, 'center');
    ctx.globalAlpha = 1;
  }

  // ---------- Taller ----------
  const TABS = { coche: 'COCHE', pintura: 'PINTURA', llantas: 'LLANTAS', pegatinas: 'VINILOS', piezas: 'PIEZAS' };
  function label(t, y) { text(t, 18, y, 12, '#7f90a3', 'left', 700); }
  function choose(key, val) { S.car[key] = val; saveCar(); }
  function seg(x, y, w, h, opts, key, cols) {
    const ks = Object.keys(opts), n = cols || ks.length, bw = (w - (n - 1) * 6) / n;
    ks.forEach((k, i) => {
      const bx = x + (i % n) * (bw + 6), by = y + Math.floor(i / n) * (h + 6), on = String(S.car[key]) === k;
      rr(bx, by, bw, h, 8); ctx.fillStyle = on ? COL.player : '#1a2430'; ctx.fill();
      ctx.lineWidth = 1.5; ctx.strokeStyle = on ? '#ffb08a' : '#33404e'; ctx.stroke();
      text(opts[k], bx + bw / 2, by + h / 2 + 5, 13.5, on ? '#1a0d05' : '#c5d2df', 'center', 800, true);
      ui.push({ x: bx, y: by, w: bw, h, go: () => choose(key, typeof S.car[key] === 'number' ? Number(k) : k) });
    });
  }
  function swatches(y, cols, key) {
    const sz = 36, gap = (W - 36 - 8 * sz) / 7;
    cols.forEach((c, i) => {
      const x = 18 + (i % 8) * (sz + gap), yy = y + Math.floor(i / 8) * (sz + 6), on = S.car[key] === c;
      rr(x, yy, sz, sz, 8); ctx.fillStyle = c; ctx.fill();
      ctx.lineWidth = on ? 3 : 1.5; ctx.strokeStyle = on ? '#ffffff' : 'rgba(255,255,255,.18)'; ctx.stroke();
      ui.push({ x, y: yy, w: sz, h: sz, go: () => choose(key, c) });
    });
  }
  function drawGarage() {
    ctx.fillStyle = '#0b1118'; ctx.fillRect(0, 0, W, H);
    // fondo: nave con tablero de herramientas y suelo brillante
    const wall = ctx.createLinearGradient(0, 0, 0, 270);
    wall.addColorStop(0, '#0e151d'); wall.addColorStop(1, '#1d2834');
    ctx.fillStyle = wall; ctx.fillRect(0, 0, W, 270);
    ctx.fillStyle = 'rgba(255,255,255,.05)';
    for (let y = 70; y < 200; y += 10) for (let x = 14; x < W; x += 10) ctx.fillRect(x, y, 2, 2);
    ctx.fillStyle = '#e8f6ff'; ctx.fillRect(70, 58, 220, 4);
    const lamp = ctx.createRadialGradient(180, 60, 4, 180, 60, 190);
    lamp.addColorStop(0, 'rgba(200,235,255,.22)'); lamp.addColorStop(1, 'rgba(200,235,255,0)');
    ctx.fillStyle = lamp; ctx.fillRect(0, 40, W, 230);
    ctx.fillStyle = '#ffc53d'; for (let x = -10; x < W; x += 28) { ctx.beginPath(); ctx.moveTo(x, 262); ctx.lineTo(x + 14, 262); ctx.lineTo(x + 24, 270); ctx.lineTo(x + 10, 270); ctx.fill(); }
    const floor = ctx.createLinearGradient(0, 270, 0, 330);
    floor.addColorStop(0, '#2a3440'); floor.addColorStop(1, '#141a21');
    ctx.fillStyle = floor; ctx.fillRect(0, 270, W, 60);
    ctx.fillStyle = '#0b1620'; ctx.fillRect(0, 0, W, 50);
    outlined('TALLER', 18, 36, 30, '#ffffff');
    const b = Cars.BODIES[S.car.body], spec = Cars.spec(S.car.body);
    text(b.name, W - 18, 26, 17, COL.player, 'right', 800, true);
    text(b.desc, W - 18, 42, 11.5, '#9fb2c6', 'right', 600);
    // coche grande sobre la plataforma
    const P = Math.min(2, 336 / (b.L * Cars.K)), gy = 252;
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(180, gy + 2, b.L * Cars.K * P * 0.54, 12, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#3a4757'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(180, gy + 2, b.L * Cars.K * P * 0.54, 12, 0, 0, 7); ctx.stroke();
    Cars.draw(ctx, S.car, 180 + b.L * Cars.K * P / 2, gy, P, S.clock * 0.6, {});
    text(`${Cars.power(S.car.body)} CV · ${spec.mass} kg · ${spec.maxBoost ? 'turbo ' + fmt(spec.maxBoost, 1) + ' bar' : 'atmosférico'} · agarre ${'●'.repeat(Math.round((spec.mu - 1.2) * 10))}`,
      W / 2, 290, 12, '#c5d2df', 'center', 700);
    // pestañas
    const ks = Object.keys(TABS), tw = (W - 24) / ks.length;
    ks.forEach((k, i) => {
      const x = 12 + i * tw, on = S.tab === k;
      rr(x + 2, 304, tw - 4, 34, 8); ctx.fillStyle = on ? '#2a3a4c' : '#121a23'; ctx.fill();
      if (on) { ctx.fillStyle = COL.player; ctx.fillRect(x + 10, 334, tw - 20, 3); }
      text(TABS[k], x + tw / 2, 326, 12.5, on ? '#ffffff' : '#7f90a3', 'center', 800, true);
      ui.push({ x, y: 304, w: tw, h: 34, go: () => { S.tab = k; } });
    });
    ctx.fillStyle = '#0b1118'; ctx.fillRect(0, 344, W, H - 344);
    const T = S.tab;
    if (T === 'coche') {
      Object.keys(Cars.BODIES).forEach((k, i) => {
        const x = 18 + (i % 2) * 166, y = 356 + Math.floor(i / 2) * 56, on = S.car.body === k, bb = Cars.BODIES[k];
        rr(x, y, 158, 50, 10); ctx.fillStyle = on ? COL.player : '#1a2430'; ctx.fill();
        ctx.lineWidth = 1.5; ctx.strokeStyle = on ? '#ffb08a' : '#33404e'; ctx.stroke();
        text(bb.name, x + 12, y + 22, 16, on ? '#1a0d05' : '#ffffff', 'left', 800, true);
        text(Cars.power(k) + ' CV · ' + bb.stats.mass + ' kg', x + 12, y + 40, 12, on ? '#3a1d0a' : '#7f90a3', 'left', 700);
        ui.push({ x, y, w: 158, h: 50, go: () => { if (S.car.body !== k) { S.car.body = k; S.car.spoiler = bb.spoiler; saveCar(); } } });
      });
    } else if (T === 'pintura') {
      label('Color', 362); swatches(370, Cars.PAINTS, 'paint');
      label('Acabado', 470); seg(18, 478, W - 36, 36, Cars.FINISHES, 'finish');
      label('Techo', 534); seg(18, 542, W - 36, 36, Cars.ROOFS, 'roof');
    } else if (T === 'llantas') {
      label('Diseño', 362); seg(18, 370, W - 36, 36, Cars.WHEELS, 'wheel', 3);
      label('Color', 470); swatches(478, Cars.RIM_COLORS, 'rim');
      label('Tamaño', 534); seg(18, 542, W - 36, 36, Cars.SIZES, 'size');
    } else if (T === 'pegatinas') {
      label('Vinilo', 362); seg(18, 370, W - 36, 36, Cars.STICKERS, 'sticker', 4);
      label('Color', 470); swatches(478, Cars.STICKER_COLORS, 'stickerColor');
      label('Número (para el vinilo "Número")', 534);
      const nums = {}; for (let i = 0; i < 10; i++) nums[i] = String(i);
      seg(18, 542, W - 36, 36, nums, 'num');
    } else if (T === 'piezas') {
      const rows = [['Alerón', Cars.SPOILERS, 'spoiler'], ['Altura', Cars.HEIGHTS, 'height'], ['Lunas', Cars.TINTS, 'tint'], ['Faros', Cars.LIGHTS, 'lights'], ['Neón', Cars.NEONS, 'neon']];
      rows.forEach(([l, o, k], i) => { const y = 354 + i * 46; text(l, 18, y + 23, 13, '#9fb2c6', 'left', 700); seg(78, y, W - 96, 38, o, k); });
    }
    uiButton(18, 592, 104, 40, 'MENÚ', false, () => { S.mode = 'menu'; });
    uiButton(130, 592, 212, 40, '¡A CORRER!', true, newRace);
  }

  // ---------- Bucle ----------
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    update(dt);
    ui = [];
    if (S.mode === 'garage') { drawGarage(); requestAnimationFrame(frame); return; }
    ctx.save();
    ctx.beginPath(); ctx.rect(0, SCENE_TOP, W, DASH_TOP - SCENE_TOP); ctx.clip();
    drawScene();
    ctx.restore();
    drawTop(); drawDash();
    if (S.mode === 'menu') drawMenu();
    else if (S.mode === 'done' && result && (result.foul || S.clock > 0)) drawResult();
    drawMsg();
    requestAnimationFrame(frame);
  }
  function resize() {
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    scale = Math.min(innerWidth / W, innerHeight / H);
    cv.style.width = W * scale + 'px'; cv.style.height = H * scale + 'px';
    cv.width = Math.round(W * scale * dpr); cv.height = Math.round(H * scale * dpr);
    ctx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
  }
  addEventListener('resize', resize); resize();
  // Ganchos para pruebas automáticas
  window.RR = { S, get rivalCfg() { return rivalCfg; }, get me() { return me; }, get rival() { return rival; }, newRace, gasDown, upShift, release() { input.gas = false; } };
  requestAnimationFrame(frame);
})();
