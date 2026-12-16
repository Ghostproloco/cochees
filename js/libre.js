// Conducción libre (v0.14): carretera sin fin con 4 carriles, tráfico, coches aparcados y retos.
// La cámara se aleja cuanto más rápido vas: se ve más mapa.
(function (root) {
  'use strict';
  const G = root.G, W = 640, H = 360, PPM = 40, CP = 1.5, DT = 1 / 240;
  const LANES = [222, 247, 277, 314], LSC = [0.5, 0.6, 0.72, 0.86], PARK_Y = 203, PARK_SC = 0.44;
  // v0.17: salpicadero propio de conducción libre: selector de carril de 4 muescas, palanca secuencial, pedales, bocina y warnings
  const BTN = { mode: { x: 8, y: 84, w: 58, h: 22 }, lane: { x: 8, y: 112, w: 58, h: 156 }, gear: { x: 8, y: 274, w: 58, h: 80 }, nos: { x: 72, y: 300, w: 54, h: 54 }, hb: { x: 72, y: 240, w: 54, h: 54 },
    haz: { x: 576, y: 116, w: 56, h: 26 }, horn: { x: 510, y: 196, w: 50, h: 50 }, gas: { x: 572, y: 150, w: 60, h: 204 }, brake: { x: 500, y: 254, w: 66, h: 100 } };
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
    { id: 'foto', t: 'Salta un radar a más de 220 km/h', ok: S => S.radar >= 220 / 3.6, gems: 4 },
    { id: 'poli', t: 'Escapa de la policía', ok: S => S.escapes >= 1, gems: 6 },
    { id: 'claxon', t: 'Aparta 5 coches con la bocina', ok: S => S.honked >= 5, gems: 2 },
    { id: 'man', t: 'Haz 2 km en cambio MANUAL', ok: S => S.manKm >= 2000, gems: 3 },
  ];
  const RADAR_EVERY = 1400; // metros entre radares
  const NIGHT_MAPS = { ciudad: 1, pista: 1, autopista: 1, fantasma: 1 };
  // v0.19: 10 coleccionables por mapa, siempre en el mismo sitio
  const hashS = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
  const COLEC = map => Array.from({ length: 10 }, (_, i) => { const h = hashS(map + ':' + i); return { i, d: 650 + i * 1150 + h % 420, lane: (h >> 9) % 4 }; });
  const colecGot = map => ((G.save.colec || {})[map] || 0);
  let R = null, acc = 0;
  const input = { gas: false, brake: false, ids: {}, sw: {} };
  const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

  function start(map, opts) {
    const own = Save.car(), spec = Cars.spec(G.save.cur, own.up), me = Phys.zones(Phys.makeRacer(spec, 1, 1e12), 900);
    me.launched = true;
    const done = G.save.free.done || {};
    R = { map, me, cfg: own.look, lane: 3, laneF: 3, traffic: [], parkedSeed: (Math.random() * 1e6) | 0, parkCache: new Map(), parts: [], msgs: [], clock: 0, shake: 0, z: 1,
      S: { dist: 0, top: 0, near: 0, combo: 0, maxCombo: 0, comboT: 0, crashes: 0, clean: 0, money: 0, nosFast: false, radar: 0, escapes: 0, honked: 0, manKm: 0, photos: 0 },
      manual: !!G.save.free.manual, haz: false, lever: 0, sus: { h: 0, hv: 0, roll: 0 }, laneV: 0, nextRadar: RADAR_EVERY * 0.6, radarFlash: 0, police: null, siren: null, gasWas: false,
      drift: { on: false, pts: 0, combo: 1, gapT: 0, ang: 0, angV: 0, total: 0, best: 0, tick: 0 }, smk: [], skid: [], colec: COLEC(map),
      tod: NIGHT_MAPS[map] ? 1 : 0.15 + Math.random() * 0.35, storm: { k: 0, on: 0, next: 50 + Math.random() * 70, flash: 0, bolt: 0 },
      missions: MISSIONS.filter(m => !done[m.id]).slice(0, 3), gemsWon: 0, ended: false, flame: 0, fireF: 0, pitch: 0, opts: opts || {} };
    if (R.opts.story) R.missions = [{ id: 'historia', t: R.opts.pelos + ' por los pelos (historia)', ok: S => S.near >= R.opts.pelos, gems: 0, story: true }];
    if (!R.missions.length) R.missions = MISSIONS.slice(0, 3).map(m => Object.assign({}, m, { gems: 1 }));
    input.gas = input.brake = input.hb = false; input.ids = {}; acc = 0;
    if (R.opts.race) { // carrera entre el tráfico: rival con su propio coche, cuenta atrás y meta
      const o = R.opts.race, rv = Phys.zones(Phys.makeRacer(o.spec, o.perf || 1, 1e12), 900);
      R.race = { o, fin: o.dist, count: 3.6, beep: 4, rv: { m: rv, cfg: o.cfg, lane: 1, laneF: 1, ang: 0, think: 0 }, done: null, t: 0 };
      R.missions = []; me.launched = false;
    }
    if (R.opts.job) { // v0.24: trabajo (js/vida.js): llegar a la meta a tiempo y sin estropear el encargo
      const j = R.opts.job; R.job = { j, fin: me.d + j.dist, left: j.time, pay: j.pay, done: null, warnT: 0 }; R.missions = [];
    }
    Snd.voice('me', Cars.sndOf(G.save.cur, own.up), spec.maxBoost > 0, Cars.voiceOf(G.save.cur, own.up));
    Snd.fx('arranque', 0.55);
    for (let i = 0; i < 8; i++) spawn(20 + i * 30 + Math.random() * 20);
    G.mode = 'libre';
    say(R.job ? R.job.j.icon + ' ' + R.job.j.n + ': ' + (R.job.j.dist / 1000).toFixed(1).replace('.', ',') + ' km' : R.race ? 'PREPARADOS…' : R.opts.drift ? 'MODO DRIFT: freno de mano + cambio de carril' : '¡A RODAR!', G.COL.GREEN);
  }
  function say(t, c) { R.msgs.push({ t, c, at: R.clock }); if (R.msgs.length > 3) R.msgs.shift(); }
  function spawn(ahead) {
    const lane = Math.random() * 4 | 0, cfg = Cars.randomCfg(), v = 11 + Math.random() * 16 - lane * 1.5;
    if (Math.random() < 0.7) cfg.kit = 'serie';
    const d = R.me.d + ahead;
    if (R.traffic.some(t => t.lane === lane && Math.abs(t.d - d) < 30)) return; // v0.34: más separados
    R.traffic.push({ cfg, lane, laneF: lane, d, v, ang: 0, hit: 0, passed: false, blink: 0, bob: 0, bobV: 0 });
  }
  // coches aparcados en la acera de enfrente: siempre los mismos en el mismo sitio (semilla por tramo)
  // v0.19: aparcamiento en línea con plazas pintadas: bloques de 14 plazas y una entrada con señal P
  const BAY = 6.8 * PARK_SC, BLOCK = 16; // en metros de pantalla (la acera de enfrente se ve más pequeña)
  const isEntry = k => ((k % BLOCK) + BLOCK) % BLOCK >= 14;
  function parkedAt(k) {
    if (R.parkCache.has(k)) return R.parkCache.get(k);
    const r = rnd((((R.parkedSeed + k * 7919) % 2147483646) + 2147483646) % 2147483646 + 1), ids = Object.keys(Cars.BODIES); r(); r();
    let out = null;
    if (!isEntry(k) && !nearStation(k * BAY) && r() < 0.72) {
      const cfg = Cars.defaultCfg(ids[r() * ids.length | 0]); cfg.paint = Cars.PAINTS[r() * Cars.PAINTS.length | 0]; cfg.wheel = Object.keys(Cars.WHEELS)[r() * 14 | 0];
      const len = Math.min(BAY - 0.25, lenM(cfg) * PARK_SC); out = { cfg, d: k * BAY + (BAY - len) / 2 + len + (r() - 0.5) * 0.12 };
    }
    R.parkCache.set(k, out); if (R.parkCache.size > 200) R.parkCache.delete(R.parkCache.keys().next().value);
    return out;
  }
  // ---------- Entrada ----------
  function press(x, y, id) {
    if (!R || R.ended) return;
    if (inB(BTN.gas, x, y)) { input.gas = true; input.ids[id] = 'gas'; }
    else if (inB(BTN.brake, x, y)) { brakeOn(); input.ids[id] = 'brake'; }
    else if (inB(BTN.lane, x, y)) laneTo(Math.max(0, Math.min(3, (y - BTN.lane.y) / (BTN.lane.h / 4) | 0)));
    else if (inB(BTN.gear, x, y)) shift(y < BTN.gear.y + BTN.gear.h / 2 ? 1 : -1);
    else if (inB(BTN.mode, x, y)) toggleMode();
    else if (inB(BTN.nos, x, y)) nos();
    else if (inB(BTN.hb, x, y)) { input.hb = true; input.ids[id] = 'hb'; }
    else if (inB(BTN.horn, x, y)) horn();
    else if (inB(BTN.haz, x, y)) { R.haz = !R.haz; Snd.click(); }
    else if (x > 130 && x < 498 && y > 150) input.sw[id] = { y0: y, y, moved: false }; // v0.21: carretera: deslizar o tocar arriba/abajo
  }
  function move(x, y, id) { // deslizar el dedo arriba/abajo por la carretera cambia de carril (uno cada 24 px)
    const s2 = input.sw[id]; if (!s2 || !R || R.ended) return; s2.y = y;
    const dy = y - s2.y0; if (Math.abs(dy) > 24) { laneTo(R.lane + Math.sign(dy)); s2.y0 = y; s2.moved = true; }
  }
  const carScreenY = () => H + (laneY(R.laneF) - 16 - H) * R.z;
  function brakeOn() { if (!input.brake && R && R.me.v > 20) Snd.fx(R.me.v > 40 && Math.random() < 0.5 ? 'derrape' : 'frenazo', 0.45); input.brake = true; }
  function release(id) {
    const k = input.ids[id]; if (k) input[k] = false; delete input.ids[id];
    const s2 = input.sw[id]; delete input.sw[id];
    if (s2 && !s2.moved && R && !R.ended) laneTo(R.lane + (s2.y < carScreenY() ? -1 : 1)); // toque: encima de tu coche sube, debajo baja
  }
  function key(k, down) {
    if (!R || R.ended) return;
    if (k === ' ' || k === 'd' || k === 'ArrowRight') { input.gas = down; return; }
    if (k === 'a' || k === 'ArrowLeft' || k === 's') { if (down) brakeOn(); else input.brake = false; return; }
    if (k === 'b' || k === 'x') { input.hb = down; return; }
    if (!down) return;
    if (k === 'ArrowUp' || k === 'w') laneTo(R.lane - 1);
    else if (k === 'ArrowDown' || k === 'j') laneTo(R.lane + 1);
    else if (k === 'n' || k === 'Shift') nos();
    else if (k === 'h') horn();
    else if (k === 'e') shift(1);
    else if (k === 'q') shift(-1);
    else if (k === 'm') toggleMode();
    else if (k === 'z') R.haz = !R.haz;
  }
  function laneTo(l) { if (l < 0 || l > 3 || l === R.lane || R.park) return; R.laneV = (l - R.lane); R.lane = l; R.sus.roll = Math.sign(R.laneV) * Math.min(1, Math.abs(R.laneV)) * Math.min(1, R.me.v / 40); Snd.click(); }
  function nos() { if (Phys.nitro(R.me)) { Snd.nos(); G.Metas && G.Metas.ev('nos'); R.shake = 0.4; say('¡NITRO!', '#7fe8ff'); if (R.me.v > 150 / 3.6) R.S.nosFast = true; } }
  function toggleMode() { R.manual = !R.manual; G.save.free.manual = R.manual; Save.write(); Snd.fx('cambio', 0.5); say(R.manual ? 'CAMBIO MANUAL: usa la palanca' : 'CAMBIO AUTOMÁTICO', '#ffd36b'); }
  // palanca secuencial: arriba sube, abajo baja (también en automático, para reducir antes de adelantar)
  function shift(dir) {
    const m = R.me; R.lever = dir * 1;
    if (dir > 0 && m.gear < m.car.gears.length && m.shifting <= 0) { Phys.shiftUp(m); upFx(); }
    else if (dir < 0 && m.gear > 1) { if (Phys.shiftDown(m) !== false) { Snd.fx('cambio', 0.45); if (m.rpm > 4500) R.blip = 0.25; } else { Snd.beep(220, 0.08); say('¡TE PASAS DE VUELTAS!', G.COL.RED); } }
  }
  function upFx() {
    const m = R.me; Snd.fx('cambio', 0.4, 1.1); if (Snd.shift) Snd.shift(0.6);
    if (m.car.maxBoost && m.boost > m.car.maxBoost * 0.35) Snd.fx('bov', 0.5, 0.95 + Math.random() * 0.1);
    if (Math.random() < 0.5 && !Cars.BODIES[R.cfg.body].stats.ev && !R.cfg.diesel) { Snd.bang(0.65, -0.05, 0.3); R.flame = 0.18; }
  }
  // bocina: el coche de delante en tu carril (cerca) se aparta si puede, y a veces te pita
  function horn() {
    Snd.horn(); R.hornT = 0.35; G.Metas && G.Metas.ev('horn');
    const m = R.me, t = R.traffic.filter(o => o.lane === R.lane && o.d > m.d && o.d - m.d < 45 && !o.police).sort((a, b) => a.d - b.d)[0];
    if (!t) return;
    const opts = [t.lane - 1, t.lane + 1].filter(l => l >= 0 && l <= 3 && !R.traffic.some(o => o !== t && o.lane === l && Math.abs(o.d - t.d) < 12));
    if (opts.length) { setTimeout(() => { if (!R) return; t.lane = opts[Math.random() * opts.length | 0]; t.blink = 1.6; R.S.honked++; say('¡APARTA!', '#ffd36b'); }, 250 + Math.random() * 300); }
    else if (Math.random() < 0.6) setTimeout(() => Snd.horn(['claxon', 'claxon2', 'claxon4'][Math.random() * 3 | 0], 0.4, 0.2), 450);
  }

  // ---------- Lógica ----------
  function update(dt) {
    if (!R) return;
    R.clock += dt;
    const m = R.me, S = R.S;
    if (R.ended) { Snd.engine('me', m.rpm, false, 0, true, 0.6); return; }
    R.windT = (R.windT || 0) - dt; if (m.v > 52 && R.windT <= 0) { Snd.fx('viento', Math.min(0.45, 0.15 + (m.v - 52) / 80)); R.windT = 2.7; } // v0.20: viento a más de ~190 km/h
    m.throttle = input.gas && !input.brake && !R.park && !(R.fuelOn && R.fuel <= 0); m.brake = input.brake || !!R.park;
    if (R.park) parkTick(dt);
    if (R.race && R.race.count > 0) { // cuenta atrás: puedes subir de vueltas pero no sales
      R.race.count -= dt; m.throttle = false; m.v = 0;
      const n = Math.ceil(R.race.count); if (n < R.race.beep && n >= 0) { R.race.beep = n; Snd.beep(n ? 660 : 1320, n ? 0.12 : 0.3); if (!n) { m.launched = true; R.race.rv.m.launched = true; say('¡YA!', G.COL.GREEN); } }
    }
    if (R.race && R.race.count <= 0 && !R.race.done) R.race.t += dt;
    acc += dt;
    while (acc >= DT) {
      acc -= DT;
      // cambio automático
      if (m.shifting <= 0) {
        if (!R.manual && m.rpm >= Math.min(m.car.shiftLo + 200, m.car.redline - 20) && m.gear < m.car.gears.length && m.throttle) { Phys.shiftUp(m); upFx(); }
        else if (m.rpm < (R.manual ? 1300 : 2600) && m.gear > 1) Phys.shiftDown(m); // en manual solo reduce para no calarse
      }
      if (m.v < 0.5 && !m.throttle) { m.gear = 1; Phys.setZone(m); }
      Phys.step(m, DT); if (R.park) m.v = 0;
      if (input.hb && m.v > 4) m.v = Math.max(0, m.v - (m.v > 17 ? 2.6 : 9) * DT); // el freno de mano frena poco a mucha velocidad: el coche desliza
      if (R.race && R.race.rv.m.launched) aiStep(R.race.rv, DT);
      for (const t of R.traffic) { t.d += t.v * DT; t.laneF += (t.lane - t.laneF) * Math.min(1, DT * (t.police ? 4 : 3)); }
    }
    R.laneF += (R.lane - R.laneF) * Math.min(1, dt * (R.drift.on ? 3 : 7)); // derrapando cruza más despacio, de lado
    threat(dt);
    S.dist = m.d; S.top = Math.max(S.top, m.v); S.clean += m.v * dt;
    R.z += (Math.max(0.6, 1 - m.v / 90 * 0.4) - R.z) * Math.min(1, dt * 1.5); // la cámara se aleja con la velocidad
    // tráfico: aparece delante y detrás, se va al quedar lejos
    R.traffic = R.traffic.filter(t => t.police || (t.d > m.d - 90 && t.d < m.d + 420));
    while (R.traffic.filter(t => !t.police).length < TRAFFIC) spawn(Math.random() < 0.85 ? 90 + Math.random() * 300 : -60 - Math.random() * 20);
    realism(dt); fuelTick(dt); dirtTick(dt); radar(dt); police(dt); drift(dt); colec(); weather(dt); if (R.race) raceTick(dt); if (R.job) jobTick(dt);
    for (const t of R.traffic) {
      // el tráfico frena detrás de otro coche y a veces cambia de carril
      const front = R.traffic.find(o => o !== t && o.lane === t.lane && o.d > t.d && o.d - t.d < 16);
      // v0.34: si te alcanza por detrás en tu carril, frena detrás de ti (y a veces te adelanta por otro carril) en vez de embestirte
      if (!t.police && !R.park && Math.abs(t.laneF - R.laneF) < 0.6 && t.d < m.d - lenM(R.cfg) && m.d - lenM(R.cfg) - t.d < 9 && t.v > m.v) {
        t.v = Math.max(m.v, t.v - 14 * dt);
        if (Math.random() < dt * 0.8) { const nl = t.lane + (Math.random() < 0.5 ? -1 : 1); if (nl >= 0 && nl <= 3 && !R.traffic.some(o => o.lane === nl && Math.abs(o.d - t.d) < 12)) { t.lane = nl; t.blink = 1.6; } }
      }
      if (front && !t.police) { t.v = Math.min(t.v, front.v); if (Math.random() < dt * 0.6) { const nl = t.lane + (Math.random() < 0.5 ? -1 : 1); if (nl >= 0 && nl <= 3 && !R.traffic.some(o => o.lane === nl && Math.abs(o.d - t.d) < 12)) { t.lane = nl; t.blink = 1.6; } } }
      t.ang += t.v * dt / 0.32; t.hit = Math.max(0, t.hit - dt); t.blink = Math.max(0, t.blink - dt);
      t.bobV += (-t.bob * 140 - t.bobV * 8) * dt; t.bob += t.bobV * dt;
      // choque: mismo carril y carrocerías que se tocan
      const ml = lenM(R.cfg), tl = lenM(t.cfg), same = Math.abs(R.laneF - t.laneF) < 0.45;
      if (same && !R.park && m.d > t.d - tl && m.d - ml < t.d && !t.hit) {
        const dv = Math.abs(m.v - t.v);
        if (m.v > t.v) { m.v = Math.max(0, t.v - 2); t.v += dv * 0.4; } else { t.v = Math.max(0, m.v - 2); }
        t.hit = 1; R.shake = 0.6; S.crashes++; S.combo = 0; S.clean = 0; t.bobV -= 40 + dv * 4; R.sus.hv -= 30 + dv * 3;
        if (t.police) { caught(t); continue; }
        if (R.drift.on && R.drift.pts > 0) { say('DRIFT PERDIDO', G.COL.RED); R.drift.pts = 0; R.drift.combo = 1; }
        Snd.fx('golpe', 0.5); G.vib && G.vib(dv > 12 ? [70, 40, 50] : [40]);
        { const L = R.cfg; L.dmg = Math.min(1, (L.dmg || 0) + 0.03 + Math.min(0.12, dv / 110)); R.dmgHit = 1; } // v0.20: la chapa se abolla (se arregla en TALLER › REPARAR)
        if (dv > 6) { const U = Save.car().up, was = +U.mec || 0; U.mec = Math.round(Math.min(1, was + 0.02 + Math.min(0.1, dv / 120)) * 1000) / 1000; // v0.33: los golpes fuertes tocan el motor
          if (was < 0.3 && U.mec >= 0.3) setTimeout(() => R && say('MOTOR TOCADO', '#ffb347'), 600); }
        if (!Snd.fx('choque', Math.min(1, 0.45 + dv / 25), 0.9 + Math.random() * 0.2)) Snd.burst(700, 0.8, 0.5, 0.25); Snd.bang(Math.min(1.1, 0.3 + dv / 20), 0, 0.3);
        if (Math.random() < 0.5) setTimeout(() => Snd.fx('claxon', 0.45, 0.92 + Math.random() * 0.16, 0.3), 350);
        for (let i = 0; i < 14; i++) R.parts.push({ x: m.d - ml * 0.1, y: laneY(R.laneF) - 10, vx: (Math.random() - 0.3) * 6, vy: -40 - Math.random() * 60, a: 1, c: Math.random() < 0.5 ? '255,210,120' : '200,210,220', g: 1 });
        say(dv > 12 ? '¡CHOQUE!' : 'TOQUE', G.COL.RED);
        if (R.job && !R.job.done) jobHit();
      }
      // por los pelos: adelantas en el carril de al lado y a buena velocidad
      if (!t.passed && !t.police && m.d - ml > t.d) {
        t.passed = true;
        const gap = Math.abs(R.laneF - t.laneF);
        if (gap > 0.55 && gap < 1.45 && m.v - t.v > 7) {
          S.near++; G.Metas && G.Metas.ev('near'); S.combo = S.comboT > 0 ? S.combo + 1 : 1; S.comboT = 3; S.maxCombo = Math.max(S.maxCombo, S.combo);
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
    for (const p of R.parts) { p.vy += (p.dust ? 25 : 260) * dt; p.y += p.vy * dt; p.x += p.vx * dt; p.a -= dt * 1.1; if (p.mud && p.y > p.gy) { p.y = p.gy; p.vy = 0; p.vx = 0; p.a -= dt * 2; } } R.parts = R.parts.filter(p => p.a > 0); // v0.34: el barro se queda en el suelo
    R.shake = Math.max(0, R.shake - dt); R.flame = Math.max(0, R.flame - dt);
    R.pitch = m.pitch;
    Snd.engine('me', m.rpm, m.throttle, m.boost, true, 1);
    Snd.screech(m.spin ? 0.7 : R.drift.on ? 0.85 : input.brake && m.v > 8 ? 0.5 : 0);
    Snd.rain(Math.max(Scenes.get(R.map).rain || 0, R.storm.k));
  }
  // ---------- Realismo: suspensión, petardeo, cambio manual ----------
  function realism(dt) {
    const m = R.me, su = R.sus;
    // muelle vertical: baches según la velocidad, golpe al cambiar de carril y al meter marcha
    if (Math.random() < dt * (2 + m.v / 8)) su.hv += (Math.random() - 0.5) * (6 + m.v * 0.35);
    if (R.gearWas && R.gearWas !== m.gear) su.hv += R.gearWas < m.gear ? 10 : -6;
    R.gearWas = m.gear;
    su.hv += (-su.h * 150 - su.hv * 10) * dt; su.h += su.hv * dt; su.h = Math.max(-3, Math.min(3, su.h));
    su.roll *= Math.max(0, 1 - dt * 3.5);
    R.lever *= Math.max(0, 1 - dt * 6); R.hornT = Math.max(0, (R.hornT || 0) - dt); R.blip = Math.max(0, (R.blip || 0) - dt);
    // soltar el gas con el motor alto: petardeo
    if (R.gasWas && !input.gas && m.rpm > 5200 && !Cars.BODIES[R.cfg.body].stats.ev && !R.cfg.diesel && Math.random() < 0.55) { Snd.fx('petardeo', 0.35, 0.9 + Math.random() * 0.2); R.flame = 0.22; }
    R.gasWas = input.gas;
    if (R.manual) R.S.manKm += m.v * dt;
  }
  // ---------- Radares de velocidad ----------
  function radar(dt) {
    const m = R.me; R.radarFlash = Math.max(0, R.radarFlash - dt);
    if (m.d < R.nextRadar) return;
    const kmh = m.v * 3.6, at = R.nextRadar; R.nextRadar += RADAR_EVERY * (0.8 + Math.random() * 0.5);
    if (kmh < 160) return;
    R.radarFlash = 0.3; R.lastRadar = at; G.Metas && G.Metas.ev('radar'); R.S.photos++; R.S.radar = Math.max(R.S.radar, m.v);
    const bonus = Math.round((kmh - 150) * 4 / 10) * 10; R.S.money += bonus;
    Snd.fx('flash', 0.7); say('📸 ¡FOTO! ' + G.speed(m.v) + ' ' + G.unit() + ' · +' + bonus + ' €', '#ffffff');
    G.save.free.radar = Math.max(G.save.free.radar || 0, m.v);
    if (kmh > 240 && !R.police && !R.opts.story && !R.race && !R.job && Math.random() < 0.6) setTimeout(() => R && !R.ended && !R.police && chase(), 900);
  }
  // ---------- Persecución ----------
  function chase() {
    if (R.police) return;
    const cfg = Cars.randomCfg(); cfg.kit = 'serie'; cfg.paint = '#1c2530'; cfg.neon = 'no';
    const car = { cfg, lane: R.lane, laneF: R.lane, d: R.me.d - 70, v: R.me.v, ang: 0, hit: 0, passed: true, blink: 0, bob: 0, bobV: 0, police: true };
    R.traffic.push(car); R.police = { car, t: 0, sirT: 0, laneT: 0 };
    say('🚨 ¡LA POLICÍA TE SIGUE! ¡HUYE!', '#ff4058');
  }
  function police(dt) {
    const P = R.police; if (!P) return;
    const m = R.me, c = P.car, gap = m.d - c.d;
    P.t += dt; P.sirT -= dt; P.laneT -= dt;
    if (P.sirT <= 0) { Snd.fx('sirena', Math.max(0.1, 0.5 - Math.max(0, gap) / 500), 1, -0.5); P.sirT = 3.9; }
    const want = Math.min(88, m.v + Math.max(-6, Math.min(14, gap * 0.25))); // tope ~317 km/h: los coches muy rápidos se escapan
    c.v += Math.max(-12, Math.min(9, want - c.v)) * dt * 1.4;
    if (P.laneT <= 0) { P.laneT = 0.9; if (c.lane !== R.lane && !R.traffic.some(o => o !== c && o.lane === R.lane && Math.abs(o.d - c.d) < 10)) c.lane = R.lane; }
    if (gap > 260 || P.t > 35) { R.traffic = R.traffic.filter(o => o !== c); R.police = null; R.S.escapes++; G.Metas && G.Metas.ev('escape'); const b = 1500; R.S.money += b; Snd.cash(); say('¡ESCAPASTE! +' + b + ' €', G.COL.GREEN); }
  }
  function caught(c) {
    R.traffic = R.traffic.filter(o => o !== c); if (R.police && R.police.car === c) R.police = null;
    const fine = Math.min(Math.round(R.S.money), 800); R.S.money -= fine; R.me.v *= 0.5; say('🚔 ¡TE PILLARON! Multa −' + fine + ' €', G.COL.RED);
  }
  // ---------- Drift ----------
  function drift(dt) {
    const m = R.me, D = R.drift, ok = input.hb && m.v > 60 / 3.6 && !R.ended;
    D.gapT = Math.max(0, D.gapT - dt);
    if (ok && !D.on) { D.on = true; if (D.gapT <= 0) D.combo = 1; D.tick = 0; Snd.fx('derrape', 0.45, 0.95 + Math.random() * 0.1); }
    if (D.on && !ok) { // se suelta: se cobran los puntos
      D.on = false; const p = Math.round(D.pts);
      if (p > 100) { D.total += p; D.best = Math.max(D.best, p); R.S.money += Math.min(250, p * 0.05); /* v0.37: máx. 250 € por derrape */ G.Metas && G.Metas.ev('drift', p); say('DRIFT +' + p.toLocaleString('es') + (D.combo > 1 ? ' (x' + D.combo + ')' : ''), '#ff9a3c'); }
      D.pts = 0; D.gapT = 1.6;
    }
    if (D.on) {
      // v0.37: en recta con el freno de mano y el gas a fondo se ganaba sin parar. Ahora en recta casi no puntúa y el multiplicador solo sube cambiando de carril
      const sliding = Math.abs(R.lane - R.laneF) > 0.05; D.slideT = sliding ? 1.2 : Math.max(0, (D.slideT || 0) - dt);
      D.tick += dt; if (D.tick > 2 && D.combo < 6 && D.slideT > 0) { D.combo++; D.tick = 0; Snd.beep(600 + D.combo * 90, 0.05); }
      D.pts += m.v * dt * 6 * D.combo * (sliding ? 1.8 : D.slideT > 0 ? 1 : 0.12);
      // humo de las ruedas de atrás y marcas en el suelo
      const ml = lenM(R.cfg), y = laneY(R.laneF);
      D.smT = (D.smT || 0) + dt; // v0.33: el humo va a más cuanto más dura el derrape
      if (Math.random() < dt * (12 + 34 * Math.min(1, D.smT / 1.2))) R.smk.push({ d: m.d - ml * 0.8, y: y - 3, r: 3 + Math.random() * 3, a: 0.4 + 0.25 * Math.min(1, D.smT / 1.2), vy: -6 - Math.random() * 8, vd: m.v * 0.55, t: 0, life: 2 + Math.random() * 1.2 });
      const last = R.skid[R.skid.length - 1];
      if (last && last.open && Math.abs(last.y - y) < 3) last.d1 = m.d - ml * 0.8; else { if (last) last.open = false; R.skid.push({ d0: m.d - ml * 0.8, d1: m.d - ml * 0.8, y, open: true }); }
    } else { D.smT = 0; if (R.skid.length) R.skid[R.skid.length - 1].open = false; }
    const tgt = D.on ? 0.06 * (R.lane - R.laneF >= 0 ? 1 : -1) : 0; D.angV += ((tgt - D.ang) * 70 - D.angV * 9) * dt; D.ang += D.angV * dt;
    // v0.33: el humo se queda en el aire: el aire lo frena, sube, se expande cada vez más despacio y se diluye poco a poco
    for (const p of R.smk) { const dr = Math.exp(-dt / 0.6); p.t += dt; p.vd *= dr; p.vy = p.vy * dr - 4 * dt; p.d += p.vd * dt; p.y += p.vy * dt; p.r += dt * 22 / (1 + p.t * 1.5); } R.smk = R.smk.filter(p => p.t < p.life);
    R.skid = R.skid.filter(k => k.d1 > m.d - 80).slice(-40);
  }
  // ---------- Coleccionables ----------
  function colec() {
    const m = R.me, got = colecGot(R.map);
    for (const t of R.colec) {
      if (got & (1 << t.i)) continue;
      if (Math.abs(m.d - lenM(R.cfg) * 0.5 - t.d) < 1.6 && Math.abs(R.laneF - t.lane) < 0.5) {
        G.save.colec = G.save.colec || {}; G.save.colec[R.map] = got | (1 << t.i);
        const n = R.colec.filter(x => G.save.colec[R.map] & (1 << x.i)).length;
        Save.gemsEarn(1); R.gemsWon++; Snd.gem(); G.Metas && G.Metas.ev('colec');
        say('⭐ COLECCIONABLE ' + n + '/10 · +1 diamante', '#ffd36b');
        if (n === 10) { Save.gemsEarn(10); R.gemsWon += 10; G.save.unlocks['plate_mapa_' + R.map] = 1; setTimeout(() => R && say('¡MAPA COMPLETO! +10 diamantes', '#ffd36b'), 1200); }
        Save.write(); return;
      }
    }
  }
  // ---------- Hora del día y tormentas ----------
  function weather(dt) {
    if (!NIGHT_MAPS[R.map]) R.tod = Math.min(1, R.tod + dt / 260); // atardece y se hace de noche poco a poco
    const W2 = R.storm; W2.next -= dt;
    if (W2.next <= 0) { W2.on = W2.on ? 0 : 1; W2.next = W2.on ? 40 + Math.random() * 30 : 80 + Math.random() * 90; if (W2.on) say('Se acerca una tormenta…', '#9fc4ff'); }
    W2.k += ((W2.on ? 1 : 0) - W2.k) * Math.min(1, dt * 0.25);
    W2.flash = Math.max(0, W2.flash - dt * 3);
    if (W2.k > 0.6 && Math.random() < dt * 0.08) { W2.flash = 1; W2.bolt = Math.random(); setTimeout(() => Snd.fx('trueno', 0.5 + Math.random() * 0.3, 0.9 + Math.random() * 0.2), 300 + Math.random() * 1500); }
  }
  // ---------- Carrera entre el tráfico ----------
  function aiStep(o, dt) { // el rival cambia solo de marcha y esquiva el tráfico
    const r = o.m; r.throttle = !o.brake;
    if (r.shifting <= 0) { if (r.rpm >= Math.min(r.car.shiftLo + 150, r.car.redline - 20) && r.gear < r.car.gears.length) Phys.shiftUp(r); else if (r.rpm < 2600 && r.gear > 1) Phys.shiftDown(r); }
    Phys.step(r, dt);
    o.laneF += (o.lane - o.laneF) * Math.min(1, dt * 4); o.ang += r.v * dt / 0.32;
  }
  function raceTick(dt) {
    const Rc = R.race, o = Rc.rv, r = o.m; o.think -= dt; o.brake = false;
    const ahead = R.traffic.filter(t => t.lane === o.lane && t.d > r.d && t.d - r.d < 38 && t.v < r.v - 1).sort((a, b) => a.d - b.d)[0];
    if (ahead && o.think <= 0) {
      o.think = 0.35; const free = [o.lane - 1, o.lane + 1].filter(l => l >= 0 && l <= 3 && !R.traffic.some(t => t.lane === l && t.d > r.d - 10 && t.d < r.d + 30));
      if (free.length) o.lane = free[Math.random() * free.length | 0];
    }
    if (ahead && ahead.lane === o.lane && ahead.d - r.d < 9) { o.brake = true; r.v = Math.min(r.v, ahead.v + 0.5); }
    if (!Rc.done && (R.me.d >= Rc.fin || r.d >= Rc.fin)) {
      const win = R.me.d >= Rc.fin && R.me.d - Rc.fin >= r.d - Rc.fin;
      Rc.done = { win, gap: Math.abs(R.me.d - r.d) / Math.max(5, R.me.v) }; say(win ? '¡GANASTE!' : 'TE HA GANADO ' + Rc.o.name.toUpperCase(), win ? G.COL.GREEN : G.COL.RED);
      if (win) { Snd.cash(); setTimeout(() => Snd.fx('publico', 0.6), 200); }
      setTimeout(() => R && end(), 1600);
    }
  }
  // ---------- Gasolina, gasolineras y aparcar (v0.26) ----------
  // Una gasolinera cada 1.600 m en la acera de enfrente. Gastas más con el pie a fondo, a altas vueltas, con nitro y con motores
  // grandes. Sin gasolina el coche se para: grúa (300 €) o andando… Los eléctricos cargan en el mismo sitio. Solo en libre y trabajos.
  const ST_EVERY = 1600, ST_FIRST = 700, TANK = 50;
  const stationAt = d => { const n = Math.round((d - ST_FIRST) / ST_EVERY); return n < 0 ? null : ST_FIRST + n * ST_EVERY; };
  const nearStation = d => { const s = stationAt(d); return s !== null && Math.abs(d - s) < 16; };
  const isEV = () => !!Cars.BODIES[R.cfg.body].stats.ev;
  const fuelName = () => isEV() ? 'batería' : R.cfg.diesel ? 'gasóleo' : 'gasolina';
  const PRICE_L = () => G.vip && G.vip() ? 0 : isEV() ? 0.9 : R.cfg.diesel ? 2.3 : 2.5; // v0.38: VIP, gratis
  // v0.27: camino de tierra: polvo detrás de las ruedas y barro que se va pegando (se lava en la gasolinera)
  function dirtTick(dt) {
    const SC = Scenes.get(R.map); if (!SC.dirt) return; const m = R.me, wet = SC.road === 'barro';
    R.cfg.mud = Math.min(1, (R.cfg.mud || 0) + m.v * dt * (wet ? 0.0009 : 0.00035));
    if (wet) { // v0.34: barro mojado: la rueda trasera lanza pegotes hacia atrás (más al acelerar y si patina); casi sin polvo
      const k = (m.throttle ? 1 : 0.25) * Math.min(1, m.v / 12) + (m.spin ? 1.2 : 0);
      if (m.v > 1.5 && Math.random() < dt * 40 * k) { const x = m.d - lenM(R.cfg) * 0.8; const gy = laneY(R.laneF); R.parts.push({ x, y: gy - 3, gy: gy + 2, vx: m.v * (0.55 + Math.random() * 0.25) - 2 - Math.random() * 4 - (m.spin ? 4 : 0), vy: -60 - Math.random() * 110, a: 1, c: Math.random() < 0.5 ? '122,88,52' : Math.random() < 0.5 ? '84,58,32' : '150,118,82', mud: 1, s: 3.5 + Math.random() * 3.5 }); }
      if (m.v > 8 && Math.random() < dt * 3) R.parts.push({ x: m.d - lenM(R.cfg) * 0.85, y: laneY(R.laneF) - 4, vx: -2, vy: -10, a: 0.3, c: '150,120,90', g: 0.15, dust: 1 });
      R.gravT = (R.gravT || 0) - dt; if (m.v > 4 && R.gravT <= 0) { Snd.fx('lluvia', Math.min(0.4, 0.1 + m.v * 0.01), 0.7); R.gravT = 3.2; }
      return;
    }
    R.gravT = (R.gravT || 0) - dt; if (m.v > 4 && R.gravT <= 0) { Snd.fx('grava', Math.min(0.55, 0.15 + m.v * 0.012), 0.85 + Math.min(0.4, m.v * 0.006)); R.gravT = 3.6; } // v0.28: ruido de grava
    if (m.v > 6 && Math.random() < dt * (6 + m.v * 0.4)) R.parts.push({ x: m.d - lenM(R.cfg) * 0.85, y: laneY(R.laneF) - 4, vx: -2 - Math.random() * 3, vy: -14 - Math.random() * 18, a: 0.55, c: Math.random() < 0.5 ? '176,140,98' : '140,108,72', g: 0.15, dust: 1 });
  }
  function fuelInit() {
    R.fuelOn = !R.race && !R.opts.story && !R.opts.drift;
    const own = Save.car(); R.fuel = typeof own.fuel === 'number' ? Math.max(0, Math.min(1, own.fuel)) : 1;
    R.burn = 0.75 + Cars.power(G.save.cur, own.up) / 650; R.fuelWarn = R.fuel < 0.2;
  }
  function fuelTick(dt) {
    if (R.fuel === undefined) fuelInit();
    if (!R.fuelOn || R.ended) return;
    const m = R.me, rf = Math.min(1, m.rpm / (m.car.limiter || 7000));
    R.fuel = Math.max(0, R.fuel - dt * R.burn * (0.0005 + (m.throttle ? 0.001 + 0.0042 * rf : 0) + (m.nos > 0 ? 0.004 : 0)));
    if (R.fuel < 0.18 && !R.fuelWarn) { R.fuelWarn = true; const st = stationAt(m.d + ST_EVERY / 2); say('⛽ RESERVA · gasolinera a ' + Math.max(0, Math.round((st > m.d ? st : st + ST_EVERY) - m.d)) + ' m', G.COL.GOLD); Snd.beep(520, 0.15); }
    if (R.fuel <= 0 && !R.fuelOut) { R.fuelOut = true; say(isEV() ? '🔋 ¡SIN BATERÍA!' : '⛽ ¡SIN ' + fuelName().toUpperCase() + '!', G.COL.RED); }
    if (R.fuel > 0) R.fuelOut = false;
    if (R.fuel > 0.25) R.fuelWarn = false;
    R.fuelSave = (R.fuelSave || 0) + dt; if (R.fuelSave > 5) { R.fuelSave = 0; Save.car().fuel = Math.round(R.fuel * 1000) / 1000; }
  }
  function refuel(liters) {
    const want = Math.min(liters, (1 - R.fuel) * TANK), cost = PRICE_L() ? Math.max(1, Math.round(want * PRICE_L())) : 0;
    if (want < 0.5) { G.toast('El depósito ya está lleno'); return; }
    if (cost && !Save.spend(cost)) { G.toast('Te falta dinero'); return; }
    R.fuel = Math.min(1, R.fuel + want / TANK); Save.car().fuel = R.fuel; Save.write(); R.fuelOut = false; Snd.fx('surtidor', 0.7);
    Snd.fx('monedas', 0.5); say((isEV() ? '🔋 Cargado: ' : '⛽ Repostado: ') + want.toFixed(1).replace('.', ',') + (isEV() ? ' kWh' : ' L') + ' · ' + G.money(cost), G.COL.GREEN);
  }
  function stations(c, cam, sx, Wz) {
    const s0 = stationAt(cam - 40), list = [s0, s0 + ST_EVERY].filter(v => v !== null);
    for (const d of list) {
      const x = sx(d); if (x < -200 || x > Wz + 200) continue;
      // suelo, marquesina y surtidores (en la acera de enfrente, que se ve más pequeña)
      c.fillStyle = 'rgba(60,66,76,.9)'; c.fillRect(x - 130, 160, 260, 48);
      c.fillStyle = '#2a2f38'; c.fillRect(x - 92, 146, 4, 48); c.fillRect(x + 88, 146, 4, 48);
      const rg = c.createLinearGradient(0, 128, 0, 146); rg.addColorStop(0, '#f4f4f4'); rg.addColorStop(1, '#b8c0ca'); c.fillStyle = rg; c.fillRect(x - 110, 130, 220, 14);
      c.fillStyle = '#ff7a2f'; c.fillRect(x - 110, 142, 220, 4);
      c.fillStyle = 'rgba(255,240,200,.45)'; c.fillRect(x - 100, 146, 200, 2);
      G.text('⛽ ZONA AZUL · GASOLINERA', x, 140, 9, '#1b1e23', 'center', 900);
      for (const px of [-50, 0, 50]) { c.fillStyle = '#d9dde3'; G.rr(x + px - 6, 168, 12, 24, 2); c.fill(); c.fillStyle = '#1f5fd1'; c.fillRect(x + px - 4, 172, 8, 6); c.fillStyle = '#ff7a2f'; c.fillRect(x + px - 6, 186, 12, 3); }
      // poste de precios
      c.fillStyle = '#3a4350'; c.fillRect(x + 142, 150, 4, 44); G.rr(x + 124, 124, 40, 28, 4); c.fillStyle = '#0b1219'; c.fill(); c.strokeStyle = '#ff7a2f'; c.lineWidth = 1.5; c.stroke();
      G.text('G95 2,50', x + 144, 135, 7, '#ffd36b', 'center', 800); G.text('DSL 2,30', x + 144, 146, 7, '#7fe8ff', 'center', 800);
      // luz de la marquesina por la noche
      if (R.tod > 0.6 || NIGHT_MAPS[R.map]) { c.fillStyle = 'rgba(255,245,210,.12)'; c.beginPath(); c.moveTo(x - 100, 148); c.lineTo(x + 100, 148); c.lineTo(x + 130, 208); c.lineTo(x - 130, 208); c.fill(); }
    }
  }
  // plaza libre más cercana cuando vas despacio por el carril de arriba
  function freeBay() {
    const m = R.me; if (R.lane !== 0 || Math.abs(R.laneF) > 0.15 || m.v > 6 || R.ended || nearStation(m.d)) return null;
    const len = lenM(R.cfg) * PARK_SC, k0 = Math.floor(m.d / BAY);
    let best = null;
    for (let k = k0 - 2; k <= k0 + 2; k++) { if (isEntry(k) || parkedAt(k)) continue; const dT = k * BAY + (BAY - len) / 2 + len; if (!best || Math.abs(dT - m.d) < Math.abs(best.dT - m.d)) best = { k, dT }; }
    return best && Math.abs(best.dT - m.d) < BAY * 1.6 ? best : null;
  }
  function bayHint(c, sx) {
    if (R.park) return; const b = freeBay(); if (!b) return;
    const off = Math.abs(b.dT - R.me.d), ok = off < 0.35, x = sx(b.k * BAY), w = BAY * PPM;
    c.strokeStyle = ok ? '#4dff9a' : '#ffd36b'; c.lineWidth = 2; c.setLineDash([4, 3]); c.strokeRect(x + 2, 190, w - 4, 18); c.setLineDash([]);
  }
  function parkTick(dt) {
    const P = R.park; P.t += dt;
    if (P.out) { if (P.t > 1.1) { R.park = null; say('¡A rodar!', G.COL.GREEN); } else { const k = 1 - Math.min(1, P.t / 1.1); P.t2 = k; } return; }
    if (P.t < 1.1) R.me.d = P.d0 + (P.dT - P.d0) * Math.min(1, P.t / 1.1);
    else if (!P.done) {
      P.done = true; const q = P.off < 0.35 ? 2 : P.off < 0.9 ? 1 : 0, txt = ['APARCADO (un poco torcido)', 'BIEN APARCADO', '¡APARCADO PERFECTO!'][q];
      // v0.37: antes se cobraba cada vez (salir y volver a aparcar en la misma plaza = dinero infinito). Ahora solo cobras si has
      // recorrido 500 m desde la última vez que cobraste, en una plaza nueva, y cada vez algo menos (máx. 6 por partida)
      const A = R.parkPay || (R.parkPay = { n: 0, d: -1e9, bays: {} }), far = R.me.d - A.d;
      if (A.bays[P.k] || A.n >= 6 || far < 500) {
        say(txt + (A.n >= 6 ? ' · ya no pagan más hoy' : ' · sin premio: cobra otra vez en ' + Math.max(0, Math.ceil((500 - far) / 10) * 10) + ' m'), G.COL.MUTED);
      } else {
        const pay = Math.round([60, 160, 320][q] * Math.pow(0.8, A.n) / 10) * 10; A.n++; A.d = R.me.d; A.bays[P.k] = 1;
        R.S.money += pay; Snd.fx('frenazo', 0.25); if (q === 2) Snd.cash();
        say(txt + ' +' + pay + ' €', [G.COL.GOLD, G.COL.GREEN, '#4dff9a'][q]);
        G.Metas && G.Metas.ev('aparcar');
      }
    }
  }
  function fuelHud(c) {
    if (R.fuel === undefined || !R.fuelOn) return;
    const x = 226, y = 126, w = 188, low = R.fuel < 0.18, blink = low && (R.clock * 3 | 0) % 2;
    G.rr(x - 4, y - 2, w + 8, 16, 7); c.fillStyle = 'rgba(6,10,16,.78)'; c.fill();
    G.text(isEV() ? '🔋' : '⛽', x + 6, y + 10, 10, blink ? G.COL.RED : '#ffffff', 'center', 900);
    c.fillStyle = '#1a2430'; G.rr(x + 16, y + 3, 90, 7, 3); c.fill(); c.fillStyle = low ? '#ff4058' : R.fuel < 0.4 ? '#ffd36b' : '#4dff9a'; G.rr(x + 16, y + 3, 90 * R.fuel, 7, 3); c.fill();
    const st = stationAt(R.me.d + 20), next = st !== null && st >= R.me.d - 16 ? st : (st || ST_FIRST) + ST_EVERY;
    G.text('Gasolinera ' + (Math.abs(next - R.me.d) < 16 ? 'AQUÍ' : Math.round(next - R.me.d) + ' m'), x + w, y + 10, 8.5, Math.abs(next - R.me.d) < 120 ? G.COL.GOLD : G.COL.MUTED, 'right', 800);
  }
  function parkHud(c) {
    if (R.ended) return; const m = R.me;
    if (R.park) {
      if (R.park.done && !R.park.out) G.button(W / 2 - 90, 250, 180, 30, 'SALIR DEL SITIO', 'primary', () => { R.park.out = true; R.park.t = 0; Snd.fx('arranque', 0.4); }, 13);
      return;
    }
    if (R.fuelOn && nearStation(m.d) && m.v < 2.5 && R.lane === 0) { // repostar
      G.panel(W / 2 - 160, 232, 320, 84, 0.95);
      G.text((isEV() ? '🔋 Cargador · ' : '⛽ Surtidor · ') + fuelName() + ' ' + PRICE_L().toFixed(2).replace('.', ',') + (isEV() ? ' €/kWh' : ' €/L'), W / 2, 252, 11, '#ffffff', 'center', 800);
      const full = Math.max(0, Math.round((1 - R.fuel) * TANK * PRICE_L()));
      G.button(W / 2 - 150, 266, 100, 38, 'LLENAR · ' + G.money(full), full > 0 ? 'primary' : 'off', () => refuel(TANK), 11);
      G.button(W / 2 - 46, 266, 92, 38, (isEV() ? '+10 kWh' : '+10 L') + ' · ' + G.money(Math.round(10 * PRICE_L())), 'ghost', () => refuel(10), 11);
      G.button(W / 2 + 50, 266, 100, 38, G.vip && G.vip() ? '🧽 LAVAR · GRATIS' : '🧽 LAVAR · 40 €', (R.cfg.mud || 0) > 0.05 ? 'green' : 'off', () => { if ((R.cfg.mud || 0) <= 0.05) return; if (Save.spend(G.vip && G.vip() ? 0 : 40)) { R.cfg.mud = 0; Save.write(); Snd.fx('lavado', 0.7) || Snd.fx('lluvia', 0.4); say('🧽 ¡Como nuevo!', G.COL.GREEN); } else G.toast('Te falta dinero'); }, 11);
      return;
    }
    if (R.fuelOn && R.fuel <= 0 && m.v < 1) { G.button(W / 2 - 110, 250, 220, 34, '🚚 LLAMAR A LA GRÚA · 300 €', G.save.money >= 300 ? 'primary' : 'off', () => { if (Save.spend(300)) { R.fuel = 0.2; R.fuelOut = false; Save.car().fuel = R.fuel; say('La grúa te deja 10 L para llegar a la gasolinera', G.COL.GREEN); } }, 12); return; }
    const b = freeBay();
    if (b && m.v < 2) G.button(W / 2 - 80, 250, 160, 30, '🅿 APARCAR AQUÍ', Math.abs(b.dT - m.d) < 0.35 ? 'green' : 'ghost', () => { Snd.fx('aparcar', 0.5); R.park = { t: 0, d0: m.d, dT: b.dT, off: Math.abs(b.dT - m.d), k: b.k }; m.v = 0; input.gas = false; }, 13);
    else if (R.lane === 0 && m.v < 8 && !nearStation(m.d)) G.text('🅿 Avanza despacio hasta una plaza libre (se marca en amarillo)', W / 2, 250, 10, '#ffffff', 'center', 700, true);
  }
  // ---------- Trabajos (v0.24) ----------
  function jobHit() {
    const J = R.job, k = J.j.k;
    if (k === 'traslado') { J.pay = 0; J.done = { ok: false, why: 'Le has dado un golpe al coche del cliente' }; say('¡EL CLIENTE NO PAGA!', G.COL.RED); setTimeout(() => R && end(), 1400); }
    else { J.pay = Math.round(J.pay * (k === 'taxi' ? 0.8 : 0.85) / 10) * 10; say((k === 'taxi' ? '😠 PASAJERO ENFADADO' : '📦 PAQUETE ABOLLADO') + ' · ' + G.money(J.pay), G.COL.RED); }
  }
  function jobTick(dt) {
    const J = R.job, m = R.me; if (J.done) return;
    J.left -= dt; J.warnT -= dt;
    if (J.j.k === 'taxi' && m.v > 38.9 && J.warnT <= 0) { J.warnT = 2.5; J.pay = Math.max(0, Math.round(J.pay * 0.92 / 10) * 10); say('😨 ¡MÁS DESPACIO! · ' + G.money(J.pay), G.COL.RED); }
    if (m.d >= J.fin) { J.done = { ok: J.pay > 0, why: '' }; say('✓ ENTREGADO · +' + G.money(J.pay), G.COL.GREEN); Snd.cash(); setTimeout(() => R && end(), 1400); }
    else if (J.left <= 0) { J.left = 0; J.pay = 0; J.done = { ok: false, why: 'Se acabó el tiempo' }; say('⏱ ¡TIEMPO!', G.COL.RED); setTimeout(() => R && end(), 1400); }
  }
  function jobHud(c) {
    const J = R.job, x = 470, y = 44, w = 160, k = Math.max(0, Math.min(1, 1 - (J.fin - R.me.d) / J.j.dist)), low = J.left < 15;
    G.rr(x - 6, y - 10, w + 12, 52, 8); c.fillStyle = 'rgba(6,10,16,.78)'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = J.j.col; c.stroke();
    G.text(J.j.icon + ' ' + J.j.n, x, y + 2, 9.5, J.j.col, 'left', 900);
    G.text('⏱ ' + Math.ceil(J.left) + ' s', x + w, y + 2, 11, low && (R.clock * 3 | 0) % 2 ? G.COL.RED : '#ffffff', 'right', 900);
    c.fillStyle = '#1a2430'; G.rr(x, y + 10, w, 6, 3); c.fill(); c.fillStyle = J.j.col; G.rr(x, y + 10, w * k, 6, 3); c.fill();
    G.text('Faltan ' + Math.max(0, Math.round(J.fin - R.me.d)) + ' m', x, y + 30, 9.5, '#ffffff', 'left', 800);
    G.text('Cobras ' + G.money(J.pay), x + w, y + 30, 9.5, J.pay ? G.COL.GOLD : G.COL.RED, 'right', 900);
  }
  function end() {
    if (!R || R.ended) return;
    R.ended = true; input.gas = input.brake = false; R.police = null;
    if (R.fuel !== undefined && R.fuelOn) { Save.car().fuel = Math.round(R.fuel * 1000) / 1000; } // v0.26
    const S = R.S, km = S.dist / 1000, money = Math.round(S.money * (G.vip && G.vip() ? 2 : 1) / 10) * 10; /* v0.38: VIP ×2 */
    G.save.free.best = Math.max(G.save.free.best || 0, S.top); G.save.free.km = (G.save.free.km || 0) + km;
    const gems = Math.floor(km / 3); if (gems) { Save.gemsEarn(gems); R.gemsWon += gems; }
    if (R.race && R.race.done) { const w = R.race.done.win; R.final = { money: money + (w ? R.race.o.money : 500), km, gems: R.gemsWon + (w ? R.race.o.gems : 0), race: R.race.done };
      Save.earn(w ? R.race.o.money : 500); if (w) { Save.gemsEarn(R.race.o.gems); G.Metas && G.Metas.ev('trafico'); } }
    else if (R.job) { const J = R.job, ok = !!(J.done && J.done.ok); if (!J.done) J.done = { ok: false, why: 'Lo has dejado a medias' };
      R.final = { money: money + (ok ? J.pay : 0), km, gems: R.gemsWon, job: J.done }; if (ok) { Save.earn(J.pay); G.Vida && G.Vida.jobDone(J.j.k); } }
    else R.final = { money, km, gems: R.gemsWon };
    if (G.Metas) { G.Metas.ev('km', km); G.Metas.ev('km_' + R.map, km); } // v0.29: km por mapa (coches secretos)
    Save.earn(money);
  }
  // ---------- Dibujo ----------
  function draw() {
    if (!R) return;
    if (!R.sus) Object.assign(R, { sus: { h: 0, hv: 0, roll: 0 }, blip: 0, lever: 0, radarFlash: 0, nextRadar: 1e12 });
    if (!R.drift) Object.assign(R, { drift: { on: false, pts: 0, combo: 1, ang: 0, total: 0 }, smk: [], skid: [], colec: [], tod: 0, storm: { k: 0, flash: 0 } }); // vistas cargadas desde fuera (G.setLibreView)
    const c = G.ctx, m = R.me, z = R.z, cam = m.d, X0 = 370 / z, Wz = W / z;
    const sx = d => X0 + (d - cam) * PPM;
    c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip();
    if (R.shake > 0) c.translate((Math.random() - 0.5) * R.shake * 8, (Math.random() - 0.5) * R.shake * 8);
    c.translate(0, H); c.scale(z, z); c.translate(0, -H);
    const L = { W: Wz, top: H - H / z, horizon: 146, roadTop: 178, laneY: 9999, curbY: 344, bottom: H };
    Scenes.draw(c, R.map, cam, PPM, R.clock, L);
    // rayas de los carriles
    const off = ((cam * PPM) % 60 + 60) % 60; c.fillStyle = 'rgba(235,240,245,.55)';
    // v0.34: en los caminos de tierra no hay rayas (antes salían con el último color usado)
    if (!Scenes.get(R.map).dirt) for (let i = 0; i < 3; i++) { const y = (LANES[i] + LANES[i + 1]) / 2 + 2; for (let x = -off; x < Wz; x += 60) c.fillRect(x, y, 30 * (0.7 + i * 0.1), 1.5 + i * 0.4); }
    Scenes.poles(c, R.map, cam, PPM, sx, L);
    Scenes.puddles(c, R.map, cam, PPM, sx, { me: LANES[3], rv: LANES[1] }, R.clock);
    // aparcamiento (acera de enfrente): banda, plazas, parquímetros, señales y coches en su plaza
    parking(c, cam, sx, X0, Wz);
    stations(c, cam, sx, Wz); bayHint(c, sx);
    // radar de velocidad junto a la acera de enfrente
    // anochecer y tormenta: se oscurece el fondo (los coches y sus faros quedan por encima)
    const night = NIGHT_MAPS[R.map] ? 0 : Math.max(0, Math.min(1, (R.tod - 0.5) / 0.45)), dark = night * 0.5 + R.storm.k * 0.28;
    if (dark > 0.01) { c.fillStyle = `rgba(8,12,34,${dark})`; c.fillRect(0, L.top, Wz, H - L.top); }
    // marcas de derrape, coleccionables y meta
    c.strokeStyle = 'rgba(12,12,14,.55)'; c.lineWidth = 2; for (const k of R.skid) { c.beginPath(); c.moveTo(sx(k.d0), k.y); c.lineTo(sx(k.d1), k.y); c.stroke(); }
    const gotC = colecGot(R.map); for (const t of R.colec) { if (gotC & (1 << t.i)) continue; const x = sx(t.d); if (x > -30 && x < Wz + 30) star(c, x, laneY(t.lane) - 26 * laneS(t.lane) * 2, laneS(t.lane)); }
    if (R.race) finishLine(c, sx(R.race.fin), Wz);
    if (R.job) finishLine(c, sx(R.job.fin), Wz);
    for (const rd of [R.lastRadar, R.nextRadar]) { if (rd === undefined) continue; const x = sx(rd); if (x < -40 || x > Wz + 40) continue; radarPole(c, x, rd === R.lastRadar ? R.radarFlash : 0); }
    // de atrás hacia delante: tráfico y tú
    const list = R.traffic.map(t => ({ t, f: t.laneF })).concat([{ me: true, f: R.laneF }], R.race ? [{ rv: R.race.rv, f: R.race.rv.laneF }] : []).sort((a, b) => a.f - b.f);
    const S0 = Scenes.get(R.map);
    for (const e of list) {
      if (e.me) {
        const pk = R.park ? (R.park.out ? 1 - Math.min(1, R.park.t / 1.1) : Math.min(1, R.park.t / 1.1)) : 0, ez = pk * pk * (3 - 2 * pk);
        const y = laneY(R.laneF) + (PARK_Y - laneY(R.laneF)) * ez + R.sus.h * 0.6 * (1 - ez), P = CP * (laneS(R.laneF) + (PARK_SC - laneS(R.laneF)) * ez), pitch = m.pitch + R.sus.h * 0.003 + R.blip * 0.03 + R.drift.ang;
        if (S0.wet) { c.save(); c.beginPath(); c.rect(0, y, Wz, 26); c.clip(); c.globalAlpha = 0.25; c.translate(0, 2 * y + 2); c.scale(1, -1); Cars.draw(c, R.cfg, X0, y, P, m.d / 0.32, { pitch }); c.restore(); }
        Cars.draw(c, R.cfg, X0, y, P, m.d / 0.32, { beam: true, brake: input.brake, pitch, nos: m.nos > 0, fire: R.flame > 0, fireF: 1 - R.flame / 0.18, fireK: 1 });
        if (R.haz && (R.clock * 2.5 | 0) % 2) blinkers(c, R.cfg, X0, y, P, 0);
        const ex = Cars.exhaustAt(R.cfg, X0, y, P), density = Cars.smokeStrength(R.cfg, Save.car().up, m.throttle && m.rpm > 1600 && !R.ended, m.boost);
        Cars.drawExhaustSmoke(c, ex.x, ex.y, P, R.clock, m.v, density, ex.angle, 'free:me', R.cfg.smokeCol, PPM * P / CP);
        if (+Save.car().up.mec >= 0.6) Cars.drawSteam(c, R.cfg, X0, y, P, m.v, +Save.car().up.mec, 'steam:free', PPM * P / CP);
      } else if (e.rv) { // rival de la carrera entre el tráfico
        const o = e.rv, x = sx(o.m.d); if (x < -200 || x > Wz + 200) continue;
        const ty = laneY(o.laneF), tP = CP * laneS(o.laneF);
        Cars.draw(c, o.cfg, x, ty, tP, o.ang, { beam: true, brake: o.brake, pitch: o.m.pitch });
        const top = Cars.roofAt(o.cfg, ty, tP) - 8; G.rr(x - Cars.BODIES[o.cfg.body].L * Cars.K * tP / 2 - 26, top - 12, 52, 14, 6); c.fillStyle = 'rgba(255,64,88,.85)'; c.fill();
        G.text(R.race.o.name, x - Cars.BODIES[o.cfg.body].L * Cars.K * tP / 2, top - 2, 9, '#ffffff', 'center', 900);
      } else {
        const t = e.t, x = sx(t.d); if (x < -200 || x > Wz + 200) continue;
        const ty = laneY(t.laneF) + t.bob, tP = CP * laneS(t.laneF);
        Cars.draw(c, t.cfg, x, ty, tP, t.ang, { beam: true, brake: t.hit > 0 || (t.police && t.v < R.me.v - 4), shake: t.hit > 0.7 ? 1 : 0, pitch: t.bob * 0.004 });
        if (t.blink > 0 && (R.clock * 3 | 0) % 2) blinkers(c, t.cfg, x, ty, tP, Math.sign(t.lane - t.laneF));
        if (t.police) lightbar(c, t.cfg, x, ty, tP);
      }
    }
    for (const p of R.parts) { c.fillStyle = `rgba(${p.c},${p.a})`; if (p.dust) { const r = 3 + (0.55 - p.a) * 14; c.beginPath(); c.arc(sx(p.x), p.y, r, 0, 7); c.fill(); } else if (p.mud) c.fillRect(sx(p.x), p.y, p.s, p.s * 0.75); else c.fillRect(sx(p.x), p.y, 2.5, 2.5); }
    for (const p of R.smk) { const k = p.t / p.life, f = Math.min(1, p.t / 0.15), al = p.a * 0.7 * f * f * (3 - 2 * f) * Math.pow(1 - k, 1.4); if (al < 0.01) continue; c.fillStyle = `rgba(225,228,235,${al})`; c.beginPath(); c.arc(sx(p.d), p.y, p.r, 0, 7); c.fill(); }
    if (m.nos > 0 || m.v > 50) { c.fillStyle = m.nos > 0 ? 'rgba(160,230,255,.45)' : 'rgba(255,255,255,.14)'; for (let i = 0; i < 12; i++) { const y = 60 + ((i * 71 + R.clock * 900) % 270), x = (Wz - ((R.clock * 2400 + i * 137) % (Wz + 160))); c.fillRect(x, y, 60 + i * 5, 1.5); } }
    Scenes.rain(c, R.map, R.clock, L, m.v);
    if (R.storm.k > 0.05) { // lluvia de la tormenta
      const n = Math.round(150 * R.storm.k), sl = 4 + Math.min(14, m.v * 0.35); c.strokeStyle = 'rgba(190,210,235,.38)'; c.lineWidth = 1; c.beginPath();
      for (let i = 0; i < n; i++) { const y = L.top + ((i * 131 + R.clock * 900) % (H - L.top)), x = ((i * 73 - R.clock * (80 + m.v * 30)) % Wz + Wz) % Wz; c.moveTo(x, y); c.lineTo(x - sl, y + 12); }
      c.stroke();
    }
    c.restore();
    if (R.storm.flash > 0) { c.fillStyle = `rgba(215,228,255,${R.storm.flash * 0.45})`; c.fillRect(0, 0, W, H); if (R.storm.flash > 0.7) { c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2; c.beginPath(); let x = 80 + R.storm.bolt * 480, y = 0; c.moveTo(x, y); while (y < 150) { x += (Math.random() - 0.5) * 30; y += 12 + Math.random() * 14; c.lineTo(x, y); } c.stroke(); } }
    if (R.radarFlash > 0) { c.fillStyle = `rgba(255,255,255,${R.radarFlash * 1.6})`; c.fillRect(0, 0, W, H); }
    if (R.police) { const k = (R.clock * 4 | 0) % 2, g = c.createLinearGradient(k ? 0 : W, 0, k ? 90 : W - 90, 0); g.addColorStop(0, k ? 'rgba(255,40,70,.28)' : 'rgba(40,110,255,.28)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    laneRadar(c); warnDraw(c);
    hud();
    if (R.ended) summary();
  }
  // v0.21: aviso de coche delante en tu carril (tiempo hasta alcanzarlo) y carril libre recomendado
  function threat(dt) {
    const m = R.me; let best = null;
    for (const t of R.traffic) {
      if (t.police || t.lane !== R.lane) continue;
      const gap = t.d - lenM(t.cfg) - m.d, cl = m.v - t.v; if (gap < -1 || gap > 160) continue;
      const ttc = cl > 0.5 ? Math.max(0, gap) / cl : 99; if (!best || ttc < best.ttc) best = { t, gap, ttc };
    }
    if (!best || best.ttc > 3.2) { R.warn = null; return; }
    const reach = m.d + Math.max(25, (m.v - best.t.v) * 3), free = [];
    for (const l of [R.lane - 1, R.lane + 1]) {
      if (l < 0 || l > 3) continue;
      const blk = R.traffic.filter(o => (o.lane === l || Math.abs(o.laneF - l) < 0.5) && o.d > m.d - lenM(R.cfg) - 4 && o.d - lenM(o.cfg) < reach);
      if (!blk.length) { const nx = R.traffic.filter(o => o.lane === l && o.d > m.d).reduce((a, o) => Math.min(a, o.d), 1e9); free.push({ l, nx }); }
    }
    free.sort((a, b) => b.nx - a.nx);
    const was = R.warn && R.warn.t === best.t ? R.warn : null;
    R.warn = { t: best.t, gap: best.gap, ttc: best.ttc, free: free.length ? free[0].l : null, beeped: was ? was.beeped : false };
    if (best.ttc < 1.5 && !R.warn.beeped) { R.warn.beeped = true; Snd.beep(1320, 0.07); setTimeout(() => Snd.beep(1320, 0.07), 110); }
  }
  // v0.34: radar de carriles. Para cada carril, el coche que tienes delante y el que te viene por detrás: metros y segundos que faltan
  const TRAFFIC = 6; // antes 12: menos coches en la carretera
  function laneInfo() {
    const m = R.me, ml = lenM(R.cfg), out = [];
    for (let l = 0; l < 4; l++) {
      let ahead = null, behind = null;
      for (const t of R.traffic) {
        if (t.lane !== l && Math.abs(t.laneF - l) > 0.5) continue;
        const ga = t.d - lenM(t.cfg) - m.d, gb = m.d - ml - t.d;
        if (ga > -0.5) { const cl = m.v - t.v, ttc = cl > 0.3 ? Math.max(0, ga) / cl : 99; if (ga < 240 && (!ahead || ga < ahead.gap)) ahead = { t, gap: Math.max(0, ga), ttc }; }
        else if (gb > -0.5) { const cl = t.v - m.v, ttc = cl > 0.3 ? Math.max(0, gb) / cl : 99; if (gb < 140 && (!behind || gb < behind.gap)) behind = { t, gap: Math.max(0, gb), ttc }; }
      }
      out.push({ l, ahead, behind });
    }
    return out;
  }
  const ttcCol = s => s < 1.5 ? '#ff4058' : s < 3 ? '#ff8a2f' : s < 6 ? '#ffd23f' : '#9fb3c8';
  function laneRadar(c) {
    if (R.ended || R.park || R.me.v < 0.5 && !R.traffic.length) return;
    const info = laneInfo(), z = R.z, m = R.me, blink = (R.clock * 6 | 0) % 2;
    // minimapa: los 4 carriles de 60 m detrás a 220 m delante
    const MX = 226, MW = 190, MY = 145, RH = 7, d0 = -60, d1 = 220, mx = d => MX + (d - d0) / (d1 - d0) * MW;
    c.fillStyle = 'rgba(4,8,13,.88)'; G.rr(MX - 5, MY - 4, MW + 10, RH * 4 + 7, 6); c.fill(); c.lineWidth = 1; c.strokeStyle = 'rgba(109,255,168,.35)'; c.stroke();
    for (let l = 0; l < 4; l++) { c.fillStyle = l === R.lane ? 'rgba(109,255,168,.16)' : 'rgba(255,255,255,.07)'; c.fillRect(MX, MY + l * RH, MW, RH - 1); }
    c.fillStyle = 'rgba(255,255,255,.35)'; for (let d = 50; d <= 200; d += 50) c.fillRect(mx(d), MY + RH * 4 - 1, 1, 2);
    c.fillStyle = 'rgba(109,255,168,.5)'; c.fillRect(mx(0), MY - 3, 1, RH * 4 + 5);
    for (const t of R.traffic) {
      const rel = t.d - m.d; if (rel < d0 - 5 || rel > d1 + 5) continue;
      const L = info[Math.max(0, Math.min(3, Math.round(t.laneF)))], a = L.ahead && L.ahead.t === t ? L.ahead : L.behind && L.behind.t === t ? L.behind : null;
      const col = t.police ? (blink ? '#ff4058' : '#3d8bff') : a && a.ttc < 6 ? ttcCol(a.ttc) : '#c9d4df';
      const x0 = Math.max(MX, mx(rel - lenM(t.cfg))), x1 = Math.min(MX + MW, mx(rel)); if (x1 <= x0) continue;
      c.fillStyle = col; c.fillRect(x0, MY + t.laneF * RH + 0.5, Math.max(3, x1 - x0), RH - 2);
    }
    c.fillStyle = '#6dffa8'; c.fillRect(mx(-lenM(R.cfg)), MY + R.laneF * RH, mx(0) - mx(-lenM(R.cfg)), RH - 1);
    G.text('RADAR', MX - 9, MY + 12, 8.5, '#6dffa8', 'right', 900); G.text('220 m', MX + MW + 8, MY + 12, 7.5, G.COL.MUTED, 'left', 700);
    // en el borde de la carretera, a la altura de cada carril: cuánto falta para el coche de delante (▶) y para el que viene por detrás (◀)
    for (const L of info) {
      const y = H + (laneY(L.l) - 14 - H) * z, mine = L.l === R.lane;
      const chip = (x, align, txt, col, hot) => {
        c.font = '900 9.5px system-ui, sans-serif'; const w = Math.max(44, c.measureText(G.L(txt)).width + 12), bx = align === 'right' ? x - w : x;
        c.fillStyle = 'rgba(6,10,16,.78)'; G.rr(bx, y - 9, w, 17, 6); c.fill();
        if (mine || hot) { c.lineWidth = 1.5; c.strokeStyle = hot && blink ? col : mine ? 'rgba(109,255,168,.7)' : 'rgba(255,255,255,.2)'; c.stroke(); }
        G.text(txt, bx + w / 2, y + 3.5, 9.5, col, 'center', 900);
      };
      const A = L.ahead, B = L.behind, fmt = s => G.fmt(s, 1) + ' s';
      if (A && (A.gap < 150 || A.ttc < 8)) chip(494, 'right', Math.round(A.gap) + ' m' + (A.ttc < 15 ? ' · ' + fmt(A.ttc) : '') + ' ▶', A.ttc < 15 ? ttcCol(A.ttc) : '#9fb3c8', A.ttc < 1.5);
      if (B && B.ttc < 7) chip(132, 'left', '◀ ' + (B.ttc < 30 ? fmt(B.ttc) : Math.round(B.gap) + ' m'), B.ttc < 30 ? ttcCol(B.ttc) : '#9fb3c8', B.ttc < 1.5 && mine);
    }
  }
  function warnDraw(c) {
    const w = R.warn; if (!w || R.ended) return;
    const z = R.z, urgent = w.ttc < 1.5, blink = (R.clock * (urgent ? 8 : 4) | 0) % 2, col = urgent ? '#ff4058' : '#ffb02e';
    const tx = (370 / z + (w.t.d - R.me.d) * PPM) * z, ty = H + (laneY(w.t.laneF) - H) * z, myY = carScreenY();
    if (tx < 490) { // se ve: triángulo encima del coche
      const y = ty - 62 * laneS(w.t.laneF) * z - 10, x = tx - lenM(w.t.cfg) * PPM * z / 2;
      if (blink || !urgent) { c.fillStyle = col; c.beginPath(); c.moveTo(x, y - 12); c.lineTo(x + 11, y + 7); c.lineTo(x - 11, y + 7); c.closePath(); c.fill(); G.text('!', x, y + 5, 13, '#1a0d05', 'center', 900); }
    } // fuera de la pantalla: lo avisa el radar de carriles (laneRadar) en el borde
    // flecha al carril libre, junto a tu coche
    const ax = 372 * 1, up = w.free !== null && w.free < R.lane;
    if (w.free !== null) {
      const ay = myY + (up ? -40 : 30) * Math.max(0.7, z), pul = Math.sin(R.clock * 10) * 3;
      c.fillStyle = 'rgba(109,255,168,.92)'; c.beginPath();
      if (up) { c.moveTo(ax, ay - 12 + pul); c.lineTo(ax + 12, ay + 4 + pul); c.lineTo(ax - 12, ay + 4 + pul); }
      else { c.moveTo(ax, ay + 12 - pul); c.lineTo(ax + 12, ay - 4 - pul); c.lineTo(ax - 12, ay - 4 - pul); }
      c.closePath(); c.fill(); G.text(up ? 'SUBE' : 'BAJA', ax + 16, ay + 5, 11, '#6dffa8', 'left', 900, true);
    } else if (urgent) G.outlined('¡FRENA!', ax, myY - 40, 18, '#ff4058', 'center');
  }
  function star(c, x, y, s) { // coleccionable: estrella dorada que gira y brilla
    const k = Math.abs(Math.cos(R.clock * 3)), r = 11 * s * 2, bob = Math.sin(R.clock * 4) * 3;
    c.save(); c.translate(x, y + bob); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, 0, 0, 0, 0, r * 2.2); g.addColorStop(0, 'rgba(255,220,90,.55)'); g.addColorStop(1, 'rgba(255,180,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 2.2, 0, 7); c.fill(); c.restore();
    c.save(); c.translate(x, y + bob); c.scale(0.25 + 0.75 * k, 1); c.fillStyle = '#ffd36b'; c.strokeStyle = '#8a5a12'; c.lineWidth = 1.5; c.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.fill(); c.stroke(); c.restore();
  }
  function finishLine(c, x, Wz) {
    if (x < -40 || x > Wz + 40) return;
    for (let y = 208; y < 344; y += 8) for (let k = 0; k < 2; k++) { c.fillStyle = ((y / 8 | 0) + k) % 2 ? '#111' : '#f5f5f5'; c.fillRect(x + k * 8, y, 8, 8); }
    c.fillStyle = '#5d6672'; c.fillRect(x - 2, 120, 4, 90); c.fillRect(x + 14, 120, 4, 90); G.rr(x - 30, 104, 76, 20, 4); c.fillStyle = '#e63946'; c.fill(); G.text('META', x + 8, 119, 13, '#ffffff', 'center', 900);
  }
  function parking(c, cam, sx, X0, Wz) {
    const k0 = Math.floor((cam - X0 / PPM) / BAY) - 2, k1 = Math.ceil((cam + (Wz - X0) / PPM) / BAY) + 2, y0 = 190, y1 = 208;
    c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, y0, Wz, y1 - y0); // banda de aparcar, algo más oscura
    c.fillStyle = 'rgba(235,240,245,.55)'; for (let x = -(((cam * PPM) % 40) + 40) % 40; x < Wz; x += 40) c.fillRect(x, y1, 22, 1.2); // raya discontinua del borde
    for (let k = k0; k <= k1; k++) {
      const x = sx(k * BAY);
      if (isEntry(k)) { // entrada: paso de cebra y señal P
        if (((k % BLOCK) + BLOCK) % BLOCK === 14) {
          c.fillStyle = 'rgba(240,240,240,.5)'; for (let i = 0; i < 7; i++) c.fillRect(x + 6 + i * 13, y0 + 2, 7, y1 - y0 - 3);
          c.fillStyle = '#5d6672'; c.fillRect(x + 4, 150, 2, 40);
          G.rr(x - 4, 140, 18, 18, 3); c.fillStyle = '#1f5fd1'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1; c.stroke(); G.text('P', x + 5, 154, 13, '#ffffff', 'center', 900);
        }
        continue;
      }
      c.strokeStyle = 'rgba(245,245,245,.8)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + 3, y0 + 1); c.lineTo(x, y1 - 1); c.stroke(); // línea de plaza (en perspectiva)
      if (((k % 2) + 2) % 2 === 0) { c.fillStyle = '#3c444e'; c.fillRect(x + 6, 176, 2, 13); c.fillStyle = '#9aa6b4'; G.rr(x + 4, 170, 6, 8, 2); c.fill(); c.fillStyle = (R.clock * 1.3 + k) % 2 < 1 ? '#3dff7a' : '#164d2a'; c.fillRect(x + 6, 172, 2, 1.5); } // parquímetro
    }
    for (let k = k0; k <= k1; k++) { const p = parkedAt(k); if (p) Cars.draw(c, p.cfg, sx(p.d), PARK_Y, CP * PARK_SC, 0, {}); }
  }
  function radarPole(c, x, fl) {
    c.fillStyle = '#5d6672'; c.fillRect(x - 1.5, 150, 3, 56);
    G.rr(x - 9, 136, 18, 16, 3); c.fillStyle = '#e8e2c8'; c.fill(); c.fillStyle = '#20262e'; G.rr(x - 6, 140, 9, 8, 2); c.fill();
    c.fillStyle = fl > 0 ? '#ffffff' : '#7a2b33'; c.beginPath(); c.arc(x + 5, 144, 2, 0, 7); c.fill();
    G.rr(x - 13, 120, 26, 12, 3); c.fillStyle = '#ffffff'; c.fill(); G.text('RADAR', x, 129, 7, '#c0262f', 'center', 900);
    if (fl > 0) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x + 5, 144, 0, x + 5, 144, 60); g.addColorStop(0, `rgba(255,255,255,${fl * 3})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - 60, 84, 120, 120); c.restore(); }
  }
  function blinkers(c, cfg, x, y, P, side) { // intermitentes / warnings: delante y detrás
    const L = Cars.BODIES[cfg.body].L * Cars.K * P, hy = y - Cars.BODIES[cfg.body].R * Cars.K * P * 2.1;
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const px of [x - 2 * P, x - L + 2 * P]) { const g = c.createRadialGradient(px, hy, 0, px, hy, 9 * P); g.addColorStop(0, 'rgba(255,190,60,.95)'); g.addColorStop(1, 'rgba(255,140,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(px, hy, 9 * P, 0, 7); c.fill(); }
    c.restore();
  }
  function lightbar(c, cfg, x, y, P) { // sirena de la policía en el techo
    const L = Cars.BODIES[cfg.body].L * Cars.K * P, ry = Cars.roofAt(cfg, y, P), cx = x - L * 0.5, k = (R.clock * 6 | 0) % 2;
    c.fillStyle = '#20262e'; c.fillRect(cx - 9 * P, ry - 2.5 * P, 18 * P, 3 * P);
    c.fillStyle = k ? '#ff3048' : '#5a1820'; c.fillRect(cx - 9 * P, ry - 5 * P, 8 * P, 3 * P);
    c.fillStyle = k ? '#1a2a5a' : '#3d7bff'; c.fillRect(cx + 1 * P, ry - 5 * P, 8 * P, 3 * P);
    c.save(); c.globalCompositeOperation = 'lighter'; const gx = k ? cx - 5 * P : cx + 5 * P, g = c.createRadialGradient(gx, ry - 4 * P, 0, gx, ry - 4 * P, 40 * P);
    g.addColorStop(0, k ? 'rgba(255,50,70,.6)' : 'rgba(60,120,255,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(gx, ry - 4 * P, 40 * P, 0, 7); c.fill(); c.restore();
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
    G.hit(4, 2, 62, 30, () => { if (R.ended) { Snd.engine('me', 0, false, 0, false); Snd.screech(0); G.mode = R.opts.story ? 'talk' : R.job ? 'trabajos' : R.race || R.opts.drift ? 'eventos' : 'libreMenu'; R = null; } else end(); });
    G.text((S.dist / 1000).toFixed(2) + ' km', 78, 22, 15, '#ffffff', 'left', 800, true);
    G.text('Máx ' + G.speed(S.top) + ' ' + G.unit(), 150, 22, 11, G.COL.MUTED, 'left', 700);
    G.text('+' + G.money(S.money), 250, 22, 14, G.COL.GOLD, 'left', 800, true);
    if (S.combo > 1) G.outlined('COMBO x' + S.combo, 372, 24, 16, G.COL.GOLD, 'left', 4);
    G.text('Golpes ' + S.crashes, W - 10, 22, 11, S.crashes ? G.COL.RED : G.COL.MUTED, 'right', 700);
    // retos
    (R.race || R.job ? [] : R.missions).forEach((ms, i) => {
      const y = 44 + i * 17; G.rr(470, y - 11, 162, 15, 6); c.fillStyle = ms.done ? 'rgba(31,158,92,.75)' : 'rgba(6,10,16,.62)'; c.fill();
      G.text((ms.done ? '✓ ' : '') + ms.t, 476, y, 9.5, ms.done ? '#eafff3' : '#d5e0ea', 'left', 700); G.gemIcon(620, y - 4, 4.5);
    });
    // mensajes
    if (!R.ended) R.msgs.forEach((ms, i) => { const age = R.clock - ms.at; if (age > 1.6) return; c.globalAlpha = Math.max(0, Math.min(1, (1.6 - age) * 3)); G.outlined(ms.t, W / 2, 142 + i * 22, 17, ms.c, 'center', 4); c.globalAlpha = 1; });
    if (R.ended) return;
    cluster(c, m); fuelHud(c); parkHud(c);
    if (R.police) { // aviso de la policía por detrás (a la izquierda)
      const gap = Math.max(0, R.me.d - R.police.car.d), k = (R.clock * 4 | 0) % 2;
      G.rr(74, 178, 92, 26, 8); c.fillStyle = k ? 'rgba(120,10,25,.85)' : 'rgba(10,30,100,.85)'; c.fill();
      G.text('◀ 🚨 ' + Math.round(gap) + ' m', 120, 196, 13, '#ffffff', 'center', 900, true);
      G.text('Huye: sácale 260 m', 120, 216, 9, '#ffd0d6', 'center', 800, true);
    }
    laneSel(c); lever(c, m); modePill(c);
    if (m.car.nitroPower) { const b = BTN.nos, left = m.nosLeft / m.car.nitroTime; pad(b, 'NOS', '', m.nos > 0, '#7fe8ff'); c.fillStyle = 'rgba(127,232,255,.3)'; G.rr(b.x + 3, b.y + b.h - 9, (b.w - 6) * left, 6, 3); c.fill(); }
    hornBtn(c); hazBtn(c); hbBtn(c);
    const D = R.drift; if (D.on || D.gapT > 0) { // marcador de drift
      const p = Math.round(D.pts), a = D.on ? 1 : D.gapT / 1.6; c.globalAlpha = a;
      G.outlined(p ? p.toLocaleString('es') : 'DRIFT', W / 2, 220, 26, '#ff9a3c', 'center', 5); G.text('x' + D.combo + (D.on ? '' : ' · encadena otro'), W / 2, 236, 12, '#ffffff', 'center', 900, true); c.globalAlpha = 1;
    }
    if (R.race) raceHud(c);
    if (R.job) jobHud(c);
    pedal(c, BTN.brake, 'FRENO', input.brake, '#ff6b7c', 0);
    pedal(c, BTN.gas, 'GAS', input.gas, '#4dff9a', 1);
    if (R.clock < 6) G.text('Pisa GAS · desliza el dedo arriba o abajo por la carretera para cambiar de carril · ⚠ te avisa de coches delante', W / 2, 196, 11, '#ffffff', 'center', 700, true);
  }
  // Pedales con relieve: se hunden al pisarlos
  function pedal(c, b, label, on, col, tall) {
    const sink = on ? 4 : 0, x = b.x + sink * 0.5, y = b.y + sink, w = b.w - sink, h = b.h - sink;
    c.fillStyle = 'rgba(0,0,0,.45)'; G.rr(b.x + 3, b.y + 6, b.w, b.h, 12); c.fill();
    const g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, on ? '#3b4654' : '#4a5462'); g.addColorStop(1, on ? '#151a20' : '#1c2229');
    c.fillStyle = g; G.rr(x, y, w, h, 12); c.fill();
    c.lineWidth = 2; c.strokeStyle = on ? col : 'rgba(150,165,180,.5)'; c.stroke();
    // goma antideslizante
    c.fillStyle = on ? 'rgba(0,0,0,.55)' : 'rgba(0,0,0,.4)';
    const step = tall ? 13 : 12; for (let yy = y + 26; yy < y + h - 8; yy += step) { G.rr(x + 9, yy, w - 18, 5, 2.5); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.08)'; G.rr(x + 3, y + 3, w - 6, 8, 4); c.fill();
    G.text(label, x + w / 2, y + 18, 12, on ? col : '#d5e0ea', 'center', 900, true);
  }
  // Selector de carril: 4 muescas, la iluminada es tu carril
  function laneSel(c) {
    const b = BTN.lane, sh = b.h / 4;
    c.fillStyle = 'rgba(8,12,18,.7)'; G.rr(b.x, b.y, b.w, b.h, 12); c.fill(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(120,140,160,.5)'; c.stroke();
    c.fillStyle = '#0b0f14'; G.rr(b.x + b.w / 2 - 3, b.y + 10, 6, b.h - 20, 3); c.fill(); // raíl
    for (let i = 0; i < 4; i++) {
      const cy = b.y + sh * i + sh / 2, on = R.lane === i, w = 20 + i * 6;
      const wn = R.warn; c.fillStyle = wn && i === R.lane && wn.ttc < 3.2 ? '#ff4058' : wn && wn.free === i ? '#6dffa8' : on ? '#7fe8ff' : 'rgba(150,170,190,.35)'; G.rr(b.x + b.w / 2 - w / 2, cy - 2, w, 4, 2); c.fill();
    }
    const ky = b.y + sh * R.laneF + sh / 2; // mando que se desliza
    const g = c.createLinearGradient(0, ky - 12, 0, ky + 12); g.addColorStop(0, '#e6eef6'); g.addColorStop(1, '#7d8a98');
    c.fillStyle = 'rgba(0,0,0,.4)'; G.rr(b.x + 7, ky - 10, b.w - 12, 24, 8); c.fill();
    c.fillStyle = g; G.rr(b.x + 6, ky - 12, b.w - 12, 24, 8); c.fill();
    c.fillStyle = '#2a333d'; for (let k = -1; k <= 1; k++) c.fillRect(b.x + 14, ky + k * 5 - 0.5, b.w - 28, 1.5);
  }
  // Palanca secuencial: + arriba, − abajo
  function lever(c, m) {
    const b = BTN.gear, cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    c.fillStyle = 'rgba(8,12,18,.75)'; G.rr(b.x, b.y, b.w, b.h, 12); c.fill(); c.lineWidth = 1.5; c.strokeStyle = R.manual ? '#ffd36b' : 'rgba(120,140,160,.5)'; c.stroke();
    c.fillStyle = '#05080c'; G.rr(cx - 4, b.y + 12, 8, b.h - 24, 4); c.fill(); // guía
    G.text('+', b.x + 9, b.y + 18, 13, '#9fb0c2', 'left', 900); G.text('−', b.x + 9, b.y + b.h - 8, 13, '#9fb0c2', 'left', 900);
    const ky = cy - R.lever * 16;
    c.strokeStyle = '#9aa6b4'; c.lineWidth = 4; c.beginPath(); c.moveTo(cx, cy + 6); c.lineTo(cx, ky); c.stroke();
    const g = c.createRadialGradient(cx - 4, ky - 4, 1, cx, ky, 13); g.addColorStop(0, '#5b6572'); g.addColorStop(1, '#0c0f13');
    c.fillStyle = g; c.beginPath(); c.arc(cx, ky, 12, 0, 7); c.fill(); c.strokeStyle = R.manual ? '#ffd36b' : '#4a5562'; c.lineWidth = 1.5; c.stroke();
    G.text(String(m.gear), cx, ky + 5, 13, R.manual ? '#ffd36b' : '#ffffff', 'center', 900);
  }
  function modePill(c) {
    const b = BTN.mode; G.rr(b.x, b.y, b.w, b.h, 11); c.fillStyle = 'rgba(8,12,18,.8)'; c.fill();
    const half = b.w / 2; c.fillStyle = R.manual ? '#ffd36b' : '#7fe8ff'; G.rr(b.x + (R.manual ? half : 0) + 2, b.y + 2, half - 4, b.h - 4, 9); c.fill();
    G.text('A', b.x + half / 2, b.y + 15, 11, R.manual ? '#7f8ea0' : '#0b1016', 'center', 900); G.text('M', b.x + half * 1.5, b.y + 15, 11, R.manual ? '#0b1016' : '#7f8ea0', 'center', 900);
  }
  function hornBtn(c) {
    const b = BTN.horn, cx = b.x + b.w / 2, cy = b.y + b.h / 2, on = R.hornT > 0, r = b.w / 2 - (on ? 2 : 0);
    c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.arc(cx + 2, cy + 3, b.w / 2, 0, 7); c.fill();
    const g = c.createRadialGradient(cx - 6, cy - 8, 2, cx, cy, r); g.addColorStop(0, on ? '#ffe9a0' : '#4b5563'); g.addColorStop(1, on ? '#c78a12' : '#151a20');
    c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill(); c.lineWidth = 2; c.strokeStyle = on ? '#ffd36b' : 'rgba(150,165,180,.6)'; c.stroke();
    // trompeta
    c.fillStyle = on ? '#2a1a00' : '#d5e0ea'; c.beginPath(); c.moveTo(cx - 11, cy - 3); c.lineTo(cx - 3, cy - 3); c.lineTo(cx + 9, cy - 10); c.lineTo(cx + 9, cy + 10); c.lineTo(cx - 3, cy + 3); c.lineTo(cx - 11, cy + 3); c.closePath(); c.fill();
    if (on) { c.strokeStyle = '#2a1a00'; c.lineWidth = 1.5; for (const k of [1, 2]) { c.beginPath(); c.arc(cx + 9, cy, 4 + k * 4, -0.6, 0.6); c.stroke(); } }
  }
  function hbBtn(c) { // freno de mano: palanca con el símbolo (P)
    const b = BTN.hb, on = input.hb, cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    c.fillStyle = 'rgba(0,0,0,.4)'; G.rr(b.x + 2, b.y + 3, b.w, b.h, 12); c.fill();
    const g = c.createLinearGradient(0, b.y, 0, b.y + b.h); g.addColorStop(0, on ? '#7a3a12' : '#3a434f'); g.addColorStop(1, on ? '#2a1205' : '#12171d');
    c.fillStyle = g; G.rr(b.x, b.y + (on ? 2 : 0), b.w, b.h, 12); c.fill(); c.lineWidth = 2; c.strokeStyle = on ? '#ff9a3c' : 'rgba(150,165,180,.6)'; c.stroke();
    c.strokeStyle = on ? '#ffcf9a' : '#d5e0ea'; c.lineWidth = 1.8; c.beginPath(); c.arc(cx, cy - 4, 10, 0, 7); c.stroke();
    for (const sd of [-1, 1]) { c.beginPath(); c.arc(cx, cy - 4, 15, sd > 0 ? -0.7 : Math.PI - 0.7, sd > 0 ? 0.7 : Math.PI + 0.7); c.stroke(); }
    G.text('P', cx, cy + 1, 12, on ? '#ffcf9a' : '#d5e0ea', 'center', 900); G.text('MANO', cx, b.y + b.h - 5, 8, on ? '#ffcf9a' : '#9fb0c2', 'center', 900);
  }
  function raceHud(c) {
    const Rc = R.race, x = 470, y = 44, w = 160, me = Math.min(1, R.me.d / Rc.fin), rv = Math.min(1, Rc.rv.m.d / Rc.fin);
    G.rr(x - 6, y - 10, w + 12, 40, 8); c.fillStyle = 'rgba(6,10,16,.75)'; c.fill();
    G.text('Hasta la meta: ' + Math.max(0, Math.round(Rc.fin - R.me.d)) + ' m', x, y + 2, 10, '#ffffff', 'left', 800);
    c.fillStyle = '#1a2430'; G.rr(x, y + 10, w, 6, 3); c.fill();
    c.fillStyle = '#ff4058'; c.beginPath(); c.arc(x + w * rv, y + 13, 5, 0, 7); c.fill(); c.fillStyle = G.COL.ORANGE; c.beginPath(); c.arc(x + w * me, y + 13, 5, 0, 7); c.fill();
    G.text('Tú vs ' + Rc.o.name + ' · ' + (R.me.d >= Rc.rv.m.d ? 'vas delante' : 'vas detrás'), x, y + 27, 9, R.me.d >= Rc.rv.m.d ? G.COL.GREEN : G.COL.RED, 'left', 800);
    if (Rc.count > 0) { const n = Math.ceil(Rc.count); G.outlined(n > 3 ? 'PREPARADOS' : String(n), W / 2, 230, n > 3 ? 30 : 64, n > 3 ? '#ffffff' : G.COL.ORANGE, 'center', 6); }
  }
  function hazBtn(c) {
    const b = BTN.haz, on = R.haz && (R.clock * 2.5 | 0) % 2;
    G.rr(b.x, b.y, b.w, b.h, 8); c.fillStyle = R.haz ? 'rgba(80,40,0,.85)' : 'rgba(8,12,18,.75)'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = R.haz ? '#ffb02e' : 'rgba(120,140,160,.5)'; c.stroke();
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2 + 1; c.strokeStyle = on ? '#ffcf5a' : '#e24b4b'; c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(cx, cy - 8); c.lineTo(cx + 9, cy + 7); c.lineTo(cx - 9, cy + 7); c.closePath(); c.stroke();
    c.lineWidth = 1.5; c.beginPath(); c.moveTo(cx, cy - 3); c.lineTo(cx + 4.5, cy + 4); c.lineTo(cx - 4.5, cy + 4); c.closePath(); c.stroke();
  }
  // Cuadro de instrumentos (arriba, centrado): cuentavueltas con tu esfera, velocímetro de aguja y manómetro del turbo
  function cluster(c, m) {
    const x = 210, y = 38, w = 220, h = 84;
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(26,31,38,.92)'); g.addColorStop(1, 'rgba(6,9,13,.92)');
    c.fillStyle = g; G.rr(x, y, w, h, 30); c.fill(); c.lineWidth = 1; c.strokeStyle = 'rgba(160,175,190,.35)'; c.stroke();
    c.setLineDash([3, 3]); c.strokeStyle = 'rgba(255,122,47,.35)'; G.rr(x + 4, y + 4, w - 8, h - 8, 26); c.stroke(); c.setLineDash([]); // costura
    c.save(); c.translate(x + 54, y + 43); c.scale(0.68, 0.68); G.Gauge.draw(c, 0, 0, 52, m, m.car.redline ? m.car : Phys.CAR); c.restore(); // misma esfera que en carrera, a escala
    // velocímetro
    const cx = x + 140, cy = y + 46, Rr = 34, MAX = 400, a0 = Math.PI * 0.8, sw = Math.PI * 1.4, kmh = m.v * 3.6;
    c.fillStyle = 'rgba(4,6,9,.95)'; c.beginPath(); c.arc(cx, cy, Rr, 0, 7); c.fill(); c.strokeStyle = '#3a4350'; c.lineWidth = 2.5; c.stroke();
    for (let v = 0; v <= MAX; v += 20) { const a = a0 + sw * v / MAX, big = v % 100 === 0; c.strokeStyle = v >= 300 ? '#ff5a6e' : '#c8d3df'; c.lineWidth = big ? 2 : 1; c.beginPath(); c.moveTo(cx + Math.cos(a) * (Rr - (big ? 9 : 5)), cy + Math.sin(a) * (Rr - (big ? 9 : 5))); c.lineTo(cx + Math.cos(a) * (Rr - 2), cy + Math.sin(a) * (Rr - 2)); c.stroke();
      if (big) G.text(String(v), cx + Math.cos(a) * (Rr - 16), cy + Math.sin(a) * (Rr - 16) + 3, 7, '#9fb0c2', 'center', 800); }
    const na = a0 + sw * Math.min(kmh, MAX) / MAX; c.strokeStyle = '#ff7a2f'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(na) * (Rr - 6), cy + Math.sin(na) * (Rr - 6)); c.stroke();
    c.fillStyle = '#2a333d'; c.beginPath(); c.arc(cx, cy, 5, 0, 7); c.fill();
    G.text(String(G.speed(m.v)), cx, cy + 22, 12, '#ffffff', 'center', 900, true); G.text(G.unit(), cx, cy + 31, 7, G.COL.MUTED, 'center', 800);
    // turbo
    const bx = x + 196, maxB = m.car.maxBoost;
    c.fillStyle = '#05080c'; G.rr(bx - 5, y + 14, 10, 56, 5); c.fill();
    if (maxB) { const hh = 52 * Math.min(1, m.boost / maxB); c.fillStyle = m.boost > maxB * 0.8 ? '#ff7a2f' : '#7fe8ff'; G.rr(bx - 3, y + 68 - hh, 6, hh, 3); c.fill(); }
    G.text(maxB ? 'TURBO' : 'ATMO', bx, y + 80, 6.5, maxB ? '#7fe8ff' : '#5b6b7c', 'center', 900);
    // testigos
    const tl = (t, on, col, xx) => G.text(t, xx, y + 12, 7, on ? col : '#2f3a46', 'center', 900);
    tl('MAN', R.manual, '#ffd36b', x + 100); tl('NOS', m.nos > 0, '#7fe8ff', x + 122); tl('⚠', R.haz && (R.clock * 2.5 | 0) % 2, '#ffb02e', x + 142); tl('POLI', !!R.police, '#ff4058', x + 164);
  }
  function summary() {
    const c = G.ctx, F = R.final; if (!F) return;
    c.fillStyle = 'rgba(3,6,10,.6)'; c.fillRect(0, 0, W, H);
    G.panel(150, 60, 340, 240, 0.95);
    G.outlined(F.job ? (F.job.ok ? '¡TRABAJO HECHO!' : 'TRABAJO FALLIDO') : F.race ? (F.race.win ? '¡GANASTE!' : 'PERDISTE') : R.opts.drift ? 'FIN DEL DRIFT' : 'FIN DEL PASEO', W / 2, 98, 28, F.job ? (F.job.ok ? G.COL.GREEN : G.COL.RED) : F.race ? (F.race.win ? G.COL.GREEN : G.COL.RED) : G.COL.ORANGE, 'center');
    const rows = F.job ? [['Trabajo', R.job.j.icon + ' ' + R.job.j.n], [F.job.ok ? 'Tiempo sobrante' : 'Motivo', F.job.ok ? Math.ceil(R.job.left) + ' s' : F.job.why], ['Por los pelos', String(R.S.near)], ['Golpes', String(R.S.crashes)], ['Ganado', G.money(F.money)], ['Diamantes', '+' + F.gems]]
      : F.race ? [['Tiempo', G.fmt(R.race.t, 2) + ' s'], ['Diferencia', G.fmt(F.race.gap, 2) + ' s'], ['Por los pelos', String(R.S.near)], ['Golpes', String(R.S.crashes)], ['Ganado', G.money(F.money)], ['Diamantes', '+' + F.gems]]
      : R.opts.drift ? [['Puntos de drift', Math.round(R.drift.total).toLocaleString('es')], ['Mejor derrape', Math.round(R.drift.best).toLocaleString('es')], ['Distancia', F.km.toFixed(2) + ' km'], ['Golpes', String(R.S.crashes)], ['Ganado', G.money(F.money)], ['Diamantes', '+' + F.gems]]
      : [['Distancia', F.km.toFixed(2) + ' km'], ['Velocidad máxima', G.speed(R.S.top) + ' ' + G.unit()], ['Por los pelos', R.S.near + ' (combo máx. x' + R.S.maxCombo + ')'], ['Golpes', String(R.S.crashes)], ['Ganado', G.money(F.money)], ['Diamantes', '+' + F.gems]];
    if (R.dmgHit && R.cfg.dmg >= 0.08) G.text('Chapa dañada ' + Math.round(R.cfg.dmg * 100) + ' % · arréglala en TALLER › REPARAR', W / 2, 251, 10, '#ff8a9a', 'center', 700);
    rows.forEach((r, i) => { G.text(r[0], 172, 130 + i * 21, 13, G.COL.MUTED, 'left', 700); G.text(r[1], 468, 130 + i * 21, 13, i >= 4 ? G.COL.GOLD : '#ffffff', 'right', 800); });
    const quit = () => { Snd.engine('me', 0, false, 0, false); Snd.screech(0); };
    if (R.opts.story && R.goal) G.button(172, 258, 296, 32, 'CONTINUAR LA HISTORIA', 'primary', () => { quit(); R = null; G.Story.after(true); }, 15);
    else if (R.opts.story) { G.button(172, 258, 140, 32, 'OTRA VEZ', 'primary', () => start(R.map, R.opts), 15); G.button(328, 258, 140, 32, 'HISTORIA', 'ghost', () => { quit(); G.mode = 'talk'; R = null; }, 15); }
    else if (R.job) {
      const j = R.job.j, map = R.map;
      G.button(172, 258, 140, 32, 'OTRA VEZ', 'primary', () => { quit(); start(map, { job: Object.assign({}, j) }); }, 15);
      G.button(328, 258, 140, 32, 'TRABAJOS', 'ghost', () => { quit(); G.mode = 'trabajos'; R = null; }, 15);
    }
    else {
      const back = R.race || R.opts.drift ? 'eventos' : 'libreMenu';
      G.button(172, 258, 140, 32, 'OTRA VEZ', 'primary', () => R.race ? (quit(), G.Eventos.trafico()) : start(R.map, R.opts), 15);
      G.button(328, 258, 140, 32, R.race || R.opts.drift ? 'EVENTOS' : 'MENÚ', 'ghost', () => { quit(); G.mode = back; R = null; }, 15);
    }
  }
  G.setLibreView = value => { R = value; if (R) R.parkCache = new Map(); };
  G.Libre = { start, update, draw, press, release, move, key, end, get R() { return R; }, input, horn, chase, shift, freeBay: () => R && freeBay() };
})(window);
