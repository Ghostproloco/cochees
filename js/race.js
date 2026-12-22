// Carrera: semáforo, física, cámara, marcadores, controles y resultados.
(function (root) {
  'use strict';
  // Pista en horizontal (640×360). CP = escala de los coches; PPM píxeles por metro (CP·K/PPM = 1 unidad ≈ 8 cm).
  const G = root.G, W = 640, H = 360, PPM = 48, CP = 1.5, FRONT_X = 350, DT = 1 / 240;
  const L = { W, top: 0, horizon: 146, roadTop: 178, laneY: 250, curbY: 342, bottom: H };
  // carriles: el tuyo delante; en el 1 contra 4 los otros tres van detrás, más pequeños (perspectiva)
  const LANE = { rv: 246, me: 316, r2: 231, r3: 218, r4: 206 }, LSC = { me: 1, rv: 1, r2: 0.8, r3: 0.68, r4: 0.58 };
  const DOT = { rv: '#4d9fff', r2: '#ff5fa8', r3: '#4dff9a', r4: '#ffe14f' };
  const BTN = { up: { x: 8, y: 150, w: 92, h: 110 }, down: { x: 8, y: 266, w: 92, h: 50 }, nos: { x: 8, y: 322, w: 92, h: 32 }, gas: { x: 540, y: 150, w: 92, h: 204 }, horn: { x: 586, y: 100, w: 44, h: 44 } };
  const MPU = () => Cars.K * CP / PPM; // metros por unidad de carrocería
  const inB = (b, x, y) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
  let R = null, acc = 0;
  const input = { gas: false, gasId: null };

  function start(o) {
    const own = Save.car(), spec = Cars.spec(G.save.cur, own.up), D = Phys.DISTS[o.dist] || Phys.DISTS.cuarto;
    R = {
      o, phase: !o.tutorial && !o.live && !o.greenAt && G.save.tut.race && G.save.burnOff !== true ? 'burn' : 'lights', tt: 0.3, burnT: 0, idleT: 0, clock: 0, lights: 0, seq: [0.9, 1.4, 1.9], greenAt: o.greenAt || 2.4 + Math.random() * 1.1, greenWall: 0,
      cfg: own.look, rcfg: o.rivalCfg, map: o.map,
      D, me: Phys.makeRacer(spec, o.myPerf || 1, D.d), rv: Phys.makeRacer(o.rivalSpec, o.skill.perf || 1, D.d), ai: Phys.makeAI(o.skill),
      ex: (o.pack || []).map((p, i) => ({ lane: 'r' + (i + 2), name: p.name, cfg: p.cfg, r: Phys.makeRacer(p.spec, (p.skill.perf || 1) * (p.perf || 1), D.d), ai: Phys.makeAI(p.skill) })),
      parts: [], splashed: {}, spl: [], splKey: {}, flame: {}, flameD: {}, fireK: {}, puffs: [], att: [], seen: {}, ls: {}, spT: {}, wx: {}, preGreen: false, popQ: [], gasWas: false, cutWas: false, shake: 0, msg: null, result: null, shifts: { p: 0, t: 0 }, shown: 0,
    };
    { // v0.49: zona azul de cada coche y marcha; más estrecha contra rivales mejores (en el tutorial, muy ancha)
      const zw = o.tutorial ? 1300 : o.live ? 560 : Phys.zoneW(o.skill); R.zw = zw;
      // v0.53: habilidades del piloto (agarre, nitro y zona azul más ancha), solo para ti
      const PL = G.Piloto && !o.tutorial ? G.Piloto.fx : null;
      if (PL) { R.me.car = Object.assign({}, R.me.car, { mu: R.me.car.mu * PL.grip(), nitroTime: (R.me.car.nitroTime || 0) * PL.nitro() }); if (R.me.car.nitroPower) R.me.nosLeft = R.me.car.nitroTime; }
      // v0.54: el tiempo (lluvia, calor, frío) cambia el agarre y la potencia de todos; las gomas de lluvia son solo tuyas
      R.clima = o.clima || 'seco'; R.gomas = !!o.gomasLluvia && R.clima === 'lluvia'; o.gomasLluvia = false; // las gomas se alquilan para una sola carrera
      if (G.Clima) G.Clima.apply(R);
      R.wet = !!Scenes.get(o.map).wet || R.clima === 'lluvia';
      [R.me, R.rv].concat(R.ex.map(e => e.r)).forEach(r => Phys.zones(r, r === R.me && PL ? Math.round(zw * PL.zone()) : zw));
    }
    for (const l of ['me'].concat(rivals())) { R.flame[l] = 0; R.flameD[l] = 0.1; R.fireK[l] = 1; }
    // v0.16: lo preparado que va cada coche (0 = de serie, 1 = bestia). Con mucho tuning echa humo negro, levanta el morro y saca paracaídas
    const tl = (id, up) => { try { const p = Cars.power(id, up || {}), p0 = Cars.power(id, {}); return Math.max(0, Math.min(1, Math.max((p / p0 - 1) / 1.1, (p - 450) / 700))); } catch (e) { return 0; } };
    R.tl = { me: tl(G.save.cur, own.up), rv: tl(o.rivalCfg.body, o.rivalUp) }; R.ex.forEach(e => { R.tl[e.lane] = Math.min(0.6, tl(e.cfg.body, {}) + 0.1); });
    R.chute = {}; R.camX = FRONT_X; R.z = 1; R.rec = []; R.tape = []; R.skid = []; R.replay = null; R.finClock = 0; if (o.ghost) R.ai.rt = o.ghost.rt; Snd.fx('arranque', 0.4); R.fx = []; R.conf = []; R.slow = 0; R.bulbs = [];
    input.gas = false; input.pre = false; input.gasId = null; acc = 0;
    R.exh = Cars.EXHAUSTS[own.up.exhaust] || Cars.EXHAUSTS.serie;
    R.tune = spec.prog ? Cars.tuneOf(own.up) : null;
    Snd.voice('me', Cars.sndOf(G.save.cur, own.up), spec.maxBoost > 0, Cars.voiceOf(G.save.cur, own.up));
    Snd.voice('rv', Cars.sndOf(o.rivalCfg.body, o.rivalUp), o.rivalSpec.maxBoost > 0, Cars.voiceOf(o.rivalCfg.body, o.rivalUp));
    if (R.phase !== 'burn') say('PREPARADOS', '#ffffff');
    G.mode = 'race';
    if (o.onStart) o.onStart(); // v0.55: carreras por las llaves (la apuesta queda guardada)
  }
  function say(t, c) { R.msg = { t, c, at: R.clock }; }
  // carriles de los rivales y acceso a cada coche
  const rivals = () => ['rv'].concat(R.ex.map(e => e.lane));
  const exOf = lane => R.ex.find(e => e.lane === lane);
  const racer = lane => lane === 'me' ? R.me : lane === 'rv' ? R.rv : exOf(lane).r;
  const cfgOf = lane => lane === 'me' ? R.cfg : lane === 'rv' ? R.rcfg : exOf(lane).cfg;
  const nameOf = lane => lane === 'rv' ? R.o.rivalName : exOf(lane).name;
  const aiOf = lane => lane === 'rv' ? R.ai : exOf(lane).ai;

  // ---------- Entrada ----------
  function gasDown(id) {
    // v0.16: antes del verde, mantener el acelerador sube el motor al limitador de salida (two-step) con petardeo
    if (R && R.phase === 'burn') { input.burn = true; input.gasId = id; return; } // v0.40: burnout
    if (R && R.phase === 'lights') { if (!input.pre) { input.pre = true; input.gasId = id; } return; }
    if (!R || R.phase !== 'race' || input.gas) return;
    input.gas = true; input.gasId = id;
    const m = R.me;
    if (!m.launched) {
      m.launched = true; m.rt = Math.max(0, performance.now() / 1000 - R.greenWall); R.shake = 0.35;
      const rt = m.rt;
      if (rt < PRT()) R.fx.push({ k: 'edge', col: '255,211,107', t: 0, life: 0.5 });
      R.fx.push({ k: 'zoom', t: 0, life: 0.6 });
      say(rt < PRT() ? '¡SALIDA PERFECTA!' : rt < 0.25 ? 'BUENA SALIDA' : rt < 0.45 ? 'SALIDA OK' : 'SALIDA LENTA', rt < 0.25 ? G.COL.GREEN : rt < 0.45 ? '#ffffff' : '#ffb347');
    }
  }
  const PRT = () => !R || R.o.tutorial || !G.Piloto ? 0.15 : G.Piloto.fx.perfectRt(); // v0.53: salida perfecta (más margen con Reflejos)
  function upShift() {
    if (!R || R.phase !== 'race') return;
    const q = Phys.shiftUp(R.me); if (!q) return;
    R.shifts.t++; if (q === 'perfect') R.shifts.p++;
    R.streak = q === 'perfect' ? (R.streak | 0) + 1 : 0; // v0.49: racha de cambios perfectos
    if (q === 'perfect') { R.fx.push({ k: 'ring', t: 0, life: 0.45, n: R.streak }); if (R.streak >= 3) R.fx.push({ k: 'zoom', t: 0, life: 0.45 }); }
    Snd.shift && Snd.shift(q === 'perfect' ? 1 : 0.7); G.vib && G.vib(q === 'perfect' ? [14, 30, 14] : [22]);
    R.me.pitchV -= 0.5; // el morro cabecea al meter marcha
    R.shake = Math.max(R.shake, q === 'perfect' ? 0.1 : 0.16); // v0.23: golpe de cámara al meter marcha
    if (R.me.car.maxBoost && R.me.boost > R.me.car.maxBoost * 0.35) Snd.fx('bov', 0.45, 0.95 + Math.random() * 0.1);
    R.flame.me = R.flameD.me = 0.2;
    exhaustPuff('me', 0.3 + 0.35 * R.tl.me, 0.45 + 0.35 * R.tl.me);
    if (q === 'perfect') R.fx.push({ k: 'edge', col: '77,255,154', t: 0, life: 0.35 });
    if ((R.cfg.height | 0) === 2 && R.me.v > 15 && Math.random() < 0.5) R.att.push({ lane: 'me', t: 0, life: 0.3, s: 0.4 });
    if (R.me.boost > 0.3) Snd.pssh(q === 'perfect' ? 1 : 0.6);
    const X = popPower();
    crackle('me', Math.round((X.shot ? 2 : 1) + X.n * (0.6 + Math.random())), 0.2, X.k * (X.shot ? 1.25 : 1));
    const M = { perfect: ['CAMBIO PERFECTO', G.COL.GREEN], good: ['BUEN CAMBIO', '#ffffff'], early: ['CAMBIO PRONTO', '#ffb347'], late: ['CAMBIO TARDE', G.COL.RED] };
    say(q === 'perfect' && R.streak >= 2 ? 'CAMBIO PERFECTO ×' + R.streak : M[q][0], q === 'perfect' && R.streak >= 3 ? '#7fe8ff' : M[q][1]);
  }
  // ---------- Petardazos (sonido + llamarada a la vez) ----------
  // Fuerza según el escape y el tipo de motor: n = cuántos, k = lo fuerte que suenan
  function popPower() {
    if (Save.car().up.engine === 'diesel') return { n: 0, k: 0, off: true };
    const e = (Save.car().up.exhaust) || 'serie', f = Snd.popsOf(Cars.sndOf(G.save.cur, Save.car().up)) + 0.4;
    const b = { serie: { n: 0.6, k: 0.5 }, deportivo: { n: 1.2, k: 0.8 }, directo: { n: 2.2, k: 1.15 } }[e] || { n: 0.6, k: 0.5 };
    const T = R.tune; // centralita programable: petardeo apagado, tamaño de la llama y corte por encendido
    if (T) { if (!T.bangs) return { n: 0, k: 0, off: true }; return { n: b.n * f * (T.cut === 'encendido' ? 1.4 : 1), k: b.k * (0.75 + 0.25 * T.flame), flame: T.flame, cut: T.cut === 'encendido', shot: T.shot }; }
    return { n: b.n * f, k: b.k };
  }
  function crackle(lane, n, span, k) {
    if ((Cars.BODIES[cfgOf(lane).body].stats || {}).ev || cfgOf(lane).diesel) return; // los eléctricos no petardean
    if (lane === 'me' && R.tune && !R.tune.bangs) return;
    for (let i = 0; i < n; i++) {
      const dt = i === 0 ? 0.015 : Math.pow(Math.random(), 0.8) * span;
      R.popQ.push({ t: R.clock + dt, lane, k: k * (0.45 + Math.random() * 0.7) * (1 - 0.5 * dt / (span || 1)) });
    }
  }
  function firePops() {
    const S = Scenes.get(R.map);
    R.popQ = R.popQ.filter(p => {
      if (p.t > R.clock) return true;
      const o = racer(p.lane), gap = Math.abs(o.d - R.me.d), far = p.lane !== 'me' ? Math.max(0.12, 0.8 - gap / 50) * (p.lane === 'rv' ? 1 : 0.7) : 1;
      Snd.bang(p.k * far, p.lane !== 'me' ? Math.max(-0.8, Math.min(0.8, (o.d - R.me.d) / 25)) : -0.05, S.street ? 0.75 : 0.4);
      R.flame[p.lane] = R.flameD[p.lane] = 0.2 + 0.12 * Math.min(1.2, p.k); R.fireK[p.lane] = (0.6 + p.k * 0.8) * (p.lane === 'me' && R.tune ? R.tune.flame : 1);
      if (p.lane === 'me' && p.k > 0.95) R.shake = Math.max(R.shake, 0.1);
      return false;
    });
  }
  // Humo negro del escape: se queda en la carretera donde salió (d = metros) y crece hacia atrás
  function exhaustPuff(lane, s, a) {
    const r = racer(lane), cf = cfgOf(lane), bd = Cars.BODIES[cf.body];
    if (cf.outlet === 'capo' || cf.diesel) return;
    R.puffs.push({ kind: 'humo_negro', d: r.d - bd.L * MPU() + 0.1, lane, t: 0, life: 1.3 + 0.5 * (R.tl[lane] || 0), s, a, ex: true, vx: r.v * 0.8 }); // v0.16: la nube sigue un poco al coche
  }
  function nos() { if (R && R.phase === 'race' && Phys.nitro(R.me)) { Snd.nos(); G.Metas && G.Metas.ev('nos'); R.shake = 0.5; G.vib && G.vib([60, 30, 60]); say('¡NITRO!', '#7fe8ff'); R.fx.push({ k: 'edge', col: '127,232,255', t: 0, life: 0.6 }, { k: 'zoom', t: 0, life: 0.9 }); } }
  function press(x, y, id) {
    if (inB(BTN.horn, x, y)) horn();
    else if (inB(BTN.gas, x, y)) gasDown(id);
    else if (inB(BTN.up, x, y)) upShift();
    else if (inB(BTN.down, x, y)) { if (R.phase === 'race') Phys.shiftDown(R.me); }
    else if (inB(BTN.nos, x, y)) nos();
  }
  function release(id) { if (id === input.gasId) { input.gas = false; input.pre = false; input.burn = false; input.gasId = null; R && (R.autoAt = 0); } }
  function key(k, down) {
    if (k === ' ' || k === 'ArrowUp' || k === 'w') { if (down) gasDown('key'); else release('key'); }
    else if (!down) return;
    else if (k === 'ArrowRight' || k === 'e' || k === 'd') upShift();
    else if ((k === 'ArrowLeft' || k === 'q' || k === 'a') && R.phase === 'race') Phys.shiftDown(R.me);
    else if (k === 'n' || k === 'Shift') nos();
    else if (k === 'h') horn();
  }
  // v0.17: bocina. El rival a veces contesta.
  function horn() {
    if (!R || R.phase === 'done') return;
    Snd.horn(); R.hornT = 0.35; G.Metas && G.Metas.ev('horn');
    if (Math.random() < 0.55) setTimeout(() => { if (R) Snd.horn(['claxon', 'claxon2', 'claxon4', 'claxon3'][Math.random() * 4 | 0], 0.35, 0.3); }, 500 + Math.random() * 400);
  }

  // ---------- Lógica ----------
  // fantasma: posición grabada cada 0,05 s desde el verde
  // v0.25: rival EN DIRECTO (js/vivo.js): las posiciones llegan por la red cada 0,05 s; si faltan, se adelanta con su velocidad
  function liveStep(rr) {
    const gh = R.o.ghost, t = R.phase === 'race' ? R.clock - R.greenAt : 0, tr = gh.tr, n = tr.length, k = t / 0.05;
    let d = 0;
    if (n && k <= n - 1) { const i = Math.floor(k), f = k - i; d = i >= n - 1 ? tr[n - 1] : tr[i] + (tr[i + 1] - tr[i]) * f; }
    else if (n >= 2) d = tr[n - 1] + Math.max(0, (tr[n - 1] - tr[n - 2]) / 0.05) * Math.min(0.6, (k - (n - 1)) * 0.05);
    else if (n) d = tr[0];
    if (!gh.fin) d = Math.min(d, R.D.d - 0.4);
    d = Math.max(rr.d, d);
    const v = Math.max(0, (d - rr.d) / DT); rr.v += (v - rr.v) * 0.2; rr.d = d;
    if (!rr.launched && d > 0.02) { rr.launched = true; rr.throttle = true; }
    rr.gear = Math.min(rr.car.gears.length, 1 + (rr.v / 14 | 0)); rr.rpm = Math.min(rr.car.limiter, 2500 + (rr.v % 14) / 14 * 4800); rr.boost = rr.car.maxBoost || 0; Phys.setZone(rr);
    if (rr.launched) rr.t = Math.max(0, t - gh.rt);
    if (gh.fin && !rr.finished && d >= R.D.d - 0.4) { R.ai.rt = gh.rt; rr.finished = true; rr.finishT = gh.et; rr.finishV = rr.v; rr.throttle = false; rr.d = Math.max(rr.d, R.D.d); }
  }
  function ghostStep(rr) {
    if (R.o.ghost.live) { liveStep(rr); return; }
    const gh = R.o.ghost, t = R.phase === 'race' ? R.clock - R.greenAt : 0, tr = gh.tr, i = Math.min(tr.length - 1, Math.floor(t / 0.05)), f = t / 0.05 - i;
    const d = i >= tr.length - 1 ? tr[tr.length - 1] + (t - (tr.length - 1) * 0.05) * 60 : tr[i] + (tr[i + 1] - tr[i]) * Math.max(0, f);
    const v = Math.max(0, (d - rr.d) / DT); rr.v += (v - rr.v) * 0.2; rr.d = d;
    if (!rr.launched && d > 0.02) { rr.launched = true; rr.throttle = true; }
    rr.gear = Math.min(rr.car.gears.length, 1 + (rr.v / 14 | 0)); rr.rpm = Math.min(rr.car.limiter, 2500 + (rr.v % 14) / 14 * 4800); rr.boost = rr.car.maxBoost || 0; Phys.setZone(rr);
    if (rr.launched) rr.t = Math.max(0, t - gh.rt);
    if (!rr.finished && d >= R.D.d) { rr.finished = true; rr.finishT = gh.et; rr.finishV = rr.v; rr.throttle = false; }
  }
  function liveSend() { // v0.25: manda mis posiciones nuevas (de 2 en 2) y, al cruzar la meta, mi tiempo
    const L = R.o.live; R.liveI = R.liveI || 0;
    if (R.rec.length - R.liveI >= 2 || (R.me.finished && R.rec.length > R.liveI)) { L.send(R.liveI, R.rec.slice(R.liveI, R.liveI + 40)); R.liveI = Math.min(R.rec.length, R.liveI + 40); }
    if (R.me.finished && !R.liveFin) { R.liveFin = 1; L.fin(Math.round(R.me.rt * 1000) / 1000, Math.round(R.me.finishT * 1000) / 1000); }
  }
  function finish() {
    const m = R.me, o = R.o, four = R.ex.length > 0;
    const mine = m.rt + m.finishT, tot = l => { const r = racer(l); return r.finishT < 90 ? aiOf(l).rt + r.finishT : 999; };
    const theirs = tot('rv'), pos = 1 + rivals().filter(l => tot(l) < mine).length, win = pos === 1;
    const replay = o.career >= 0 && o.career < G.save.career;
    if (o.onFinish) { const f = o.onFinish; o.onFinish = null; f(win, pos); } // v0.55
    G.vib && G.vib(win ? [40, 60, 40, 60, 90] : [90]);
    const k = four ? [1, 0.35, 0.15, 0.08, 0.05][pos - 1] : win ? 1 : 0.08;
    let base = Math.round(o.reward * (win && replay ? 0.3 : 1) * k);
    const bonus = [];
    if (win && m.rt < PRT()) bonus.push(['Salida perfecta', Math.round(base * 0.1)]);
    if (win && R.shifts.p) bonus.push([`${R.shifts.p} cambios perfectos`, Math.round(base * 0.04 * R.shifts.p)]);
    { const pb = root.Patro ? Patro.bonus(Save.car().look) : 0; if (pb && base > 0) bonus.push(['🏷️ Patrocinadores +' + Math.round(pb * 100) + ' %', Math.round(base * pb)]); } // v0.41
    if (R.clima === 'lluvia' && base > 0) bonus.push(['🌧️ Lluvia +20 %', Math.round(base * 0.2)]); // v0.54
    { const pm = G.Piloto && !o.tutorial ? G.Piloto.fx.money() : 0; if (pm && base > 0) bonus.push(['💼 Negociante +' + Math.round(pm * 100) + ' %', Math.round(base * pm)]); } // v0.53
    if (G.vip && G.vip()) bonus.push(['👑 VIP ×2', Math.round(base + bonus.reduce((a, b) => a + b[1], 0))]); // v0.38
    const total = Math.round(base + bonus.reduce((a, b) => a + b[1], 0));
    const id = G.save.cur, bk = R.D.d === Phys.QUARTER ? id : id + '@' + (o.dist || 'cuarto'), best = G.save.best[bk], record = !best || m.finishT < best;
    if (record) G.save.best[bk] = m.finishT;
    G.save.stats.races++; if (win) G.save.stats.wins++;
    const unlocked = win && o.career >= 0 && o.career === G.save.career;
    if (unlocked) G.save.career++;
    Save.earn(total);
    // clasificación: tú y los rivales por tiempo total
    const table = [{ lane: 'me', name: 'TÚ', t: mine, et: m.finishT, v: m.finishV, rt: m.rt }]
      .concat(rivals().map(l => ({ lane: l, name: nameOf(l), t: tot(l), et: racer(l).finishT, v: racer(l).finishV, rt: aiOf(l).rt }))).sort((a, b) => a.t - b.t);
    R.result = { win, pos, mine, theirs, record, base: Math.round(base), bonus, total, unlocked, table, ghost: { rt: Math.round(m.rt * 1000) / 1000, et: Math.round(m.finishT * 1000) / 1000, tr: R.rec.slice() } };
    if (G.Clip) G.Clip.caption((win ? '¡GANADA! ' : '') + m.finishT.toFixed(3).replace('.', ',') + ' s'); // v0.70: texto del clip
    R.result.xp = G.Piloto && !o.tutorial ? G.Piloto.gain({ win, pos: four ? pos : 0, pstart: m.rt < PRT(), pshift: R.shifts.p }) : null; // v0.53
    R.phase = 'done'; R.doneAt = R.clock;
    wear(m);
    if (win) for (let i = 0; i < 90; i++) R.conf.push({ x: Math.random() * W, y: -10 - Math.random() * 120, vx: (Math.random() - 0.5) * 60, vy: 40 + Math.random() * 80, r: Math.random() * 6, vr: (Math.random() - 0.5) * 10, c: ['#ff7a2f', '#ffd36b', '#4dff9a', '#2fd6ff', '#ff4fd8', '#ffffff'][i % 6] });
    { const X = popPower(); crackle('me', Math.round(3 + X.n * 4), 1.3, X.k * 0.9); for (const l of rivals()) crackle(l, 3, 1, l === 'rv' ? 0.8 : 0.6); }
    if (win) { Snd.cash(); setTimeout(() => Snd.fx('publico', 0.7), 250); }
    if (G.Metas && !o.tutorial) { G.Metas.ev('race'); if (win) { G.Metas.ev('win'); if (o.map) G.Metas.ev('win_' + o.map); } if (m.rt < PRT()) G.Metas.ev('pstart'); if (R.shifts.p) G.Metas.ev('pshift', R.shifts.p); }
  }
  // v0.33: cada carrera gasta un poco el motor (más si va muy preparado o tiras de nitro). Se arregla en TALLER › REPARAR.
  function wear(m) {
    if (R.o.tutorial) return;
    const U = Save.car().up, was = +U.mec || 0;
    const w = (0.004 + 0.004 * (R.tl.me || 0) + (m.car.nitroPower && m.nosLeft < m.car.nitroTime ? 0.006 : 0)) * (G.Piloto ? G.Piloto.fx.wear() : 1);
    U.mec = Math.round(Math.min(1, was + w) * 1000) / 1000;
    if (was < 0.3 && U.mec >= 0.3) G.toast('🔧 El motor empieza a fallar: llévalo a TALLER › REPARAR', '#ffb347');
  }
  // Tutorial (v0.14): la carrera va a cámara lenta mientras te explica qué tocar
  function tutStep() {
    if (!R || !R.o.tutorial || R.phase === 'done') return null;
    const m = R.me;
    if (R.phase === 'lights') return { t: 'Mira el semáforo. En VERDE, pulsa ACELERAR', b: BTN.gas, slow: 1 };
    if (!m.launched) return { t: '¡AHORA! ¡ACELERAR!', b: BTN.gas, slow: 0.15 };
    if (m.shifting <= 0 && m.rpm >= m.car.shiftLo && m.gear < 4 && !m.finished) return { t: '¡ZONA AZUL! SUBE DE MARCHA', b: BTN.up, slow: 0.2 };
    if (m.gear >= 3 && m.car.nitroPower && m.nosLeft > 0 && !m.nos && !m.finished) return { t: 'Pulsa NITRO para el empujón final', b: BTN.nos, slow: 0.35 };
    if (!input.gas && !m.finished) return { t: 'Mantén pulsado ACELERAR', b: BTN.gas, slow: 0.3 };
    return null;
  }
  // v0.40: BURNOUT antes de la salida. Mantener ACELERAR quema las gomas: suben de temperatura y, en su punto, agarran
  // más al salir (menos patinazo). Si te pasas, se recalientan y agarran menos. Si no tocas nada, se sale igual.
  const GRIP = tt => tt < 0.72 ? 1 + 0.06 * Math.max(0, tt - 0.3) / 0.42 : tt <= 0.98 ? 1.06 : Math.max(0.94, 1.06 - (tt - 0.98) * 0.6);
  const tyreTxt = tt => tt < 0.5 ? ['GOMAS FRÍAS', '#7fb8ff'] : tt < 0.72 ? ['GOMAS TEMPLADAS', '#ffe07a'] : tt <= 0.98 ? ['¡GOMAS EN SU PUNTO!', G.COL.GREEN] : ['GOMAS RECALENTADAS', G.COL.RED];
  function burnUpdate(dt) {
    R.burnT += dt;
    if (input.burn) {
      R.burned = 1; R.idleT = 0; R.tt = Math.min(1.25, R.tt + dt * 0.36);
      R.ls.me = 0.12; R.shake = Math.max(R.shake, 0.05);
      if (Math.random() < dt * 4) G.vib && G.vib(12);
    } else { R.idleT += dt; R.tt = Math.max(0.3, R.tt - dt * 0.03); }
    const rb = R.burnT > 0.5 && R.burnT < 1.9; R.rv.throttle = rb; if (rb) R.ls.rv = 0.12; // el rival también quema rueda
    if ((R.burned && R.idleT > 0.7) || (!R.burned && R.idleT > 2.8) || R.burnT > 9) {
      R.phase = 'lights'; R.seq = R.seq.map(v => v + R.clock); R.greenAt += R.clock; if (input.burn) input.pre = true; input.burn = false; /* si sigues pisando, pasa al two-step */
      R.me.gk = GRIP(R.tt); R.rv.throttle = false; if (R.ai.L.perf >= 1) R.rv.gk = 1.03; const T = tyreTxt(R.tt); if (R.burned) say(T[0], T[1]); else say('PREPARADOS', '#ffffff');
      if (R.burned && R.tt >= 0.72 && R.tt <= 0.98) { G.Metas && G.Metas.ev('burn'); R.fx.push({ k: 'edge', col: '77,255,154', t: 0, life: 0.5 }); }
    }
  }
  function update(dt) {
    if (!R) return;
    if (R.replay) { replayUpdate(dt); return; }
    if (R.slow > 0) { R.slow -= dt; dt *= 0.3; } // cámara lenta al cruzar la meta
    // v0.42: FOTO FINISH. Si el primero cruza la meta con el otro a menos de 4 m, cámara lenta larga, bandas de cine y flash
    if (!R.pf && !R.o.tutorial && (R.me.finished || R.rv.finished)) {
      const g = Math.abs(R.me.d - R.rv.d); R.pf = { on: g < 4, t: 0 };
      if (R.pf.on) { R.slow = Math.max(R.slow, 1.5); R.slowDone = 1; Snd.fx('flash', 0.7); setTimeout(() => R && Snd.fx('publico', 0.5), 250); G.vib && G.vib([20, 50, 20]); for (let i = 0; i < 22; i++) R.bulbs.push({ x: Math.random() * W, y: 110 + Math.random() * 80, t: -Math.random() * 1.4 }); }
    }
    if (R.pf) R.pf.t += dt;
    if (R.me.finished && !R.slowDone) { R.slowDone = 1; R.slow = 0.35; for (let i = 0; i < 14; i++) R.bulbs.push({ x: Math.random() * W, y: 120 + Math.random() * 60, t: -Math.random() * 0.8 }); }
    const tut = tutStep(); if (tut && R.phase !== 'lights') dt *= tut.slow;
    R.clock += dt;
    if (R.phase === 'burn') burnUpdate(dt);
    if (R.phase === 'lights') {
      while (R.lights < 3 && R.clock >= R.seq[R.lights]) { R.lights++; Snd.beep(620, 0.12); }
      if (R.clock >= R.greenAt) { R.phase = 'race'; R.lights = 4; R.greenWall = performance.now() / 1000; Snd.beep(1040, 0.3); say('¡YA!', G.COL.GREEN); R.preGreen = !!input.pre; if (input.pre) R.autoAt = R.clock + 0.26 + Math.random() * 0.08; }
      if (input.pre && R.phase === 'lights') { // two-step: el motor rebota en el limitador de salida
        const c = R.me.car, top = (c.launchRpm || 4500) + 400;
        R.me.rpm += (top - (Math.random() < 0.35 ? 700 : 0) - R.me.rpm) * Math.min(1, dt * 14);
        const X = popPower(); if (!X.off && Math.random() < dt * (2 + 6 * R.tl.me + 3 * X.n)) crackle('me', 1, 0, X.k * 0.6);
        if (R.tl.me > 0.35 && Math.random() < dt * 3 * R.tl.me) exhaustPuff('me', 0.25 + 0.25 * R.tl.me, 0.4);
      } else if (R.phase === 'lights') R.me.rpm += (R.me.car.idle - R.me.rpm) * Math.min(1, dt * 5);
    }
    if (R.autoAt && R.clock >= R.autoAt && input.pre) { R.autoAt = 0; const id = input.gasId; input.pre = false; gasDown(id); }
    if (R.phase !== 'lights') {
      R.me.throttle = input.gas;
      acc += dt;
      while (acc >= DT) {
        acc -= DT;
        for (const l of rivals()) {
          const rr = racer(l);
          if (l === 'rv' && R.o.ghost) { ghostStep(rr); continue; } // reto de un amigo: el rival repite su carrera grabada
          if (R.phase === 'race') Phys.driveAI(aiOf(l), rr, R.clock - R.greenAt);
          const g = rr.gear; Phys.step(rr, DT);
          if (rr.gear !== g && R.tl[l] > 0.3) exhaustPuff(l, 0.3 + 0.3 * R.tl[l], 0.6);
          if (rr.gear !== g && (l === 'rv' || Math.random() < 0.6)) crackle(l, 1 + (Math.random() < 0.5), 0.15, l === 'rv' ? 0.85 : 0.65);
        }
        const d0 = R.me.d; Phys.step(R.me, DT);
        // grabación (fantasma y comprobación del servidor): cada 0,05 s de física, interpolada dentro del paso.
        // Va aquí dentro para que un tirón del móvil (un fotograma largo) no repita posiciones y luego salte.
        if (R.phase === 'race' && !R.me.finished) { const t1 = R.clock - R.greenAt - acc, t0 = t1 - DT;
          while (R.rec.length * 0.05 <= t1 && R.rec.length < 1200) { const f = Math.max(0, Math.min(1, (R.rec.length * 0.05 - t0) / DT)); R.rec.push(Math.round((d0 + (R.me.d - d0) * f) * 100) / 100); } }
      }
      if (R.phase === 'burn') for (const [r, on] of [[R.me, input.burn], [R.rv, R.rv.throttle]]) { const c = r.car; r.rpm += ((on ? Math.min(c.limiter - 600, 5600) - (Math.random() < 0.3 ? 500 : 0) : c.idle) - r.rpm) * Math.min(1, dt * 9); }
      if (R.o.live) liveSend();
      tapeRec();
      if (R.phase === 'race' && R.me.finished && rivals().every(l => racer(l).finished || R.me.t > racer(l).t + 4)) {
        for (const l of rivals()) if (!racer(l).finished) racer(l).finishT = 99;
        finish();
      }
      const wet = R.wet;
      if (Scenes.get(R.map).dirt && R.phase === 'race') for (const l of ['me'].concat(rivals())) { const cf = cfgOf(l); if (cf) cf.mud = Math.min(1, (cf.mud || 0) + racer(l).v * dt * 0.0006); } // v0.27: barro
      for (const lane of ['me'].concat(rivals())) {
        const r = racer(lane), cf = cfgOf(lane), bd = Cars.BODIES[cf.body], rear = r.d - (bd.L - bd.wheels[0]) * MPU(), front = r.d - (bd.L - bd.wheels[1]) * MPU();
        const spr = Scenes.img('fx_humo');
        // v0.33: salida de drag: las ruedas de atrás patinan un momento al ponerse en verde (más con más potencia y si
        // salías con el motor arriba; menos con mejores gomas). Es solo de imagen y sonido: el tiempo lo decide la física.
        if (R.ls[lane] > 0) R.ls[lane] -= dt;
        const vs = r.spin || R.ls[lane] > 0; r.vspin = vs;
        R.wx[lane] = (R.wx[lane] || 0) + (vs ? (7 + r.v * 0.35) / 0.32 * dt : 0);
        R.spT[lane] = vs ? (R.spT[lane] || 0) + dt : 0;
        if (vs) { const k = R.skid.find(q => q.lane === lane && q.open); if (k) k.d1 = rear; else if (R.skid.length < 40) R.skid.push({ lane, d0: rear, d1: rear, open: true }); } // v0.23: goma en el asfalto
        else for (const q of R.skid) if (q.lane === lane) q.open = false;
        if (vs && spr && Math.random() < dt * (6 + 16 * Math.min(1, R.spT[lane] / 0.45))) // humo de rueda quemando: va a más, crece y se queda atrás
          R.puffs.push({ kind: 'humo', d: rear + 0.4, lane, t: 0, life: 1.9 + Math.random() * 0.8, s: (0.42 + Math.random() * 0.22) * (lane === 'rv' ? 0.85 : 1), a: wet ? 0.55 : 0.85, vx: -0.6 - Math.random() * 1.4 });
        if (!R.seen[lane] && r.launched) { // salida: bocanada negra y, si va bajo, chispas de los bajos
          R.seen[lane] = 1;
          { const upL = lane === 'me' ? Save.car().up : lane === 'rv' ? R.o.rivalUp || {} : {}, ev = Cars.BODIES[cf.body].stats.ev;
            R.ls[lane] = Math.max(0.2, Math.min(0.95, 0.3 + (R.tl[lane] || 0) * 0.75 + (lane === 'me' && R.preGreen ? 0.22 : 0) - (upL.gomas || 0) * 0.05)) * (ev ? 0.6 : 1) * (lane === 'me' ? Math.max(0.55, 1 - ((R.me.gk || 1) - 1) * 5) : 1);
            if (lane === 'me') { R.shake = Math.max(R.shake, 0.35); G.vib && G.vib([28, 40, 18]); } } exhaustPuff(lane, 0.5 + 0.4 * R.tl[lane], 0.8);
          for (let i = 0; i < Math.round(R.tl[lane] * 4); i++) setTimeout(() => R && exhaustPuff(lane, 0.55 + 0.35 * R.tl[lane] + Math.random() * 0.2, 0.85), 90 + i * 110);
          if ((cf.height | 0) >= 1 || r.spin) R.att.push({ lane, t: 0, life: 0.4, s: 0.45 + 0.1 * (cf.height | 0) });
        }
        { const T = R.tl[lane], thr = lane === 'me' ? input.gas : r.throttle; // con mucho tuning: humo negro a todo gas y calor del escape
          if (T > 0.35 && thr && r.launched && !r.finished && r.rpm > 4800 && r.gear <= 3 && Math.random() < dt * (2 + 9 * T)) exhaustPuff(lane, 0.3 + 0.35 * T, 0.45 + 0.3 * T);
        }
        if (((vs && !spr) || r.nos > 0) && Math.random() < 0.8)
          R.parts.push({ d: rear - 2 * MPU(), lane, r: 5, a: vs ? (wet ? 0.35 : 0.6) : 0.25, y: 0, vy: -12 - Math.random() * 16, vx: -2 - Math.random() * 3 });
        if (wet && r.v > 6 && Math.random() < 0.6) // spray de agua detrás de la rueda
          R.parts.push({ d: rear - 3 * MPU(), lane, r: 3, a: Math.min(0.3, r.v / 120), y: -2, vy: -8 - Math.random() * 10, vx: -1 - r.v * 0.08, c: '200,215,235' });
        if (wet && r.v > 1.5) for (const p of Scenes.puddleList(R.map, r.d - 8, r.d + 1)) {
          if (p.lane !== lane) continue;
          for (const wd of [rear, front]) if (Math.abs(wd - p.d) < p.w / 2) {
            if (lane === 'me' && !R.splashed[p.k]) { R.splashed[p.k] = 1; Snd.splash && Snd.splash(Math.min(1, r.v / 40)); }
            const sk = lane + p.k + (wd === rear ? 'r' : 'f');
            if (!R.splKey[sk]) { R.splKey[sk] = 1; R.spl.push({ d: wd, lane, t: 0, s: Math.min(1.6, 0.8 + r.v / 50) }); }
            for (let i = 0; i < 3; i++) R.parts.push({ d: wd + (Math.random() - 0.3) * 0.6, lane, r: 1.2 + Math.random(), a: 0.95, y: 0, vy: -(70 + Math.random() * 110) * Math.min(1.4, 0.4 + r.v / 30), vx: -1 - Math.random() * 3, g: 380, c: '215,230,250' });
          }
        }
      }
    }
    for (const p of R.parts) { if (p.g) { p.vy += p.g * dt; p.a -= dt * 1.2; if (p.y > 2) p.a = 0; } else { p.r += dt * 30; p.a -= dt * 0.75; } p.y += p.vy * dt; p.d += p.vx * dt; }
    R.parts = R.parts.filter(p => p.a > 0);
    for (const p of R.puffs) { p.t += dt; p.d += (p.vx || 0) * dt; } R.puffs = R.puffs.filter(p => p.t < p.life);
    for (const p of R.att) p.t += dt; R.att = R.att.filter(p => p.t < p.life);
    for (const l of ['me'].concat(rivals())) { const rr = racer(l); if (rr.finished && rr.v > 22 && R.tl[l] > 0.4 && !R.chute[l]) R.chute[l] = { t: 0 }; if (R.chute[l]) { R.chute[l].t += dt; if (R.chute[l].t > 0.3) rr.v = Math.max(0, rr.v - dt * 9); } } // el paracaídas frena de verdad
    for (const f of R.fx) f.t += dt; R.fx = R.fx.filter(f => f.t < f.life);
    { // v0.42: líneas de velocidad (más con más velocidad; azules con el nitro)
      const m = R.me, k = Math.max(0, (m.v - 28) / 40) + (m.nos > 0 ? 0.8 : 0); R.lines = R.lines || [];
      if (!m.finished && k > 0 && R.lines.length < (root.DEVICE && DEVICE.low ? 14 : 34) && Math.random() < dt * 40 * k) { const top = Math.random() < 0.62; R.lines.push({ x: W + 20, y: top ? 44 + Math.random() * 150 : 326 + Math.random() * 30, len: 60 + Math.random() * 140 * Math.min(1.5, k), sp: 1400 + m.v * 30, a: 0.22 + Math.random() * 0.33 * Math.min(1, k), n: m.nos > 0 }); }
      for (const l of R.lines) l.x -= l.sp * dt; R.lines = R.lines.filter(l => l.x + l.len > -10);
    }
    for (const p of R.conf) { p.vy += 30 * dt; p.x += p.vx * dt + Math.sin(R.clock * 3 + p.r) * 0.6; p.y += p.vy * dt; p.r += p.vr * dt; }
    for (const b of R.bulbs) b.t += dt;
    { // cámara: el coche se queda un poco atrás al acelerar fuerte y con el nitro (sensación de empuje)
      const m = R.me, tgt = FRONT_X - Math.max(0, Math.min(14, m.acc || 0)) * 2.6 - (m.nos > 0 ? 18 : 0) + (m.finished ? 150 : 0); // tras la meta la cámara se adelanta para ver la frenada
      R.camX += (tgt - R.camX) * Math.min(1, dt * 2.5);
      const zt = 1 - Math.min(0.24, Math.max(0, m.v - 15) / 85 * 0.24) - (m.nos > 0 ? 0.03 : 0); // la cámara se aleja con la velocidad
      R.z += (zt - R.z) * Math.min(1, dt * 1.2);
    }
    for (const p of R.spl) p.t += dt / 0.45; R.spl = R.spl.filter(p => p.t < 1);
    // soltar el acelerador con el motor alto: ráfaga de petardeo; tocar el corte: ¡bang!
    if (R.phase !== 'lights') {
      const X = popPower(), m0 = R.me;
      if (R.gasWas && !input.gas && m0.rpm > 3500) crackle('me', Math.round(2 + X.n * 4 * (0.7 + Math.random() * 0.6)), 1.1, X.k * 0.85);
      if (m0.cut > 0 && !R.cutWas && input.gas && Math.random() < (X.cut ? 0.85 : 0.3 + X.n * 0.25)) crackle('me', 1, 0, X.k * 0.75);
      R.gasWas = input.gas; R.cutWas = m0.cut > 0;
    }
    firePops();
    for (const l in R.flame) R.flame[l] -= dt;
    R.shake = Math.max(0, R.shake - dt); R.hornT = Math.max(0, (R.hornT || 0) - dt);
    const m = R.me, gap = Math.abs(R.rv.d - m.d);
    // v0.51: al cambiar de marcha se levanta el pie y en el corte el motor «rebota»: el sonido cae un instante, como en la realidad
    const lift = r => (r.shifting > 0 && !r.car.flatShift) || r.cut > 0;
    Snd.engine('me', m.rpm, (input.gas || input.pre || input.burn) && R.phase !== 'done' && !lift(m), m.boost, true, 1);
    Snd.engine('rv', R.rv.rpm, R.rv.throttle && !R.rv.finished && !lift(R.rv), R.rv.boost, true, Math.max(0.06, 0.5 - gap / 70));
    Snd.place('rv', (R.rv.d - m.d) / 25, gap / 90); Snd.place('me', 0, 0);
    Snd.screech(m.vspin ? (m.spin ? 1 : 0.75) : 0);
    R.windT = (R.windT || 0) - dt; if (m.v > 52 && !m.finished && R.windT <= 0) { Snd.fx('viento', Math.min(0.4, 0.12 + (m.v - 52) / 90)); R.windT = 2.7; } // v0.23: viento
    Snd.rain(Math.max(Scenes.get(R.map).rain || 0, R.clima === 'lluvia' ? 0.8 : 0));
  }

  // ---------- Dibujo ----------
  function drawCar(r, lane, cfg, x, reflect) {
    const lift = r.launched && !r.finished && r.t < 1.6 ? R.tl[lane] * 0.03 * Math.max(0, Math.min(1, (r.acc || 0) / 10)) * (1 - r.t / 1.6) * (r.gear <= 2 ? 1 : 0.3) : 0;
    r = Object.create(r); r.pitch = (r.pitch || 0) + lift;
    const shake = r.launched && !r.finished && Math.random() < 0.4 ? -1 : 0, c = G.ctx, gy = LANE[lane], P = CP * LSC[lane];
    if (reflect) { // reflejo en el asfalto mojado
      c.save(); c.beginPath(); c.rect(-50, gy, W * 2, lane === 'me' ? 26 : 6); c.clip();
      c.globalAlpha = 0.28; c.translate(0, 2 * gy + 2); c.scale(1, -1);
      Cars.draw(c, cfg, x, gy, P, r.d / 0.32, { pitch: r.pitch });
      c.restore();
    }
    const ghost = lane === 'rv' && R.o.ghost && !R.o.ghost.live; if (ghost) { c.save(); c.globalAlpha = 0.62; }
    const W8 = { rearAng: r.d / 0.32 + (R.wx[lane] || 0), wspd: r.v / 0.32, rspd: (r.v + (r.vspin ? 7 + r.v * 0.35 : 0)) / 0.32, squash: r.launched && !r.finished && r.t < 1.4 ? Math.max(0, Math.min(1, (r.acc || 0) / 12)) * (1 - r.t / 1.4) : 0 };
    Cars.draw(c, cfg, x, gy, P, r.d / 0.32, Object.assign({ beam: true, brake: r.finished && r.v > 0.5, fire: R.flame[lane] > 0, fireF: 1 - R.flame[lane] / R.flameD[lane], fireK: R.fireK[lane], nos: r.nos > 0, shake, pitch: r.pitch }, W8));
    const up = lane === 'me' ? Save.car().up : lane === 'rv' ? R.o.rivalUp || {} : {};
    const e = Cars.exhaustAt(cfg, x, gy, P), density = Cars.smokeStrength(cfg, up, (r.throttle || (lane === 'me' && input.pre)) && r.rpm > 1600 && !r.finished, r.boost);
    Cars.drawExhaustSmoke(c, e.x, e.y, P, R.clock, r.v, density, e.angle, 'race:' + lane, cfg.smokeCol, PPM);
    if (+up.mec >= 0.6) Cars.drawSteam(c, cfg, x, gy, P, r.v, +up.mec, 'steam:' + lane, PPM);
    if (ghost) c.restore();
  }
  function scene() {
    const c = G.ctx, cam = R.replay ? R.replay.camD : R.me.d, S = Scenes.get(R.map);
    c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip();
    if (!R.replay && (R.shake > 0 || R.me.v > 40)) { const k = R.shake * 6 + (R.me.v > 40 ? 0.6 : 0); c.translate((Math.random() - 0.5) * k, (Math.random() - 0.5) * k); }
    // v0.17: cuanto más rápido, más se aleja la cámara (se escala desde abajo, como en conducción libre)
    const z = R.z || 1, Wz = W / z, Lz = Object.assign({}, L, { W: Wz, top: H - H / z });
    c.translate(0, H); c.scale(z, z); c.translate(0, -H);
    Scenes.draw(c, R.map, cam, PPM, R.clock, Lz);
    climaSky(c, Lz, S);
    const CX = (R.camX || FRONT_X) / z, sx = d => CX + (d - cam) * PPM;
    Scenes.poles(c, R.map, cam, PPM, sx, Lz);
    for (const m of R.D.marks) {
      const x = sx(m.d); if (x < -40 || x > Wz + 40) continue;
      c.fillStyle = '#1b2029'; c.fillRect(x - 1, L.roadTop - 30, 2, 26);
      G.rr(x - 20, L.roadTop - 46, 40, 18, 3); c.fill(); G.text(m.l, x, L.roadTop - 32, 13, G.COL.GOLD, 'center');
    }
    const x0 = sx(0); if (x0 > -10 && x0 < Wz + 10) { c.fillStyle = '#f2f2f2'; c.fillRect(x0, L.roadTop + 4, 5, L.curbY - L.roadTop - 6); }
    const fx = sx(R.D.d);
    if (fx > -20 && fx < Wz + 20) for (let y = L.roadTop + 4; y < L.curbY - 2; y += 7) for (let k = 0; k < 2; k++) { c.fillStyle = ((y / 7 | 0) + k) % 2 ? '#111' : '#f5f5f5'; c.fillRect(fx + k * 7, y, 7, 7); }
    // árbol de luces junto a la salida (al otro lado de la calzada)
    const tx = sx(2.6);
    if (tx > -40 && tx < Wz + 40) Scenes.tree(c, tx, L.roadTop + 6, 118, [1, R.lights > 0, R.lights > 1, R.lights > 2, R.lights > 3, 0]);
    Scenes.puddles(c, R.map, cam, PPM, sx, LANE, R.clock);
    rubber(c, sx);
    const smoke = p => { c.fillStyle = `rgba(${p.c || '214,218,226'},${p.a})`; c.beginPath(); c.arc(sx(p.d), LANE[p.lane] - 6 + p.y, p.r, 0, 7); c.fill(); };
    const spl = lane => { for (const p of R.spl) if (p.lane === lane) Scenes.splash(c, sx(p.d), LANE[lane] + 2, p.t, p.s * (lane === 'rv' ? 0.9 : 1)); };
    // humo (de ruedas y del escape) y chispas de los bajos, pegadas al coche
    const puffs = lane => { for (const p of R.puffs) if (p.lane === lane) {
      const k = p.t / p.life, y = LANE[lane] + (p.ex ? -Cars.BODIES[cfgOf(lane).body].R * Cars.K * CP * LSC[lane] * 0.9 : 2);
      const fi = Math.min(1, p.t / 0.14); // v0.33: aparece poco a poco y se diluye despacio (no de golpe)
      Scenes.fx(c, p.kind, k * ((root.FXMETA || {})[p.kind] || { n: 6 }).n, sx(p.d), y - k * 6 * LSC[lane], p.s * CP * LSC[lane] * (1 + k * 0.35), p.a * fi * fi * (3 - 2 * fi) * Math.pow(1 - k, 1.3));
    } };
    const sparks = (lane, x) => { for (const p of R.att) if (p.lane === lane) {
      const cf = cfgOf(lane), rear = x - Cars.BODIES[cf.body].L * Cars.K * CP * LSC[lane];
      c.save(); c.globalCompositeOperation = 'lighter'; Scenes.fx(c, 'chispas', p.t / p.life * 4, rear + 10, LANE[lane] - 1, p.s * CP * LSC[lane]); c.restore();
    } };
    for (const l of rivals().reverse()) { // de atrás hacia delante
      const rr = racer(l), x = sx(rr.d);
      for (const p of R.parts) if (p.lane === l) smoke(p);
      drawCar(rr, l, cfgOf(l), x, R.wet);
      sparks(l, x); puffs(l); spl(l);
    }
    for (const p of R.parts) if (p.lane === 'me' && !p.g) smoke(p);
    chute('rv', sx); for (const l of rivals()) if (l !== 'rv') chute(l, sx);
    const MX = sx(R.me.d);
    heat('me', MX);
    drawCar(R.me, 'me', R.cfg, MX, R.wet);
    chute('me', sx);
    sparks('me', MX); puffs('me');
    spl('me');
    for (const p of R.parts) if (p.lane === 'me' && p.g) smoke(p);
    if (R.me.nos > 0 || R.me.v > 55) { // líneas de velocidad
      c.fillStyle = R.me.nos > 0 ? 'rgba(160,230,255,.5)' : 'rgba(255,255,255,.18)';
      for (let i = 0; i < 12; i++) { const y = 40 + ((i * 71 + R.clock * 900) % 290), x = (Wz - ((R.clock * 2200 + i * 137) % (Wz + 160))); c.fillRect(x, y, 60 + i * 5, 1.5); }
    }
    Scenes.rain(c, R.map, R.clock, Lz, R.me.v, R.clima === 'lluvia' ? 0.85 : 0);
    c.restore();
    screenFx(c);
  }
  // v0.54: el tiempo en el fondo: cielo gris con lluvia, calima con calor y tono frío con frío
  function climaSky(c, L, S) {
    const w = R.clima; if (!w || w === 'seco') return;
    if (w === 'lluvia' && !S.rain) { c.fillStyle = 'rgba(28,36,52,.34)'; c.fillRect(0, L.top, L.W, L.roadTop - L.top + 40); }
    else if (w === 'calor') {
      c.fillStyle = 'rgba(255,150,60,.08)'; c.fillRect(0, L.top, L.W, L.bottom - L.top);
      c.fillStyle = 'rgba(255,240,220,.07)'; // calima: bandas que tiemblan sobre el asfalto
      for (let i = 0; i < 6; i++) { const y = L.roadTop - 6 + i * 5 + Math.sin(R.clock * 7 + i) * 1.5; c.fillRect(0, y, L.W, 2); }
    } else if (w === 'frio') { c.fillStyle = 'rgba(150,200,255,.09)'; c.fillRect(0, L.top, L.W, L.bottom - L.top); }
  }
  // Paracaídas de frenada (coches muy preparados, tras la meta)
  function chute(lane, sx) {
    const ch = R.chute[lane]; if (!ch) return;
    const r = racer(lane), c = G.ctx, cf = cfgOf(lane), bd = Cars.BODIES[cf.body], s = CP * LSC[lane], gy = LANE[lane];
    const rx = sx(r.d) - bd.L * Cars.K * s, ry = gy - bd.R * Cars.K * s * 1.6, k = Math.min(1, ch.t / 0.45), open = Math.min(1, Math.max(0, (ch.t - 0.15) / 0.35));
    const dx = 18 * s + 36 * s * k, cx = rx - dx, cy = ry - 10 * s * open + Math.sin(R.clock * 9) * 1.5 * open, rr = 4 * s + 15 * s * open;
    c.save(); c.strokeStyle = 'rgba(230,230,230,.8)'; c.lineWidth = 0.8;
    for (const o of [-1, -0.4, 0.4, 1]) { c.beginPath(); c.moveTo(rx, ry); c.lineTo(cx + rr * 0.35, cy + o * rr * 0.9); c.stroke(); }
    c.translate(cx, cy); c.scale(0.55, 1);
    for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#f4f4f4' : (lane === 'me' ? '#e63946' : '#3d8bff'); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, rr, Math.PI / 2 + i * Math.PI / 6, Math.PI / 2 + (i + 1) * Math.PI / 6); c.fill(); }
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, rr, Math.PI / 2, Math.PI * 1.5); c.stroke();
    c.restore();
  }
  // Aire caliente que tiembla detrás del escape (coches preparados o con el motor muy alto)
  function heat(lane, x) {
    const r = racer(lane), T = R.tl[lane]; if (T < 0.25 || !r.launched || r.finished) return;
    const c = G.ctx, cf = cfgOf(lane), bd = Cars.BODIES[cf.body], s = CP * LSC[lane], ex = x - bd.L * Cars.K * s, y = LANE[lane] - bd.R * Cars.K * s * 0.9;
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) {
      const k = ((R.clock * 2.2 + i / 6) % 1), xx = ex - 8 - k * 46, yy = y - k * 10 + Math.sin(R.clock * 25 + i * 2) * 2;
      c.fillStyle = `rgba(255,170,110,${0.06 * T * (1 - k)})`; c.beginPath(); c.ellipse(xx, yy, 10 + k * 14, 3 + k * 4, 0, 0, 7); c.fill();
    }
    c.restore();
  }
  // Destellos de borde, zoom de velocidad, viñeta, flashes de fotos y confeti
  function screenFx(c) {
    const m = R.me, vk = Math.max(0, Math.min(1, (m.v - 25) / 60));
    if (vk > 0) { const g = c.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, W * 0.62); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${0.35 * vk})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    for (const f of R.fx) {
      const k = f.t / f.life;
      if (f.k === 'edge') { const a = (1 - k) * 0.55, g = c.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.6); g.addColorStop(0, `rgba(${f.col},0)`); g.addColorStop(1, `rgba(${f.col},${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
      if (f.k === 'ring') { // v0.49: anillo azul que sale del cuentavueltas al cambiar en la zona (más gordo con racha)
        c.save(); c.globalAlpha = (1 - k) * 0.9; c.strokeStyle = f.n >= 3 ? '#7fe8ff' : '#4dff9a'; c.lineWidth = 2 + Math.min(4, f.n) * (1 - k);
        c.beginPath(); c.arc(470, 300, 54 + k * (30 + 8 * Math.min(4, f.n)), 0, 7); c.stroke(); c.restore(); }
      if (f.k === 'zoom') { // rayas que salen del centro
        c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,255,255,${0.22 * (1 - k)})`; c.lineWidth = 1.5;
        for (let i = 0; i < 26; i++) { const a = i * 2.39996, r0 = 120 + ((i * 53 + R.clock * 900) % 260); c.beginPath(); c.moveTo(W / 2 + Math.cos(a) * r0, H / 2 + Math.sin(a) * r0 * 0.6); c.lineTo(W / 2 + Math.cos(a) * (r0 + 70), H / 2 + Math.sin(a) * (r0 + 70) * 0.6); c.stroke(); }
        c.restore();
      }
    }
    for (const b of R.bulbs) if (b.t > 0 && b.t < 0.18) { const a = 1 - b.t / 0.18; c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(b.x, b.y, 0, b.x, b.y, 22); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(b.x - 22, b.y - 22, 44, 44); c.restore(); }
  }
  function dot(x, y, col) { const c = G.ctx; c.fillStyle = '#0b1620'; c.beginPath(); c.arc(x, y, 6.5, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(x, y, 4.5, 0, 7); c.fill(); }
  function top() {
    const c = G.ctx, m = R.me;
    c.fillStyle = 'rgba(6,10,16,.78)'; c.fillRect(0, 0, W, 38); c.fillStyle = 'rgba(44,58,74,.8)'; c.fillRect(0, 38, W, 1);
    G.rr(6, 8, 52, 22, 8); c.fillStyle = '#1a2430'; c.fill(); G.text('SALIR', 32, 23, 12, G.COL.INK, 'center', 800);
    if (R.phase !== 'done') G.hit(4, 4, 58, 30, () => { Snd.engine('me', 0, false, 0, false); Snd.engine('rv', 0, false, 0, false); Snd.screech(0); const f = R.o.after && R.phase !== 'done' ? R.o.after : null; G.mode = R.o.back || 'home'; R = null; if (f) f(false); });
    const et = m.launched ? (m.finished ? m.finishT : m.t) : 0;
    G.text('ET', 68, 25, 10, G.COL.MUTED, 'left', 700); G.text(G.fmt(et), 84, 26, 18, '#ffffff', 'left', 800, true);
    G.text('RT', 146, 25, 10, G.COL.MUTED, 'left', 700); G.text(m.rt !== undefined ? G.fmt(m.rt) : '-.---', 162, 26, 18, G.COL.GOLD, 'left', 800, true);
    const x0 = 234, x1 = 468, px = d => x0 + (x1 - x0) * Math.min(1, d / R.D.d);
    c.fillStyle = '#2b3a4a'; c.fillRect(x0, 12, x1 - x0, 3);
    c.fillStyle = G.COL.ORANGE; c.fillRect(x0, 12, px(m.d) - x0, 3);
    for (const k of R.D.marks) { c.fillStyle = '#5b6b7c'; c.fillRect(px(k.d) - 1, 8, 2, 11); G.text(k.l, px(k.d), 31, 9, G.COL.MUTED, 'center', 700); }
    for (const l of rivals().reverse()) dot(px(racer(l).d), 13.5, l === 'rv' ? G.COL.BLUE : DOT[l]);
    dot(px(m.d), 13.5, G.COL.ORANGE);
    G.rr(486, 8, 112, 22, 11); c.fillStyle = '#05090e'; c.fill();
    for (let i = 0; i < 4; i++) {
      const on = R.lights > i, col = i < 3 ? '#ffb020' : '#33ff8a';
      c.fillStyle = on ? col : '#1d2630'; c.beginPath(); c.arc(502 + i * 26, 19, 7, 0, 7); c.fill();
      if (on) { c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(500 + i * 26, 17, 2, 0, 7); c.fill(); }
    }
    if (R.ex.length) { // posición en directo
      const pos = 1 + rivals().filter(l => racer(l).d > m.d).length;
      G.text(pos + 'º', W - 8, 27, 20, pos === 1 ? G.COL.GOLD : '#ffffff', 'right', 900, true); G.text('de ' + (R.ex.length + 2), W - 36, 26, 10, G.COL.MUTED, 'right', 700);
    } else G.text(R.o.rivalName, W - 8, 25, 12, '#9fc4ff', 'right', 800, true);
    if (m.t200) G.text('100-200: ' + G.fmt(m.t200 - m.t100, 2) + ' s', 210, 36, 8, G.COL.MUTED, 'left', 700); /* v0.42: ya no pisa el RT */
  }
  function tach(cx, cy, Rr, r) { G.Gauge.draw(G.ctx, cx, cy, Rr, r, r.car); } // v0.49: la zona azul de TU coche (antes la de serie) // estilos en hud.js
  function pad(b, label, icon, on, col) {
    const c = G.ctx; G.rr(b.x, b.y, b.w, b.h, 12); c.fillStyle = on ? 'rgba(36,54,74,.9)' : 'rgba(20,28,38,.82)'; c.fill();
    c.lineWidth = 2; c.strokeStyle = on ? col : '#33404e'; c.stroke();
    if (icon) G.text(icon, b.x + b.w / 2, b.y + b.h / 2 + 2, 22, col, 'center', 800);
    G.text(label, b.x + b.w / 2, b.y + b.h / 2 + (icon ? 24 : 5), 14, G.COL.INK, 'center', 800, true);
  }
  function dash() {
    const c = G.ctx, r = R.me, k = r.car;
    const blink = (performance.now() / 70 | 0) % 2;
    // luces de cambio sobre el cuentavueltas
    G.rr(404, 226, 132, 16, 8); c.fillStyle = 'rgba(5,9,14,.85)'; c.fill();
    for (let i = 0; i < 10; i++) {
      const th = k.shiftLo * 0.62 + i * (k.shiftLo * 0.38) / 9;
      let col = i < 4 ? '#3dff7a' : i < 7 ? '#ffc53d' : '#ff4058', on = r.rpm >= th;
      if (r.rpm >= k.shiftLo) { col = r.rpm >= k.limiter - 60 ? '#ff4058' : '#7fe8ff'; on = blink; }
      c.fillStyle = on ? col : '#1f2a35'; c.beginPath(); c.arc(413 + i * 12.7, 234, 4.2, 0, 7); c.fill();
    }
    tach(470, 300, 52, r);
    // turbo: barra vertical
    const maxB = r.car.maxBoost;
    G.rr(406, 254, 10, 96, 5); c.fillStyle = 'rgba(5,9,14,.85)'; c.fill();
    if (maxB) { const h = 92 * Math.min(1, r.boost / maxB); c.fillStyle = '#7fe8ff'; G.rr(408, 348 - h, 6, h, 3); c.fill(); }
    G.text(maxB ? 'T' : '—', 411, 250, 10, maxB ? '#7fe8ff' : '#5b6b7c', 'center', 900);
    pad(BTN.up, 'SUBIR', '▲', r.rpm >= k.shiftLo && R.phase === 'race', '#7fe8ff'); pad(BTN.down, 'BAJAR', '', false, '#ff9a5c');
    if (r.car.nitroPower) {
      const b = BTN.nos, left = r.nosLeft / r.car.nitroTime;
      G.rr(b.x, b.y, b.w, b.h, 10); c.fillStyle = r.nos > 0 ? '#1d5a7a' : 'rgba(20,33,44,.9)'; c.fill(); c.lineWidth = 2; c.strokeStyle = left > 0 ? '#7fe8ff' : '#33404e'; c.stroke();
      c.fillStyle = 'rgba(127,232,255,.35)'; G.rr(b.x + 3, b.y + 3, (b.w - 6) * left, b.h - 6, 7); c.fill();
      G.text('NITRO', b.x + b.w / 2, b.y + 21, 14, left > 0 ? '#e8fbff' : '#4f5d6c', 'center', 900, true);
    }
    { // bocina
      const hb = BTN.horn, cx = hb.x + hb.w / 2, cy = hb.y + hb.h / 2, hon = (R.hornT || 0) > 0;
      c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.arc(cx + 2, cy + 3, hb.w / 2, 0, 7); c.fill();
      const g = c.createRadialGradient(cx - 5, cy - 7, 2, cx, cy, hb.w / 2); g.addColorStop(0, hon ? '#ffe9a0' : '#4b5563'); g.addColorStop(1, hon ? '#c78a12' : '#151a20');
      c.fillStyle = g; c.beginPath(); c.arc(cx, cy, hb.w / 2 - (hon ? 2 : 0), 0, 7); c.fill(); c.lineWidth = 2; c.strokeStyle = hon ? '#ffd36b' : 'rgba(150,165,180,.6)'; c.stroke();
      c.fillStyle = hon ? '#2a1a00' : '#d5e0ea'; c.beginPath(); c.moveTo(cx - 10, cy - 3); c.lineTo(cx - 3, cy - 3); c.lineTo(cx + 8, cy - 9); c.lineTo(cx + 8, cy + 9); c.lineTo(cx - 3, cy + 3); c.lineTo(cx - 10, cy + 3); c.closePath(); c.fill();
    }
    const b = BTN.gas, on = input.gas;
    G.rr(b.x, b.y, b.w, b.h, 12); c.fillStyle = on ? 'rgba(29,74,51,.92)' : 'rgba(20,28,38,.82)'; c.fill();
    c.lineWidth = 2; c.strokeStyle = on ? '#4dff9a' : R.phase === 'race' && !r.launched ? (blink ? '#4dff9a' : '#33404e') : '#33404e'; c.stroke();
    c.fillStyle = on ? '#2f7a52' : '#28323e';
    for (let y = b.y + 44; y < b.y + b.h - 10; y += 14) c.fillRect(b.x + 12, y, b.w - 24, 6);
    G.text('ACELERAR', b.x + b.w / 2, b.y + 27, 15, on ? '#4dff9a' : G.COL.INK, 'center', 800, true);
  }
  function msg() {
    if (!R.msg || R.phase === 'done') return;
    const age = R.clock - R.msg.at; if (age > 1.3 && R.phase !== 'lights') return;
    const c = G.ctx, k = Math.min(1, age * 8), a = R.phase === 'lights' ? 1 : Math.max(0, Math.min(1, (1.3 - age) * 3));
    c.globalAlpha = a; c.save(); c.translate(W / 2, 92); c.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k);
    G.outlined(R.msg.t, 0, 0, 32, R.msg.c, 'center'); c.restore(); c.globalAlpha = 1;
  }
  function results() {
    const c = G.ctx, res = R.result, m = R.me, r = R.rv, t = R.clock - R.doneAt;
    if (t < 0.8) return; // deja ver la llegada
    c.fillStyle = 'rgba(3,6,10,.55)'; c.fillRect(0, 0, W, H);
    const X = 130, Wd = 380;
    G.panel(X, 14, Wd, 332, 0.95);
    const four = R.ex.length > 0;
    G.outlined(four ? (res.win ? '¡1º! ¡GANASTE!' : res.pos + 'º PUESTO') : res.win ? '¡GANASTE!' : 'PERDISTE', W / 2, 52, 34, res.win ? G.COL.GREEN : four && res.pos <= 3 ? G.COL.GOLD : G.COL.RED, 'center');
    const tro = res.win && Scenes.img(R.o.boss ? 'trofeo_oro' : R.o.career >= 0 ? 'trofeo_plata' : 'trofeo_bronce');
    if (tro) { // copa que aparece con un rebote
      const k = Math.min(1, (t - 0.8) / 0.35), sc = k < 1 ? k * 1.15 : 1, h = 40 * sc, w = h * tro.width / tro.height;
      c.drawImage(tro, X + 40 - w / 2, 66 - h * 0.62, w, h); c.drawImage(tro, X + Wd - 40 - w / 2, 66 - h * 0.62, w, h);
    }
    if (R.photo && t > 1.2) G.button(X + Wd - 64, 20, 56, 22, 'FOTO', 'ghost', () => { R.showPhoto = true; }, 11);
    if (R.tape.length > 20 && t > 1.2) G.button(X + 8, 20, 86, 22, '▶ REPETIR', 'ghost', () => replayStart(), 11);
    if (t > 1.2 && G.Clip) { // v0.70: clip vertical y reto con enlace
      G.Clip.button(W - 66, 52, 20); G.text('CLIP', W - 66, 86, 10, '#ffffff', 'center', 800);
      if (R.D.d === Phys.QUARTER && res.ghost && res.ghost.tr.length >= 20 && !R.o.story) { const gh = res.ghost, mp = R.o.map; G.button(W - 122, 96, 114, 30, '🔗 RETAR', 'primary', () => G.Clip.shareRun(gh, { m: mp }), 12); }
    }
    let y = 68;
    if (res.unlocked) { G.text(R.o.boss ? '¡Jefe derrotado! Nueva zona abierta' : 'Siguiente rival desbloqueado', W / 2, y, 12, G.COL.GOLD, 'center', 800); y += 14; }
    if (res.record) { G.text('Nuevo récord con este coche', W / 2, y, 11, '#9fc4ff', 'center', 700); }
    if (four) { // clasificación de los cinco
      G.text('Pos.', X + 18, 100, 11, '#9fb2c6', 'left', 700); G.text('Piloto', X + 56, 100, 11, '#9fb2c6', 'left', 700);
      G.text('RT', X + 220, 100, 11, '#9fb2c6', 'right', 700); G.text('Total', X + 290, 100, 11, '#9fb2c6', 'right', 700); G.text('Vel. final', X + Wd - 18, 100, 11, '#9fb2c6', 'right', 700);
      res.table.forEach((e, i) => {
        const yy = 122 + i * 20, me = e.lane === 'me';
        if (me) { G.rr(X + 10, yy - 14, Wd - 20, 19, 5); c.fillStyle = 'rgba(255,122,47,.18)'; c.fill(); }
        dot(X + 26, yy - 4, me ? G.COL.ORANGE : e.lane === 'rv' ? G.COL.BLUE : DOT[e.lane]);
        G.text(i + 1 + 'º', X + 38, yy, 12, i === 0 ? G.COL.GOLD : '#ffffff', 'left', 900);
        G.text(e.name, X + 64, yy, 12, me ? G.COL.ORANGE : '#ffffff', 'left', 800);
        G.text(G.fmt(e.rt), X + 220, yy, 12, G.COL.INK, 'right', 700);
        G.text(e.t < 90 ? G.fmt(e.t) + ' s' : '—', X + 290, yy, 13, '#ffffff', 'right', 800);
        G.text(e.v ? G.speed(e.v) + ' ' + G.unit() : '—', X + Wd - 18, yy, 12, G.COL.INK, 'right', 700);
      });
    }
    const rows = four ? [] : [['', 'TÚ', R.o.rivalName.toUpperCase()],
      ['Tiempo (ET)', G.fmt(m.finishT) + ' s', r.finishT < 90 ? G.fmt(r.finishT) + ' s' : '—'],
      ['Reacción (RT)', G.fmt(m.rt) + ' s', G.fmt(R.ai.rt) + ' s'],
      ['Total', G.fmt(res.mine) + ' s', r.finishT < 90 ? G.fmt(res.theirs) + ' s' : '—'],
      ['Vel. final', G.speed(m.finishV) + ' ' + G.unit(), r.finishV ? G.speed(r.finishV) + ' ' + G.unit() : '—'],
      ['0–100 km/h', G.fmt(m.t100, 2) + ' s', r.t100 ? G.fmt(r.t100, 2) + ' s' : '—'],
      ['Cambios perfectos', R.shifts.p + ' de ' + R.shifts.t, '']];
    if (!four) rows.forEach((row, i) => {
      const yy = 100 + i * 19, head = i === 0;
      G.text(row[0], X + 18, yy, 12, '#9fb2c6', 'left', 600);
      G.text(row[1], X + 250, yy, 13, head ? G.COL.ORANGE : '#ffffff', 'right', 800);
      G.text(row[2], X + Wd - 18, yy, head ? 10 : 13, head ? '#9fc4ff' : G.COL.INK, 'right', 700);
    });
    c.fillStyle = G.COL.LINE; c.fillRect(X + 18, 228, Wd - 36, 1);
    G.text(res.win ? 'Premio' : four && res.pos <= 3 ? 'Premio del ' + res.pos + 'º' : 'Por participar', X + 18, 246, 12, '#9fb2c6', 'left', 700); G.text(G.money(res.base), X + Wd - 18, 246, 13, '#ffffff', 'right', 800);
    { const nb = res.bonus.length, two = nb > 3, lh = nb > 2 && !two ? 11 : 13, fs = nb > 2 ? 9.5 : 11; // v0.74: que no se monten con el XP y los botones
      res.bonus.forEach((b, i) => { const col = two ? i % 2 : 0, row = two ? i >> 1 : i, x0 = X + 18 + col * (Wd - 36) / 2, x1 = two ? x0 + (Wd - 36) / 2 - 10 : X + Wd - 18;
        G.text(b[0], x0, 260 + row * lh, fs, '#9fb2c6', 'left', 600); G.text('+' + G.money(b[1]), x1, 260 + row * lh, fs + 1, G.COL.GREEN, 'right', 800); }); }
    const shown = Math.min(res.total, Math.round(res.total * Math.min(1, (t - 0.8) / 0.8)));
    G.outlined('+' + G.money(shown), W / 2, 302, 26, G.COL.GOLD, 'center');
    if (res.xp) G.text('+' + res.xp.xp + ' XP' + (res.xp.up ? ' · ¡NIVEL ' + res.xp.L + '!' : ''), X + 18, 302, 11, '#ffd36b', 'left', 900); // v0.53 (v0.74: a la izquierda del total)
    const ST = R.o.story;
    if (ST && (res.win || ST.pierde)) G.button(X + 18, 310, Wd - 36, 30, 'CONTINUAR LA HISTORIA', 'primary', () => { const w = res.win; R = null; G.Story.after(w); }, 15);
    else if (ST) { G.button(X + 18, 310, 166, 30, 'REINTENTAR', 'primary', () => start(R.o), 15); G.button(X + Wd - 184, 310, 166, 30, 'TALLER', 'ghost', () => { G.backTo = 'talk'; G.mode = 'garage'; R = null; }, 15); }
    else if (R.o.after) G.button(X + 18, 310, Wd - 36, 30, R.o.afterLabel || 'CONTINUAR', 'primary', () => { const w = res.win, f = R.o.after, gh = res.ghost; R = null; f(w, gh, res); }, 15); // torneo, a cara o cruz, retos de amigos
    else if (R.o.tutorial && res.win) { // v0.83: tras la carrera de Nils, un solo botón claro que lleva al menú (y a la guía)
      G.button(X + 18, 310, Wd - 36, 30, 'CONTINUAR ›', 'primary', () => { G.mode = 'home'; R = null; }, 16);
    }
    else {
      G.button(X + 18, 310, 166, 30, 'REVANCHA', 'primary', () => start(R.o), 15);
      G.button(X + Wd - 184, 310, 166, 30, 'SALIR', 'ghost', () => { G.mode = R.o.back || 'home'; R = null; }, 15);
    }
    if (res.win && G.Coleccion) G.Coleccion.winCelebration(c, t - 0.8); // v0.29: celebración de la TIENDA ♦
  }
  function snap() { // copia de la pantalla sin el HUD, con marco y datos
    try {
      const o = document.createElement('canvas'); o.width = W; o.height = H; const g = o.getContext('2d');
      g.drawImage(G.ctx.canvas, G.view.x, G.view.y, G.view.w, G.view.h, 0, 0, W, H);
      const vg = g.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, W * 0.62); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(6,10,16,.78)'; g.fillRect(0, H - 40, W, 40);
      g.fillStyle = '#ff7a2f'; g.fillRect(0, H - 40, 5, 40);
      g.font = 'italic 900 20px "Saira Condensed", sans-serif'; g.fillStyle = '#ffffff'; g.textBaseline = 'middle'; g.fillText(G.L('FOTO DE LLEGADA'), 16, H - 26);
      const m = R.me, cfg = R.cfg;
      g.font = '700 12px "Saira Condensed", sans-serif'; g.fillStyle = '#9fb2c6';
      g.fillText(Cars.fullName(G.save.cur) + ' · ' + new Date().toLocaleDateString(root.ZA ? root.ZA.locale : 'es'), 16, H - 10);
      g.textAlign = 'right'; g.font = 'italic 900 22px "Saira Condensed", sans-serif'; g.fillStyle = '#ffd36b';
      g.fillText(G.fmt(m.finishT) + ' s · ' + G.speed(m.finishV) + ' ' + G.unit(), W - 112, H - 20);
      Cars.drawPlate(g, W - 100, H - 32, 88, cfg.plate || 'normal', cfg.plateTxt || 'RR·000', 0);
      g.textAlign = 'left'; g.font = 'italic 900 13px "Saira Condensed", sans-serif'; g.fillStyle = 'rgba(255,255,255,.75)'; g.fillText('ZONA AZUL', 14, 20);
      if (G.Vida) { G.Vida.drawPilot(g, W - 30, 32, 38); g.textAlign = 'right'; g.font = '800 10px "Saira Condensed", sans-serif'; g.fillStyle = '#ffffff'; g.fillText(G.save.online && G.save.online.apodo || G.L('PILOTO'), W - 56, 36); } // v0.24: tu piloto
      return o;
    } catch (e) { return null; }
  }
  function photoView() {
    const c = G.ctx, ph = R.photo; if (!ph) { R.showPhoto = false; return; }
    c.fillStyle = 'rgba(0,0,0,.8)'; c.fillRect(0, 0, W, H); G.hit(0, 0, W, H, () => {});
    const w = 528, h = w * H / W, x = (W - w) / 2, y = 12;
    c.fillStyle = '#f4f1e8'; c.fillRect(x - 6, y - 6, w + 12, h + 12); c.drawImage(ph, x, y, w, h);
    G.button(x, y + h + 12, 200, 30, 'GUARDAR FOTO', 'primary', () => {
      try { const a = document.createElement('a'); a.download = 'zona-azul-' + Date.now() + '.png'; a.href = ph.toDataURL('image/png'); document.body.appendChild(a); a.click(); a.remove(); G.toast('Foto guardada'); } catch (e) { G.toast('No se pudo guardar'); }
    }, 14);
    G.button(x + w - 140, y + h + 12, 140, 30, 'CERRAR', 'ghost', () => { R.showPhoto = false; }, 14);
  }
  // ---------- v0.23: goma en el asfalto ----------
  function rubber(c, sx) {
    for (const lane of ['me'].concat(rivals())) { // marcas viejas de la salida (de otras carreras)
      const y = LANE[lane] - 1, x0 = sx(-1), x1 = sx(22), s = LSC[lane];
      if (x1 < -20 || x0 > W * 2) continue;
      const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, 'rgba(8,8,10,.42)'); g.addColorStop(1, 'rgba(8,8,10,0)');
      c.fillStyle = g; c.fillRect(x0, y - 2.5 * s, x1 - x0, 2.2 * s); c.fillRect(x0, y + 2 * s, (x1 - x0) * 0.8, 1.6 * s);
    }
    c.fillStyle = 'rgba(10,10,12,.55)';
    for (const k of R.skid) { const x0 = sx(k.d0), x1 = sx(k.d1), s = LSC[k.lane]; if (x1 < -10 || x0 > W * 2) continue; c.fillRect(x0, LANE[k.lane] - 2 * s, Math.max(2, x1 - x0), 2.4 * s); }
  }
  // ---------- v0.23: repetición de la llegada ----------
  const TAPE_KEYS = ['d', 'v', 'rpm', 'gear', 'nos', 'spin', 'pitch', 'throttle', 'boost', 'acc', 't'];
  function tapeRec() {
    if (R.phase === 'lights') return;
    if (R.me.finished && !R.finClock) R.finClock = R.clock;
    if (R.finClock && R.clock > R.finClock + 1.8) return;
    const f = { c: R.clock, r: {} };
    for (const l of ['me'].concat(rivals())) { const r = racer(l); f.r[l] = TAPE_KEYS.map(k => typeof r[k] === 'boolean' ? (r[k] ? 1 : 0) : r[k] || 0); }
    R.tape.push(f);
    while (R.tape.length > 2 && R.tape[R.tape.length - 1].c - R.tape[0].c > 9) R.tape.shift();
  }
  const CAMS = [{ k: 'sigue', n: 'CÁMARA QUE SIGUE', z: 1.18 }, { k: 'meta', n: 'CÁMARA EN LA META', z: 0.92 }, { k: 'rival', n: 'CÁMARA DEL RIVAL', z: 1.05 }];
  function replayStart() {
    const t1 = R.tape[R.tape.length - 1].c, t0 = Math.max(R.tape[0].c, (R.finClock || t1) - 3.6);
    const save = {}; for (const l of ['me'].concat(rivals())) { const r = racer(l); save[l] = {}; for (const k of TAPE_KEYS.concat(['finished', 'launched'])) save[l][k] = r[k]; }
    R.replay = { t: t0, t0, t1, cam: R.replay ? R.replay.cam : 0, speed: 0.45, save, camD: R.me.d, z: R.z, camX: R.camX, i: 0 };
    R.showPhoto = false; R.parts = []; R.puffs = []; Snd.fx('golpe', 0.2, 1.8);
  }
  function replayStop() {
    const rp = R.replay; if (!rp) return;
    for (const l in rp.save) Object.assign(racer(l), rp.save[l]);
    R.z = rp.z; R.camX = rp.camX; R.replay = null;
    Snd.engine('me', 0, false, 0, false); Snd.engine('rv', 0, false, 0, false); Snd.screech(0);
  }
  function replayUpdate(dt) {
    const rp = R.replay; rp.t += dt * rp.speed;
    if (rp.t > rp.t1) rp.t = rp.t0; // en bucle
    let i = rp.i; if (R.tape[i] && R.tape[i].c > rp.t) i = 0; while (i < R.tape.length - 2 && R.tape[i + 1].c <= rp.t) i++; rp.i = i;
    const A = R.tape[i], B = R.tape[Math.min(i + 1, R.tape.length - 1)], f = B.c > A.c ? Math.max(0, Math.min(1, (rp.t - A.c) / (B.c - A.c))) : 0;
    for (const l in A.r) {
      const r = racer(l), a = A.r[l], b = B.r[l] || a, gWas = r.gear;
      TAPE_KEYS.forEach((k, j) => { const v = a[j] + (b[j] - a[j]) * f; r[k] = (k === 'nos' || k === 'spin' || k === 'throttle') ? a[j] > 0.5 : k === 'gear' ? a[j] : v; });
      r.launched = r.d > 0.01; r.finished = r.d >= R.D.d;
      if (r.gear > gWas && gWas) crackle(l, 1, 0.1, 0.6);
      if (r.spin && Math.random() < dt * rp.speed * 30) R.parts.push({ d: r.d - 3.4 * MPU(), lane: l, r: 5, a: 0.5, y: 0, vy: -12 - Math.random() * 16, vx: -2 - Math.random() * 3 });
    }
    R.clock += dt * rp.speed;
    for (const p of R.parts) { if (p.g) { p.vy += p.g * dt; p.a -= dt * 1.2; } else { p.r += dt * 30 * rp.speed; p.a -= dt * 0.75 * rp.speed; } p.y += p.vy * dt * rp.speed; p.d += p.vx * dt * rp.speed; }
    R.parts = R.parts.filter(p => p.a > 0);
    for (const l in R.flame) R.flame[l] -= dt * rp.speed;
    const C = CAMS[rp.cam], m = R.me, rv = R.rv;
    if (C.k === 'sigue') { rp.camD = m.d; R.camX += (FRONT_X + 40 - R.camX) * Math.min(1, dt * 3); }
    else if (C.k === 'meta') { rp.camD = R.D.d; R.camX = W * 0.62 * C.z; }
    else { rp.camD = rv.d; R.camX += (FRONT_X + 40 - R.camX) * Math.min(1, dt * 3); }
    R.z += (C.z - R.z) * Math.min(1, dt * 4);
    Snd.engine('me', m.rpm, m.throttle && !m.finished, m.boost, true, 0.8);
    Snd.engine('rv', rv.rpm, rv.throttle && !rv.finished, rv.boost, true, Math.max(0, 0.45 - Math.abs(rv.d - m.d) / 60));
    Snd.screech(m.spin ? 0.6 : 0);
  }
  function replayHud() {
    const c = G.ctx, rp = R.replay, C = CAMS[rp.cam], m = R.me;
    c.fillStyle = '#000'; c.fillRect(0, 0, W, 30); c.fillRect(0, H - 40, W, 40); // bandas de cine
    const blink = (performance.now() / 500 | 0) % 2;
    if (blink) { c.fillStyle = '#ff3048'; c.beginPath(); c.arc(18, 15, 5, 0, 7); c.fill(); }
    G.text('REPETICIÓN', 30, 20, 14, '#ffffff', 'left', 900, true); G.text(C.n, W / 2, 20, 11, G.COL.MUTED, 'center', 800);
    G.text(G.speed(m.v) + ' ' + G.unit() + ' · ' + G.fmt(m.t, 2) + ' s', W - 12, 20, 12, G.COL.GOLD, 'right', 800);
    const k = (rp.t - rp.t0) / Math.max(0.01, rp.t1 - rp.t0); c.fillStyle = '#2b3a4a'; c.fillRect(0, 30, W, 2); c.fillStyle = G.COL.ORANGE; c.fillRect(0, 30, W * k, 2);
    G.button(10, H - 34, 90, 28, '‹ VOLVER', 'ghost', () => replayStop(), 12);
    G.button(W / 2 - 145, H - 34, 120, 28, 'CÁMARA', 'primary', () => { rp.cam = (rp.cam + 1) % CAMS.length; }, 12);
    G.button(W / 2 - 18, H - 34, 90, 28, rp.speed < 0.4 ? 'x0,25' : rp.speed < 0.9 ? 'x0,5' : 'x1', 'ghost', () => { rp.speed = rp.speed < 0.4 ? 0.45 : rp.speed < 0.9 ? 1 : 0.25; }, 12);
    G.button(W - 110, H - 34, 100, 28, '📷 FOTO', 'ghost', () => { R.snapNext = true; }, 12);
  }
  function burnHud() {
    const c = G.ctx, x = W / 2 - 150, y = 50, w = 300, tt = R.tt, T = tyreTxt(tt), p = 0.5 + 0.5 * Math.sin(performance.now() / 140);
    G.rr(x, y, w, 68, 12); c.fillStyle = 'rgba(6,10,16,.88)'; c.fill(); c.lineWidth = 2; c.strokeStyle = input.burn ? '#ff7a2f' : 'rgba(255,122,47,' + (0.4 + 0.5 * p) + ')'; c.stroke();
    G.text(input.burn ? '🔥 ¡QUEMANDO RUEDA!' : '🔥 BURNOUT: MANTÉN ACELERAR', W / 2, y + 18, 15, '#ffffff', 'center', 900, true);
    const bx = x + 14, bw = w - 28, by = y + 31, fx = v => bx + bw * Math.min(1, (v - 0.3) / 0.95);
    const g = c.createLinearGradient(bx, 0, bx + bw, 0); g.addColorStop(0, '#2f6fd6'); g.addColorStop(0.36, '#ffd36b'); g.addColorStop(0.5, '#4dff9a'); g.addColorStop(0.7, '#4dff9a'); g.addColorStop(0.78, '#ff7a2f'); g.addColorStop(1, '#ff2f4f');
    G.rr(bx, by, bw, 10, 5); c.fillStyle = 'rgba(255,255,255,.08)'; c.fill(); c.globalAlpha = 0.35; c.fillStyle = g; c.fill(); c.globalAlpha = 1;
    c.save(); G.rr(bx, by, Math.max(10, fx(tt) - bx), 10, 5); c.clip(); c.fillStyle = g; c.fillRect(bx, by, bw, 10); c.restore();
    c.strokeStyle = '#ffffff'; c.lineWidth = 1.5; c.strokeRect(fx(0.72), by - 3, fx(0.98) - fx(0.72), 16);
    c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(fx(tt), by - 4); c.lineTo(fx(tt) - 4, by - 9); c.lineTo(fx(tt) + 4, by - 9); c.fill();
    G.text(R.burned ? T[0] + (tt >= 0.72 && tt <= 0.98 ? ' · +AGARRE' : '') : 'suelta en la zona verde · o espera para salir', W / 2, y + 60, 10.5, R.burned ? T[1] : G.COL.MUTED, 'center', 800);
  }
  function fxOver() { // v0.42: efectos encima de la escena (sin el HUD)
    const c = G.ctx;
    if (R.lines && R.lines.length) { c.save(); c.lineCap = 'round';
      for (const l of R.lines) { const g = c.createLinearGradient(l.x, 0, l.x + l.len, 0), col = l.n ? '127,232,255' : '255,255,255'; g.addColorStop(0, `rgba(${col},${l.a})`); g.addColorStop(1, `rgba(${col},0)`); c.strokeStyle = g; c.lineWidth = l.n ? 2.6 : 1.8; c.beginPath(); c.moveTo(l.x, l.y); c.lineTo(l.x + l.len, l.y); c.stroke(); }
      c.restore(); }
    const m = R.me;
    if (m.launched && !m.finished && m.rpm >= m.car.limiter - 120) { const a = 0.18 + 0.12 * Math.sin(performance.now() / 40); const g = c.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 0.95); g.addColorStop(0, 'rgba(255,40,60,0)'); g.addColorStop(1, `rgba(255,40,60,${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); } // corte de inyección: borde rojo
    if (m.nos > 0) { const g = c.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, H); g.addColorStop(0, 'rgba(60,200,255,0)'); g.addColorStop(1, 'rgba(60,200,255,.22)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    const pf = R.pf; if (!pf || !pf.on || pf.t > 3.2) return;
    const e = Math.min(1, pf.t * 4) * Math.min(1, (3.2 - pf.t) * 3), bh = 30 * e; // bandas de cine
    c.fillStyle = '#000'; c.fillRect(0, 0, W, bh); c.fillRect(0, H - bh, W, bh);
    if (pf.t < 0.35) { c.fillStyle = `rgba(255,255,255,${0.75 * (1 - pf.t / 0.35)})`; c.fillRect(0, 0, W, H); }
    c.save(); c.globalAlpha = e; const sc = 1 + Math.max(0, 0.4 - pf.t) * 1.5; c.translate(W / 2, 74); c.scale(sc, sc);
    G.outlined('📸 FOTO FINISH', 0, 0, 30, '#ffffff', 'center', 6); c.restore();
    if (R.me.finished && R.rv.finished && R.rv.finishT < 90) { const a = R.me.rt + R.me.finishT, b = aiOf('rv').rt + R.rv.finishT, d = Math.abs(a - b), win = a <= b; // v0.79c: con la reacción, como el resultado (antes decía PIERDES al ganar)
      c.globalAlpha = e; G.outlined((win ? '¡GANAS' : 'PIERDES') + ' POR ' + G.fmt(d) + ' s!', W / 2, 104, 18, win ? G.COL.GREEN : '#ff8a8a', 'center', 4); c.globalAlpha = 1; }
  }
  function tutorial() {
    const t = tutStep(); if (!t) return;
    const c = G.ctx, b = t.b, pulse = 0.5 + 0.5 * Math.sin(performance.now() / 120);
    c.save(); c.lineWidth = 4; c.strokeStyle = `rgba(255,211,107,${0.5 + pulse * 0.5})`; G.rr(b.x - 4, b.y - 4, b.w + 8, b.h + 8, 14); c.stroke(); c.restore();
    const ax = b.x + b.w / 2 + (b.x > W / 2 ? -b.w / 2 - 26 - pulse * 8 : b.w / 2 + 26 + pulse * 8), ay = b.y + Math.min(b.h / 2, 40);
    G.outlined(b.x > W / 2 ? '➜' : '⬅', ax, ay + 10, 30, G.COL.GOLD, 'center', 5);
    c.font = 'italic 900 20px "Saira Condensed", sans-serif'; const w = c.measureText(G.L(t.t)).width + 34;
    G.rr(W / 2 - w / 2, 120, w, 34, 12); c.fillStyle = 'rgba(6,10,16,.9)'; c.fill(); c.lineWidth = 2; c.strokeStyle = G.COL.GOLD; c.stroke();
    G.text(t.t, W / 2, 144, 20, '#ffffff', 'center', 900, true);
  }
  function draw() {
    if (!R) return;
    if (R.replay) { scene(); if (R.snapNext) { R.snapNext = false; const ph = snap(); if (ph) R.photo = ph; replayStop(); R.showPhoto = !!ph; return; } replayHud(); return; }
    scene();
    if (R.me.finished && !R.photo) R.photo = snap();
    fxOver(); // v0.42: después de la foto, para que no salga en ella // v0.20: foto de llegada, justo al cruzar la meta
    top(); dash(); msg(); tutorial(); if (R.phase === 'burn') burnHud();
    if (R.phase === 'done') { results(); if (R.showPhoto) photoView(); }
    for (const p of R.conf) { if (p.y > H + 10) continue; const c = G.ctx; c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.fillStyle = p.c; c.fillRect(-3, -1.5, 6 * Math.abs(Math.cos(p.r * 1.7)) + 1, 3); c.restore(); }
  }
  G.setRaceView = value => { R = value; };
  G.Race = { start, update, draw, press, release, key, get R() { return R; }, input, gasDown, upShift, nos, releaseAll: () => { input.gas = false; input.pre = false; input.burn = false; input.gasId = null; } };
})(window);
