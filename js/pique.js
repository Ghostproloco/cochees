// v2.0 · PICAR A UN COLEGA: al acabar un arrancón, un contrarreloj o un caballito, un enlace con tu fantasma dentro abre el juego contra ti, sin cuenta.
// Los dos con la misma moto, mejoras y tiempo atmosférico. No da dinero, récords ni liga y no toca tu moto. Interruptor: ?pique=0
// El código del enlace está en js/pique-codigo.js; lo que se guarda en el móvil es solo tu apodo ('za.pique').
(function (root) {
  'use strict';
  const G = root.G || (root.G = {}), Snd = root.Snd, S = G.screens = G.screens || {}, on = !/[?&]pique=0/.test((root.location || {}).search || ''), Q = G.PiqueCod, W = 640, H = 360, L = s => G.L ? G.L(s) : s;
  const M = () => root.Motos, K = () => G.Moto.K, LI = () => G.Moto.arte.LISTAS, HAB = [['mGrip', l => 1 + 0.015 * l], ['mLaunch', l => 1 - 0.08 * l], ['mHeat', l => 1 - 0.06 * l]];
  const D = { de: null, code: '', abierto: 0, err: '', mejor: null, url: '' };
  const n3 = v => G.fmt(v, 3), marca = P => P.tipo === 'cab' ? G.fmt(P.cm / 100, 1) + ' m' : n3(P.ms / 1000) + ' s';

  // ---------- leer un enlace ----------
  function reglas() {
    const A = LI(), de = { vinilo: A.VINILOS, fin: A.FINS, pg: A.PEGS, cd: A.CDIS, vis: A.VISE, acc: A.ACCS, placa: A.PLACAS, letras: A.LETRAS, masc: A.MASCS, pais: A.PAISES }, MO = M().MOTOS;
    return { moto: h => M().IDS.find(i => Q.huella(i) === h), maxCol: i => MO[i].imgs.length - 1, maxUp: k => M().UPS[k] ? M().UPS[k].max : 0, estilo: (k, h) => ((de[k] || []).find(v => Q.huella(v[0]) === h) || [])[0], ropero: (k, h) => (G.Ropero.ZITEMS.find(i => i.s === k && Q.huella(i.v) === h) || {}).v,
      limpia: o => K().sanStyle({ st: o }), meta: tr => K().build(K().CRONO[tr].piezas).fin, apodo: t => { const n = G.Apodos.limpio(t); return n && G.Apodos.ok(n) ? n : L('TU COLEGA'); } };
  }
  function abre(code) { // un enlace nuevo: se enseña en cuanto se llega al inicio
    D.code = code; D.err = ''; D.mejor = null; D.abierto = 1; D.de = null; try { D.de = Q.lee(code, reglas()); } catch (e) { D.err = e && e.nuevo ? 'Este pique es de una versión más nueva: recarga la página' : 'Este enlace está cortado: pídele otro'; }
    gira(D.de && L(`${D.de.name} te pica: gira el móvil para correr`)); return D.de;
  }
  let gir0 = null; function gira(t) { const g = root.document && document.querySelector('#girar .gr-s'); if (!g) return; if (t) { if (gir0 === null) gir0 = g.textContent; g.textContent = t; } else if (gir0 !== null) { g.textContent = gir0; gir0 = null; } }
  const corriendo = () => { const r = G.Moto && G.Moto.state; return !!(r && r.opt && r.opt.pique); };
  const hash = () => { const m = /[#&]pique=([\w-]+)/.exec((root.location || {}).hash || ''); if (m && m[1] !== D.code) abre(m[1]); };
  function mira() { if (!D.abierto) return; const m = G.mode, A = root.AccountCloud; if (m === 'home' || m === 'motoInicio' || m === 'title' && (!A || A.fuera || A.guest) && !(A && A.blocked)) G.mode = 'pique'; }
  function cierra() { gira(''); D.abierto = 0; D.de = null; D.code = ''; D.mejor = null; try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* da igual */ } }
  // VOLVER del resultado: si ha llegado otro enlace mientras corrías, se enseña
  function vuelve(P) { if (D.abierto && (!D.de || D.de.pid !== P.pid)) { G.Resultado.nuevo(); G.Moto.fuera(); G.mode = 'pique'; } else sal(); }
  function sal() { const A = root.AccountCloud; cierra(); G.Resultado.nuevo(); G.Moto.fuera(); if (A && A.fuera) { G.mode = 'title'; A.jugar(); } else { G.mode = 'home'; G.Inicio.entrar(); } }

  // ---------- grabar tu carrera (en todas: así cualquiera se puede enviar) ----------
  function nace(r) {
    if (!on || r.jf || r.nc || r.opt.jefe || r.opt.elim || !(r.mode === 'arr' || r.mode === 'crono' || r.mode === 'cab' && r.cv === 'dist')) return;
    const P = r.opt.pique; if (P && P.sem) return; const d = M().data(), o = P || d.own[d.cur] || {}, fx = G.Piloto && G.Piloto.fx, hab = P ? P.hab : HAB.map(([k], i) => fx && fx[k] ? Math.max(0, Math.min(5, Math.round(i ? (1 - fx[k]()) / [0, 0.08, 0.06][i] : (fx[k]() - 1) / 0.015))) : 0);
    r.pq = { tipo: r.mode, tr: r.opt.tr | 0, wx: r.wxk, des: r.mode === 'arr' ? P ? P.des : K().arrSet().des : 0, moto: r.me.id, col: o.col | 0, up: Object.assign({}, o.up), ch: o.ch, dmg: Math.round(o.dmg || 0), hab, x: [], y: [], a: [], c: [], run: null, best: 0 };
  }
  function toma(q, me, t, x0) { const k = me.crash; for (const n = Math.floor(t * Q.HZ + 1e-6); q.x.length <= n;) { q.x.push((k ? k.x : me.x) - (x0 || 0)); q.y.push(k ? k.y : me.y); q.a.push(q.tipo === 'crono' ? k ? k.a : me.a : k ? 0 : me.wheelie); q.c.push(k ? 1 : 0); } }
  function graba(r) {
    const q = r.pq, me = r.me; if (!q || q.fin) return;
    if (q.tipo === 'arr') { if (r.phase === 'go') toma(q, me, r.t - r.goAt); }
    else if (q.tipo === 'crono') { if (r.cr && r.cr.t0 !== null) toma(q, me, r.t - r.cr.t0); }
    else { const R = r.cs.run; if (R !== q.run) { if (q.run && r.cabBest > q.best) { q.best = r.cabBest; q.bien = q.b; } q.run = R; q.b = R && { x: [], y: [], a: [], c: [], tipo: 'cab', x0: me.x, t0: r.t }; if (R && r.opt.pique) r.pqf = { x0: me.x, t0: r.t }; } if (R) toma(q.b, me, r.t - q.b.t0, q.b.x0); }
  }
  // de lo grabado, lo que va en el enlace (o null si no hay nada que enseñar)
  function hecho(r) {
    const q = r.pq, me = r.me; if (!q) return null; graba(r); const cab = q.tipo === 'cab', t = q.tipo === 'arr' ? me.fin : q.tipo === 'crono' ? r.res && r.res.t : 0; if (!cab && !(t > 0)) return null;
    let x, y, a, c; if (cab) { if (!q.bien || !(q.best >= 5)) return null; ({ x, y, a, c } = q.bien); x = x.slice(0, 460); a = a.slice(0, 460); while (x.length < 3) { x.push(x[x.length - 1]); a.push(0); } for (let i = 1; i < x.length; i++) x[i] = Math.max(x[i], x[i - 1]); }
    else { const n = Math.ceil(t * Q.HZ - 1e-6) + 1; [x, y, a, c] = [q.x, q.y, q.a, q.c].map(v => v.slice(0, n)); for (let i = x.length; i < n; i++) { x.push(x[i - 1] + (me.fin !== undefined && q.tipo === 'arr' ? me.vfin || me.vx : me.vx) / Q.HZ); y.push(y[i - 1]); a.push(a[i - 1]); c.push(0); } if (q.tipo === 'arr') { x[n - 1] = Math.max(x[n - 1], 201.2); for (let i = 1; i < n; i++) x[i] = Math.max(x[i], x[i - 1]); } }
    const cae = []; if (q.tipo === 'crono') for (let i = 0; i < c.length; i++) if (c[i]) { let k = 1; while (c[i + k] && k < 127) k++; cae.push([i, k]); i += k; }
    return Object.assign({}, q, { pid: Q.pid(), st: me.st, react: Math.max(0, me.react || 0), ms: Math.round(t * 1000), cm: Math.round(q.best * 100), x, y, a, cae, run: null, b: null, bien: null });
  }
  const cabe = P => { try { Q.lee(Q.codifica(P), reglas()); return true; } catch (e) { return false; } }; // lo que no se vaya a poder abrir (una vuelta eterna), no se ofrece
  const ofrece = r => { const P = hecho(r); return P && cabe(P) ? P : null; };
  const gana = (a, b) => a.tipo === 'cab' ? a.cm - b.cm : b.ms - a.ms; // > 0: a es mejor que b

  // ---------- enviar ----------
  const apo = () => { try { return JSON.parse(localStorage.getItem('za.pique') || '{}') || {}; } catch (e) { return {}; } };
  const A0 = o => { const n = G.Apodos.limpio(o || ''); return n && G.Apodos.ok(n) ? n : ''; };
  const nombre = () => { const o = apo().n || (G.save && G.save.online && G.save.online.apodo) || '', n = G.Apodos.limpio(o); return n && G.Apodos.ok(n) ? n : ''; };
  function comparte(P) {
    P.name = D.dicho ? A0(apo().n) : nombre(); const code = Q.codifica(P); if (code.length > Q.MAXL) { G.toast('Este ha salido demasiado largo para un enlace', G.COL.MUTED); return; } D.url = G.Share.SITE + '#pique=' + code; const m = marca(P);
    const t = P.tipo === 'arr' ? `${m} en el arrancón de Zona Azul. ¿Me ganas?` : P.tipo === 'crono' ? `${m} en el contrarreloj de Zona Azul. ¿Me ganas?` : `Caballito de ${m} en Zona Azul. ¿Me ganas?`; G.Share.shareText(L(t), D.url); sube(P, code, P.de);
  }
  function pica(P) { // el botón se toca al bajar el dedo; la hoja de compartir del móvil solo se abre al soltarlo
    if (!P) return; Snd.click && Snd.click(); if (D.dicho) { G.hold = v => { if (!v) comparte(P); }; return; }
    // una vez por visita, con el último puesto: se ve qué nombre va y se puede cambiar
    const pide = t => G.ask(L(t), nombre(), v => { let n = ''; if (v === null) return; if (v !== '') { n = G.Apodos.limpio(v); if (!n || !G.Apodos.ok(n)) { pide('Ese apodo no vale: prueba otro'); return; } } try { localStorage.setItem('za.pique', JSON.stringify({ n })); } catch (e) { /* sin sitio */ } D.dicho = 1; comparte(P); }, 16); pide('Tu apodo (no tu nombre real)');
  }

  // con cuenta: el servidor avisa a quien mandó el enlace («te ha ganado por 0,12 s»). Sin cuenta o sin internet, no pasa nada
  function sube(P, code, padre) { const N = G.Net; if (!N || !N.signed() || N.N.st !== 'ok') return; N.api('/rr/pique', Object.assign({ pid: P.pid, tipo: P.tipo, marca: P.tipo === 'cab' ? P.cm : P.ms, code }, padre ? { padre } : {})).catch(() => { /* el enlace funciona igual */ }); }
  const LEI = new Set();
  function aviso() { // en el inicio, de uno en uno
    const me = G.Net && G.Net.N.me, L0 = me && G.Net.signed() && G.Net.N.st === 'ok' && Array.isArray(me.piques) ? me.piques.filter(p => !LEI.has(p.pid)) : [], p = L0[0]; if (!on || !p || G.mode !== 'home' || D.abierto || G.clock - G.modeAt < 0.6 || G.save.daily && G.save.daily.pend != null) return;
    const c = G.ctx, visto = () => { LEI.add(p.pid); G.Net.api('/rr/pique/visto', { pid: [p.pid] }).catch(() => { /* saldrá otra vez */ }); }, n = String(p.name || 'Piloto').slice(0, 16), dif = p.tipo === 'cab' ? G.fmt(p.dif / 100, 1) + ' m' : G.fmt(p.dif / 1000, p.dif < 100 ? 3 : 2) + ' s', X = 130, Y = 96;
    c.fillStyle = 'rgba(5,7,20,.62)'; c.fillRect(G.X0, G.Y0, G.X1 - G.X0, G.Y1 - G.Y0); G.hit(G.X0, G.Y0, G.X1 - G.X0, G.Y1 - G.Y0, () => {}); G.panel(X, Y, 380, 172, 0.98);
    G.Pena.nombre(n, X + 20, Y + 44, 34, 340, '#ffc61a', 'left', true); G.textFit(`te ha ganado por ${dif}`, X + 20, Y + 76, 24, 340, '#ffffff', 'left', 900); G.textFit(QUE[p.tipo] || '', X + 20, Y + 98, 15, 340, '#9fd8ff', 'left', 800);
    G.button(X + 16, Y + 110, 112, 48, 'LUEGO', 'ghost', () => { LEI.add(p.pid); Snd.click(); }, 18); G.button(X + 138, Y + 110, 226, 48, 'REVANCHA', 'primary', () => { Snd.click(); LEI.add(p.pid); abre(p.code); visto(); }, 27);
  }

  // ---------- correr contra el enlace ----------
  const presta = (P, st) => { const s = {}, z = {}; for (const k of ['casco', 'cascoR', 'cd', 'vis', 'acc', 'chq', 'pan', 'post', 'riding']) if (st && st[k] !== undefined) s[k] = st[k]; for (const k of ['cd', 'chupa']) if (st && st.z && st.z[k] !== undefined) z[k] = st.z[k]; if (Object.keys(z).length) s.z = z; return { up: P.up, col: P.col, ch: P.ch, dmg: P.dmg, st: s }; }; // su moto, con tu casco y tu ropa
  function rival(P) { const b = K().newBike(P.moto, P.up, P.col, 0, P.st, P.ch); b.ai = { n: P.name }; b.rt = P.react; b.fant = P; return b; }
  function pf(k, si) { const P = si && si.opt.pique, i = HAB.findIndex(h => h[0] === k); return P && i >= 0 ? HAB[i][1](P.hab[i]) : undefined; }
  function mueve(b, t, dt) { // el fantasma del arrancón va por donde fue, sin física
    const P = b.fant, e = Q.en(P, t), v = Math.max(0, e.vx); b.x = e.x; b.thr = t > P.react ? 1 : 0; b.vx = v; b.wheelie = Math.max(0, e.a); b.a = e.a; b.w = 0; b.y = 0; b.air = false; b.spin = (b.spin || 0) + v * dt / b.sp.Rr; b.spinF = (b.spinF || 0) + v * dt / b.sp.Rf; b.dr = b.df = v * dt / b.sp.Rr; b.tuck = b.x > 72;
    if (b.sp.gears) { let g = 1; while (g < 6 && v * b.sp.gears[g - 1] > 11400) g++; b.gear = g; b.rpm = Math.max(b.thr ? 6500 : 1600, v * b.sp.gears[g - 1]); } else b.rpm = b.thr ? 8200 + 1400 * Math.min(1, v / b.sp.vtop) : 1600;
    if (b.fin === undefined && t >= P.ms / 1000) { b.fin = P.ms / 1000; b.vfin = v; }
  }
  function corre(P) {
    G.Resultado.nuevo(); if (P.tipo === 'arr') M().start('arr', { pique: P }); else if (P.tipo === 'cab') M().start('cab', { v: 'dist', pique: P });
    else { const f = []; for (let i = 0; i <= Math.ceil(P.ms / 1000 * 15); i++) { const e = Q.en(P, i / 15); f.push(Math.round(e.x * 100), Math.round(e.y * 100), Math.round(e.a * 100), e.cae ? 1 : 0); } M().start('crono', { tr: P.tr, pique: P, rival: { name: P.name, ms: P.ms, ghost: { key: M().keyOf(P.moto, P.col), st: P.st, f } } }); }
  }
  function acepta() { const A = root.AccountCloud, P = D.de; if (!P) return; Snd.init && Snd.init(); Snd.click && Snd.click(); if (A && A.fuera) A.jugar(); corre(P); }
  function dibuja(c, r, X, Y) { // caballitos: el suyo sale a tu lado cada vez que levantas la rueda
    const P = r.opt.pique, q = r.pqf; if (!P || P.sem || !q || r.res) return; const t = r.t - q.t0, e = Q.en(P, t), mas = t - (P.x.length - 1) / Q.HZ; if (mas > 0.8) return; const x = q.x0 + e.x, y = r.course.h(x), sl = Math.atan2(r.course.h(x + 1) - y, 1), al = 0.45 * (mas > 0 ? 1 - mas / 0.8 : 1);
    G.Moto.drawBike(c, M().keyOf(P.moto, P.col), X(x), Y(y), sl + Math.max(0, e.a), K().PPM / K().PXM, { alpha: al, st: P.st, spin: x / 0.3, pose: 4 }); G.outlined(P.name, X(x) + 26, Y(y) - 76, 14, '#ffffff', 'center', 4);
  }

  // ---------- acabar: ni dinero ni récords ----------
  function fin(r, o) {
    if (r.res) return; if (r.opt.pique.sem) { G.Semana.fin(r, o); return; } const P = r.opt.pique, me = r.me; r.rop = 1; r.res = { k: P.tipo, pq: 1, why: o.why || 'fin', t: o.t, tr: P.tr, best: P.tipo === 'cab' ? r.cabBest : 0, v: 'dist', me: me.fin, rv: P.ms / 1000, react: me.react, med: 0 };
    const R = r.res, h = R.why === 'fin' ? hecho(r) : null, d = h ? gana(h, P) : -1; R.h = h; R.dif = h ? Math.abs(P.tipo === 'cab' ? (h.cm - P.cm) / 100 : (h.ms - P.ms) / 1000) : 0; R.win = !!h && d > 0; R.emp = !!h && d === 0; if (R.win && P.tipo === 'crono') R.med = 1;
    const M0 = D.mejor && D.mejor.de === P.pid ? D.mejor : null, sup = h && (!M0 || gana(h, M0) > 0); if (sup && M0) h.pid = M0.pid; // el mismo pique, mejorado: el servidor no vuelve a avisar
    if (sup && cabe(h)) { D.mejor = h; h.de = P.pid; } if (r.pq) r.pq.fin = 1; K().silence(); Snd.fx && Snd.fx(R.win ? 'fanfarria' : 'publico', R.win ? 0.6 : 0.3); if (R.win && sup && nombre()) { h.name = nombre(); sube(h, Q.codifica(h), P.pid); }
  }
  const POR = { nula: 'Aceleraste antes del verde', caida: 'La rueda subió demasiado: toca ⬇ antes', gripada: 'Se te ha gripado el motor', lento: 'Te paraste antes de la meta.' };
  function resultado(c, r, R, a) { if (R.sem) { G.Semana.resultado(c, r, R, a); return; }
    const P = r.opt.pique, n = P.name, u = P.tipo === 'cab' ? ' m' : ' s', dif = (P.tipo === 'cab' ? G.fmt(R.dif, 1) : n3(R.dif)) + u, suya = marca(P), B = { atras: () => vuelve(P), otra: () => corre(P) }, sal0 = P.tipo === 'arr' && R.h ? (R.react || 0) - P.react : 0;
    if (D.mejor && D.mejor.de === P.pid) B.sig = ['DEVUÉLVESELA', () => pica(D.mejor)];
    G.Resultado.pinta(c, r, R, { a, title: R.win ? '¡GANAS!' : R.emp ? 'EMPATE' : R.h ? 'PIERDES' : R.why === 'nula' ? 'SALIDA NULA' : R.why === 'caida' ? 'TE HAS CAÍDO' : R.why === 'gripada' ? '¡GRIPADA!' : P.tipo === 'cab' ? 'PIERDES' : 'NO SALISTE', col: R.win ? G.COL.GREEN : R.emp ? '#ffffff' : G.COL.RED,
      razon: R.win ? `Le ganas a ${n} por ${dif}` : R.emp ? `Clavado: igual que ${n}` : R.h ? `${n} te gana por ${dif}` : P.tipo === 'cab' ? 'No levantaste la rueda ni 5 metros' : POR[R.why] || POR.lento, falta: R.h ? null : [`La marca de ${n}: ${suya}`], extra: R.h ? cc => barras(cc, r, R, P) : null, tag: !R.win && R.h && sal0 > 0.05 ? `Perdiste ${G.fmt(sal0, 2)} s en la salida` : '', botones: B, iconos: [] });
  }

  function barras(c, r, R, P) { // los dos, uno encima de otro: la barra es la marca
    const v = Q => P.tipo === 'cab' ? Q.cm : Q.ms, mx = Math.max(v(R.h), v(P)), min = P.tipo === 'cab' ? 0 : Math.min(v(R.h), v(P)) * 0.8, k = Math.min(1, Math.max(0, (r.t - (r.resAt || r.t) - 0.8) * 2));
    [[L('Tú'), R.h, '#1f8bff'], [P.name, P, '#ff4fa3']].forEach(([n, Q, col], i) => { const x = 150, y = 158 + i * 34, w = 300, p = Math.max(0.12, (v(Q) - min) / (mx - min || 1)) * k; G.textFit(n, 46, y + 17, 19, 96, '#ffffff', 'left', 900); c.save(); c.beginPath(); c.moveTo(x + 5, y); c.lineTo(x + w + 5, y); c.lineTo(x + w - 3, y + 22); c.lineTo(x - 3, y + 22); c.closePath(); c.fillStyle = '#26305c'; c.fill(); c.clip(); c.fillStyle = col; c.fillRect(x - 4, y, (w + 10) * p, 22); c.restore(); G.outlined(marca(Q), x + w + 16, y + 18, 20, '#ffffff', 'left', 5); });
  }

  // ---------- «ANA TE PICA» ----------
  const QUE = { arr: 'ARRANCÓN', crono: 'CONTRARRELOJ', cab: 'CABALLITOS' };
  S.pique = () => {
    const c = G.ctx, P = D.de, x0 = G.X0, x1 = G.X1, y0 = G.Y0, y1 = G.Y1, calle = P && P.tipo === 'crono' ? K().CRONO[P.tr].scene : P && P.tipo === 'cab' ? 'ciudad' : 'poligono'; if (!root.Calles || !root.Calles.postal(c, calle, x0, y0, x1 - x0, y1 - y0, { z: 1.25, x: 90 + G.clock * 14, prog: 1 })) { c.fillStyle = '#121a3c'; c.fillRect(x0, y0, x1 - x0, y1 - y0); }
    c.fillStyle = 'rgba(8,12,34,.55)'; c.fillRect(x0, y0, x1 - x0, y1 - y0); c.fillStyle = 'rgba(11,16,38,.93)'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y0); c.lineTo(x1, 76); c.lineTo(x0, 94); c.fill(); c.strokeStyle = '#ffc61a'; c.lineWidth = 4; c.beginPath(); c.moveTo(x0, 94); c.lineTo(x1, 76); c.stroke();
    if (!P) { G.outlined('PIQUE', 24 + G.PL, 62, 46, '#ffffff', 'left', 8); G.wrap(L(D.err || 'Este enlace está cortado: pídele otro'), 40, 170, 560, 26, '#ffffff', 32, 'left', 900); G.button(200, 262, 240, 66, 'JUGAR', 'primary', sal, 34); return; }
    const titulo = () => { const t = L(`${P.name.toUpperCase()} TE PICA`); let s = 52; c.font = `italic 900 ${s}px ${G.FONT}`; s = Math.min(s, s * 590 / c.measureText(t).width); G.outlined(t, 22 + G.PL, 66, s, '#ffffff', 'left', 9); };
    try { const mt = root.MOTOMETA[M().keyOf(P.moto, P.col)], e = P.tipo === 'cab' ? 0.42 : 0.46, cab = P.tipo === 'cab', wb = (mt.f[0] - mt.r[0]) * e; G.Moto.drawBike(c, M().keyOf(P.moto, P.col), (cab ? 210 : 172) - wb / 2, cab ? 334 : 322, cab ? 0.7 + Math.sin(G.clock * 2) * 0.05 : 0.02 + Math.sin(G.clock * 2) * 0.01, e, { st: P.st, spin: G.clock * 22, beam: true, pose: P.tipo === 'cab' ? 4 : 0 }); } catch (e) { /* sin dibujo se puede correr igual */ } titulo();
    G.textFit(QUE[P.tipo] + (P.tipo === 'crono' ? ' · ' + L(K().CRONO[P.tr].n) : ''), 344, 128, 20, 280, '#9fd8ff', 'left', 900); G.outlined(marca(P), 344, 178, 52, '#ffc61a', 'left', 9); G.textFit(`Con su ${M().fullName(P.moto)}: la misma moto para los dos`, 344, 204, 15, 282, '#ffffff', 'left', 800);
    const p = 0.5 + 0.5 * Math.sin(G.clock * 3.4); c.save(); c.globalAlpha = 0.25 + 0.4 * p; c.lineWidth = 3; c.strokeStyle = '#ffffff'; G.slant(339 - p * 2, 219 - p * 2, 286 + p * 4, 82 + p * 4, 18); c.stroke(); c.restore(); G.button(344, 224, 276, 72, 'ACEPTAR', 'primary', acepta, 44); G.button(420, 308, 124, 44, 'AHORA NO', 'ghost', sal, 17);
  };
  G.Pique = { aviso, on, D, abre, mira, cierra, sal, vuelve, nace, graba, hecho, ofrece, comparte, pica, presta, rival, pf, mueve, corre, acepta, dibuja, fin, resultado, nombre, marca, reglas, corriendo };
  if (on && root.addEventListener) { root.addEventListener('hashchange', hash); root.addEventListener('DOMContentLoaded', () => { const ev = G.Metas && G.Metas.ev; if (ev) G.Metas.ev = function () { if (!corriendo()) return ev.apply(this, arguments); }; hash(); }); } // un pique no cuenta para misiones, logros ni experiencia
})(typeof window !== 'undefined' ? window : globalThis);
