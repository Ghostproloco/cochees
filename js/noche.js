// v2.0 · LA NOCHE: sales a las 22:00 y tienes que ver amanecer. Calles encadenadas sin parar; EL RELOJ ES TU VIDA.
// Aquí, las reglas. Lo que se ve (marcador, apaños, portada, sellos y resultado) está en js/noche-vista.js. Interruptor: ?noche=0
// Se guarda en save.moto.noc = { hoy:{d,b,t,n}, lib, n, am, dias, s:{sello:1}, a:{apaño:1} }. Todo sale de una semilla: con la misma, mismas calles y mismos apaños.
(function (root) {
  'use strict';
  const Math = root.Mates || root.Math; // v2.0: las mismas cuentas en todos los móviles y en el servidor (js/mates.js)
  const G = root.G || (root.G = {}), on = !/[?&]noche=0/.test((root.location || {}).search || ''), M = () => root.Motos, K = () => G.Moto.K, J = () => G.Jefes, TR = t => G.L ? G.L(t) : t, cl = (v, a, b) => Math.max(a, Math.min(b, v)), AZUL = '#4fd2ff';
  // ---------- LOS NÚMEROS (probados con tests/pilotos-noche.js) ----------
  const N = { sale: 50, calle: 5, cab: 1.5, cabMax: 4, cae: 2, golpe: 4, tope: 75, baja: 0.90, cada: 3, alba: 24, jefe: 12, seg: 10.6, lev: 1.7 };
  const EV = { nada: { n: 'TRANQUILA', s: 0, col: '#8fa3d8' }, lluvia: { n: 'LLUVIA', s: 1.5, col: '#4aa8ff' }, obras: { n: 'OBRAS', s: 2.5, col: '#ff8a1f' }, apagon: { n: 'APAGÓN', s: 2, col: '#b07bff' }, poli: { n: 'POLICÍA', s: 3, col: '#ff4f6e' }, reto: { n: 'RETO', s: 4, col: '#ffd21f' } };
  const RETO = { cab: { n: 'Rueda arriba', m: 3, u: ' s' }, pelos: { n: 'Por los pelos', m: 2, u: '' }, azul: { n: 'Aciertos azules', m: 4, u: '' }, freno: { n: 'Sin frenar', m: 1, u: '' } };
  // ---------- APAÑOS DE PACO: duran una noche y se combinan. tr = con truco ----------
  const A = (id, n, d, i, f, tr) => ({ id, n, d, i, f, tr: tr ? 1 : 0 });
  const AP = [
    A('pilas', 'PILAS NUEVAS', '+10 s ahora', 'reloj', (m, q) => { q.s += 10; }),
    A('atajo', 'ATAJO', '+1 s por calle', 'calle', m => { m.calle += 1; }),
    A('puno', 'PUÑO BLANDO', 'Los caballitos dan la mitad más', 'rueda', m => { m.cab *= 1.5; }),
    A('deposito', 'DEPÓSITO GRANDE', 'El reloj llega a 95 y +8 s', 'reloj', (m, q) => { m.tope += 20; q.s += 8; }),
    A('casco', 'CASCO CON SUERTE', 'Caerte solo quita 1 s', 'casco', m => { m.golpe -= 3; }),
    A('muelle', 'PILOTO DE GOMA', 'Te levantas al momento', 'casco', m => { m.lev = 0.8; m.golpe -= 1; }),
    A('chicle', 'CHICLÉ GORDO', '9 % más de fuerza', 'rayo', (m, q, me) => { me.sp.W *= 1.09; }),
    A('carena', 'CARENA DE CARTÓN', 'Cortas el aire: más punta', 'rayo', (m, q, me) => { me.sp.cda *= 0.84; }),
    A('gomas', 'GOMAS BLANDAS', 'La lluvia y el aceite no te hacen nada', 'gota', m => { m.agua = 1; m.calle += 0.4; }),
    A('pelos', 'POR LOS PELOS', '+0,8 s al rozar un coche', 'coche', m => { m.roce += 0.8; }),
    A('muelles', 'MUELLES DE PACO', 'Caer recto da +1 s más', 'muelle', m => { m.cae += 1; }),
    A('foto', 'FOTO DEL JEFE', 'Ganar a un jefe da +10 s más', 'corona', m => { m.jefe += 10; }),
    A('bocina', 'BOCINA DE FERIA', 'Pita y los coches se apartan', 'bocina', m => { m.claxon = 1; }),
    A('cable', 'CABLE AZUL', 'En ZONA AZUL, el reloj va más lento', 'rayo', m => { m.zona = 0.8; }),
    A('racha', 'RACHA', '+0,4 s más por cada calle sin caerte', 'calle', m => { m.racha = 0.4; }),
    A('bombilla', 'BOMBILLAS', '+1,5 s con 3 aciertos en una calle', 'farola', m => { m.tres += 1.5; }),
    A('vida', 'BOTE DE RESERVA', 'Si el reloj llega a 0, +10 s. Una vez', 'reloj', m => { m.vida = 1; }),
    A('hucha', 'HUCHA', 'La mitad más de dinero al acabar', 'euro', m => { m.eur *= 1.5; }),
    A('luna', 'LUNA LLENA', 'Los caballitos dan el doble, pero llueve hasta el amanecer', 'gota', m => { m.cab *= 2; m.llueve = 1; }, 1),
    A('loco', 'RELOJ LOCO', '+25 s ahora, pero el reloj ya no sube de 50', 'reloj', (m, q) => { q.s += 25; m.techo = 50; }, 1),
    A('trato', 'TRATO CON LA LEY', '+2 s por calle, pero siempre te siguen', 'poli', m => { m.calle += 2; m.poli = 1; }, 1),
    A('oscuras', 'A OSCURAS', '+1,5 s por calle, pero sin farolas', 'ojo', m => { m.calle += 1.5; m.oscuro = 1; }, 1),
    A('todo', 'TODO O NADA', '+2 s por calle limpia; si te caes, la calle no da nada', 'calle', m => { m.calle += 2; m.todo = 1; }, 1),
    A('pelada', 'MOTO PELADA', '16 % más de fuerza, pero caerte quita el doble', 'rayo', (m, q, me) => { me.sp.W *= 1.16; m.doble = 1; }, 1),
    A('punta', 'HORA PUNTA', '+1 s al rozar un coche, pero hay el doble', 'coche', m => { m.roce += 1; m.dens *= 1.8; }, 1),
    A('quietas', 'MANOS QUIETAS', '+4 s por calle, pero los caballitos no dan', 'rueda', m => { m.calle += 4; m.sinCab = 1; }, 1),
    A('deuda', 'DEUDA', '+25 s ahora, pero cada calle da 1 s menos', 'euro', (m, q) => { q.s += 25; m.calle -= 1; }, 1),
    A('noria', 'VIENTO EN CONTRA', 'Los saltos dan +2 s más, pero corres menos', 'muelle', (m, q, me) => { m.cae += 2; me.sp.cda *= 1.24; }, 1),
  ], API = {}; for (const a of AP) API[a.id] = a;
  // ---------- SELLOS: la colección de la noche ----------
  const SE = (id, n, d, t, f) => ({ id, n, d, t, f });
  const SELLOS = [
    SE('h0', 'MEDIANOCHE', 'Llega a las 0:00', '0:00', q => q.n >= 6), SE('h2', 'LAS DOS', 'Llega a las 2:00', '2:00', q => q.n >= 12), SE('h4', 'LAS CUATRO', 'Llega a las 4:00', '4:00', q => q.n >= 18), SE('h6', 'AMANECER', 'Llega a las 6:00', '6:00', q => q.n >= 24), SE('h8', 'DESAYUNO', 'Sigue hasta las 8:00', '8:00', q => q.n >= 30), SE('h10', 'NO DUERMES', 'Sigue hasta las 10:00', '10:00', q => q.n >= 36),
    SE('l6', 'LIMPIO', '6 calles seguidas sin caerte', '×6', q => q.mejorR >= 6), SE('l12', 'IMPECABLE', '12 calles seguidas sin caerte', '×12', q => q.mejorR >= 12), SE('j2', 'JEFE DE LAS DOS', 'Gana al jefe de las 2:00', 'J2', q => q.jef[12]), SE('j5', 'LA REINA, A LAS CINCO', 'Gana a La Reina a las 5:00', 'J5', q => q.jef[21]),
    SE('c30', 'A UNA RUEDA', '30 s de caballito en una noche', '30s', q => q.cabT >= 30), SE('p20', 'AL ROCE', 'Roza 20 coches en una noche', '×20', q => q.roz >= 20), SE('ll', 'CALADO', '4 calles con lluvia', '×4', q => q.ev.lluvia >= 4), SE('ob', 'PEÓN', '4 calles en obras', '×4', q => q.ev.obras >= 4), SE('ap', 'OJOS DE GATO', '4 calles con apagón', '×4', q => q.ev.apagon >= 4), SE('po', 'FANTASMA', 'Escapa 3 veces de la policía', '×3', q => q.esc >= 3), SE('re', 'APUESTO A QUE SÍ', 'Cumple 4 retos', '×4', q => q.ret >= 4),
    SE('tr', 'TRATO HECHO', 'Lleva 3 apaños con truco a la vez', '×3', q => q.ap.filter(a => API[a].tr).length >= 3), SE('ju', 'AL LÍMITE', 'Cruza con menos de 1 s', '<1s', q => q.justo), SE('d3', 'HABITUAL', 'Juega la NOCHE DE HOY 3 días', '3 D', (q, v) => v.dias >= 3), SE('to', 'CLIENTE DE PACO', 'Prueba los 28 apaños', '28', (q, v) => Object.keys(v.a).length >= AP.length),
  ];
  // ---------- guardado ----------
  const D = d => { d = d || M().data(); if (!d.noc || typeof d.noc !== 'object' || Array.isArray(d.noc)) d.noc = {}; const v = d.noc; v.s = v.s || {}; v.a = v.a || {}; v.hoy = v.hoy || {}; for (const k of ['lib', 'n', 'am', 'dias']) v[k] = v[k] || 0; return v; };
  const num = (v, m) => Math.floor(cl(Number(v) || 0, 0, m)); // un NaN o un texto raro se queda en 0
  function limpia(d) { if (d.noc === undefined) return; const s = d.noc && typeof d.noc === 'object' ? d.noc : {}, o = { hoy: {}, s: {}, a: {}, lib: num(s.lib, 999), n: num(s.n, 1e6), am: num(s.am, 1e6), dias: num(s.dias, 1e5) }, h = s.hoy || {}; if (num(h.d, 1e6) && h.d <= dia() + 1) o.hoy = { d: num(h.d, 1e6), b: num(h.b, 999), n: num(h.n, 1e5) }; for (const q of SELLOS) if (s.s && s.s[q.id]) o.s[q.id] = 1; for (const q of AP) if (s.a && s.a[q.id]) o.a[q.id] = 1; d.noc = o; }
  const dia = () => { const t = new Date(); return Math.floor((t.getTime() - t.getTimezoneOffset() * 6e4) / 864e5); };
  // ---------- azar con semilla ----------
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const de = (sem, a, b) => rng((sem * 7919 + a * 104729 + (b | 0) * 1299709) | 0), baraja = (L, r) => { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
  // la moto de hoy: la misma para todos, con las mismas mejoras
  const PRESTA = ['zip', 'neos', 'booster', 'ark', 'jogrr', 'speedfight', 'sr50', 'runner', 'aerox', 'rodada', 'smrodada', 'sendasm', 'rr'], hoyMoto = d => ({ id: PRESTA[(d || dia()) % PRESTA.length], up: { escape: 1, cilindro: 1, vari: 1, carbu: 1 } });
  const calles = () => M().CALLES.filter(E => !E.tierra && E.scene !== 'sierra'), hora = n => { const m = 22 * 60 + Math.round(n * 20), h = Math.floor(m / 60) % 24; return h + ':' + String(m % 60).padStart(2, '0'); };
  // qué hay en cada cruce: 2 salidas al principio y luego 3, siempre una tranquila. No depende de por dónde vengas
  const TR3 = {}; function tres(sem, n) { // las calles de cada cruce: ninguna de las dos anteriores
    if (TR3.sem !== sem) { TR3.sem = sem; TR3.L = []; } const T = TR3.L; for (let m = T.length; m <= n; m++) { const no = [].concat(T[m - 1] || [], T[m - 2] || []); T.push(baraja(calles(), de(sem, 1, m)).filter(e => !no.includes(e)).slice(0, 3)); } return T[n]; }
  function salidas(q, n) {
    const P = tres(q.sem, n);
    const r = de(q.sem, 2, n), k = n < 2 ? 2 : 3, E = baraja(['lluvia', 'obras', 'apagon', 'poli', 'reto', 'reto'], r), T = ['cab', 'pelos', 'azul', 'freno'], quieta = Math.floor(r() * k), out = [];
    for (let j = 0; j < k; j++) { const e = P[j]; let ev = j === quieta ? 'nada' : E.pop(); if (ev === 'poli' && (n < 2 || n > 9 && (n + 1) % 9 === 3)) ev = 'lluvia'; out.push({ e: e.id, n: e.n, scene: e.scene, ev, reto: ev === 'reto' ? T[Math.floor(r() * 4)] : null, j }); }
    return out;
  }
  // la calle: la de la ciudad, a la medida de tu moto (todas cuestan lo mismo de tiempo) y con sus obstáculos
  function calle(q, n, s) {
    const T = K().tramo(s.e, 1), r = de(q.sem, 3, n * 4 + s.j), L = q.largo * (0.94 + r() * 0.12), z = q.largo / 200, p = [['llano', 44 * z]]; let x = 44 * z, i = 0; const ob = s.ev === 'obras';
    while (x < L - 62 * z) { const w = r(), alto = 1.1 + 0.15 * z; if (n > 0 && (w < 0.3 || ob && i === 0)) { p.push(['rampa', 6 * z, alto], ['llano', 34 * z]); x += 40 * z; } else if (w < 0.62) { p.push(['badenes', 1 + Math.floor(r() * 2)]); x += 8; } const d = (26 + r() * 22) * z; p.push(['llano', d]); x += d; i++; }
    p.push(['llano', Math.max(30, L - x)]); const C = M().build(p); return Object.assign({}, T, { id: 'n' + n + s.e, C, len: C.len, lim: 0, poli: [], car: [], sal: [], noche: 1 });
  }
  // ---------- EMPEZAR ----------
  function empieza(modo, o) {
    o = o || {}; const d = M().data(), hoy = modo === 'hoy', P = o.moto || (hoy ? hoyMoto(o.dia) : null), sem = o.sem !== undefined ? o.sem : hoy ? (o.dia !== undefined ? o.dia : dia()) * 31 + 7 : (Math.random() * 1e9) | 0; M().startCity({ noche: { modo, sem, presta: P, dia: o.dia !== undefined ? o.dia : dia(), regalo: o.regalo && API[o.regalo] ? o.regalo : undefined }, e: 'h10', dir: 1, x: 6 }); void d;
  }
  // lo llama startCity cuando la moto ya existe
  const trafico = q => q.m.dens * (q.obras ? 0.4 : Math.min(1.35, 0.75 + q.n * 0.022)); // cada hora hay más coches
  const hoyG = st => st.modo === 'hoy' && G.Graba && st.sem === st.dia * 31 + 7 && !st.regalo;
  function nace(r, st) {
    const me = r.me, q = r.nc = { regalo: st.regalo, modo: st.modo, sem: st.sem, dia: st.dia, presta: st.presta || null, s: N.sale, n: 0, t: 0, m: { calle: 0, cab: 1, cae: N.cae, golpe: N.golpe, tope: N.tope, lev: N.lev, jefe: N.jefe, roce: 0, zona: 1, racha: 0, tres: 0, eur: 1, dens: 1 }, ap: [], prox: 0, ev: {}, jef: {}, cabT: 0, roz: 0, esc: 0, ret: 0, rs: 0, mejorR: 0, cai: 0, sube: [], pisa: [], largo: cl(N.seg * me.sp.vtop, 175, 700) };
    if (hoyG(st)) G.Graba.empieza(r, q.sem); q.orden = baraja(AP.map(a => a.id), de(q.sem, 5)); r.hint = false; const no = salidas(q, 0).map(o => o.e), s = { e: baraja(calles(), de(q.sem, 9)).find(e => !no.includes(e.id)).id, ev: 'nada', j: 0 }, v = D(); q.antes = q.modo === 'hoy' ? v.hoy.d === q.dia ? v.hoy.b | 0 : 0 : v.lib | 0; entra(r, q, s); const T = calle(q, 0, s); r.tr = T; r.course = T.C; r.scene = T.scene; if (st.regalo) { q.ap.push(st.regalo); q.orden = q.orden.filter(a => a !== st.regalo); API[st.regalo].f(q.m, q, me); } me.y = T.C.h(me.x); trasEntrar(r, q); return q;
  }
  const f = q => Math.pow(N.baja, Math.floor(q.n / N.cada)) * (q.n > N.alba ? Math.pow(0.86, (q.n - N.alba) / 3) : 1), tope = q => q.m.techo ? Math.min(q.m.techo, q.m.tope) : q.m.tope;
  function gana(q, s, t, col) { const a = q.s; q.s = Math.min(Math.max(tope(q), a), a + s); const g = q.s - a; if (t !== null) { q.sube.push({ s, t: t || '', at: q.t, col: col || (s < 0 ? '#ff5a6e' : AZUL) }); if (q.sube.length > 4) q.sube.shift(); } if (q.s >= tope(q) - 0.01) q.lleno = 1; return g; }
  const recta = q => q.sal.find(o => o.ev === 'nada') || q.sal[0]; // si no eliges, la tranquila
  function elige(r, i) { const q = r.nc, s = q && q.sal[i]; if (!s || q.elige === s || !cerca(r)) return; if (r.gr) G.Graba.toque(r, 3 + i); q.elige = s; q.eligeT = q.t; q.cola = [s.scene]; K().sfx('intermitente', 0.4); G.vib && G.vib(10); }
  const cerca = r => r.tr.len - r.me.x < Math.max(70, r.me.vx * 5.2); // cuándo salen las tarjetas del cruce
  function entra(r, q, s) { // empieza una calle
    q.c = { ev: s.ev, reto: s.reto, e: s.e, cab: 0, cabS: 0, acu: 0, cae: 0, az: 0, pe: 0, fr: 0, tres: 0, ok: 0, vallas: [] }; q.sal = salidas(q, q.n); q.elige = null; q.cola = [recta(q)].concat(q.sal.filter(o => o !== recta(q)), recta(q)).map(o => o.scene); q.ev[s.ev] = (q.ev[s.ev] | 0) + 1; q.agua = s.ev === 'lluvia' || q.m.llueve && q.n < N.alba ? 1 : 0; q.oscuro = s.ev === 'apagon' || q.m.oscuro ? 1 : 0; q.obras = s.ev === 'obras';
    q.bs = null; if (q.n >= 12 && q.n % 9 === 3) q.reta = 1;
  }
  function trasEntrar(r, q) { // con la calle ya puesta: vallas, policía y jefe
    const T = r.tr, z = q.largo / 200; if (q.obras) { const R = de(q.sem, 6, q.n); let g = Math.floor(R() * 4); for (let x = 58 * z; x < T.len - 26 * z; x += (32 + R() * 10) * z) { if (T.C.o.some(o => o.k === 'rampa' && x > o.x0 - 14 * z && x < o.x1 + 26 * z)) continue; let h = Math.floor(R() * 4); if (Math.abs(h - g) > 2) h = g + Math.sign(h - g) * 2; g = h; const dos = R() < 0.4 ? cl(g + (R() < 0.5 ? -1 : 1), 0, 3) : -1; for (let l = 0; l < 4; l++) if (l !== g && l !== dos) q.c.vallas.push({ x, ln: l }); } }
    if ((q.c.ev === 'poli' || q.m.poli) && !r.cop && !q.reta) { r.copCool = 0; K().startChase('Te estaban esperando'); }
    if (q.reta) { q.reta = 0; jefe(r, q); }
  }
  function jefe(r, q) { // a las 2:00 y a las 5:00 (y luego cada tres horas): el primero en llegar al cruce
    const L = ['rubio', 'chispa', 'bulldog', 'lupe', 'rata', 'voltio', 'kato', 'sombra', 'toro'], id = q.n === 21 ? 'reina' : L[Math.floor(de(q.sem, 7, q.n)() * L.length)], Q = J() && J().J[id]; if (!Q) return; J().img(id); const me = r.me, b = K().newBike(me.id, {}, 0, 0, G.Gente.de(Q.n).st); b.key = K().KM(Q.moto === 'policia' ? me.id : Q.moto); b.ai = null; b.up = null; b.x = me.x + 2; b.vx = Math.max(6, me.vx); b.lane = b.laneF = me.lane > 1 ? me.lane - 1 : me.lane + 1; b.reT = 0; b.y = r.course.h(b.x); q.bs = { id, n: q.n, v: me.sp.vtop * (q.n === 12 ? 0.76 : 0.8), b }; r.mu = [b]; q.pide = 'jefe'; q.pideT = 0; r.traffic = r.traffic.filter(c => c.x > me.x + 14 || c.x < me.x - 14);
  }
  function mueve(r, q, dt) { // el jefe: esquiva como puede y no hace trampas
    const s = q.bs, b = s.b, me = r.me; let v = s.v; b.reT -= dt; for (const c of r.traffic) if (Math.abs(c.lnF - b.laneF) < 0.6 && c.x > b.x && c.x - b.x < 12) { v = Math.min(v, c.v + Math.max(0, c.x - b.x - 3) * 0.9); if (b.reT <= 0) { b.reT = 0.35; for (const n of [b.lane - 1, b.lane + 1]) if (n >= 0 && n < 4 && K().carsFree(r, n, b.x - 3, b.x + 12)) { b.lane = n; break; } } }
    b.vx += cl(v - b.vx, -9 * dt, 4.5 * dt); b.laneF += cl(b.lane - b.laneF, -4 * dt, 4 * dt); b.x += b.vx * dt; b.y = r.course.h(b.x); const a = Math.sin(r.t * 1.3) > 0.55 ? 0.5 : 0; b.a += (a - b.a) * Math.min(1, dt * 6); b.wheelie = b.a; b.thr = 1; b.spin = (b.spin || 0) + b.vx * dt / 0.3; b.spinF = (b.spinF || 0) + b.vx * dt / 0.3 * (b.a > 0.1 ? 0.3 : 1); b.rpm = 8000;
    if (!s.fin && b.x >= r.tr.len) { s.fin = 1; if (me.x < r.tr.len) { s.pierde = 1; K().pop('SE TE HA ADELANTADO', J().J[s.id].n + ' llega antes al cruce', '#ff8a5a'); } }
  }
  // ---------- CADA FOTOGRAMA ----------
  function parado(r) { return !!(r.nc && r.nc.pide); } // semáforo en rojo: todo quieto
  function paso(r, dt, inp) {
    const q = r.nc, me = r.me, c = q.c; q.t += dt; me.temp = Math.min(me.temp || 0, 0.6); if (r.cop) c.po = 1;
    if (!me.crash) c.caido = 0; else if (!c.caido) { c.caido = 1; c.cae++; q.cai++; q.mejorR = Math.max(q.mejorR, q.rs); q.rs = 0; c.acu = 0; gana(q, -Math.max(0, q.m.golpe) * (q.m.doble ? 2 : 1), 'CAÍDA'); }
    // caballito en la zona: segundos que entran poco a poco
    if (!me.crash && !me.air && me.wheelie >= 0.35 && me.wheelie <= 0.93) { c.cab += dt; q.cabT += dt; c.acu += dt; const max = N.cabMax * (1 + (q.m.cab - 1) * 0.5) * f(q); const da = !q.m.sinCab && c.cabS < max; if (da) { const g = Math.min(max - c.cabS, N.cab * q.m.cab * f(q) * dt); c.cabS += g; gana(q, g, null); } if (c.acu >= 1) { c.acu -= 1; K().acierto('caballo'); if (da) { q.sube.push({ s: N.cab * q.m.cab * f(q), t: 'CABALLITO', at: q.t, col: AZUL }); if (q.sube.length > 4) q.sube.shift(); } } } else c.acu = 0;
    if (inp.down && !me.air && me.wheelie < 0.02 && me.vx > 4) c.fr = 1;
    if (q.m.tres && !c.tres && c.az >= 3) { c.tres = 1; gana(q, q.m.tres * f(q), 'BOMBILLAS'); }
    if (c.reto && !c.ok) { const v = avance(q); if (c.reto !== 'freno' && v >= RETO[c.reto].m) { c.ok = 1; q.ret++; gana(q, EV.reto.s * f(q), 'RETO', '#ffd21f'); K().sfx('propina', 0.6); } }
    for (const v of c.vallas) if (!me.crash && Math.abs(me.laneF - v.ln) < 0.45 && me.x + me.sp.wb > v.x && me.x < v.x + 0.5 && me.y - r.course.h(me.x) < 0.75) { v.rota = 1; K().crash(me, 'coche'); }
    if (c.vallas.some(v => v.rota)) c.vallas = c.vallas.filter(v => !v.rota && Math.abs(v.x - me.x) > 6 || v.x > me.x + 8);
    if (q.bs) mueve(r, q, dt);
    // las calles que vienen se van pintando ahora, a ratos: así no hay cargas
    if (root.Calles && root.Calles.adelanta) while (q.cola.length) { if (!root.Calles.adelanta(q.cola[0], 2.2, cielo(q.n + 1, q.cola[0]))) break; q.cola.shift(); }
    if (q.albaT > 0) { q.albaT -= dt; return; }
    const an = q.s; q.s -= dt * (G.Zona && G.Zona.activa(r) ? q.m.zona : 1); if (q.s < 10 && Math.ceil(an) !== Math.ceil(q.s) && q.s > 0) { root.Snd.beep && root.Snd.beep(q.s < 4 ? 1250 : 880, 0.07); G.vib && G.vib(q.s < 4 ? 30 : 12); }
    if (q.s <= 0) { if (q.m.vida) { q.m.vida = 0; q.s = 10; K().pop('¡BOTE DE RESERVA!', '+10 s', '#33dd86'); } else { q.s = 0; fin(r); } }
  }
  const avance = q => { const c = q.c; return c.reto === 'cab' ? c.cab : c.reto === 'pelos' ? c.pe : c.reto === 'azul' ? c.az : c.fr ? 0 : 1; };
  function cruza(r) { // has llegado al cruce
    const q = r.nc, me = r.me, c = q.c, k = f(q); if (q.s < 1) q.justo = 1; const T0 = r.tr;
    if (c.reto === 'freno' && !c.fr && !c.ok) { c.ok = 1; q.ret++; gana(q, EV.reto.s * k, 'RETO', '#ffd21f'); }
    if (r.cop) { q.esc++; const g = c.ev === 'poli'; r.cop = null; K().sirenOff(); if (g) gana(q, EV.poli.s * k, 'ESCAPAS'); }
    q.pisa.push([c.e, (c.cae ? 0 : 1) | (c.az >= 3 ? 2 : 0) | (c.az >= 5 ? 4 : 0)]); if (!c.cae) { q.rs++; q.mejorR = Math.max(q.mejorR, q.rs); } const ex = c.ev === 'obras' || c.ev === 'apagon' || c.ev === 'lluvia' ? EV[c.ev].s : 0, seg = q.m.todo && c.cae ? 0 : Math.max(0, N.calle + ex + q.m.calle + (c.cae ? 0 : Math.min(2.4, q.m.racha * q.rs))) * k; gana(q, seg, null); q.sube.push({ s: seg, t: 'CALLE', at: q.t, col: '#ffffff' }); if (q.sube.length > 4) q.sube.shift();
    if (q.bs) { const s = q.bs; if (!s.pierde) { q.jef[s.n] = 1; gana(q, q.m.jefe * (s.n > 24 ? k : 1), 'JEFE', '#ffd21f'); K().pop('¡CRUCE GANADO!', J().J[s.id].n + ' te deja pasar', '#ffd21f'); K().acierto('verde'); root.Snd.fx && root.Snd.fx('publico', 0.6); } r.mu = null; q.bs = null; }
    q.n++; const s = q.elige || recta(q), n0 = q.n; if (q.n === N.alba) { q.albaT = 3; q.alba = q.t; root.Snd.fx && root.Snd.fx('fanfarria', 0.7); G.vib && G.vib([40, 60, 40, 60, 120]); }
    apunta(r); entra(r, q, s); const T = calle(q, n0, s); K().goTramo(T, me.x - T0.len); trasEntrar(r, q); root.Snd.beep && root.Snd.beep(660, 0.05);
    if (q.n % N.cada === 0 && q.orden.length >= 3) { q.cartas = q.orden.splice(0, 3); q.pideT = 0; q.luego = q.pide; q.pide = 'apano'; K().silence(); root.Save.write(); }
  }
  function coge(r, id) { // eliges un apaño y sigues
    const q = r.nc; if (!q || q.pide !== 'apano' || !q.cartas.includes(id)) return; if (r.gr) G.Graba.toque(r, 6 + q.cartas.indexOf(id)); const a = API[id], v = D(); q.ap.push(id); v.a[id] = 1; const s0 = q.s; a.f(q.m, q, r.me); void s0; if (q.m.llueve && q.n < N.alba) q.agua = 1; if (q.m.oscuro) q.oscuro = 1; K().weather(r); if (q.m.dens > 1) K().populate(r, true); if (q.m.poli && !r.cop && q.luego !== 'jefe') { r.copCool = 0; K().startChase('Trato con la ley'); }
    q.cartas = null; q.pide = q.luego || null; q.luego = null; q.pideT = 0; K().sfx('carraca', 0.6, 'pieza'); if (!q.pide) sigue(r);
  }
  const sigue = r => { const q = r.nc; q.pide = null; r.slow = 0.35; r.slowT = 0.8; q.verde = q.t; root.Snd.beep && root.Snd.beep(1200, 0.12); };
  // el cielo va clareando desde las 5:00. Va con la calle ya pintada: no cuesta nada por fotograma
  const CIE = [[21, ['#0a1040', '#1d2a7a', '#5a3f9a', '#a8559a', '#f08a78']], [23, ['#1b2470', '#3f4fb0', '#8f6ac0', '#e88aa0', '#ffc08a']], [24, ['#3f7fe0', '#74a8f0', '#ffc9a0', '#ffd98a', '#fff0b8']]];
  const DIA = { sierra: 1, vega: 1, barro: 1, canon: 1, canal: 1 }, OSC = { sky: ['#080d2c', '#14225c', '#2a3f86', '#54619c', '#8f86a8'] }, HECHO = {};
  function cielo(n, esc) { let v = null; for (const [a, k] of CIE) if (n >= a) v = k; if (!v) return DIA[esc] ? OSC : undefined; return HECHO[n >= 24 ? 24 : v[0]] || (HECHO[n >= 24 ? 24 : v[0]] = { sky: v, prog: n >= 24 ? 0.2 : 0.5 }); } // canal y campo tienen cielo de día: de noche, no
  // ---------- lo que avisa el motor ----------
  function acierto(r, k, n) { const q = r.nc; q.c.az += n || 1; if (k === 'pelos') { q.c.pe++; q.roz++; if (q.m.roce) gana(q, q.m.roce * f(q), 'ROCE'); } }
  function cae(r, rel, aire) { if (aire > 0.28 && Math.abs(rel) <= 0.14 && !r.me.crash) { const q = r.nc; gana(q, q.m.cae * f(q), 'CAÍDA LIMPIA'); K().acierto('aterriza'); } }
  function poli(r, pilla) { const q = r.nc; if (pilla) { gana(q, -4, 'POLICÍA'); K().pop('¡TE HAN PARADO!', 'Pierdes 4 segundos', '#ff5a6e'); r.me.vx = Math.min(r.me.vx, 3); } else { q.esc++; if (q.c.ev === 'poli') gana(q, EV.poli.s * f(q), 'ESCAPAS'); q.c.ev = q.c.ev === 'poli' ? 'nada' : q.c.ev; } }
  function pita(r) { const q = r.nc; if (!q || !q.m.claxon) return; const me = r.me; for (const c of r.traffic) if (Math.abs(c.lnF - me.laneF) < 0.7 && c.x > me.x && c.x - me.x < 32) { for (const n of [c.ln + 1, c.ln - 1]) if (n >= 0 && n < 4 && K().carsFree(r, n, c.x - 5, c.x + 7, c)) { c.ln = n; c.lnF += Math.sign(n - c.lnF) * 0.35; break; } } }
  // ---------- EL FINAL ----------
  // el récord y los sellos se apuntan en cada cruce: si se cierra la app, no se pierde nada
  function apunta(r) {
    const q = r.nc, v = D(); if (q.modo === 'hoy') { if (q.dia > (v.hoy.d | 0) && root.Save.clockOK()) { v.hoy = { d: q.dia, b: 0, n: 0 }; v.dias++; } if (v.hoy.d === q.dia) v.hoy.b = Math.max(v.hoy.b | 0, q.n); } else v.lib = Math.max(v.lib | 0, q.n);
    for (const s of SELLOS) if (!v.s[s.id] && s.f(q, v)) { v.s[s.id] = 1; (q.nuevos = q.nuevos || []).push(s.id); }
  }
  function fin(r, sale) {
    const q = r.nc, d = M().data(), v = D(d), E = G.Eco; if (r.res) return; q.mejorR = Math.max(q.mejorR, q.rs); if (q.n) apunta(r); const p = cl(r.me.x / r.tr.len, 0, 0.999); v.n++; if (q.n >= N.alba) v.am++; if (q.modo === 'hoy' && v.hoy.d === q.dia) v.hoy.n++;
    // dinero: como los demás modos (ritmo × minutos × lo bien que ha ido × repetir paga menos), con tope por noche. Sin cruzar una calle no hay premio
    let money = 0; if (q.n) { const rep = E.on ? E.repe('noche') : 1; if (E.on) { E.paga(r, 'noche', 30, 1); r.topeM = 0; } money = E.red(Math.min(E.min(7), E.min(q.t / 60 + 0.2) * (0.55 + 0.75 * Math.min(1, q.n / N.alba)) * K().PF('mMoney')) * rep * q.m.eur); }
    // farolas: las que te has ganado en esas calles (entero, 3 y 5 aciertos), 4 como mucho. Y aunque pierdas, siempre dejas una
    let far = 0; if (G.Barrio && G.Barrio.on && q.n) { const max = Math.min(4, 1 + Math.floor(q.n / 8)), pone = (e, b) => { if (far < max && G.Barrio.enciende(e, b)) { far++; money += E.min(0.4); } }; for (const [e, m] of q.pisa) for (const b of [1, 2, 4]) if (m & b) pone(e, b); if (!far) for (const [e] of q.pisa) if (!far) pone(e, 1); }
    if (money) root.Save.earn(money); r.res = { k: 'noche', modo: q.modo, n: q.n, hr: hora(q.n + p), p, rec: q.n > q.antes, antes: q.antes, money, sellos: q.nuevos || [], far, sale: sale ? 1 : 0, t: q.t, caidas: q.cai, falta: Math.max(1, Math.round((1 - p) * r.tr.len)), sig: hora(q.n + 1), alba: q.n >= N.alba, why: 'fin', win: q.n >= N.alba, crashes: q.cai, vmax: r.me.vmax || 0 }; if (r.gr && G.Semana) r.res.q = G.Semana.apunta('noche', q.dia, r); r.resAt = r.t; r.mu = null; r.cop = null; K().sirenOff(); if (q.n) K().xp({ win: q.n >= 12 }); root.Save.write(); K().silence(); G.Resultado && G.Resultado.nuevo();
  }
  const azar = (q, k) => de(q.sem, k, q.n * 4 + (q.c ? CLA[q.c.e] = CLA[q.c.e] || M().CALLES.findIndex(e => e.id === q.c.e) + 1 : 0)), CLA = {}; // baches, aceite y coches de salida: los mismos para todos
  G.Noche = { on, azar, apunta, trafico, elige, cerca, recta, N, EV, RETO, AP, API, SELLOS, D, limpia, dia, hoyMoto, hora, salidas, calle, empieza, nace, trasEntrar, parado, paso, cruza, coge, sigue, acierto, cae, poli, pita, fin, avance, f, tope, rng, cielo };
})(typeof window !== 'undefined' ? window : globalThis);
