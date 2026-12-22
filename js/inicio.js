// v2.0 · INICIO VIVO y PORTADA. Tu moto al ralentí sobre la zona azul de una calle mojada que respira; a la derecha,
// el siguiente rival y CORRER; abajo, cuatro puertas. Interruptor: ?inicio=0 vuelve al inicio de la v1.18.
(function (root) {
  'use strict';
  const G = root.G, S = G.screens, W = 640, H = 360, Q = (root.location && root.location.search) || '', on = G.SOLO_MOTOS && !/[?&]inicio=0\b/.test(Q);
  const INK = '#070a14', M = () => root.Motos, C = () => root.Calles, go = m => { G.mode = m; Snd.click(); };
  // ---------- el cielo de tu hora ----------
  const CIELO = { alba: ['#26357e', '#6858a8', '#dd8a98', '#ffbe90', '#ffe6b4'], dia: ['#2a6fd0', '#56a0ee', '#9ad0fa', '#d4ecfc', '#fff2d8'], ocaso: ['#1c1850', '#553088', '#c8527e', '#ff9460', '#ffd48c'] };
  const hora = () => { const q = /[?&]hora=(\d+)/.exec(Q), h = q ? +q[1] : new Date().getHours(); return h >= 6 && h < 9 ? 'alba' : h >= 9 && h < 18 ? 'dia' : h >= 18 && h < 21 ? 'ocaso' : 'noche'; };
  const llueve = () => /[?&]lluvia=1/.test(Q) || !!(G.Clima && G.Clima.at('ciudad') === 'lluvia');
  // cuánto llevas hecho (0-1): enciende ventanas
  const avance = d => Math.min(1, 0.18 + 0.5 * (d.liga | 0) / M().RIVALES.length + 0.32 * (d.banda | 0) / M().BANDAS.length);
  // ---------- gente andando: dos posturas ya pintadas por persona ----------
  let PAS = null;
  function paseo(k) {
    if (PAS && PAS.k === k) return PAS; const c0 = C(); c0.seed(909); PAS = { k, L: [] };
    [[-26, 15], [120, -12], [330, 11], [470, -17], [610, 13]].forEach(([x, v]) => { const q = c0.quien(), f = [1, 2].map(p => { const cv = document.createElement('canvas'); cv.width = Math.ceil(40 * k); cv.height = Math.ceil(62 * k); const g = cv.getContext('2d'); g.scale(k, k); c0.gente(g, 20, 58, 1.35, Object.assign({}, q, { pose: p, izq: v < 0 })); return cv; }); PAS.L.push({ x, v, f }); });
    return PAS;
  }
  const HUMO = (() => { let cv = null; return () => { if (!cv) { cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(205,216,245,.42)'); q.addColorStop(1, 'rgba(205,216,245,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); } return cv; }; })();
  const L0 = { W, top: 0, horizon: 170, roadTop: 214, laneY: 9999, curbY: 9999, bottom: H };
  function lluvia(c, t, n) { c.save(); c.strokeStyle = 'rgba(190,215,255,.4)'; c.lineWidth = 1.2; c.beginPath(); const WW = G.X1 - G.X0 + 40; for (let i = 0; i < n; i++) { const x = ((i * 97.3 + t * 90) % WW + WW) % WW - 20 + G.X0, y = ((i * 53.7 + t * 600) % (G.Y1 - G.Y0 + 40)) - 20 + G.Y0; c.moveTo(x, y); c.lineTo(x - 4, y + 13); } c.stroke();
    c.strokeStyle = 'rgba(200,225,255,.35)'; c.beginPath(); for (let i = 0; i < n / 4; i++) { const a = (t * 1.7 + i * 0.37) % 1, x = ((i * 181.7 + Math.floor(t * 1.7 + i * 0.37) * 71) % WW) + G.X0, y = 236 + (i * 47) % (G.Y1 - 240); c.moveTo(x + 3 + a * 9, y); c.ellipse(x, y, 3 + a * 9, (3 + a * 9) * 0.3, 0, 0, 7); } c.stroke(); c.restore(); }
  // Dibujos caros (motos) pintados aparte unas pocas veces por segundo y pegados en cada fotograma: mismo aspecto, mucha menos CPU.
  const HOJA = {};
  function hoja(id, clave, fps, x, y, w, h, fn) { // caja (x, y, w, h) en unidades del juego
    const k = G.k0, n = clave + '|' + Math.floor(G.clock * fps) + '|' + k, o = HOJA[id] = HOJA[id] || { cv: document.createElement('canvas') }, W1 = Math.ceil(w * k), H1 = Math.ceil(h * k);
    if (o.n !== n) { o.n = n; if (o.cv.width !== W1 || o.cv.height !== H1) { o.cv.width = W1; o.cv.height = H1; } const g = o.cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W1, H1); g.setTransform(k, 0, 0, k, -x * k, -y * k); fn(g); } return o.cv;
  }
  const FAR = [92, 372, 660]; // farolas
  function farolas(c, sw, t) {
    for (const x0 of FAR) { const x = x0 - sw; c.fillStyle = INK; c.fillRect(x - 3, 74, 6, 146); c.fillRect(x - 32, 72, 34, 6); c.fillStyle = '#33406a'; c.fillRect(x - 1.5, 76, 3, 142); c.fillRect(x - 30, 73.6, 31, 2.8); c.fillStyle = INK; c.fillRect(x - 37, 74, 18, 7); c.fillStyle = '#fff0b8'; c.fillRect(x - 35, 77, 14, 3.4); }
    c.save(); c.globalCompositeOperation = 'lighter'; const h = C().halo('#ffc878'); for (const x0 of FAR) { const x = x0 - sw - 28, a = 0.62 + 0.05 * Math.sin(t * 9 + x0) * (Math.sin(t * 1.3 + x0) > 0.8 ? 4 : 1); c.globalAlpha = Math.max(0, a); c.drawImage(h, x - 62, 80 - 62, 124, 124); if (!G.calidad()) continue; c.globalAlpha = 0.3; c.drawImage(h, x - 84, 262 - 26, 168, 52); c.globalAlpha = 0.34; c.drawImage(h, x - 14, 226, 28, 110); } c.restore();
  }
  // faro: haz ya pintado (una vez) que sale de la moto
  let HAZ = null;
  function haz(c, key, mt, rx, gy, s, t) {
    if (!HAZ) { HAZ = document.createElement('canvas'); HAZ.width = 320; HAZ.height = 160; const g = HAZ.getContext('2d'), q = g.createLinearGradient(0, 0, 320, 0); q.addColorStop(0, 'rgba(255,244,205,.5)'); q.addColorStop(0.45, 'rgba(255,240,195,.16)'); q.addColorStop(1, 'rgba(255,240,195,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(0, 66); g.lineTo(320, 36); g.lineTo(320, 160); g.lineTo(0, 74); g.fill(); }
    const L = M().faro && M().faro(key), F = L && L.f, x = F ? rx + (F.x - mt.r[0]) * s : rx + (mt.f[0] - mt.r[0]) * s * 0.98, y = F ? gy + (F.y - mt.r[1] - mt.r[2]) * s : gy - 76; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.85 + 0.15 * Math.sin(t * 31) * gas.k; c.drawImage(HAZ, x, y - 35, 300, 80); c.drawImage(C().halo('#fff0c0'), x - 26, y - 26, 52, 52); c.restore();
  }
  // plaza de zona azul: raya gorda azul con filo blanco (se distingue por la forma y por la P)
  function plaza(c, cx, y0, y1, w0, w1, t) {
    const P = f => { c.beginPath(); c.moveTo(cx - w0 / 2, y0); c.lineTo(cx + w0 / 2, y0); c.lineTo(cx + w1 / 2, y1); c.lineTo(cx - w1 / 2, y1); c.closePath(); f(); };
    c.save(); c.lineJoin = 'round'; P(() => { c.fillStyle = 'rgba(43,120,255,.30)'; c.fill(); c.lineWidth = 12; c.strokeStyle = 'rgba(7,10,20,.75)'; c.stroke(); c.lineWidth = 8; c.strokeStyle = '#2b78ff'; c.stroke(); c.lineWidth = 1.6; c.strokeStyle = '#d8e8ff'; c.stroke(); });
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.5 + 0.12 * Math.sin(t * 2.2); c.drawImage(C().halo('#2b78ff'), cx - w1 * 0.62, y0 - 26, w1 * 1.24, y1 - y0 + 52); c.restore(); c.restore();
  }
  // compañeros que cruzan la calle de vez en cuando (cada uno con su moto y su ropa)
  const PASAN = [['Rulo', 'booster'], ['Mamen', 'sendasm'], ['La Pecas', 'neos'], ['Rayo', 'gpr'], ['Yeray', 'jogrr'], ['Sheila', 'mrt']];
  function trafico(c, t, y, s) {
    const T = t % 7.5, n = Math.floor(t / 7.5) % PASAN.length; if (T > 5) return; const [q, m] = PASAN[n], mt = M().MOTOS[m]; if (!mt) return; const dir = n % 2, x = -190 + T * 215, cab = n % 3 === 1 ? 0.5 + 0.06 * Math.sin(t * 5) : 0; void dir;
    G.Moto.drawBike(c, mt.imgs[0], G.X0 + x, y, cab, s, { st: G.Gente.de(q).st, spin: t * 26, pose: cab ? 4 : 1, beam: true, esc: 1 });
  }
  // ---------- el dedo en la moto: da gas ----------
  const gas = { on: false, k: 0, son: false };
  function gasPaso(id) {
    gas.k += ((gas.on ? 1 : 0) - gas.k) * (gas.on ? 0.16 : 0.07); if (gas.k < 0.004) gas.k = 0;
    if (root.Motos.acelera) root.Motos.acelera(id, gas.on || gas.k > 0.03 ? gas.k : -1, gas.on);
  }
  // ---------- quién toca ahora ----------
  function siguiente(d) {
    const R = M().RIVALES, h = G.Gente.hist(), i = Math.min(d.liga | 0, R.length - 1), ok = j => M().rivOk(j, d); let lic = null;
    if ((d.liga | 0) < R.length && ok(d.liga | 0)) return { i: d.liga | 0, nuevo: 1 };
    if ((d.liga | 0) < R.length) lic = M().CARNETS[M().rivCat(d.liga | 0)];
    const deben = R.map((r, j) => j).filter(j => ok(j) && h[R[j].n] && h[R[j].n].u === -1); if (deben.length) return { i: deben[deben.length - 1], lic, deuda: 1 };
    const L = R.map((r, j) => j).filter(ok), dia = Math.floor(Date.now() / 864e5); return { i: L.length ? L[(dia + (G.save.stats.races | 0)) % L.length] : i, lic };
  }
  function ficha(c, d, t) {
    const N = siguiente(d), R = M().RIVALES[N.i], x = 438, y = 56, w = 188, h = 128; c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(-0.035 + Math.sin(t * 1.1) * 0.004); c.translate(-w / 2, -h / 2);
    c.fillStyle = 'rgba(4,6,16,.55)'; c.fillRect(5, 6, w, h); c.fillStyle = '#f4f0e6'; c.fillRect(0, 0, w, h); c.lineWidth = 3.4; c.strokeStyle = INK; c.lineJoin = 'round'; c.strokeRect(0, 0, w, h);
    G.Gente.retrato(c, 7, 7, 84, 88, R.n); c.lineWidth = 2.6; c.strokeRect(7, 7, 84, 88);
    G.textFit(R.n.toUpperCase(), 98, 34, 30, 84, INK, 'left', 900, true);
    if (N.nuevo) G.textFit((N.i + 1) + ' de ' + M().RIVALES.length, 99, 52, 14, 82, '#1a4fc4', 'left', 900); else { const v = G.Gente.hist()[R.n]; G.textFit(v ? v.g + ' – ' + v.p : 'REVANCHA', 99, 52, 14, 82, N.deuda ? '#d0203a' : '#1a4fc4', 'left', 900); }
    if (N.nuevo) { G.coin ? G.coin(106, 74, 7) : 0; G.textFit('+' + G.money(R.premio), 117, 79, 15, 66, '#0c7a3e', 'left', 900); }
    G.textFit('«' + G.L(G.Gente.frase(R.n)) + '»', w / 2, 114, 13, w - 16, INK, 'center', 800, true);
    c.save(); c.translate(w / 2, -2); c.rotate(0.06); c.fillStyle = 'rgba(255,210,31,.92)'; c.fillRect(-24, -7, 48, 13); c.restore(); c.restore(); // cinta adhesiva
    G.hit(x, y, w, h, () => { M().fichaRival(N.i); Snd.click(); });
    const p = 0.5 + 0.5 * Math.sin(t * 3.4), bx = 424, by = 200, bw = 208, bh = 74; c.save(); c.globalAlpha = 0.25 + 0.4 * p; c.lineWidth = 3; c.strokeStyle = '#ffffff'; G.slant(bx - 5 - p * 2, by - 5 - p * 2, bw + 10 + p * 4, bh + 10 + p * 4, 18); c.stroke(); c.restore();
    G.button(bx, by, bw, bh, 'CORRER', 'primary', () => { Snd.click(); M().giveStarter(); M().start('arr', { rival: N.i, vs: 1 }); }, 46);
    if (N.lic) G.button(bx + 24, by - 14, 160, 24, 'SACA EL ' + N.lic, 'blue', () => go('motoCarnet'), 14);
  }
  // ---------- las cuatro puertas ----------
  const PU = [['BARRIO', '#33dd86', 'city', () => go('barrio')], ['LA NOCHE', '#ff4fd8', 'moon', () => go('noche')], ['GARAJE', '#ffd21f', 'wrench', () => go('garaje')], ['PEÑA', '#2b9bff', 'crew', () => go('pena')]];
  function puerta(c, x, y, w, h, n, col, ic, fn, punto) {
    const anim = G.enter(c, x, y, w, h), p = G.press, dn = p && p.x === x && p.y === y && p.w === w && G.clock - p.at < 0.12 ? 2 : 0; x += dn; y += dn;
    G.plate(x, y, w, h, { f: '#1b2448', d: '#141b38', o: INK }, { sk: 9, sh: 4 - dn, lw: 3.2 }); c.save(); G.slant(x, y, w, h, 9); c.clip(); c.fillStyle = col; c.fillRect(x, y + h - 6, w, 6); c.restore(); G.slant(x, y, w, h, 9); c.lineWidth = 3.2; c.strokeStyle = INK; c.stroke();
    icono(c, ic, x + 24, y + h / 2 - 2, 24, col); G.textFit(n, x + 42, y + h / 2 + 5, 20, w - 54, '#ffffff', 'left', 900, true);
    if (punto) { c.fillStyle = '#ff3b52'; c.beginPath(); c.arc(x + w - 6, y + 3, 7, 0, 7); c.fill(); c.lineWidth = 2.4; c.strokeStyle = INK; c.stroke(); }
    if (anim) c.restore(); G.hit(x - dn, y - dn, w, h, fn);
  }
  function icono(c, k, x, y, s, col) { // iconos gordos a tinta
    const u = s / 24; c.save(); c.translate(x, y); c.scale(u, u); c.lineJoin = c.lineCap = 'round'; const f = (g, fl) => { c.beginPath(); g(); c.fillStyle = fl || col; c.fill(); c.lineWidth = 2.4; c.strokeStyle = INK; c.stroke(); };
    if (k === 'city') { f(() => { c.rect(-11, -4, 9, 14); }); f(() => { c.rect(-3, -11, 9, 21); }, '#f4f0e6'); f(() => { c.rect(5, -1, 7, 11); }); c.fillStyle = INK; for (const [a, b] of [[-0.6, -7], [2.6, -7], [-0.6, -2], [2.6, -2], [-8.4, 0], [7.6, 3]]) c.fillRect(a, b, 2, 2.6); }
    else if (k === 'moon') f(() => { c.arc(0, 0, 10, 0.7, 5.2); c.quadraticCurveTo(-3, 0, 7.6, 6.4); });
    else if (k === 'wrench') { c.rotate(-0.78); f(() => { c.moveTo(-3, 11); c.lineTo(-3, -2); c.arc(0, -6, 6, 2.1, 4.2); c.lineTo(-2, -5); c.lineTo(2, -5); c.lineTo(3, -11.4); c.arc(0, -6, 6, -1.0, 1.05); c.lineTo(3, 11); c.closePath(); }); }
    else if (k === 'crew') { for (const [a, b, q] of [[-7, -1, '#f4f0e6'], [7, -1, '#f4f0e6'], [0, -3, col]]) { f(() => { c.arc(a, b + 12, 7, Math.PI, 0); c.closePath(); }, q); f(() => c.arc(a, b, 4.8, 0, 7), q); } }
    else if (k === 'gear') { f(() => { for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? 7.4 : 11; c.lineTo(Math.cos(a - 0.13) * r, Math.sin(a - 0.13) * r); c.lineTo(Math.cos(a + 0.13) * r, Math.sin(a + 0.13) * r); } c.closePath(); }); f(() => c.arc(0, 0, 3.4, 0, 7), INK); }
    else if (k === 'cup') { f(() => { c.moveTo(-7, -10); c.lineTo(7, -10); c.quadraticCurveTo(7, 3, 0, 4); c.quadraticCurveTo(-7, 3, -7, -10); }); f(() => c.rect(-5, 8, 10, 3)); f(() => c.rect(-1.4, 4, 2.8, 4)); }
    c.restore();
  }
  const chico = (c, x, y, k, col, fn, punto) => { G.plate(x, y, 44, 30, { f: '#1b2448', d: '#141b38', o: INK }, { sk: 6, sh: 3, lw: 3 }); icono(c, k, x + 22, y + 15, 19, col); if (punto) { c.fillStyle = '#ff3b52'; c.beginPath(); c.arc(x + 41, y + 3, 6, 0, 7); c.fill(); c.lineWidth = 2.2; c.strokeStyle = INK; c.stroke(); } G.hit(x - 2, y - 8, 48, 44, fn); };
  // ---------- INICIO ----------
  function home() {
    const c = G.ctx, d = M().data(), t = G.clock; if (((G.save.stats || {}).races | 0) > 0 || (d.liga | 0) > 0) { const g = G.save.guia = G.save.guia || { got: {} }; g.intro = 1; } // el premio diario, después de tu primera carrera
    M().giveStarter(); const id = d.cur, own = d.own[id] || { up: {}, col: 0 }, B = M().MOTOS[id], key = B.imgs[Math.min(own.col | 0, B.imgs.length - 1)], mt = root.MOTOMETA[key];
    G.puerta = null; const h = hora(), wet = llueve(), sw = Math.sin(t * 0.32) * 9 + (gas.k * Math.sin(t * 61) * 1.1), k = G.k0;
    const donde = G.Barrio && G.Barrio.sede ? G.Barrio.sede() : 'casco';
    C().pinta(c, donde, 260 + sw, t, Object.assign({ x0: G.X0 - 8, x1: G.X1 + 8 }, L0), { prog: avance(d), sky: CIELO[h], dia: h === 'dia' ? 1 : 0, gente: G.nivel(1, 2, 3) });
    // gente por la acera
    const P = paseo(Math.round(k * 4) / 4), an = G.X1 - G.X0 + 90; for (const p of G.calidad() ? P.L : P.L.slice(0, Math.ceil(P.L.length / 2))) { const x = (((p.x + p.v * t) % an) + an) % an - 45 + G.X0; c.drawImage(p.f[Math.floor(t * Math.abs(p.v) * 0.22 + p.x) & 1], x - 20 - sw * 0.7, 219 - 58, 40, 62); }
    farolas(c, sw, t); trafico(c, t, 250, 0.24);
    const cx = 214, gy = 296; plaza(c, cx, 262, 306, 330, 402, t);
    if (!mt) return; const s = 0.45, wb = (mt.f[0] - mt.r[0]) * s, rx = cx - wb / 2, vib = Math.sin(t * 52) * (0.35 + gas.k * 0.9);
    // reflejo de la moto en el agua
    if (G.calidad()) { c.save(); c.beginPath(); c.rect(G.X0, gy, G.X1 - G.X0, G.Y1 - gy); c.clip(); c.globalAlpha = 0.2; c.translate(0, gy * 2 + 1); c.scale(1, -1); { const cv = hoja('refl', key + JSON.stringify(own.st || 0) + (own.up.escape | 0) + (G.Mejoras ? G.Mejoras.clave(own.up) : ''), 1, rx - 70, gy - 160, wb + 150, 170, g => G.Moto.drawBike(g, key, rx, gy, 0, s, { st: own.st, esc: own.up.escape | 0, up: own.up })); c.drawImage(cv, rx - 70, gy - 160, wb + 150, 170); } c.restore(); }
    c.fillStyle = 'rgba(4,6,16,.5)'; c.beginPath(); c.ellipse(cx, gy + 2, wb * 0.86, 6, 0, 0, 7); c.fill();
    const nH = G.nivel(4, 6, 7) + Math.round(gas.k * G.nivel(4, 7, 9)); for (let i = 0; i < nH; i++) { const a = ((t * (0.5 + gas.k * 0.7) + i / nH) % 1), r = 6 + a * (26 + gas.k * 26); c.globalAlpha = (1 - a) * (0.55 + 0.45 * gas.k); c.drawImage(HUMO(), rx - 26 - a * (62 + gas.k * 60) - r, gy - 20 - a * 34 - r + Math.sin(i * 3 + t) * 3, r * 2, r * 2); } c.globalAlpha = 1;
    const pinta = g => G.Moto.drawBike(g, key, rx, gy + (gas.k ? vib * 0.4 : 0), gas.k * 0.045, s, { esc: own.up.escape | 0, up: own.up, st: own.st, spin: gas.k * t * 3, lean: Math.sin(t * 1.7) * 0.025 + gas.k * 0.06, bob: Math.sin(t * 2.2) * 0.5 + (gas.k ? vib * 0.5 : 0), brake: t % 6 < 0.4 });
    if (gas.k > 0.02) pinta(c); else c.drawImage(hoja('moto', key + JSON.stringify(own.st || 0) + (own.up.escape | 0) + (G.Mejoras ? G.Mejoras.clave(own.up) : ''), 12, rx - 90, gy - 190, wb + 190, 200, pinta), rx - 90, gy - 190 + Math.round(vib) * 0.5, wb + 190, 200);
    haz(c, key, mt, rx, gy, s, t);
    if (wet) lluvia(c, t, G.nivel(26, 52, 90)); gasPaso(id);
    G.ui.push({ x: rx - 40, y: 118, w: wb + 84, h: 182, go: () => {}, hold: v => { gas.on = v; if (v) { G.vib && G.vib(12); G.save.tut && (G.save.tut.gas = 1); } } });
    // arriba: tú, tu dinero, retos y ajustes
    const vg = c.createLinearGradient(0, G.Y0, 0, 62); vg.addColorStop(0, 'rgba(5,7,20,.62)'); vg.addColorStop(1, 'rgba(5,7,20,0)'); c.fillStyle = vg; c.fillRect(0, 0, W, 62);
    const nom = ((G.profile && G.profile.name) || 'TÚ').toUpperCase(), PI = G.Piloto; c.font = 'italic 900 22px ' + G.FONT; const nw = Math.min(150, c.measureText(nom).width); G.outlined(nom.slice(0, 14), 14 + G.PL, 30, 22, '#ffffff', 'left', 6);
    if (PI) { const x = 24 + nw + G.PL; G.plate(x, 11, 34, 22, G.STY.primary, { sk: 5, sh: 2, lw: 2.6 }); G.text(String(PI.level()), x + 17, 28, 15, INK, 'center', 900, true); if (PI.points()) { c.fillStyle = '#ff3b52'; c.beginPath(); c.arc(x + 33, 11, 5.5, 0, 7); c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); } } G.hit(8 + G.PL, 2, nw + 60, 44, () => go('piloto'));
    chico(c, W - 52 + G.PR, 8, 'gear', '#c9d4ee', () => go('settings')); chico(c, W - 104 + G.PR, 8, 'cup', '#ffd21f', () => go('metas'), !!(G.Metas && G.Metas.pending())); G.moneyBadge(W - 116 + G.PR, 12);
    // tu objetivo, en una línea
    const p = G.Guia && G.Guia.paso(); if (p && p.id !== 'm_arr') { const ok = p.ok(), tx = G.L(p.t); c.font = 'italic 900 15px ' + G.FONT; const w = Math.min(230, c.measureText(tx).width + 46); G.plate(14 + G.PL, 46, w, 26, ok ? G.STY.green : { f: '#f4f0e6', d: '#e4dcc6', o: INK }, { sk: 6, sh: 3, lw: 2.8 }); icono(c, 'cup', 31 + G.PL, 58, 15, ok ? '#ffd21f' : '#2b78ff'); G.textFit(tx, 44 + G.PL, 64, 15, w - 40, INK, 'left', 900, true); G.hit(8 + G.PL, 38, w + 12, 44, () => { Snd.click(); if (ok) G.Guia.recoger(p); else p.go(); }); }
    ficha(c, d, t);
    PU.forEach(([n, col, ic, fn], i) => puerta(c, 10 + i * 157, 311, 149, 44, n, col, ic, fn, !i && G.Vecinos && !!G.Vecinos.nuevo(d)));
    if (!(G.save.tut || {}).gas && (d.liga | 0) > 0) { const a = 0.6 + 0.4 * Math.sin(t * 5); c.save(); c.globalAlpha = a; G.tag('MANTÉN EL DEDO', cx, 108, 14, '#ffd21f'); c.restore(); }
    const hoy = Save.dayOf(Date.now()); if (diaV && diaV !== hoy) G.ScreenUI.dailyDone = false; diaV = hoy; if (!G.ScreenUI.dailyDone) { G.ScreenUI.dailyDone = true; /* v2.0: también si el juego se quedó abierto de un día para otro */ const n = Save.daily(); if (n) { Snd.gem(); } }
    guardar(c, d); if (G.Pique) G.Pique.aviso();
  }
  let diaV = '';
  // después de tu primera victoria: guarda tu garaje (una vez, sin obligar)
  function guardar(c, d) {
    const s = G.save.guia = G.save.guia || { got: {} }, A = root.AccountCloud; if (s.nube || !(d.liga | 0) || !A || !A.guest || (G.clock - G.modeAt) < 0.8) return; if (G.save.daily && G.save.daily.pend != null) return;
    G.hit(G.X0, 0, G.X1 - G.X0, H, () => {}); G.hit(0, 0, W, H, () => {}); c.fillStyle = 'rgba(5,7,20,.66)'; c.fillRect(0, 0, W, H); G.panel(150, 84, 340, 190, 0.98); 
    M().paco(c, 200, 140, 30); G.outlined('GUARDA TU GARAJE', 240, 132, 24, '#ffd21f', 'left', 6); G.wrap('Con una cuenta no lo pierdes, ni cambiando de móvil.', 240, 154, 230, 15, '#ffffff', 18, 'left', 700);
    const ya = () => { s.nube = 1; Save.write(); Snd.click(); }; G.button(170, 212, 140, 46, 'AHORA NO', 'ghost', ya, 17); G.button(326, 212, 146, 46, 'GUARDAR', 'primary', () => { ya(); A.open(); }, 20);
  }
  // ---------- PORTADA: una moto a una rueda, lluvia y neón ----------
  const VER = +(/[?&]portada=(\d)/.exec(Q) || [0, 1])[1];
  function portada() {
    const c = G.ctx, t = G.clock, vel = 210, key = ['', 'aerox', 'gpr', 'sendasm'][VER] || 'aerox', im = (M().MOTOS[key] || { imgs: [key] }).imgs[0], mt = root.MOTOMETA[im];
    C().pinta(c, 'neon', t * vel, t, Object.assign({ x0: G.X0 - 8, x1: G.X1 + 8 }, L0, { roadTop: 236 }), { prog: 1 });
    const cx = 470, gy = 334, s = VER === 1 ? 0.70 : 0.64, a = 0.62 + Math.sin(t * 1.9) * 0.07 + Math.sin(t * 7) * 0.008; if (!mt) return;
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.5; c.drawImage(C().halo('#2b78ff'), cx - 280, gy - 44, 520, 88); c.globalAlpha = 0.35; c.drawImage(C().halo('#ff4fd8'), cx - 120, gy - 250, 420, 300); c.restore();
    for (let i = 0; i < 16; i++) { const q = ((t * 0.9 + i / 16) % 1), r = 12 + q * 54; c.globalAlpha = (1 - q) * 0.95; c.drawImage(HUMO(), cx - 90 - q * 330 - r, gy - 12 - q * 62 - Math.sin(i * 7.3) * 12 - r, r * 2, r * 2); } c.globalAlpha = 1;
    c.save(); c.globalCompositeOperation = 'lighter'; c.lineWidth = 2; for (let i = 0; i < 12; i++) { c.strokeStyle = i % 3 ? 'rgba(140,190,255,.30)' : 'rgba(255,120,230,.34)'; const y = 242 + i * 10.5, an = G.X1 - G.X0 + 260, x = ((-t * (700 + i * 36) + i * 173) % an + an) % an - 130 + G.X0; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 70 + i * 9, y); c.stroke(); } c.restore();
    c.fillStyle = 'rgba(4,6,16,.55)'; c.beginPath(); c.ellipse(cx - 40, gy + 3, 110, 7, 0, 0, 7); c.fill();
    const st = { c1: '#2b78ff', c2: '#f4f4f6', casco: '#ffd21f', cascoR: '#16161a', chq: '#16161a', pan: '#24304f', cd: 'rayo', vis: 'azul', vinilo: 'rayo', llanta: '#ffd21a' }; const caja = [cx - 260, gy - 330, 470, 350]; c.drawImage(hoja('port', im, 24, ...caja, g => G.Moto.drawBike(g, im, cx - 90, gy, a, s, { spin: t * 34, spinF: t * 12, pose: 4, st, esc: 3, lean: Math.sin(t * 1.9) * 0.03 })), ...caja); { const e = Math.cos(a), i = Math.sin(a), L = M().faro && M().faro(im), F = L && L.f; if (F) { const u = (F.x - mt.r[0]) * s, v = (F.y - mt.r[1] - mt.r[2]) * s, hx = cx - 90 + u * e + v * i, hy = gy - u * i + v * e; c.save(); c.translate(hx, hy); c.rotate(-a); c.globalCompositeOperation = 'lighter'; if (!HAZ) haz(c, im, mt, -900, 0, s, t); c.drawImage(HAZ, 0, -52, 420, 120); c.drawImage(C().halo('#fff0c0'), -40, -40, 80, 80); c.restore(); } }
    for (let i = 0; i < 10; i++) { const q = ((t * 2.3 + i * 0.137) % 1), x = cx - 96 - q * 90 * (0.5 + (i * 37 % 10) / 10), y = gy - 2 - Math.sin(q * 3.1) * (10 + i * 2); c.fillStyle = i % 2 ? '#ffd21f' : '#ff8a3a'; c.globalAlpha = 1 - q; c.fillRect(x, y, 5 - q * 3, 2); } c.globalAlpha = 1; // chispas
    lluvia(c, t, G.nivel(32, 64, 110));
    const vg = c.createLinearGradient(G.X0, 0, 330, 0); vg.addColorStop(0, 'rgba(6,5,24,.72)'); vg.addColorStop(1, 'rgba(6,5,24,0)'); c.fillStyle = vg; c.fillRect(0, G.Y0, W, G.Y1 - G.Y0);
    const b = Math.max(0, 1 - (t % 4.6) * 5) * 0.03, lx = 24 + G.PL; c.save(); c.translate(lx, 92); c.scale(1 + b, 1 + b); G.logoAlto(0, 0, 88); c.restore(); c.save(); c.rotate(-0.045); G.outlined('LA CALLE ES TUYA', lx + 10, 214, 25, '#ffd21f', 'left', 7); c.restore();
  }
  function title() {
    portada(); const c = G.ctx, t = G.clock, A = root.AccountCloud, x = 20 + G.PL, y = 232, w = 252, h = 78, p = 0.5 + 0.5 * Math.sin(t * 3.4), jugar = () => { try { Snd.init(); } catch (e) {} Snd.click(); if (A && A.fuera) A.jugar(); else entrar(); };
    if (A && A.cargando) { G.plate(x, y + 14, w, 44, G.STY.dark, { sk: 12, sh: 4, lw: 3 }); G.textFit('Abriendo tu garaje…', x + w / 2, y + 43, 20, w - 30, '#ffffff', 'center', 900, true); }
    else { c.save(); c.globalAlpha = 0.25 + 0.4 * p; c.lineWidth = 3; c.strokeStyle = '#ffffff'; G.slant(x - 5 - p * 2, y - 5 - p * 2, w + 10 + p * 4, h + 10 + p * 4, 18); c.stroke(); c.restore(); G.button(x, y, w, h, 'JUGAR', 'primary', jugar, 56); }
    if (A && (A.fuera || A.guest || A.cargando)) { G.textFit('Ya tengo cuenta', x + 14, 340, 17, 200, '#ffffff', 'left', 800); c.fillStyle = 'rgba(255,255,255,.6)'; c.font = `800 17px ${G.FONT}`; c.fillRect(x + 14, 344, Math.min(200, c.measureText(G.L('Ya tengo cuenta')).width), 1.6); G.hit(x, 316, 220, 44, () => { Snd.click(); A.open(); }); }
  }
  // ---------- tu primera moto: tres postales, un toque ----------
  const PRI = { zip: ['AUTOMÁTICA', 'Gas y a correr', 'ciudad', '#ffd21f'], rodada: ['6 MARCHAS', 'La reina del salto', 'canon', '#33dd86'], smrodada: ['SUPERMOTARD', 'Se levanta sola', 'neon', '#ff4fd8'] };
  function primera() {
    M().giveStarter(); if (!pri && !M().canChoose()) { G.mode = 'home'; return; }
    const L = M().START, c = G.ctx; G.bg('casco', 0.72); G.outlined('ELIGE TU PRIMERA MOTO', W / 2, 40, 32, '#ffffff', 'center', 7);
    L.forEach((id, i) => { const [a, b, calle, col] = PRI[id], w = 198, h = 288, x = 14 + i * 207, y = 58, mt = root.MOTOMETA[M().MOTOS[id].imgs[0]], s = 0.33, sel = pri && pri.id === id;
      c.fillStyle = 'rgba(4,6,16,.6)'; c.fillRect(x + 5, y + 6, w, h); if (!C().postal(c, calle, x, y, w, h, { z: 1.2, x: 50 + i * 70, prog: 1 })) { c.fillStyle = '#1b2448'; c.fillRect(x, y, w, h); }
      if (mt) { const wb = (mt.f[0] - mt.r[0]) * s; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); G.Moto.drawBike(c, M().MOTOS[id].imgs[0], x + w / 2 - wb / 2, y + 186, sel ? 0.5 * Math.min(1, (G.clock - pri.t) * 4) : 0, s, { bob: Math.sin(G.clock * 2 + i) * 0.6, beam: true, spin: sel ? G.clock * 20 : 0, pose: sel ? 4 : undefined }); c.restore(); }
      c.fillStyle = INK; c.beginPath(); c.moveTo(x, y + h - 92); c.lineTo(x + w, y + h - 102); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.fill(); c.fillStyle = col; c.beginPath(); c.moveTo(x, y + h - 96); c.lineTo(x + w, y + h - 106); c.lineTo(x + w, y + h - 101); c.lineTo(x, y + h - 91); c.fill();
      G.textFit(a, x + 12, y + h - 64, 25, w - 24, '#ffffff', 'left', 900, true); G.textFit(b, x + 12, y + h - 47, 15, w - 24, col, 'left', 800); c.lineWidth = 3.4; c.strokeStyle = INK; c.strokeRect(x, y, w, h);
      const el = () => { if (pri) return; pri = { id, t: G.clock, r: Date.now() }; Snd.click(); Snd.fx && Snd.fx('golpe', 0.5); G.vib && G.vib([20, 30, 40]); const d = M().data(); d.own = { [id]: { up: {}, col: 0 } }; d.cur = id; Save.write(); };
      G.button(x + 10, y + h - 41, w - 20, 34, 'ES MÍA', sel ? 'green' : 'primary', el, 21); G.hit(x, y, w, h, el); });
    if (pri && Date.now() - pri.r > 550) { pri = null; G.Guia.PASOS_M[0].go(); }
  }
  let pri = null;
  // JUGAR por primera vez: eliges moto y a correr
  function entrar() { const g = G.save.guia = G.save.guia || { got: {} }; void g; M().giveStarter(); if (G.Nave && G.Nave.fromHash && G.Nave.fromHash()) return go('nave'); G.mode = M().canChoose && M().canChoose() ? 'motoInicio' : 'home'; }
  // ---------- lo que hay detrás de cada puerta: postales grandes ----------
  function postales(tit, L, atras) {
    const c = G.ctx, n = L.length, cols = n > 4 ? 3 : n === 4 ? 2 : n, fil = Math.ceil(n / cols), x0 = 14, y0 = 56, gx = 12, gy = 12, w = (W - 28 - gx * (cols - 1)) / cols, h = (H - 14 - y0 - gy * (fil - 1)) / fil;
    G.bg('casco'); G.puerta = G.mode; G.header(tit, () => { G.puerta = null; go(atras || 'home'); });
    L.forEach(([n1, calle, col, fn, dato, luz], i) => { const x = x0 + (i % cols) * (w + gx), y = y0 + Math.floor(i / cols) * (h + gy), anim = G.enter(c, x, y, w, h), p = G.press, dn = p && p.x === x && p.y === y && G.clock - p.at < 0.12 ? 2 : 0;
      c.save(); c.translate(dn, dn); c.fillStyle = 'rgba(4,6,16,.6)'; c.fillRect(x + 5, y + 6, w, h); if (!C().postal(c, calle, x, y, w, h, { z: 1.15, x: 60 + i * 90, prog: 0.9 })) { c.fillStyle = '#1b2448'; c.fillRect(x, y, w, h); }
      if (luz) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); luz(c, x, y, w, h); c.restore(); }
      const bh = Math.min(38, h * 0.32); c.fillStyle = INK; c.beginPath(); c.moveTo(x, y + h - bh); c.lineTo(x + w, y + h - bh - 9); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.fill(); c.fillStyle = col; c.beginPath(); c.moveTo(x, y + h - bh - 4); c.lineTo(x + w, y + h - bh - 13); c.lineTo(x + w, y + h - bh - 9); c.lineTo(x, y + h - bh); c.fill();
      G.textFit(n1, x + 12, y + h - 10, Math.min(26, bh * 0.74), w - (dato ? 84 : 24), '#ffffff', 'left', 900, true); if (dato) G.textFit(dato, x + w - 10, y + h - 11, 15, 70, col, 'right', 900, true);
      c.lineWidth = 3.4; c.strokeStyle = INK; c.lineJoin = 'round'; c.strokeRect(x, y, w, h); c.restore(); if (anim) c.restore(); G.hit(x, y, w, h, () => { Snd.click(); fn(); }); });
  }
  const mono = (n, m, cab, o) => (c, x, y, w, h) => { const q = M().MOTOS[m]; if (!q) return; const s = Math.min(0.3, h / 520), mt = root.MOTOMETA[q.imgs[0]], wb = (mt.f[0] - mt.r[0]) * s; G.Moto.drawBike(c, q.imgs[0], x + w / 2 - wb / 2 + (o || 0), y + h * 0.68, cab || 0, s, { st: G.Gente.de(n).st, spin: G.clock * 20, pose: cab ? 4 : 1, beam: true }); };
  const estr = d => { let n = 0; for (const k in d.best.salt) n += d.best.salt[k].med | 0; return '★ ' + n; };
  S.modos = () => { const d = M().data(); postales(G.Barrio && G.Barrio.on ? 'MODOS' : 'BARRIO', [
    ['CIUDAD', 'ciudad', '#ffd21f', () => M().startCity(), '', mono('Toni', 'zip')],
    ['ARRANCÓN', 'autopista', '#2b9bff', () => { G.mode = 'motoArr'; }, Math.min(16, d.liga | 0) + '/16', mono('Rayo', 'gpr')],
    ['4 CONTRA 4', 'neon', '#ff4fd8', () => { G.mode = 'motoBanda'; }, Math.min(6, d.banda | 0) + '/6', (c, x, y, w, h) => { mono('Yeray', 'jogrr', 0, -34)(c, x, y, w, h); mono('Sole', 'ark', 0, 34)(c, x, y, w, h); }],
    ['CABALLITOS', 'costa', '#ff7a2f', () => { G.mode = 'motoCab'; }, Math.round(d.best.cab || 0) + ' m', mono('Mamen', 'sendasm', 0.75)],
    ['SALTOS', 'canon', '#33dd86', () => { G.mode = 'motoSaltos'; }, estr(d), mono('Dani', 'mrt', 0.35)],
    ['CONTRARRELOJ', 'sierra', '#b07bff', () => { G.mode = 'motoModos'; }, '', mono('Lore', 'cafe125')]], G.Barrio && G.Barrio.on ? 'barrio' : null); };
  if (!S.barrio) S.barrio = S.modos;
  S.nocheRetos = () => { const d = M().data(); postales(G.Noche && G.Noche.on ? 'OTROS RETOS' : 'LA NOCHE', [
    ['ELIMINACIÓN', 'fundicion', '#ff3b52', () => M().elimStart(), String((d.elim || {}).w | 0), mono('Bruno', 'mrt', 0.7)],
    ['SUPERVIVENCIA', 'puerto', '#ffb347', () => M().start('cab', { v: 'superv', de: 'retos' }), Math.round(d.best.cabSv || 0) + ' m', mono('Yaiza', 'sendasm', 0.8)],
    ['COPAS', 'neon', '#ffd21f', () => { G.mode = 'motoCopas'; }, '', mono('El Jefe', 'gpr')]], G.Noche && G.Noche.on ? 'noche' : null); }; if (!S.noche) S.noche = S.nocheRetos; // v2.0: LA NOCHE está en js/noche-vista.js
  S.garaje = () => { const d = M().data(); postales('GARAJE', [
    ['MOTOS', 'poligono', '#2b9bff', () => { G.mode = 'motos'; }, Object.keys(d.own).length + '/' + M().IDS.length, mono('Tano', 'aerox')],
    ['TALLER', 'oxido', '#ffd21f', () => { G.mode = 'motoTaller'; }, '', mono('Tuercas', 'zip')],
    ...(G.Ropero && G.Ropero.on ? [['ROPERO', 'neon', '#1f8bff', () => G.Ropero.abre('moto'), G.Ropero.tuyas() + '/' + G.Ropero.total(), mono('Sole', 'jogrr')]] : []),
    ['MI GARAJE', 'casco', '#33dd86', () => G.MotoGarage.open(), '', mono('Chispa', 'neos')],
    ['AUTOESCUELA', 'vega', '#b07bff', () => { G.mode = 'motoCarnet'; }, ['AM', 'A1', 'A2'][d.lic | 0], mono('Nacho', 'ark')]]); };
  if (on) { S.title = title; }
  G.Inicio = { on, home, title, primera, portada, entrar, icono, puerta, hora, CIELO, llueve, HUMO, avance, siguiente };
})(window);
