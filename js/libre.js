// Conducción libre (v0.14): carretera sin fin con 4 carriles, tráfico, coches aparcados y retos.
// La cámara se aleja cuanto más rápido vas: se ve más mapa.
(function (root) {
  'use strict';
  const G = root.G, W = 640, H = 360, PPM = 40, CP = 1.5, DT = 1 / 240;
  const LANES = [222, 247, 277, 314], LSC = [0.5, 0.6, 0.72, 0.86], PARK_Y = 203, PARK_SC = 0.44;
  const BTN = { up: { x: 6, y: 120, w: 64, h: 70 }, down: { x: 6, y: 196, w: 64, h: 70 }, nos: { x: 6, y: 272, w: 64, h: 52 },
    gas: { x: 570, y: 140, w: 64, h: 210 }, brake: { x: 500, y: 266, w: 64, h: 84 } };
  const inB = (b, x, y) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
  const MPU = () => Cars.K * CP / PPM; // metros por unidad de carrocería
  const lenM = cfg => Cars.BODIES[cfg.body].L * MPU();
  const laneY = f => { const i = Math.max(0, Math.min(2.999, f)), a = i | 0, t = i - a; return LANES[a] + (LANES[a + 1] - LANES[a]) * t; };
  const laneS = f => { const i = Math.max(0, Math.min(2.999, f)), a = i | 0, t = i - a; return LSC[a] + (LSC[a + 1] - LSC[a]) * t; };
  // Retos: se reparten 3 a la vez y dan diamantes
  const MISSIONS = [
    { id: 'v200', t: 'Llega a 200 km/h', ok: S => S.top >= 200 / 3.6, gems: 3 },
    { id: 'v280', t: 'Llega a 280 km/h', ok: S => S.top >= 280 / 3.6, gems: 6 },
    { id: 'p5', t: '5 adelantamientos por los pelos', ok: S => S.near >= 5, gems: 3 },
    { id: 'p15', t: '15 por los pelos en una vuelta', ok: S => S.near >= 15, gems: 6 },
    { id: 'c4', t: 'Combo de x4', ok: S => S.maxCombo >= 4, gems: 4 },
    { id: 'km3', t: '3 km sin chocar', ok: S => S.clean >= 3000, gems: 5 },
    { id: 'km10', t: 'Recorre 10 km', ok: S => S.dist >= 10000, gems: 8 },
    { id: 'nos', t: 'Usa el nitro a más de 150 km/h', ok: S => S.nosFast, gems: 2 },
  ];
  let R = null, acc = 0;
  const input = { gas: false, brake: false, ids: {} };
  const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

  function start(map, opts) {
    const own = Save.car(), spec = Cars.spec(G.save.cur, own.up), me = Phys.makeRacer(spec, 1, 1e12);
    me.launched = true;
    const done = G.save.free.done || {};
    R = { map, me, cfg: own.look, lane: 3, laneF: 3, traffic: [], parkedSeed: (Math.random() * 1e6) | 0, parkCache: new Map(), parts: [], msgs: [], clock: 0, shake: 0, z: 1,
      S: { dist: 0, top: 0, near: 0, combo: 0, maxCombo: 0, comboT: 0, crashes: 0, clean: 0, money: 0, nosFast: false },
      missions: MISSIONS.filter(m => !done[m.id]).slice(0, 3), gemsWon: 0, ended: false, flame: 0, fireF: 0, pitch: 0, opts: opts || {} };
    if (R.opts.story) R.missions = [{ id: 'historia', t: R.opts.pelos + ' por los pelos (historia)', ok: S => S.near >= R.opts.pelos, gems: 0, story: true }];
    if (!R.missions.length) R.missions = MISSIONS.slice(0, 3).map(m => Object.assign({}, m, { gems: 1 }));
    input.gas = input.brake = false; input.ids = {}; acc = 0;
    Snd.voice('me', Cars.sndOf(G.save.cur, own.up), spec.maxBoost > 0);
    for (let i = 0; i < 8; i++) spawn(20 + i * 30 + Math.random() * 20);
    G.mode = 'libre';
    say('¡A RODAR!', G.COL.GREEN);
  }
  function say(t, c) { R.msgs.push({ t, c, at: R.clock }); if (R.msgs.length > 3) R.msgs.shift(); }
  function spawn(ahead) {
    const lane = Math.random() * 4 | 0, cfg = Cars.randomCfg(), v = 11 + Math.random() * 16 - lane * 1.5;
    if (Math.random() < 0.7) cfg.kit = 'serie';
    const d = R.me.d + ahead;
    if (R.traffic.some(t => t.lane === lane && Math.abs(t.d - d) < 14)) return;
    R.traffic.push({ cfg, lane, laneF: lane, d, v, ang: 0, hit: 0, passed: false });
  }
  // coches aparcados en la acera de enfrente: siempre los mismos en el mismo sitio (semilla por tramo)
  function parkedAt(k) {
    if (R.parkCache.has(k)) return R.parkCache.get(k);
    const r = rnd((R.parkedSeed + k * 7919) % 2147483646 + 1), ids = Object.keys(Cars.BODIES); r(); r();
    let out = null;
    if (r() < 0.55) { const cfg = Cars.defaultCfg(ids[r() * ids.length | 0]); cfg.paint = Cars.PAINTS[r() * Cars.PAINTS.length | 0]; cfg.wheel = Object.keys(Cars.WHEELS)[r() * 14 | 0]; out = { cfg, d: k * 18 + r() * 6 }; }
    R.parkCache.set(k, out); if (R.parkCache.size > 200) R.parkCache.delete(R.parkCache.keys().next().value);
    return out;
  }
  // ---------- Entrada ----------
  function press(x, y, id) {
    if (!R || R.ended) return;
    if (inB(BTN.gas, x, y)) { input.gas = true; input.ids[id] = 'gas'; }
    else if (inB(BTN.brake, x, y)) { if (!input.brake && R && R.me.v > 20) Snd.fx('frenazo', 0.5); input.brake = true; input.ids[id] = 'brake'; }
    else if (inB(BTN.up, x, y)) laneTo(R.lane - 1);
    else if (inB(BTN.down, x, y)) laneTo(R.lane + 1);
    else if (inB(BTN.nos, x, y)) nos();
  }
  function release(id) { const k = input.ids[id]; if (k) input[k] = false; delete input.ids[id]; }
  function key(k, down) {
    if (!R || R.ended) return;
    if (k === ' ' || k === 'd' || k === 'ArrowRight') { input.gas = down; return; }
    if (k === 'a' || k === 'ArrowLeft' || k === 's') { if (down && !input.brake && R && R.me.v > 20) Snd.fx('frenazo', 0.5); input.brake = down; return; }
    if (!down) return;
    if (k === 'ArrowUp' || k === 'w') laneTo(R.lane - 1);
    else if (k === 'ArrowDown') laneTo(R.lane + 1);
    else if (k === 'n' || k === 'Shift') nos();
  }
  function laneTo(l) { if (l < 0 || l > 3 || l === R.lane) return; R.lane = l; Snd.click(); }
  function nos() { if (Phys.nitro(R.me)) { Snd.nos(); R.shake = 0.4; say('¡NITRO!', '#7fe8ff'); if (R.me.v > 150 / 3.6) R.S.nosFast = true; } }

  // ---------- Lógica ----------
  function update(dt) {
    if (!R) return;
    R.clock += dt;
    const m = R.me, S = R.S;
    if (R.ended) { Snd.engine('me', m.rpm, false, 0, true, 0.6); return; }
    m.throttle = input.gas && !input.brake; m.brake = input.brake;
    acc += dt;
    while (acc >= DT) {
      acc -= DT;
      // cambio automático
      if (m.shifting <= 0) {
        if (m.rpm >= m.car.shiftLo + 200 && m.gear < m.car.gears.length && m.throttle) { Phys.shiftUp(m); if (Math.random() < 0.5 && !Cars.BODIES[R.cfg.body].stats.ev && !R.cfg.diesel) { Snd.bang(0.65, -0.05, 0.3); R.flame = 0.18; } }
        else if (m.rpm < 2600 && m.gear > 1) Phys.shiftDown(m);
      }
      if (m.v < 0.5 && !m.throttle) { m.gear = 1; }
      Phys.step(m, DT);
      for (const t of R.traffic) { t.d += t.v * DT; t.laneF += (t.lane - t.laneF) * Math.min(1, DT * 3); }
    }
    R.laneF += (R.lane - R.laneF) * Math.min(1, dt * 7);
    S.dist = m.d; S.top = Math.max(S.top, m.v); S.clean += m.v * dt;
    R.z += (Math.max(0.6, 1 - m.v / 90 * 0.4) - R.z) * Math.min(1, dt * 1.5); // la cámara se aleja con la velocidad
    // tráfico: aparece delante y detrás, se va al quedar lejos
    R.traffic = R.traffic.filter(t => t.d > m.d - 90 && t.d < m.d + 420);
    while (R.traffic.length < 12) spawn(Math.random() < 0.85 ? 90 + Math.random() * 300 : -60 - Math.random() * 20);
    for (const t of R.traffic) {
      // el tráfico frena detrás de otro coche y a veces cambia de carril
      const front = R.traffic.find(o => o !== t && o.lane === t.lane && o.d > t.d && o.d - t.d < 16);
      if (front) { t.v = Math.min(t.v, front.v); if (Math.random() < dt * 0.6) { const nl = t.lane + (Math.random() < 0.5 ? -1 : 1); if (nl >= 0 && nl <= 3 && !R.traffic.some(o => o.lane === nl && Math.abs(o.d - t.d) < 12)) t.lane = nl; } }
      t.ang += t.v * dt / 0.32; t.hit = Math.max(0, t.hit - dt);
      // choque: mismo carril y carrocerías que se tocan
      const ml = lenM(R.cfg), tl = lenM(t.cfg), same = Math.abs(R.laneF - t.laneF) < 0.45;
      if (same && m.d > t.d - tl && m.d - ml < t.d && !t.hit) {
        const dv = Math.abs(m.v - t.v);
        if (m.v > t.v) { m.v = Math.max(0, t.v - 2); t.v += dv * 0.4; } else { t.v = Math.max(0, m.v - 2); }
        t.hit = 1; R.shake = 0.6; S.crashes++; S.combo = 0; S.clean = 0;
        if (!Snd.fx('choque', Math.min(1, 0.45 + dv / 25), 0.9 + Math.random() * 0.2)) Snd.burst(700, 0.8, 0.5, 0.25); Snd.bang(Math.min(1.1, 0.3 + dv / 20), 0, 0.3);
        if (Math.random() < 0.5) setTimeout(() => Snd.fx('claxon', 0.45, 0.92 + Math.random() * 0.16, 0.3), 350);
        for (let i = 0; i < 14; i++) R.parts.push({ x: m.d - ml * 0.1, y: laneY(R.laneF) - 10, vx: (Math.random() - 0.3) * 6, vy: -40 - Math.random() * 60, a: 1, c: Math.random() < 0.5 ? '255,210,120' : '200,210,220', g: 1 });
        say(dv > 12 ? '¡CHOQUE!' : 'TOQUE', G.COL.RED);
      }
      // por los pelos: adelantas en el carril de al lado y a buena velocidad
      if (!t.passed && m.d - ml > t.d) {
        t.passed = true;
        const gap = Math.abs(R.laneF - t.laneF);
        if (gap > 0.55 && gap < 1.45 && m.v - t.v > 7) {
          S.near++; S.combo = S.comboT > 0 ? S.combo + 1 : 1; S.comboT = 3; S.maxCombo = Math.max(S.maxCombo, S.combo);
          const bonus = 60 * S.combo; S.money += bonus; Snd.fx('roce', 0.55, 0.95 + Math.min(0.3, S.combo * 0.05), 0.2); Snd.beep(900 + S.combo * 120, 0.06);
          say('¡POR LOS PELOS!' + (S.combo > 1 ? ' x' + S.combo : '') + ' +' + bonus + ' €', G.COL.GOLD);
        }
      }
    }
    S.comboT = Math.max(0, S.comboT - dt); if (S.comboT <= 0) S.combo = 0;
    S.money += m.v * dt * 0.35; // cobras por kilómetro (más rápido, más)
    // retos
    for (const ms of R.missions) if (!ms.done && ms.ok(S)) {
      ms.done = true; ms.story ? Snd.cash() : Snd.gem();
      if (ms.story) { R.goal = true; say('¡RETO CONSEGUIDO! Pulsa SALIR cuando quieras', G.COL.GREEN); continue; }
      R.gemsWon += ms.gems; Save.gemsEarn(ms.gems); G.save.free.done = Object.assign(G.save.free.done || {}, { [ms.id]: 1 }); Save.write();
      say('RETO: ' + ms.t + ' · +' + ms.gems + ' diamantes', '#7fe8ff');
    }
    for (const p of R.parts) { p.vy += 260 * dt; p.y += p.vy * dt; p.x += p.vx * dt; p.a -= dt * 1.1; } R.parts = R.parts.filter(p => p.a > 0);
    R.shake = Math.max(0, R.shake - dt); R.flame = Math.max(0, R.flame - dt);
    R.pitch = m.pitch;
    Snd.engine('me', m.rpm, m.throttle, m.boost, true, 1);
    Snd.screech(m.spin ? 0.7 : input.brake && m.v > 8 ? 0.5 : 0);
    Snd.rain(Scenes.get(R.map).rain || 0);
  }
  function end() {
    if (!R || R.ended) return;
    R.ended = true; input.gas = input.brake = false;
    const S = R.S, km = S.dist / 1000, money = Math.round(S.money / 10) * 10;
    G.save.free.best = Math.max(G.save.free.best || 0, S.top); G.save.free.km = (G.save.free.km || 0) + km;
    const gems = Math.floor(km / 3); if (gems) { Save.gemsEarn(gems); R.gemsWon += gems; }
    R.final = { money, km, gems: R.gemsWon };
    Save.earn(money);
  }
  // ---------- Dibujo ----------
  function draw() {
    if (!R) return;
    const c = G.ctx, m = R.me, z = R.z, cam = m.d, X0 = 370 / z, Wz = W / z;
    const sx = d => X0 + (d - cam) * PPM;
    c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip();
    if (R.shake > 0) c.translate((Math.random() - 0.5) * R.shake * 8, (Math.random() - 0.5) * R.shake * 8);
    c.translate(0, H); c.scale(z, z); c.translate(0, -H);
    const L = { W: Wz, top: H - H / z, horizon: 146, roadTop: 178, laneY: 9999, curbY: 344, bottom: H };
    Scenes.draw(c, R.map, cam, PPM, R.clock, L);
    // rayas de los carriles
    c.fillStyle = 'rgba(235,240,245,.55)'; const off = ((cam * PPM) % 60 + 60) % 60;
    for (let i = 0; i < 3; i++) { const y = (LANES[i] + LANES[i + 1]) / 2 + 2; for (let x = -off; x < Wz; x += 60) c.fillRect(x, y, 30 * (0.7 + i * 0.1), 1.5 + i * 0.4); }
    Scenes.poles(c, R.map, cam, PPM, sx, L);
    Scenes.puddles(c, R.map, cam, PPM, sx, { me: LANES[3], rv: LANES[1] }, R.clock);
    // coches aparcados (acera de enfrente)
    for (let k = Math.floor((cam - X0 / PPM) / 18) - 1; k < (cam + (Wz - X0) / PPM) / 18 + 2; k++) {
      const p = parkedAt(k); if (!p) continue;
      Cars.draw(c, p.cfg, sx(p.d), PARK_Y, CP * PARK_SC, 0, {});
    }
    // de atrás hacia delante: tráfico y tú
    const list = R.traffic.map(t => ({ t, f: t.laneF })).concat([{ me: true, f: R.laneF }]).sort((a, b) => a.f - b.f);
    const S0 = Scenes.get(R.map);
    for (const e of list) {
      if (e.me) {
        const y = laneY(R.laneF), P = CP * laneS(R.laneF);
        if (S0.wet) { c.save(); c.beginPath(); c.rect(0, y, Wz, 26); c.clip(); c.globalAlpha = 0.25; c.translate(0, 2 * y + 2); c.scale(1, -1); Cars.draw(c, R.cfg, X0, y, P, m.d / 0.32, { pitch: m.pitch }); c.restore(); }
        Cars.draw(c, R.cfg, X0, y, P, m.d / 0.32, { beam: true, brake: input.brake, pitch: m.pitch, nos: m.nos > 0, fire: R.flame > 0, fireF: 1 - R.flame / 0.18, fireK: 1 });
        const ex = Cars.exhaustAt(R.cfg, X0, y, P), density = Cars.smokeStrength(R.cfg, Save.car().up, m.throttle && m.rpm > 1600 && !R.ended, m.boost);
        Cars.drawExhaustSmoke(c, ex.x, ex.y, P, R.clock, m.v, density, ex.angle, 'free:me');
      } else {
        const t = e.t, x = sx(t.d); if (x < -200 || x > Wz + 200) continue;
        Cars.draw(c, t.cfg, x, laneY(t.laneF), CP * laneS(t.laneF), t.ang, { beam: true, brake: t.hit > 0, shake: t.hit > 0.7 ? 1 : 0 });
      }
    }
    for (const p of R.parts) { c.fillStyle = `rgba(${p.c},${p.a})`; c.fillRect(sx(p.x), p.y, 2.5, 2.5); }
    if (m.nos > 0 || m.v > 50) { c.fillStyle = m.nos > 0 ? 'rgba(160,230,255,.45)' : 'rgba(255,255,255,.14)'; for (let i = 0; i < 12; i++) { const y = 60 + ((i * 71 + R.clock * 900) % 270), x = (Wz - ((R.clock * 2400 + i * 137) % (Wz + 160))); c.fillRect(x, y, 60 + i * 5, 1.5); } }
    Scenes.rain(c, R.map, R.clock, L, m.v);
    c.restore();
    hud();
    if (R.ended) summary();
  }
  function pad(b, label, sub, on, col) {
    const c = G.ctx; G.rr(b.x, b.y, b.w, b.h, 12); c.fillStyle = on ? 'rgba(36,54,74,.8)' : 'rgba(14,20,28,.5)'; c.fill();
    c.lineWidth = 2; c.strokeStyle = on ? col : 'rgba(80,100,120,.7)'; c.stroke();
    G.text(label, b.x + b.w / 2, b.y + b.h / 2 + (sub ? 0 : 6), 15, on ? col : '#d5e0ea', 'center', 900, true);
    if (sub) G.text(sub, b.x + b.w / 2, b.y + b.h / 2 + 16, 10, G.COL.MUTED, 'center', 800);
  }
  function hud() {
    const c = G.ctx, m = R.me, S = R.S;
    // barra de arriba
    c.fillStyle = 'rgba(6,10,16,.72)'; c.fillRect(0, 0, W, 34);
    G.rr(6, 6, 58, 22, 8); c.fillStyle = '#1a2430'; c.fill(); G.text(R.ended ? 'MENÚ' : 'SALIR', 35, 21, 12, G.COL.INK, 'center', 800);
    G.hit(4, 2, 62, 30, () => { if (R.ended) { Snd.engine('me', 0, false, 0, false); Snd.screech(0); G.mode = R.opts.story ? 'talk' : 'libreMenu'; R = null; } else end(); });
    G.text((S.dist / 1000).toFixed(2) + ' km', 78, 22, 15, '#ffffff', 'left', 800, true);
    G.text('Máx ' + G.speed(S.top) + ' ' + G.unit(), 150, 22, 11, G.COL.MUTED, 'left', 700);
    G.text('+' + G.money(S.money), 250, 22, 14, G.COL.GOLD, 'left', 800, true);
    if (S.combo > 1) G.outlined('COMBO x' + S.combo, 372, 24, 16, G.COL.GOLD, 'left', 4);
    G.text('Golpes ' + S.crashes, W - 10, 22, 11, S.crashes ? G.COL.RED : G.COL.MUTED, 'right', 700);
    // retos
    R.missions.forEach((ms, i) => {
      const y = 44 + i * 17; G.rr(470, y - 11, 162, 15, 6); c.fillStyle = ms.done ? 'rgba(31,158,92,.75)' : 'rgba(6,10,16,.62)'; c.fill();
      G.text((ms.done ? '✓ ' : '') + ms.t, 476, y, 9.5, ms.done ? '#eafff3' : '#d5e0ea', 'left', 700); G.gemIcon(620, y - 4, 4.5);
    });
    // velocímetro
    G.outlined(String(G.speed(m.v)), 330, 348, 40, '#ffffff', 'right', 5); G.text(G.unit(), 334, 346, 12, G.COL.INK, 'left', 800);
    G.text('M' + m.gear, 334, 330, 13, m.shifting > 0 ? G.COL.GOLD : G.COL.ORANGE, 'left', 900, true);
    c.fillStyle = 'rgba(5,9,14,.7)'; G.rr(240, 352, 150, 5, 2.5); c.fill(); c.fillStyle = m.rpm > m.car.shiftLo ? '#ff4058' : G.COL.ORANGE; G.rr(240, 352, 150 * Math.min(1, m.rpm / m.car.limiter), 5, 2.5); c.fill();
    // mensajes
    if (!R.ended) R.msgs.forEach((ms, i) => { const age = R.clock - ms.at; if (age > 1.6) return; c.globalAlpha = Math.max(0, Math.min(1, (1.6 - age) * 3)); G.outlined(ms.t, W / 2, 86 + i * 24, 18, ms.c, 'center', 4); c.globalAlpha = 1; });
    if (R.ended) return;
    pad(BTN.up, '▲', 'CARRIL', R.lane > 0, '#7fe8ff'); pad(BTN.down, '▼', 'CARRIL', R.lane < 3, '#7fe8ff');
    if (m.car.nitroPower) { const b = BTN.nos, left = m.nosLeft / m.car.nitroTime; pad(b, 'NITRO', '', m.nos > 0, '#7fe8ff'); c.fillStyle = 'rgba(127,232,255,.3)'; G.rr(b.x + 3, b.y + b.h - 9, (b.w - 6) * left, 6, 3); c.fill(); }
    pad(BTN.brake, 'FRENO', '', input.brake, '#ff6b7c');
    pad(BTN.gas, 'GAS', '', input.gas, '#4dff9a');
    if (R.clock < 5) G.text('Mantén GAS · ▲▼ para cambiar de carril · adelanta rozando para ganar más', W / 2, 140, 11, '#ffffff', 'center', 700);
  }
  function summary() {
    const c = G.ctx, F = R.final; if (!F) return;
    c.fillStyle = 'rgba(3,6,10,.6)'; c.fillRect(0, 0, W, H);
    G.panel(150, 60, 340, 240, 0.95);
    G.outlined('FIN DEL PASEO', W / 2, 98, 28, G.COL.ORANGE, 'center');
    const rows = [['Distancia', F.km.toFixed(2) + ' km'], ['Velocidad máxima', G.speed(R.S.top) + ' ' + G.unit()], ['Por los pelos', R.S.near + ' (combo máx. x' + R.S.maxCombo + ')'], ['Golpes', String(R.S.crashes)], ['Ganado', G.money(F.money)], ['Diamantes', '+' + F.gems]];
    rows.forEach((r, i) => { G.text(r[0], 172, 130 + i * 21, 13, G.COL.MUTED, 'left', 700); G.text(r[1], 468, 130 + i * 21, 13, i >= 4 ? G.COL.GOLD : '#ffffff', 'right', 800); });
    const quit = () => { Snd.engine('me', 0, false, 0, false); Snd.screech(0); };
    if (R.opts.story && R.goal) G.button(172, 258, 296, 32, 'CONTINUAR LA HISTORIA', 'primary', () => { quit(); R = null; G.Story.after(true); }, 15);
    else if (R.opts.story) { G.button(172, 258, 140, 32, 'OTRA VEZ', 'primary', () => start(R.map, R.opts), 15); G.button(328, 258, 140, 32, 'HISTORIA', 'ghost', () => { quit(); G.mode = 'talk'; R = null; }, 15); }
    else {
      G.button(172, 258, 140, 32, 'OTRA VEZ', 'primary', () => start(R.map), 15);
      G.button(328, 258, 140, 32, 'MENÚ', 'ghost', () => { quit(); G.mode = 'libreMenu'; R = null; }, 15);
    }
  }
  G.setLibreView = value => { R = value; if (R) R.parkCache = new Map(); };
  G.Libre = { start, update, draw, press, release, key, end, get R() { return R; }, input };
})(window);
