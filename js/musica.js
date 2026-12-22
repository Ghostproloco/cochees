// v2.0 · MÚSICA ORIGINAL: 4 temas de carrera y 1 de jefe, compuestos nota a nota aquí (sin muestras ni obras de nadie).
// Cada tema son 8 compases en 4 capas que suenan a la vez: base, bajo, percusión y melodía. Entran con la velocidad, la posición y la ZONA AZUL.
// Se calcula una vez (OfflineAudioContext) y se repite: en carrera casi no gasta. Manda el motor: la música va por debajo.
// Mientras el dueño no dé el visto bueno solo suena la BASE (APROBADA = false). Para oírlo todo: ?musica=todo · Apagada: ?musica=0
(function (root) {
  'use strict';
  const G = root.G || (root.G = {}), Q = ((root.location || {}).search || '').match(/[?&]musica=(\w+)/), on = !(Q && Q[1] === '0'), APROBADA = !!(Q && Q[1] === 'todo'), CAPAS = ['base', 'bajo', 'perc', 'melo'], VOL = 0.2;
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  // ---------- instrumentos: (o = salida, t = segundos, ...) ----------
  function kit(a, SR) {
    const nb = a.createBuffer(1, SR, SR), nd = nb.getChannelData(0); let s = 7; for (let i = 0; i < SR; i++) { s = (s * 16807) % 2147483647; nd[i] = s / 1073741823.5 - 1; }
    const env = (o, t, v, at, d, sus) => { const g = a.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + at); if (sus) g.gain.setValueAtTime(v, t + at + sus); g.gain.exponentialRampToValueAtTime(0.0001, t + at + (sus || 0) + d); g.connect(o); return g; };
    const osc = (o, tipo, f, t, fin, det) => { const x = a.createOscillator(); x.type = tipo; x.frequency.setValueAtTime(f, t); if (det) x.detune.value = det; x.connect(o); x.start(t); x.stop(fin); return x; };
    const lp = (o, f, q, tipo) => { const x = a.createBiquadFilter(); x.type = tipo || 'lowpass'; x.frequency.value = f; x.Q.value = q || 0.7; x.connect(o); return x; };
    const ruido = (o, t, d) => { const x = a.createBufferSource(); x.buffer = nb; x.loop = true; x.connect(o); x.start(t, (t * 7.3) % 0.9); x.stop(t + d); };
    return {
      bombo: (o, t, v, f, d) => { const g = env(o, t, v, 0.002, d || 0.26), x = osc(g, 'sine', (f || 48) * 3.2, t, t + 0.5); x.frequency.exponentialRampToValueAtTime(f || 48, t + 0.06); },
      caja: (o, t, v, br) => { const g = env(o, t, v * 0.7, 0.001, 0.16); ruido(lp(g, br || 2600, 0.6, 'bandpass'), t, 0.3); osc(env(o, t, v * 0.45, 0.001, 0.09), 'triangle', 190, t, t + 0.2).frequency.exponentialRampToValueAtTime(140, t + 0.08); },
      palma: (o, t, v) => { for (const d of [0, 0.011, 0.023]) ruido(lp(env(o, t + d, v * 0.5, 0.001, d > 0.02 ? 0.13 : 0.012), 1500, 1.1, 'bandpass'), t + d, 0.25); },
      plato: (o, t, v, d) => ruido(lp(env(o, t, v, 0.001, d || 0.035), 7200, 0.7, 'highpass'), t, (d || 0.035) + 0.05),
      conga: (o, t, v, f) => { const x = osc(env(o, t, v, 0.002, 0.14), 'sine', f * 1.25, t, t + 0.3); x.frequency.exponentialRampToValueAtTime(f, t + 0.03); },
      bajo: (o, t, m, d, v, tipo, corte, q) => { const g = env(o, t, v, 0.006, 0.07, Math.max(0.01, d - 0.05)), f = lp(g, corte, q || 1.2); f.frequency.setValueAtTime(corte * 2.6, t); f.frequency.exponentialRampToValueAtTime(corte, t + 0.12); osc(f, tipo || 'sawtooth', hz(m), t, t + d + 0.2); osc(f, 'sawtooth', hz(m + 12), t, t + d + 0.2).detune.value = 5; const u = a.createGain(); u.gain.value = 0.45; u.connect(g); osc(u, 'sine', hz(m), t, t + d + 0.2); },
      colchon: (o, t, ns, d, v, corte) => { const g = env(o, t, v / ns.length, 0.18, 0.35, Math.max(0.05, d - 0.3)), f = lp(g, corte || 1000, 0.5); for (const m of ns) { osc(f, 'sawtooth', hz(m), t, t + d + 0.5, -7); osc(f, 'sawtooth', hz(m), t, t + d + 0.5, 7); } },
      tecla: (o, t, ns, d, v) => { for (const m of ns) { const g = env(o, t, v / ns.length, 0.004, d); osc(g, 'sine', hz(m), t, t + d + 0.1); osc(env(o, t, v * 0.3 / ns.length, 0.002, d * 0.35), 'sine', hz(m) * 2, t, t + d); osc(env(o, t, v * 0.12 / ns.length, 0.001, 0.05), 'sine', hz(m) * 5, t, t + 0.1); } },
      pua: (o, t, m, d, v, tipo, corte) => { const g = env(o, t, v, 0.003, d), f = lp(g, corte || 2600, 2); f.frequency.setValueAtTime((corte || 2600) * 1.8, t); f.frequency.exponentialRampToValueAtTime((corte || 2600) * 0.35, t + d); osc(f, tipo || 'square', hz(m), t, t + d + 0.1); osc(f, tipo || 'square', hz(m), t, t + d + 0.1, 9); },
      voz: (o, t, m, d, v, tipo) => { const g = env(o, t, v, 0.03, 0.12, Math.max(0.02, d - 0.08)), f = lp(g, 2300, 0.8), x = osc(f, tipo || 'sawtooth', hz(m), t, t + d + 0.25), y = osc(f, 'square', hz(m), t, t + d + 0.25, 6), l = a.createOscillator(), lg = a.createGain(); l.frequency.value = 5.4; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(hz(m) * 0.009, t + Math.min(0.35, d)); l.connect(lg); lg.connect(x.frequency); lg.connect(y.frequency); l.start(t); l.stop(t + d + 0.25); },
      marimba: (o, t, m, v) => { osc(env(o, t, v, 0.002, 0.34), 'sine', hz(m), t, t + 0.5); osc(env(o, t, v * 0.32, 0.001, 0.07), 'sine', hz(m) * 3.93, t, t + 0.15); } };
  }
  // ---------- partituras. T(compás, semicorchea) → segundos. m = 8 compases ----------
  // melodías: [compás, semicorchea, nota (midi), duración en semicorcheas]. Las notas de los tiempos fuertes son del acorde.
  const TEMAS = {
    esquina: { n: 'Esquina', bpm: 92, sw: 0.16, eco: 3, toca(K, S, T, q) { // la menor, lento y con peso
      const A = [[57, 60, 64, 67, 71], [53, 57, 60, 64, 67], [50, 57, 60, 65, 64], [52, 56, 62, 65, 59]], R = [33, 29, 26, 28];
      for (let b = 0; b < 8; b++) { const h = A[b % 4], r = R[b % 4]; K.tecla(S.base, T(b, 0), h.slice(1), q * 7, 0.5); K.tecla(S.base, T(b, 6), h.slice(2), q * 3, 0.28); K.tecla(S.base, T(b, b % 2 ? 11 : 10), h.slice(1), q * 5, 0.36); K.colchon(S.base, T(b, 0), [h[0], h[2]], q * 16, 0.16, 700); K.bombo(S.base, T(b, 0), 0.5, 46, 0.3); K.bombo(S.base, T(b, 10), 0.34, 46, 0.24);
        for (const [s, n, d] of b % 2 ? [[0, 0, 3], [3, 0, 2], [7, 12, 1], [8, 10, 2], [10, 0, 3], [14, b === 7 ? 2 : 7, 2]] : [[0, 0, 4], [6, 7, 2], [10, 0, 3], [13, 12, 1], [14, 7, 2]]) K.bajo(S.bajo, T(b, s), r + n + (r < 28 ? 12 : 0), q * d, 0.5, 'triangle', 420);
        for (const s of [0, 7, 10]) K.bombo(S.perc, T(b, s), s ? 0.6 : 0.85, 50); for (const s of [4, 12]) K.caja(S.perc, T(b, s), 0.7, 2100); for (let s = 0; s < 16; s += 2) K.plato(S.perc, T(b, s), s % 4 ? 0.2 : 0.13, s === 14 && b % 2 ? 0.16 : 0.04); K.plato(S.perc, T(b, 15), 0.09); if (b === 7) for (const s of [13, 14, 15]) K.caja(S.perc, T(b, s), 0.22 + (s - 13) * 0.12, 2600); }
      const M = [[0, 0, 76, 3], [0, 3, 74, 1], [0, 4, 72, 2], [0, 6, 69, 4], [0, 12, 72, 2], [0, 14, 74, 2], [1, 0, 76, 6], [1, 8, 72, 2], [1, 10, 69, 4], [2, 0, 77, 3], [2, 3, 76, 1], [2, 4, 74, 2], [2, 6, 69, 4], [2, 12, 72, 2], [2, 14, 74, 2], [3, 0, 71, 6], [3, 8, 68, 2], [3, 10, 71, 4]];
      for (const v of [0, 4]) for (const [b, s, m, d] of M) K.pua(S.melo, T(b + v, s), v && b === 3 ? m + (s ? 3 : 5) : m, q * d * 1.1, 0.3, 'triangle', 3000); } },
    neon: { n: 'Neón 49', bpm: 112, sw: 0, eco: 3, toca(K, S, T, q) { // re menor, noche y luces
      const A = [[50, 57, 62, 65], [46, 53, 58, 62], [53, 57, 60, 65], [48, 55, 60, 64]], R = [38, 34, 41, 36];
      for (let b = 0; b < 8; b++) { const h = A[b % 4], r = R[b % 4]; K.colchon(S.base, T(b, 0), h, q * 16, 0.62, 1100 + (b >> 2) * 350); for (let s = 0; s < 16; s += 2) K.pua(S.base, T(b, s), h[[1, 2, 3, 2, 1, 3, 2, 3][s / 2]] + 12, q * 1.8, 0.1, 'sawtooth', 1500); for (const s of [0, 8]) K.bombo(S.base, T(b, s), 0.42, 46);
        for (let s = 0; s < 16; s += 2) K.bajo(S.bajo, T(b, s), r + (s % 4 === 2 ? 12 : 0) + (b % 4 === 3 && s === 14 ? 2 : 0), q * 1.6, 0.46, 'sawtooth', 480);
        for (const s of [0, 4, 8, 12]) K.bombo(S.perc, T(b, s), 0.85, 50); for (const s of [4, 12]) { K.caja(S.perc, T(b, s), 0.75, 1700); K.palma(S.perc, T(b, s), 0.3); } for (let s = 0; s < 16; s++) K.plato(S.perc, T(b, s), s % 4 === 2 ? 0.24 : 0.1, s % 4 === 2 ? 0.09 : 0.03); if (b === 7) for (const s of [10, 11, 13, 14, 15]) K.conga(S.perc, T(b, s), 0.55, 260 - s * 9); }
      const M = [[0, 0, 74, 6], [0, 6, 77, 2], [0, 8, 81, 6], [0, 14, 79, 2], [1, 0, 77, 6], [1, 6, 74, 2], [1, 8, 70, 8], [2, 0, 72, 6], [2, 6, 77, 2], [2, 8, 81, 4], [2, 12, 79, 2], [2, 14, 77, 2], [3, 0, 79, 10], [3, 12, 76, 4]], N = [[0, 0, 86, 6], [0, 6, 84, 2], [0, 8, 81, 8], [1, 0, 82, 6], [1, 6, 81, 2], [1, 8, 77, 8], [2, 0, 81, 4], [2, 4, 79, 2], [2, 6, 77, 2], [2, 8, 79, 4], [2, 12, 81, 4], [3, 0, 79, 8], [3, 8, 76, 4], [3, 12, 72, 4]];
      for (const [b, s, m, d] of M) K.voz(S.melo, T(b, s), m, q * d, 0.2); for (const [b, s, m, d] of N) K.voz(S.melo, T(b + 4, s), m, q * d, 0.18); } },
    nave: { n: 'Nave 6', bpm: 126, sw: 0, eco: 3, toca(K, S, T, q) { // mi frigio, máquina
      const R = [28, 28, 29, 28, 28, 31, 29, 28], A = [[52, 55, 59], [52, 55, 59], [53, 57, 60], [52, 55, 59], [52, 55, 59], [55, 59, 62], [53, 57, 60], [52, 56, 59]];
      for (let b = 0; b < 8; b++) { const h = A[b], r = R[b]; K.colchon(S.base, T(b, 0), [r + 12, r + 19], q * 16, 0.4, 420); for (const s of [3, 6, 11, 14]) K.pua(S.base, T(b, s), h[0] + 12, q * 1.2, 0.09, 'sawtooth', 1700), K.pua(S.base, T(b, s), h[1] + 12, q * 1.2, 0.09, 'sawtooth', 1700), K.pua(S.base, T(b, s), h[2] + 12, q * 1.2, 0.09, 'sawtooth', 1700); for (const s of [0, 8]) K.bombo(S.base, T(b, s), 0.45, 45);
        [0, 0, 12, 0, 0, 7, 0, 12, 0, 0, 10, 0, 12, 0, 7, 0].forEach((n, s) => { if (s % 4 === 0 && s) return; K.bajo(S.bajo, T(b, s), r + n, q * 0.85, n ? 0.34 : 0.44, 'sawtooth', 380 + 60 * ((b * 3 + s) % 7), 5); });
        for (const s of [0, 4, 8, 12]) K.bombo(S.perc, T(b, s), 0.95, 47, 0.24); for (const s of [4, 12]) K.palma(S.perc, T(b, s), 0.7); for (const s of [2, 6, 10, 14]) K.plato(S.perc, T(b, s), 0.3, 0.1); for (let s = 1; s < 16; s += 2) K.plato(S.perc, T(b, s), 0.08); for (const s of [3, 11]) K.conga(S.perc, T(b, s), 0.3, 330); }
      const M = [[0, 0, 76, 1], [0, 3, 76, 1], [0, 6, 77, 1], [0, 8, 76, 1], [0, 11, 71, 1], [0, 14, 74, 1], [1, 0, 76, 1], [1, 3, 79, 1], [1, 6, 77, 1], [1, 8, 76, 2], [2, 0, 77, 1], [2, 3, 77, 1], [2, 6, 81, 1], [2, 8, 77, 1], [2, 11, 72, 1], [2, 14, 77, 1], [3, 0, 76, 3], [3, 8, 71, 1], [3, 10, 74, 1], [3, 12, 76, 2]];
      for (const v of [0, 4]) for (const [b, s, m, d] of M) { const x = v && b === 1 ? { 76: 74, 79: 79, 77: 74 }[m] || m : m; K.pua(S.melo, T(b + v, s), x, q * (d + 0.6), 0.22, 'square', 3400); if (v) K.pua(S.melo, T(b + v, s), x + 12, q * 0.8, 0.09, 'square', 4200); } } },
    paseo: { n: 'Paseo', bpm: 104, sw: 0.1, eco: 3, toca(K, S, T, q) { // la mayor, sol y brisa: ii-V-I-vi
      const A = [[59, 62, 66, 69], [56, 62, 66, 71], [57, 61, 64, 68], [54, 61, 64, 69]], R = [35, 28, 33, 30];
      for (let b = 0; b < 8; b++) { const h = A[b % 4], r = R[b % 4]; for (const s of [2, 5, 10, 13]) K.tecla(S.base, T(b, s), h, q * 2.2, 0.42); K.colchon(S.base, T(b, 0), h.slice(0, 3), q * 16, 0.2, 900); for (const s of [0, 8]) K.bombo(S.base, T(b, s), 0.42, 48);
        for (const [s, n, d] of b % 2 ? [[0, 0, 2], [3, 0, 1], [4, 12, 1], [6, 7, 2], [8, 0, 2], [11, 10, 1], [12, 12, 1], [14, b % 4 === 3 ? 5 : 7, 2]] : [[0, 0, 3], [3, 12, 1], [6, 7, 1], [7, 0, 1], [10, 0, 2], [12, 7, 2], [14, 12, 1]]) K.bajo(S.bajo, T(b, s), r + n, q * d * 0.85, 0.46, 'triangle', 620);
        for (const s of [0, 8, 11]) K.bombo(S.perc, T(b, s), s === 11 ? 0.45 : 0.8, 50); for (const s of [4, 12]) K.palma(S.perc, T(b, s), 0.6); for (let s = 0; s < 16; s++) K.plato(S.perc, T(b, s), s % 2 ? 0.06 : s % 4 ? 0.16 : 0.09, 0.03); for (const [s, f] of [[2, 310], [5, 230], [7, 310], [10, 230], [13, 310], [14, 390]]) K.conga(S.perc, T(b, s), 0.34, f); }
      const M = [[0, 0, 78, 2], [0, 2, 81, 2], [0, 5, 78, 1], [0, 6, 76, 2], [0, 10, 74, 2], [0, 13, 76, 2], [1, 0, 74, 2], [1, 3, 71, 1], [1, 6, 74, 2], [1, 10, 76, 2], [1, 13, 78, 2], [2, 0, 76, 3], [2, 5, 73, 1], [2, 6, 76, 2], [2, 10, 73, 2], [2, 13, 71, 2], [3, 0, 69, 4], [3, 6, 73, 2], [3, 10, 76, 2], [3, 13, 73, 2]];
      for (const v of [0, 4]) for (const [b, s, m] of M) { K.marimba(S.melo, T(b + v, s), m, 0.36); if (v) K.marimba(S.melo, T(b + v, s), m + 12, 0.13); } } },
    jefe: { n: 'El Jefe', bpm: 150, sw: 0, eco: 3, toca(K, S, T, q) { // do menor armónica, a medio tiempo: amenaza
      const R = [24, 24, 32, 32, 29, 29, 31, 31], A = [[48, 55, 60, 63], [48, 55, 60, 63], [51, 56, 60, 63], [51, 56, 60, 63], [53, 56, 60, 65], [53, 56, 60, 65], [50, 55, 59, 65], [50, 55, 59, 62]];
      for (let b = 0; b < 8; b++) { const h = A[b], r = R[b] + 12; K.colchon(S.base, T(b, 0), h, q * 16, 0.5, 620); for (const s of [0, 3, 6, 8, 11, 14]) for (const m of h.slice(1)) K.pua(S.base, T(b, s), m, q * 1.1, 0.07, 'sawtooth', 1300); K.bombo(S.base, T(b, 0), 0.6, 40, 0.4);
        for (const [s, n, d] of [[0, 0, 5], [6, 0, 2], [8, b % 2 ? 7 : 0, 3], [11, 0, 1], [12, b % 2 ? 1 : 3, 2], [14, 0, 2]]) { K.bajo(S.bajo, T(b, s), r + n, q * d * 0.95, 0.4, 'sawtooth', 340, 3); K.bajo(S.bajo, T(b, s), r + n + 0.12, q * d * 0.95, 0.22, 'sawtooth', 420, 2); }
        for (const s of b % 2 ? [0, 6, 10, 11] : [0, 6, 10]) K.bombo(S.perc, T(b, s), 0.95, 44, 0.3); K.caja(S.perc, T(b, 8), 1, 1500); K.palma(S.perc, T(b, 8), 0.5); for (let s = 0; s < 16; s += 2) K.plato(S.perc, T(b, s), s % 4 ? 0.2 : 0.12, 0.035); if (b % 2) for (const s of [13, 14, 15]) K.plato(S.perc, T(b, s), 0.14); if (b === 7) for (let s = 10; s < 16; s++) K.conga(S.perc, T(b, s), 0.6, 210 - (s - 10) * 16); }
      const M = [[0, 0, 72, 6], [0, 6, 75, 2], [0, 8, 74, 4], [0, 12, 71, 4], [1, 0, 72, 12], [2, 0, 75, 6], [2, 6, 72, 2], [2, 8, 68, 8], [3, 0, 72, 8], [3, 8, 74, 4], [3, 12, 75, 4], [4, 0, 77, 6], [4, 6, 75, 2], [4, 8, 72, 8], [5, 0, 68, 8], [5, 8, 72, 4], [5, 12, 77, 4], [6, 0, 74, 6], [6, 6, 71, 2], [6, 8, 67, 8], [7, 0, 71, 8], [7, 8, 74, 4], [7, 12, 71, 4]];
      for (const [b, s, m, d] of M) { K.voz(S.melo, T(b, s), m, q * d, 0.18); K.voz(S.melo, T(b, s), m - 12, q * d, 0.12, 'square'); } } } };
  // ---------- calcular un tema: 4 capas en bucle exacto (la cola del final cae sobre el principio) ----------
  const hechos = new Map(), NIV = { base: [0.12, 0.6], bajo: [0.13, 0.5], perc: [0.1, 0.75], melo: [0.12, 0.6] }; // volumen medio y techo de cada capa: todos los temas suenan igual de fuerte
  function calcula(id, SR, cs) {
    cs = cs || (APROBADA ? CAPAS : ['base']);
    const X = TEMAS[id]; if (!X) return Promise.reject(new Error(id)); const key = id + SR + cs.length; if (hechos.has(key)) return hechos.get(key); const OC = root.OfflineAudioContext || root.webkitOfflineAudioContext; if (!OC) return Promise.reject(new Error('sin audio'));
    const q = 60 / X.bpm / 4, dur = q * 128, n = Math.round(dur * SR), cola = Math.round(1.6 * SR), a = new OC(4, n + cola, SR), M = a.createChannelMerger(4), S = {}; M.connect(a.destination);
    CAPAS.forEach((k, i) => { if (!cs.includes(k)) return; const g = a.createGain(), m = a.createGain(); m.connect(M, 0, i);
      if (k === 'bajo') { const w = a.createWaveShaper(), c = new Float32Array(513), h = a.createBiquadFilter(); for (let j = 0; j < 513; j++) c[j] = Math.tanh((j / 256 - 1) * 2.6); w.curve = c; h.type = 'highpass'; h.frequency.value = 48; g.connect(w); w.connect(h); h.connect(m); } // armónicos: que el bajo se oiga en un móvil
      else if (k === 'base') { const h = a.createBiquadFilter(), e = a.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = 55; e.type = 'highshelf'; e.frequency.value = 900; e.gain.value = 5; g.connect(h); h.connect(e); e.connect(m); }
      else if (k === 'perc') { const e = a.createBiquadFilter(); e.type = 'highshelf'; e.frequency.value = 1800; e.gain.value = 9; g.connect(e); e.connect(m); } else g.connect(m); if (k === 'melo') { const d = a.createDelay(1), f = a.createGain(), w = a.createGain(), l = a.createBiquadFilter(); d.delayTime.value = q * X.eco; f.gain.value = 0.34; w.gain.value = 0.3; l.type = 'lowpass'; l.frequency.value = 2400; g.connect(d); d.connect(l); l.connect(f); f.connect(d); l.connect(w); w.connect(m); } S[k] = g; });
    const K = kit(a, SR), KK = {}; for (const f in K) KK[f] = (o, ...q) => { if (o) K[f](o, ...q); };
    X.toca(KK, S, (b, s) => 0.001 + (b * 16 + s + (s % 2 ? X.sw : 0)) * q, q);
    const pr = new Promise((ok, no) => { const p = a.startRendering(); if (p && p.then) p.then(ok, no); else a.oncomplete = e => ok(e.renderedBuffer); }).then(b => { const C = []; for (let i = 0; i < 4; i++) { const d = b.getChannelData(i), o = new Float32Array(n); o.set(d.subarray(0, n)); for (let j = 0; j < cola; j++) o[j] += d[n + j]; C.push(o); if (!cs.includes(CAPAS[i])) continue; let e = 0; for (let j = 0; j < n; j++) e += o[j] * o[j]; const [rm, pk] = NIV[CAPAS[i]], g = rm / Math.max(1e-6, Math.sqrt(e / n)); for (let j = 0; j < n; j++) o[j] = pk * Math.tanh(o[j] * g / pk); } return { id, n, SR, dur, C }; });
    hechos.set(key, pr); if (hechos.size > 2) hechos.delete(hechos.keys().next().value); return pr;
  }
  // ---------- sonar ----------
  let P = null, pide = 0; // lo que suena: { id, src, g: {capa: ganancia}, sal, filtro }
  const suena = () => { const S = root.Snd; return on && S && S.ctx && S.on && !(G.save && G.save.musica === false) ? S : null; };
  const nivel = () => { const S = root.Snd, m = S && S.mix ? S.mix().mus : 1; return VOL * m; };
  function toca(id) {
    const S = suena(); if (!S) return; if (P && P.id === id) return; para(0.4); const yo = ++pide, SR = G.calidad && G.calidad() < 1 ? 22050 : 32000;
    calcula(id, SR).then(T => { if (yo !== pide || !suena()) return; const a = S.ctx, b = a.createBuffer(4, T.n, T.SR); T.C.forEach((d, i) => b.copyToChannel ? b.copyToChannel(d, i) : b.getChannelData(i).set(d));
      const src = a.createBufferSource(), sp = a.createChannelSplitter(4), sal = a.createGain(), f = a.createBiquadFilter(), g = {}; src.buffer = b; src.loop = true; src.connect(sp); f.type = 'lowpass'; f.frequency.value = 16000; sal.gain.value = 0; f.connect(sal); sal.connect(S.master);
      CAPAS.forEach((k, i) => { g[k] = a.createGain(); g[k].gain.value = k === 'base' ? 1 : 0; sp.connect(g[k], i); g[k].connect(f); }); src.start(); sal.gain.setTargetAtTime(nivel(), a.currentTime, 0.5); P = { id, src, g, sal, f, z: 0, v: {} }; }).catch(() => {});
  }
  function para(t) { pide++; if (!P) return; const p = P, a = root.Snd.ctx; P = null; p.sal.gain.setTargetAtTime(0, a.currentTime, t || 0.25); try { p.src.stop(a.currentTime + (t || 0.25) * 5); } catch (e) {} }
  // cada fotograma de carrera: qué capas suenan
  function paso(r) {
    if (!P || !suena()) return; const a = root.Snd.ctx, me = r.me, v = me.vx / Math.max(8, me.sp.vtop), z = !!(r.za && r.za.t > 0), va = r.phase === 'go' && !me.crash, delante = r.rival ? me.x > r.rival.x : r.lastPos !== undefined ? r.lastPos < 3 : v > 0.6;
    const q = { base: 1, bajo: va && (v > 0.3 || z) ? 1 : 0, perc: va && (v > 0.55 || z) ? 1 : 0, melo: va && (z || (v > 0.7 && delante)) ? 1 : 0 }; if (!APROBADA) q.bajo = q.perc = q.melo = 0; if (r.res) { q.perc = q.melo = 0; }
    for (const k of CAPAS) if (P.v[k] !== q[k]) { P.v[k] = q[k]; P.g[k].gain.setTargetAtTime(q[k], a.currentTime, q[k] ? 0.12 : 0.35); }
    const s = nivel() * (r.res ? 0.7 : z ? 1.5 : 1); if (P.s !== s && a.currentTime > P.z) { P.s = s; P.sal.gain.setTargetAtTime(s, a.currentTime, 0.2); }
  }
  // ZONA AZUL: medio segundo hundida bajo el agua y revienta
  function zona(e) { if (!P || !suena()) return; const a = root.Snd.ctx, t = a.currentTime, f = P.f.frequency; if (e) { f.cancelScheduledValues(t); f.setValueAtTime(16000, t); f.exponentialRampToValueAtTime(220, t + 0.12); f.setValueAtTime(220, t + 0.48); f.exponentialRampToValueAtTime(16000, t + 0.56); P.sal.gain.cancelScheduledValues(t); P.sal.gain.setTargetAtTime(nivel() * 0.35, t, 0.04); P.sal.gain.setTargetAtTime(nivel() * 1.5, t + 0.5, 0.03); P.z = t + 0.7; P.s = nivel() * 1.5; } else P.s = -1; }
  const CALLE = { neon: 'neon', autopista: 'neon', faro: 'neon', canal: 'neon', poligono: 'nave', puerto: 'nave', fundicion: 'nave', oxido: 'nave', barro: 'nave', costa: 'paseo', vega: 'paseo', sierra: 'paseo', huerta: 'paseo' };
  const tema = r => r.mode === 'arr' && (r.opt.rival | 0) === 15 || r.jefe ? 'jefe' : CALLE[r.scene] || 'esquina';
  G.Musica = { on, APROBADA, TEMAS, CAPAS, calcula, toca, para, paso, zona, tema, get suena() { return P && P.id; } };
})(typeof window !== 'undefined' ? window : globalThis);
