// v2.0 · DOS EN UN MÓVIL: arrancón cara a cara, con el móvil tumbado entre los dos y cada uno con sus dedos en su lado.
// Misma moto y mejoras para los dos: gana la mano. No guarda nada (ni dinero, ni récords, ni daños) y no usa internet. Interruptor: ?duo=0
// Son dos carreras con la forma de siempre (A.me es B.rival y al revés); antes de tocar cada una se «pone» en js/motos.js con K.pon.
(function (root) {
  'use strict';
  const G = root.G || (root.G = {}), Snd = root.Snd, on = !/[?&]duo=0/.test((root.location || {}).search || ''), W = 640, H = 360, META = 201.168, INK = '#0b1026';
  const K = () => G.Moto.K, COL = ['#4fd2ff', '#ff4fa3'], nada = () => ({ gas: 0, up: 0, down: 0, trick: 0, ids: {}, hop: 0 });
  let D = null; // { r: [A, B], inp: [a, b], f: fase, ... }
  // hace algo con la carrera del jugador i puesta, y siempre deja todo como estaba
  const con = (i, f) => { K().pon(D.r[i], D.inp[i]); try { return f(D.r[i], D.inp[i], D.r[i].me); } finally { K().pon(D.r[0]); } };
  function moto(i) {
    const d = root.Motos.data(), own = d.own[d.cur] || { up: {}, col: 0 }, st = JSON.parse(JSON.stringify(own.st || {}));
    if (i) { const rosa = st.casco === '#ff4fa3'; st.casco = st.chq = rosa ? '#1f8bff' : '#ff4fa3'; delete st.cd; if (st.z) { delete st.z.cd; delete st.z.chupa; } st.mini = 1; } st.neon = COL[i]; // luz bajo la moto: azul tú, rosa el otro
    const b = K().newBike(d.cur, own.up, own.col, 0, st, own.ch); b.ac = { i: 0, t: -1, q: [], j: 0 }; b.kT = 0; b.kV = 1; return b;
  }
  function nueva(listo) {
    const m = [moto(0), moto(1)], verde = 2.2 + Math.random() * 0.6, C = K().build([['llano', 600]]);
    D.r = [0, 1].map(i => ({ duo: 1, mode: 'arr', opt: { duo: 1 }, me: m[i], rival: m[1 - i], pack: null, course: C, scene: 'poligono', t: 0, phase: 'luces', lightT: 0, greenAt: verde, camX: -3, camY: 0, zoom: 0.86, parts: [], pops: [], shake: 0, slow: 1, slowT: 0, score: 0, combo: 0, mult: 1, comboT: 0, cabNow: 0, crashes: 0, cars: [], res: null, hint: false, wxk: 'seco', wx: { amb: 0.25, mu: 1, pw: 1, ico: '', name: '' }, ayudaCambio: D.ay[i] }));
    for (const p of D.inp) { p.hop = 0; p.flash = 0; } D.f = 'listos'; D.listo = listo || [0, 0]; D.t = 0; D.res = null; D.cae = null; D.fin1 = 0; D.pausa = 0; D.ult = performance.now(); K().pon(D.r[0]);
  }
  function abre() {
    root.Motos.giveStarter && root.Motos.giveStarter(); Snd.init && Snd.init(); if (G.Clip) { G.Clip.reset && G.Clip.reset(); G.Clip.hold && G.Clip.hold(true); }
    D = { m: [0, 0], ay: [1, 1], inp: [nada(), nada()], dedos: new Map() }; nueva(); G.mode = 'moto'; Snd.music && Snd.music(false); G.Musica.toca(G.Musica.tema(D.r[0]));
  }
  const suelta = () => { if (!D) return; D.dedos.clear(); for (const p of D.inp) { p.gas = p.up = p.down = 0; p.hop = 0; p.ids = {}; } };
  function sal() { suelta(); K().pon(D.r[0]); G.Moto.fuera(); D = null; G.mode = 'motoArr'; }
  const marchas = () => !!D.r[0].me.sp.gears;
  function acaba(g, why) { D.f = 'res'; D.res = { g, why, at: D.t }; if (g >= 0) D.m[g]++; D.listo = [0, 0]; Snd.fx && Snd.fx('publico', 0.5); }

  // ---------- un paso (1/60 s) ----------
  function update(dt) {
    if (!D) return; const ya = performance.now(), h = dt / 2, juega = D.f === 'luces' || D.f === 'go';
    if (juega && ya - D.ult > 600) { D.pausa = 1; suelta(); } D.ult = ya; if (D.pausa || D.f === 'res' && D.t - D.res.at > 4) { D.t += dt; K().silence(); Snd.screech && Snd.screech(0); return; } // girado, llamada o pestaña oculta: a medias no se reanuda, se repite
    D.t += dt; for (const r of D.r) r.t = D.t;
    if (D.f === 'listos' && D.listo[0] && D.listo[1] && !D.inp[0].gas && !D.inp[1].gas && D.t > 0.4) D.f = 'luces';
    if (D.f === 'luces' || D.f === 'listos') luces(dt);
    else for (let s = 0; s < 2; s++) {
      const ac = D.inp.map((p, i) => ({ gas: D.f === 'go' && (p.gas || D.t < p.hop) && D.r[i].me.eng !== false ? 1 : 0, down: D.f === 'go' ? p.down : 0 }));
      for (let i = 0; i < 2; i++) con(i, (r, p, b) => { if (D.f === 'go' && b.react === undefined && p.gas && !p.down) { b.react = D.t - r.goAt; b.w += (b.sp.gears ? 0.9 : 0.4) + 1.3 * b.sp.lift; if (b.react < 0.2) { G.Impacto.da(r, 'verde'); K().pop('¡SALIDA PERFECTA!', '', '#7dff9a'); } } G.Manos.paso(r, b, h, ac[i]); });
      for (let i = 0; i < 2; i++) con(i, (r, p, b) => K().step(b, r.course, { gas: ac[i].gas, up: 0, down: ac[i].down || (D.ay[i] && !b.air && b.wheelie + b.w * 0.25 > 0.6 ? 1 : 0), auto: D.ay[i] && b.sp.gears ? 2 : 0 }, h, true));
      if (D.f === 'go') meta(D.t - dt + h * (s + 1));
    }
    for (let i = 0; i < 2; i++) con(i, (r, p, b) => {
      G.Impacto.paso(r, dt); K().efectos(r, dt, dt); const v = b.crash ? b.crash.vx : b.vx, tx = (b.crash ? b.crash.x - 0.6 : b.x) + 0.2 + Math.min(1.6, v * 0.09);
      r.camX += v * dt; r.camX += (tx - r.camX) * Math.min(1, dt * 3); if (G.Camara.on) { G.Camara.paso(r, dt); r.zoom = Math.max(0.6, Math.min(0.9, r.zoom * 0.64)); } r.shake *= Math.exp(-dt * 7);
      K().engine(i ? 'rv' : 'me', b.crash ? 1500 : b.rpm, b.thr, (!b.crash || b.crash.t < 0.3) && b.eng !== false, 0.7, 0, b.sp.tipo === 'marchas' ? 'm' : 's', b.sp.cil || 0, b.sp.t4, b.id); });
    const [a, b] = D.r.map(r => r.me); K().windStep(Math.max(a.crash ? 0 : a.vx, b.crash ? 0 : b.vx), false); Snd.screech && Snd.screech(Math.max(...[a, b].map(q => q.slip > 0.2 && !q.crash ? q.slip * 0.6 : 0))); G.Musica.paso(a.x >= b.x ? D.r[0] : D.r[1]);
  }
  function luces(dt) {
    const va = D.f === 'luces', t0 = D.r[0].lightT, nula = [0, 1].filter(i => va && D.inp[i].gas && !D.inp[i].down && t0 > 0.2);
    for (let i = 0; i < 2; i++) con(i, (r, p, b) => { if (va) r.lightT += dt; if (p.gas && p.down) { K().burnStep(b, dt); K().heatStep(b, dt); } else { b.thr = !va && p.gas ? 1 : 0; b.slip = 0; b.burnR = 0; K().drive(b.sp, b, dt); K().heatStep(b, dt); b.x = 0; b.vx = 0; } });
    if (!va) return; if (nula.length) { for (const r of D.r) { r.phase = 'go'; r.goAt = D.t; } acaba(nula.length > 1 ? -1 : 1 - nula[0], 'nula'); D.nula = nula; Snd.beep && Snd.beep(300, 0.3); return; }
    const t = D.r[0].lightT; if (t >= D.r[0].greenAt) { D.f = 'go'; for (const r of D.r) { r.phase = 'go'; r.goAt = D.t; G.Camara.empuja(r, 0.1); } Snd.beep && Snd.beep(1200, 0.25); G.vib && G.vib(35); }
    else if (Math.floor(t / 0.55) !== Math.floor((t - dt) / 0.55) && t > 0.5) Snd.beep && Snd.beep(700, 0.12);
  }
  function meta(t) {
    const m = D.r.map(r => r.me), go = D.r[0].goAt; for (const b of m) if (b.fin === undefined && !b.crash && b.x >= META) b.fin = t - go - (b.x - META) / Math.max(1, b.vx);
    if (!D.cae) { const mal = [0, 1].filter(i => m[i].fin === undefined && (m[i].crash || m[i].eng === false)); if (mal.length) D.cae = { i: mal.length > 1 ? (m[0].x >= m[1].x ? 1 : 0) : mal[0], t: D.t, why: m[mal[0]].crash && m[mal[0]].crash.why !== 'gripada' ? 'caida' : 'gripada' }; }
    if (D.cae) { if (D.t - D.cae.t > 1.5) acaba(1 - D.cae.i, D.cae.why); return; }
    const f = m.map(b => b.fin === undefined ? Infinity : Math.round(b.fin * 1000)); if (Math.min(...f) < Infinity && !D.fin1) D.fin1 = D.t;
    if (f[0] < Infinity && f[1] < Infinity || D.fin1 && D.t - D.fin1 > 6) acaba(f[0] === f[1] ? -1 : f[0] < f[1] ? 0 : 1, 'fin'); else if (D.t - go > 40) acaba(Math.abs(m[0].x - m[1].x) < 0.05 ? -1 : m[0].x > m[1].x ? 0 : 1, 'fin');
  }

  // ---------- mandos: cada jugador los suyos, en coordenadas de su mitad (el de enfrente, girado) ----------
  function mandos(i) { const L = i ? -G.PR : G.PL, R = i ? -G.PL : G.PR, uno = marchas() && D.ay[i] && D.f !== 'listos'; return { down: [8 + L, 250, 92, 100], gas: uno ? [540 + R, 206, 92, 144] : [540 + R, 274, 92, 76], ac: uno ? null : [540 + R, 206, 92, 62] }; }
  const lado = (x, y) => y > 186 ? [0, x, y] : y < 174 ? [1, W - x, H - y] : null;
  function cual(i, x, y) { const M = mandos(i); if (x < 218) return 'down'; if (x < 397) return null; const c = M.gas[1] - 3; return M.ac && y < c ? 'ac' : 'gas'; }
  function toca(i, k, id) {
    const p = D.inp[i], r = D.r[i], b = r.me;
    if (k === 'ac') { if (D.f === 'listos') { if (marchas()) { D.ay[i] = D.ay[i] ? 0 : 1; r.ayudaCambio = D.ay[i]; Snd.click && Snd.click(); } return; } if (D.f !== 'go') return; if (p.gas || D.t < p.hop + 0.1) p.hop = D.t + 0.4; cambia(i); return; }
    if (k === 'gas' && (D.f === 'listos' || D.f === 'res' && D.t - D.res.at > 0.8)) { if (!D.listo[i]) Snd.click && Snd.click(); D.listo[i] = 1; if (D.f === 'res' && D.listo[0] && D.listo[1]) { p.gas = 1; D.dedos.set(id, [i, k]); nueva([1, 1]); return; } }
    void b; D.dedos.set(id, [i, k]); p[k] = 1;
  }
  function cambia(i) { con(i, (r, p, b) => { // acople del scooter o marcha
    if (b.crash || b.fin !== undefined) return; p.flash = G.clock + 0.15;
    if (b.sp.tipo === 'scooter') { const k = G.Manos.toque(r); if (!k) return; K().sfx('cambio', k === 'azul' ? 0.7 : 0.4, 'cambio'); if (k === 'azul') { K().pop('¡ACOPLE PERFECTO!', '', '#4fd2ff'); G.Impacto.da(r, 'acople'); } else K().pop(k === 'casi' ? 'ACOPLE BUENO' : 'SE AHOGA', '', k === 'casi' ? '#ffffff' : '#ffb347'); }
    else if (b.sp.gears && b.gear < 6 && !D.ay[i]) { const ok = b.rpm > 10800; b.gear++; b.shiftT = 0.1; K().sfx('cambio', 0.55, 'cambio'); if (ok) { K().pop('CAMBIO PERFECTO', '', '#4fd2ff'); G.Impacto.da(r, 'cambio'); } else K().pop('CAMBIO PRONTO', '', '#ffb347'); } }); }
  function press(x, y, id) { if (!D || D.pausa) return; const l = lado(x, y); if (!l) return; const k = cual(...l); if (k) toca(l[0], k, id); }
  function release(id) { if (!D) return; const q = D.dedos.get(id); if (!q) return; D.dedos.delete(id); const [i, k] = q; if ([...D.dedos.values()].some(o => o[0] === i && o[1] === k)) return; D.inp[i][k] = 0; if (k === 'gas' && D.f === 'go') D.inp[i].hop = Math.max(D.inp[i].hop, D.t + 0.12); }
  const TEC = { ArrowRight: [0, 'gas'], ArrowDown: [0, 'down'], ArrowUp: [0, 'ac'], d: [1, 'gas'], s: [1, 'down'], w: [1, 'ac'] };
  function key(k, baja) { if (!D) return; const q = TEC[k.length === 1 ? k.toLowerCase() : k]; if (k === 'Escape' && baja) D.pausa = 1; if (!q || D.pausa) return; if (baja) toca(q[0], q[1], 'k' + q[0] + q[1]); else release('k' + q[0] + q[1]); }
  root.addEventListener && root.addEventListener('blur', suelta);

  // ---------- dibujo ----------
  function marcador(c, i, r, b) {
    const L = i ? -G.PR : G.PL, R = i ? -G.PL : G.PR, o = r.rival, M = mandos(i), p = D.inp[i], P = K().pad, go = D.f === 'go', aga = go && b.wheelie <= 0.02 && b.vx > 3;
    if (D.f !== 'res' || D.t - D.res.at > 0.8) {
      if (D.f !== 'res') P(c, M.down, aga ? 'AGA' : '⬇', aga ? 'AGÁCHATE' : b.wheelie > 0.02 ? 'BAJA' : 'FRENA', p.down, aga ? 'rgba(127,208,255,.85)' : 'rgba(255,90,110,.85)');
      P(c, M.gas, 'GAS', D.f === 'listos' ? 'LISTO' : D.f === 'res' ? 'OTRA' : 'ACELERAR', p.gas, 'rgba(43,184,109,.9)');
      if (M.ac && D.f !== 'res') { if (D.f === 'listos') { if (marchas()) P(c, M.ac, D.ay[i] ? 'AYUDA' : 'TÚ', 'CAMBIO', 0, 'rgba(255,198,26,.9)'); } else if (marchas()) P(c, M.ac, '▲', 'MARCHA', p.flash > G.clock, 'rgba(255,198,26,.9)'); else P(c, M.ac, 'ACO', 'ACOPLE', p.flash > G.clock || b.ac.t >= 0 && !b.ac.h && G.Manos.juzga(b.ac.t) === 'azul', 'rgba(31,139,255,.95)'); }
    }
    // la carrera de un vistazo: tú, redondo; el otro, en rombo
    c.save(); c.fillStyle = INK; c.fillRect(146, 187, 348, 10); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(150, 190, 340, 4);
    for (const [q, k] of [[o, 1 - i], [b, i]]) { const x = 150 + 340 * Math.min(1, Math.max(0, q.x / META)); c.beginPath(); if (k === i) c.arc(x, 192, 6.5, 0, 7); else { c.moveTo(x, 184); c.lineTo(x + 7, 192); c.lineTo(x, 200); c.lineTo(x - 7, 192); c.closePath(); } c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); c.fillStyle = COL[k]; c.fill(); } c.restore();
    if (go) { G.outlined(G.fmt(b.fin !== undefined ? b.fin : D.t - r.goAt, b.fin !== undefined ? 3 : 1) + ' s', 112 + L, 214, 20, '#ffffff', 'left', 5); G.outlined(G.speed(b.vx) + ' ' + G.unit(), 528 + R, 214, 20, '#ffffff', 'right', 5); }
    if (go) { c.save(); c.translate(0, 124); G.Manos.hud(c, r); c.restore(); }
    if (D.f === 'listos') { const dos = D.listo[0] && D.listo[1]; G.outlined(dos && p.gas ? 'SUELTA GAS' : D.listo[i] ? 'LISTO' : 'TOCA GAS PARA EMPEZAR', 392, 250, D.listo[i] ? 34 : 26, D.listo[i] ? '#7dff9a' : '#ffffff', 'center', 6); G.textFit(dos ? p.gas ? 'Suéltalo y salen las luces' : 'El otro tiene que soltar GAS' : D.listo[i] ? 'Espera a que el otro toque GAS' : 'Móvil en la mesa, uno a cada lado', 392, 274, 15, 210, '#ffffff', 'center', 800); }
    else if (D.f === 'luces') G.outlined(p.gas && p.down ? 'QUEMANDO RUEDA' : r.lightT < 0.55 ? 'PREPARADO…' : 'ATENTO AL VERDE', 392, 246, 24, '#ffffff', 'center', 5);
    else if (go && D.t - r.goAt < 0.8) G.outlined('¡YA!', 392, 256, 42, '#7dff9a', 'center', 6);
    else if (go) { const q = r.pops[r.pops.length - 1]; if (q && r.t - q.at < 1.1) G.outlined(q.t, 392, 262, 22, q.col || '#ffffff', 'center', 5); }
    if (D.f === 'res') fin(c, i, b, o);
  }
  function fin(c, i, b, o) {
    const R = D.res, gano = R.g === i, emp = R.g < 0; c.save(); c.globalAlpha = Math.min(1, (D.t - R.at) * 5); c.fillStyle = 'rgba(8,12,34,.86)'; c.beginPath(); c.moveTo(128, 206); c.lineTo(522, 206); c.lineTo(508, 336); c.lineTo(114, 336); c.closePath(); c.fill(); c.fillStyle = gano ? '#ffc61a' : COL[i]; c.fillRect(126, 206, 394, 4);
    G.outlined(emp ? 'EMPATE' : gano ? '¡GANAS!' : 'PIERDES', 140, 250, 38, gano ? '#ffc61a' : '#ffffff', 'left', 7); G.outlined(D.m[i] + ' – ' + D.m[1 - i], 500, 250, 34, '#ffffff', 'right', 6);
    const falla = R.why === 'fin' ? '' : R.why === 'nula' ? (emp || !gano ? 'Has salido antes del verde' : 'El otro ha salido antes del verde') : gano ? (R.why === 'caida' ? 'El otro se ha caído' : 'Al otro se le ha gripado el motor') : R.why === 'caida' ? 'Te has caído' : 'Se te ha gripado el motor', s = q => q.fin === undefined ? '' : G.fmt(q.fin, 3) + ' s', df = Math.round((b.fin || 0) * 1000) - Math.round((o.fin || 0) * 1000);
    if (falla) G.textFit(falla, 140, 282, 17, 350, '#ffffff', 'left', 800); else { G.outlined(s(b) || '—', 140, 284, 22, '#ffffff', 'left', 5); if (b.fin !== undefined && o.fin !== undefined && df) G.outlined((df < 0 ? '−' : '+') + G.fmt(Math.abs(df) / 1000, 3) + ' s', 260, 284, 20, df < 0 ? '#7dff9a' : '#ff8a9a', 'left', 5); if (b.react !== undefined) G.textFit(`Salida ${G.fmt(b.react, 2)} s`, 500, 282, 15, 120, '#b9c4ea', 'right', 800); }
    if (D.t - R.at > 0.8) G.outlined(D.listo[i] ? 'LISTO' : 'TOCA GAS: OTRA', 311, 322, 20, D.listo[i] ? '#7dff9a' : '#ffffff', 'center', 5); c.restore();
  }
  function draw() {
    if (!D) return; const c = G.ctx, alto = 180 + (G.oy || 0);
    for (let i = 1; i >= 0; i--) { c.save(); try { if (i) { c.translate(W, H); c.scale(-1, -1); } c.beginPath(); c.rect(G.X0, 180, G.X1 - G.X0, alto); c.clip(); con(i, (r, p, b) => { K().escena(); marcador(c, i, r, b); }); } finally { c.restore(); } }
    c.fillStyle = INK; c.fillRect(G.X0, 177, G.X1 - G.X0, 6);
    const pq = performance.now() - D.pq < 1500; // en carrera, dos toques: un roce no os quita la carrera
    if (!D.pausa) { G.button(102, 164, 40, 32, 'Ⅱ', pq ? 'primary' : 'ghost', () => { if ((D.f === 'luces' || D.f === 'go') && !(performance.now() - D.pq < 1500)) { D.pq = performance.now(); return; } D.pausa = 1; suelta(); }, 18); return; }
    c.fillStyle = 'rgba(5,7,20,.8)'; c.fillRect(G.X0, G.Y0, G.X1 - G.X0, G.Y1 - G.Y0); G.outlined('PAUSA', 320, 130, 38, '#ffffff', 'center', 7);
    G.button(150, 160, 160, 54, 'REPETIR', 'primary', () => { suelta(); nueva(); }, 24); G.button(330, 160, 160, 54, 'SALIR', 'blue', () => sal(), 24);
  }
  G.Duo = { on, abre, update, draw, press, release, key, sal, mandos, get D() { return D; } };
})(typeof window !== 'undefined' ? window : globalThis);
