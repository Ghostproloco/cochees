// Física de la carrera. Sin dependencias del navegador: también corre en Node (tools/sim.js).
(function (root) {
  'use strict';
  const G = 9.81, AIR = 1.2;
  const QUARTER = 402.336; // 1/4 de milla en metros
  const MARKS = [
    { d: 18.288, l: "60'" }, { d: 100.584, l: "330'" }, { d: 201.168, l: '1/8' },
    { d: 304.8, l: "1000'" }, { d: QUARTER, l: '1/4' },
  ];
  // Distancias de carrera (v0.13): cuarto, media y una milla
  const DISTS = {
    cuarto: { d: QUARTER, name: '¼ milla', marks: MARKS },
    media: { d: QUARTER * 2, name: '½ milla', marks: [{ d: 18.288, l: "60'" }, { d: 201.168, l: '1/8' }, { d: QUARTER, l: '1/4' }, { d: QUARTER * 1.5, l: '3/8' }, { d: QUARTER * 2, l: '1/2' }] },
    milla: { d: QUARTER * 4, name: '1 milla', marks: [{ d: QUARTER, l: '1/4' }, { d: QUARTER * 2, l: '1/2' }, { d: QUARTER * 3, l: '3/4' }, { d: QUARTER * 4, l: '1 mi' }] },
  };

  // Coche base del prototipo. Valores inventados pero plausibles (sedán turbo de calle).
  const CAR = {
    name: 'Kaze R4', mass: 1250, wheelR: 0.32, finalDrive: 3.9, eff: 0.86,
    gears: [3.3, 2.15, 1.58, 1.24, 1.02, 0.85],
    idle: 900, redline: 7600, limiter: 7900,
    shiftLo: 6900,            // desde aquí el cambio es "perfecto" (hasta el corte)
    launchRpm: 4200,          // el embrague patina hasta igualar estas vueltas
    peakTorque: 440,          // Nm sin turbo
    maxBoost: 1.5, boostGain: 0.45, // +42 % de par por bar
    cdA: 0.62, crr: 0.014, mu: 1.5, rearWeight: 0.6,
    shiftK: 1, spool: 0.45, boostStart: 2500, nitroPower: 0, nitroTime: 2.6,
  };
  // Par relativo según rpm (interpolación lineal)
  const CURVE = [[0, 0.5], [1000, 0.55], [2500, 0.76], [4000, 0.95], [5000, 1], [6000, 0.98], [7000, 0.92], [7600, 0.86], [8200, 0.72], [9000, 0.58], [9800, 0.45]];
  function torqueAt(rpm) {
    for (let i = 1; i < CURVE.length; i++) {
      if (rpm <= CURVE[i][0]) {
        const [r0, t0] = CURVE[i - 1], [r1, t1] = CURVE[i];
        return t0 + (t1 - t0) * (rpm - r0) / (r1 - r0);
      }
    }
    return CURVE[CURVE.length - 1][1];
  }

  // Forma de la curva según las piezas (levas, culata): tqLo empuja abajo, tqHi arriba
  function shape(c, rpm) { const x = Math.max(0, Math.min(1, (rpm - 2000) / 5500)); return 1 + (c.tqLo || 0) * (1 - x) + (c.tqHi || 0) * x; }
  // Par relativo del coche a estas rpm (eléctrico: par plano hasta 4.800 rpm y luego potencia constante)
  function tqAt(c, rpm) { return c.ev ? Math.min(1, 4800 / Math.max(rpm, 1)) * 0.95 : torqueAt(rpm) * shape(c, rpm); }
  function makeRacer(car, perf, dist) {
    return {
      car, perf: perf || 1, dist: dist || QUARTER,
      d: 0, v: 0, gear: 1, rpm: car.idle, boost: 0, throttle: false,
      launched: false, shifting: 0, cut: 0, spin: false,
      t: 0, finishT: 0, topV: 0, t100: 0, t200: 0, finished: false,
      acc: 0, pitch: 0, pitchV: 0, nos: 0, nosLeft: car.nitroPower ? car.nitroTime : 0,
    };
  }

  const ratio = (s, g) => s.car.gears[g - 1] * s.car.finalDrive;
  const wheelRpm = s => s.v / s.car.wheelR * 60 / (2 * Math.PI);

  // Devuelve la calidad del cambio: 'perfect' | 'good' | 'early' | 'late' | null
  function shiftUp(s) {
    if (!s.launched || s.shifting > 0 || s.gear >= s.car.gears.length || s.finished) return null;
    const c = s.car;
    let q, dur;
    if (s.cut > 0 || s.rpm >= c.limiter - 60) { q = 'late'; dur = 0.3; }
    else if (s.rpm >= c.shiftLo) { q = 'perfect'; dur = 0.14; }
    else if (s.rpm >= c.shiftLo - 900) { q = 'good'; dur = 0.22; }
    else { q = 'early'; dur = 0.3; }
    s.shifting = dur * (c.shiftK || 1); s.gear++;
    return q;
  }
  function shiftDown(s) {
    if (s.shifting > 0 || s.gear <= 1) return false;
    if (wheelRpm(s) * ratio(s, s.gear - 1) > s.car.limiter) return false; // pasaría el corte
    s.shifting = 0.25; s.gear--;
    return true;
  }

  function nitro(s) {
    if (!s.launched || s.finished || s.nos > 0 || s.nosLeft <= 0) return false;
    s.nos = s.nosLeft; return true;
  }
  function step(s, dt) {
    const c = s.car;
    const thr = s.launched && s.throttle && !s.finished;
    const eng = wheelRpm(s) * ratio(s, s.gear);
    let drive = 0;
    s.spin = false;
    if (s.cut > 0) s.cut -= dt;

    if (s.launched && !s.wasL) { s.wasL = true; if (c.antilag) s.boost = Math.max(s.boost, c.maxBoost * c.antilag); } // antilag en la salida
    if (!s.launched) {
      s.rpm += ((s.throttle ? 3000 : c.idle) - s.rpm) * Math.min(1, dt * 6);
    } else if (s.shifting > 0) {
      s.shifting -= dt;
      s.rpm += (Math.max(eng, c.idle) - s.rpm) * Math.min(1, dt * 18);
    } else {
      let rpm = Math.max(eng, c.idle);
      const slipping = s.gear === 1 && thr && eng < c.launchRpm;
      if (slipping) rpm = c.launchRpm;
      s.rpm = rpm;
      if (rpm >= c.limiter) s.cut = 0.07;
      // v0.33: motor averiado (Cars.spec → misfire): a ratos falla un cilindro y el coche da tirones sin fuerza
      if (s.miss > 0) s.miss -= dt;
      else if (thr && c.misfire > 0.2) { s.mfT = (s.mfT || 0) + dt * c.misfire * (2 + rpm / 4000); if (s.mfT >= 1) { s.mfT = -0.35 * ((s.t * 7.31) % 1); s.miss = 0.04 + 0.07 * c.misfire; } }
      if (thr && s.cut <= 0 && !(s.miss > 0)) {
        let tq = c.peakTorque * tqAt(c, rpm) * (1 + c.boostGain * s.boost) * s.perf;
        if (s.nos > 0) tq *= 1 + c.nitroPower;
        drive = tq * ratio(s, s.gear) * c.eff / c.wheelR;
        const grip = c.mu * c.mass * G * c.rearWeight * (1 + Math.min(0.12, s.v / 300)) * (s.gk || 1); // gk: gomas calientes tras el burnout (v0.40)
        if (drive > grip) { drive = grip * 0.9; s.spin = true; }
      }
    }
    // Turbo: sube con rpm y acelerador, cae al soltar o al cambiar
    const bs = c.boostStart || 2500;
    const gk = c.boostGear ? (c.boostGear[s.gear - 1] === undefined ? 1 : c.boostGear[s.gear - 1]) : 1; // turbo por marcha
    const want = thr && (s.shifting <= 0 || c.flatShift) ? c.maxBoost * gk * Math.max(0, Math.min(1, (s.rpm - bs) / 2800)) : 0;
    s.boost += (want - s.boost) * Math.min(1, dt / (want > s.boost ? (c.spool || 0.45) : 0.12));
    if (s.nos > 0) { s.nos -= dt; s.nosLeft = Math.max(0, s.nosLeft - dt); if (s.nosLeft <= 0) s.nos = 0; }

    let F = drive - 0.5 * AIR * c.cdA * s.v * s.v - (s.v > 0.1 ? c.crr * c.mass * G : 0);
    if (s.finished) F -= c.mass * 4; // frena tras la meta
    if (s.brake && s.v > 0.2) F -= c.mass * 9; // freno (conducción libre)
    else if (s.launched && !thr && s.shifting <= 0) F -= s.rpm * 0.12 * ratio(s, s.gear); // freno motor
    const a = F / c.mass;
    s.v = Math.max(0, s.v + a * dt);
    // Cabeceo de la carrocería (muelle amortiguado): morro arriba al acelerar, abajo al cambiar
    s.acc += (a - s.acc) * Math.min(1, dt * 10);
    const target = Math.max(-0.02, Math.min(0.055, s.acc * 0.0062));
    s.pitchV += ((target - s.pitch) * 160 - s.pitchV * 14) * dt;
    s.pitch += s.pitchV * dt;
    const prevD = s.d;
    s.d += s.v * dt;
    if (s.launched) {
      s.t += dt;
      s.topV = Math.max(s.topV, s.v);
      if (!s.t100 && s.v >= 100 / 3.6) s.t100 = s.t;
      if (!s.t200 && s.v >= 200 / 3.6) s.t200 = s.t;
      if (!s.finished && s.d >= s.dist) {
        s.finished = true;
        s.finishT = s.t - dt * (s.d - s.dist) / Math.max(1e-6, s.d - prevD);
        s.finishV = s.v;
      }
    }
  }

  // Piloto de la máquina
  const LEVELS = {
    facil:   { name: 'Fácil',   rt: [0.38, 0.6],  shift: [5600, 6700], perf: 0.9 },
    normal:  { name: 'Normal',  rt: [0.22, 0.34], shift: [6400, 7300], perf: 0.97 },
    dificil: { name: 'Difícil', rt: [0.14, 0.22], shift: [6900, 7550], perf: 1.0 },
  };
  const rnd = (a, b) => a + Math.random() * (b - a);
  function makeAI(level) {
    const L = typeof level === 'string' ? LEVELS[level] : level;
    return { L, rt: rnd(L.rt[0], L.rt[1]), next: rnd(L.shift[0], L.shift[1]), nosGear: 3 + (Math.random() * 2 | 0) };
  }
  function driveAI(ai, s, sinceGreen) {
    if (!s.launched && sinceGreen >= ai.rt) { s.launched = true; s.throttle = true; }
    if (s.launched && s.shifting <= 0 && s.rpm >= Math.min(ai.next, s.car.limiter - 180) && s.gear < s.car.gears.length) {
      shiftUp(s); ai.next = rnd(ai.L.shift[0], ai.L.shift[1]);
    }
    if (s.gear >= ai.nosGear && s.shifting <= 0) nitro(s);
  }

  const api = { QUARTER, MARKS, DISTS, CAR, LEVELS, torqueAt, shape, tqAt, makeRacer, step, shiftUp, shiftDown, nitro, makeAI, driveAI, rnd };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Phys = api;
})(typeof window !== "undefined" ? window : globalThis);
