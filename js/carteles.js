// v2.0 · CARTELES: las pantallas de elegir (rivales, bandas, caballitos, saltos, contrarreloj, copas y peña) como un muro
// de pegatinas: caras y sitios grandes, casi sin letra. Interruptor: ?carteles=0 deja las listas de la v1.18.
(function (root) {
  'use strict';
  const G = root.G, S = G.screens, W = 640, H = 360, INK = '#070a14', on = G.SOLO_MOTOS && !/[?&]carteles=0\b/.test((root.location || {}).search || '');
  const M = () => root.Motos, I = () => root.Motos.I, TR = s => G.L(s), go = m => { G.mode = m; }, atras = () => { const p = G.puerta || 'home'; go(p); };
  const K = { am: '#ffd21f', az: '#2b9bff', ve: '#33dd86', ro: '#ff3b52', pa: '#f4f0e6' };
  // «te faltan 2 victorias» / «te falta 1 victoria»
  const falta = n => n === 1 ? 'Te falta 1 victoria' : `Te faltan ${n} victorias`, faltaB = n => n === 1 ? 'Te falta 1 banda' : `Te faltan ${n} bandas`;
  // silueta iluminada de lo que aún no tienes
  const SIL = {};
  function silueta(c, n, x, y, w, h) {
    const k = G.k0, id = n + w + '|' + k; let v = SIL[id];
    if (!v) { v = SIL[id] = document.createElement('canvas'); v.width = Math.ceil(w * k); v.height = Math.ceil(h * k); const g = v.getContext('2d'), P = G.Gente.de(n); g.scale(k, k); const q = g.createRadialGradient(w / 2, h * 0.5, 4, w / 2, h * 0.5, w * 0.62); q.addColorStop(0, '#5f86ff'); q.addColorStop(0.55, '#24398c'); q.addColorStop(1, '#101a42'); g.fillStyle = q; g.fillRect(0, 0, w, h);
      const s = Math.min(w / 100, h / 104) * 1.06, t = document.createElement('canvas'); t.width = v.width; t.height = v.height; const e = t.getContext('2d'); e.setTransform(k * s, 0, 0, k * s, (w / 2 - 51 * s) * k, (h - 100 * s) * k); G.Gente.busto(e, P); e.setTransform(1, 0, 0, 1, 0, 0); e.globalCompositeOperation = 'source-in'; e.fillStyle = '#080d24'; e.fillRect(0, 0, t.width, t.height);
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.shadowColor = '#9fc0ff'; g.shadowBlur = 7 * k; g.drawImage(t, 0, 0); g.restore(); }
    c.drawImage(v, x, y, w, h);
  }
  const candado = (c, x, y, s) => { c.save(); c.translate(x, y); c.scale(s / 20, s / 20); c.lineJoin = 'round'; c.lineWidth = 6.4; c.strokeStyle = INK; c.beginPath(); c.arc(0, -4, 5.6, Math.PI, 0); c.lineTo(5.6, 1); c.moveTo(-5.6, -4); c.lineTo(-5.6, 1); c.stroke(); c.lineWidth = 2.8; c.strokeStyle = K.pa; c.stroke(); c.beginPath(); c.rect(-8, 0, 16, 12); c.fillStyle = K.am; c.fill(); c.lineWidth = 2.4; c.strokeStyle = INK; c.stroke(); c.fillStyle = INK; c.fillRect(-1.3, 3.4, 2.6, 5); c.restore(); };
  const sello = (c, x, y, r) => { c.save(); c.translate(x, y); c.rotate(-0.2); c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = K.ve; c.fill(); c.lineWidth = 2.8; c.strokeStyle = INK; c.stroke(); c.beginPath(); c.moveTo(-r * 0.45, 0); c.lineTo(-r * 0.1, r * 0.4); c.lineTo(r * 0.5, -r * 0.42); c.lineWidth = r * 0.34; c.lineCap = c.lineJoin = 'round'; c.stroke(); c.restore(); };
  // marco común de cada pegatina: sombra dura, dibujo recortado, franja de tinta inclinada con el nombre y contorno gordo
  function pega(x, y, w, h, o) { // o = { pinta(c,x,y,w,h), n, dato, sub, col, sel, lock, hecho, fn }
    const c = G.ctx, anim = G.enter(c, x, y, w, h), p = G.press, dn = p && p.x === x && p.y === y && p.w === w && G.clock - p.at < 0.12 ? 2 : 0, col = o.col || K.az, bh = o.bh || Math.max(28, Math.min(40, h * 0.3)) + (o.sub ? 12 : 0);
    c.save(); c.translate(dn, dn); c.fillStyle = 'rgba(4,6,16,.62)'; c.fillRect(x + 5 - dn, y + 6 - dn, w, h);
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = '#121a3c'; c.fillRect(x, y, w, h); o.pinta && o.pinta(c, x, y, w, h - bh + 8); if (o.oscuro) { c.fillStyle = 'rgba(8,12,34,.62)'; c.fillRect(x, y, w, h); }
    c.fillStyle = INK; c.beginPath(); c.moveTo(x, y + h - bh); c.lineTo(x + w, y + h - bh - 8); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.fill(); c.fillStyle = o.lock ? '#4a5a8c' : col; c.beginPath(); c.moveTo(x, y + h - bh - 4); c.lineTo(x + w, y + h - bh - 12); c.lineTo(x + w, y + h - bh - 8); c.lineTo(x, y + h - bh); c.fill(); c.restore();
    const dw = o.dato ? Math.min(w * 0.45, (c.font = 'italic 900 14px ' + G.FONT, c.measureText(TR(o.dato)).width) + 4) : 0, ny = o.boton ? y + h - bh + 28 : y + h - (o.sub ? 21 : bh * 0.28);
    G.textFit(o.n, x + 9, ny, o.boton ? 22 : Math.min(25, (bh - (o.sub ? 12 : 0)) * 0.72), w - 18 - dw, o.lock ? '#c3cdf0' : '#ffffff', 'left', 900, true); if (o.dato) G.textFit(o.dato, x + w - 8, ny, 14, dw, col, 'right', 900, true); if (o.sub) G.textFit(o.sub, x + 9, y + h - 7, 12.5, w - 18, o.lock ? '#9fb0e0' : col, 'left', 800);
    c.lineWidth = o.sel ? 6 : 3.4; c.strokeStyle = INK; c.lineJoin = 'round'; c.strokeRect(x, y, w, h); if (o.sel) { const q = 0.6 + 0.4 * Math.sin(G.clock * 4); c.lineWidth = 3.2; c.strokeStyle = K.am; c.globalAlpha = q; c.strokeRect(x, y, w, h); c.globalAlpha = 1; }
    if (o.hecho) sello(c, x + w - 13, y + 13, 11); if (o.lock) candado(c, x + w - 15, y + 15, 17); if (o.extra) o.extra(c, x, y, w, h); c.restore(); if (anim) c.restore(); if (o.fn) G.hit(x, y, w, h, () => { Snd.click(); o.fn(); });
  }
  const cab = (tit, calle, vuelve) => { G.bg(calle); G.header(tit, vuelve || atras); };
  const rejilla = (n, cols, y0, y1, gx) => { gx = gx || 11; const f = Math.ceil(n / cols), w = (W - 28 - gx * (cols - 1)) / cols, h = (y1 - y0 - gx * (f - 1)) / f; return i => [14 + (i % cols) * (w + gx), y0 + Math.floor(i / cols) * (h + gx), w, h]; };
  // piloto de alguien, en su postura, sobre su calle
  const moto = (n, m, ang, s0, col) => (c, x, y, w, h) => { const q = M().MOTOS[m]; if (!q) return; const key = q.imgs[Math.min(col | 0, q.imgs.length - 1)], mt = root.MOTOMETA[key]; if (!mt) return; const s = s0 || Math.min(0.32, h / 430), wb = (mt.f[0] - mt.r[0]) * s; G.Moto.drawBike(c, key, x + w / 2 - wb / 2 - (ang ? wb * 0.05 : 0), y + h * 0.9, ang || 0, s, { st: n ? G.Gente.de(n).st : (M().data().own[m] || {}).st, spin: G.clock * 18, pose: ang ? 4 : 1 }); };
  const calle = (id, z, x0, f) => (c, x, y, w, h) => { if (!root.Calles || !root.Calles.postal(c, id, x, y, w, h + 6, { z: z || 1.15, x: x0 || 60, prog: 0.9 })) { c.fillStyle = '#1b2448'; c.fillRect(x, y, w, h); } if (f) f(c, x, y, w, h); };
  const estrellas = (n, t) => (c, x, y) => { for (let i = 0; i < (t || 3); i++) { G.outlined('★', x + 8 + i * 21, y + 26, 24, i < n ? (i === 3 ? '#bdf3ff' : K.am) : '#3b4774', 'left', 4); } }; // la 4.ª es el platino
  // ---------- ARRANCÓN: el muro de los rivales ----------
  function arr() {
    const c = G.ctx, d = M().data(), ui = I().ui, R = M().RIVALES, X = I(), lic = d.lic | 0, liga = d.liga | 0; if (ui.arrCat === undefined) ui.arrCat = Math.min(M().rivCat(Math.min(liga, R.length - 1)), lic);
    const cat = ui.arrCat, L = R.map((r, i) => i).filter(i => M().rivCat(i) === cat); cab('ARRANCÓN', ['autopista', 'puerto', 'neon'][cat]);
    ['49', '125', 'A2'].forEach((t, k) => G.button(16 + k * 88, 52, 82, 30, (k > lic ? '🔒 ' : '') + t, cat === k ? 'on' : 'ghost', () => { ui.arrCat = k; Snd.click(); }, 18));
    if (G.Duo && G.Duo.on) G.button(286, 52, 176, 30, 'DOS EN UN MÓVIL', 'blue', () => G.Duo.abre(), 17);
    if (d.best.arr) { G.outlined(G.fmt(d.best.arr, 3) + ' s', W - 16, 75, 22, K.am, 'right', 5); }
    const B = rejilla(8, 4, 94, 350);
    L.forEach((i, j) => { const r = R[i], b = L.length > 4 ? B(j) : [B(j)[0], 100, B(0)[2], cat > lic || !Object.keys(d.own).some(id => M().licOf(id) === cat) ? 190 : 236], beat = i < liga, ok = M().rivOk(i, d), noLic = M().rivCat(i) > lic, next = i === liga && ok, H1 = G.Gente.hist()[r.n];
      pega(...b, { n: r.n, col: beat ? K.ve : K.am, dato: ok ? beat ? (H1 && H1.u === -1 ? '¡REVANCHA!' : '') : G.money(r.premio) : '', sub: ok ? '' : noLic ? TR('Saca el ' + M().CARNETS[M().rivCat(i)]) : falta(i - liga), sel: next, lock: !ok, hecho: beat,
        pinta: ok ? (c, x, y, w, h) => { G.Gente.retrato(c, x, y - 2, w, h + 6, r.n); } : (c, x, y, w, h) => silueta(c, r.n, x, y, w, h + 6), fn: ok ? () => { ui.arrSel = i; } : noLic ? () => go('motoCarnet') : null }); });
    if (L.length <= 4 && cat > lic) G.button(200, 304, 240, 44, 'AUTOESCUELA', 'primary', () => go('motoCarnet'), 24); else if (L.length <= 4 && !Object.keys(d.own).some(id => M().licOf(id) === cat)) G.button(200, 304, 240, 44, 'VER MOTOS', 'primary', () => go('motos'), 24);
    if (ui.arrSel !== undefined && R[ui.arrSel]) ficha(ui.arrSel);
  }
  // ficha del rival: su cara, tu moto contra la suya y tres ajustes
  const velo = (fuera) => { const c = G.ctx; c.fillStyle = 'rgba(5,7,20,.8)'; c.fillRect(0, 0, W, H); G.hit(G.X0, 0, G.X1 - G.X0, H, fuera); G.panel(24, 24, 592, 322, 0.98); G.hit(24, 24, 592, 322, () => {}); };
  const pon = (tit, x, y, w, vals, cur, set) => { G.textFit(tit, x, y, 15, w, K.am, 'left', 900, true); const q = (w + 6) / vals.length; vals.forEach(([n, v], j) => G.button(x + j * q, y + 6, q - 6, 34, n, cur === v ? 'on' : 'ghost', () => { set(v); Save.write(); Snd.click(); }, 16)); };
  const marco = (x, y, w, h, f) => { const c = G.ctx; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); f(c, x, y, w, h); c.restore(); c.lineWidth = 3.4; c.strokeStyle = INK; c.strokeRect(x, y, w, h); };
  function ficha(i) {
    const d = M().data(), X = I(), r = M().RIVALES[i], own = d.own[d.cur] || { up: {}, col: 0 }, A = X.arrSet(), yo = X.spec(d.cur, own.up, own.ch), el = X.spec(r.moto, r.up), fuera = () => { X.ui.arrSel = undefined; }, pf = X.PERF[r.pf]; velo(fuera);
    marco(40, 40, 126, 112, calle(G.Gente.de(r.n).calle || 'casco', 1.2, 90, moto(null, d.cur, 0, 0.23, own.col))); marco(178, 40, 126, 112, (c, x, y, w, h) => G.Gente.retrato(c, x, y, w, h, r.n));
    G.tag('TÚ', 46, 148, 18, '#4fd2ff', 'left'); G.tag(r.n, 184, 148, 18, K.am, 'left'); G.outlined('VS', 172, 104, 30, K.am, 'center', 7);
    [['Potencia', yo.cv, el.cv, v => G.fmt(v, 1), ' cv', 1], ['Punta', yo.vtop, el.vtop, v => G.speed(v), ' ' + G.unit(), 1], ['Peso', yo.m, el.m, v => Math.round(v), ' kg', -1]].forEach(([n, a, b, f, u, m], k) => { const y = 188 + k * 34, g = (a - b) * m; G.textFit(n, 172, y - 1, 15, 92, '#b9c4ea', 'center', 800); G.textFit(f(a) + u, 42, y, 23, 86, g > 0.001 ? K.ve : '#ffffff', 'left', 900, true); G.textFit(f(b) + u, 302, y, 23, 86, g < -0.001 ? K.am : '#ffffff', 'right', 900, true); });
    G.textFit(TR(pf.n) + ': ' + TR(pf.t), 172, 288, 14, 264, pf.c, 'center', 800); const fr = G.Gente.frase(r.n); if (fr) G.textFit('«' + TR(fr) + '»', 172, 316, 15, 264, '#ffffff', 'center', 700, true);
    const x = 326, w = 274; let y = 56; if (yo.gears) { pon('CAMBIO', x, y, w, [['TÚ', 0], ['AYUDA', 1]], A.cambio, v => { A.cambio = v; d.arrN = 99; }); y += 58; } pon('SALIDA', x, y, w, [['TÚ', 0], ['AYUDA', 1]], A.salida, v => { A.salida = v; }); y += 58; if (yo.gears) pon('DESARROLLO', x, y, w, [['CORTO', -1], ['NORMAL', 0], ['LARGO', 1]], A.des, v => { A.des = v; }); else marco(x, y + 2, w, 104, calle('autopista', 1.1, 200, moto(r.n, r.moto, 0, 0.21)));
    G.button(x, 286, 80, 46, '‹', 'ghost', () => { fuera(); Snd.click(); }, 24); G.button(x + 88, 282, w - 88, 50, '¡A CORRER!', 'primary', () => { fuera(); M().start('arr', { rival: i, vs: 1 }); }, 28);
  }
  function fichaBanda(o, fuera) {
    const d = M().data(), X = I(), B = M().BANDAS[o.banda], A = X.arrSet(), E = X.estOf(), C3 = X.crew(); velo(fuera);
    [null].concat(C3).forEach((n, j) => marco(40 + j * 66, 40, 60, 62, n ? (c, x, y, w, h) => G.Gente.retrato(c, x, y, w, h, n) : calle('casco', 1.5, 120, moto(null, X.moto49() || d.cur, 0, 0.13)))); G.tag('TU PEÑA', 44, 118, 18, '#4fd2ff', 'left');
    B.riders.forEach((q, j) => marco(340 + j * 66, 40, 60, 62, (c, x, y, w, h) => G.Gente.retrato(c, x, y, w, h, q.n))); G.tag(B.n, 594, 118, 18, B.col, 'right'); G.outlined('VS', 320, 86, 32, K.am, 'center', 7);
    if (o.copa) G.textFit(TR(X.copaOf(o.copa).n) + ' ' + (((d.copa && d.copa.i) | 0) + 1) + '/3', 320, 122, 18, 160, K.am, 'center', 900, true);
    const L = Object.keys(X.EST); G.text('ESTRATEGIA', 40, 150, 15, K.am, 'left', 900, true); L.forEach((k, j) => G.button(40 + (j % 2) * 158, 156 + (j >> 1) * 42, 152, 36, X.EST[k].n, E === k ? 'on' : 'ghost', () => { d.est = k; Save.write(); Snd.click(); }, 15)); G.wrap(X.EST[E].t, 42, 258, 312, 14, '#dfe6ff', 18, 'left', 700);
    pon('SALIDA', 380, 150, 220, [['TÚ', 0], ['AYUDA', 1]], A.salida, v => { A.salida = v; }); G.textFit(o.copa ? TR('Premio') + ' ' + TR('al ganar la copa') : TR('Premio') + ' ' + G.money(o.banda < (d.banda | 0) ? Math.round(B.premio * 0.3 / 10) * 10 : B.premio), 380, 226, 20, 220, K.am, 'left', 900, true); G.textFit(TR('Si llegas 1º tú: +' + G.money(100)), 380, 248, 14, 220, '#dfe6ff', 'left', 800);
    G.button(326, 286, 80, 46, '‹', 'ghost', () => { fuera(); Snd.click(); }, 24); G.button(414, 282, 186, 50, '¡A CORRER!', 'primary', () => { fuera(); M().start('banda', Object.assign({ vs: 1 }, o)); }, 28);
  }
  // ---------- 4 CONTRA 4: las bandas, cuatro caras juntas ----------
  function banda() {
    const c = G.ctx, d = M().data(), X = I(), ui = X.ui, lv = d.banda | 0, m = X.moto49(), l49 = Object.keys(d.own).filter(id => M().licOf(id) === 0); cab('4 CONTRA 4', 'neon');
    G.button(W - 150, 50, 134, 32, '🏆 COPAS', d.copa ? 'primary' : 'ghost', () => go('motoCopas'), 18);
    if (l49.length > 1) G.button(16, 50, 210, 32, M().fullName(m) + ' ⇄', 'ghost', () => { const i = l49.indexOf(m), n = l49[(i + 1) % l49.length]; if (M().licOf(d.cur) === 0) d.cur = n; else d.m49 = n; Save.write(); Snd.click(); }, 16); else G.tag('Corres con tu ' + M().fullName(m), 16, 72, 14, '#ffffff', 'left');
    const B = rejilla(6, 3, 92, 350); M().BANDAS.forEach((b, i) => { const ok = i <= lv; pega(...B(i), { n: b.n, col: b.col, sel: i === lv, lock: !ok, hecho: i < lv, dato: i === lv ? G.money(b.premio) : '', sub: ok ? '' : faltaB(i - lv),
      pinta: (c, x, y, w, h) => { const cw = w / 4; b.riders.forEach((q, j) => { c.save(); c.beginPath(); c.rect(x + j * cw, y, cw + 0.5, h + 8); c.clip(); const u = Math.max(cw * 1.7, h), xx = x + j * cw + cw / 2 - u / 2; if (ok) G.Gente.retrato(c, xx, y + h + 6 - u, u, u, q.n); else { const z = Math.min(cw * 1.22, h * 0.95); c.fillStyle = '#101a42'; c.fillRect(x + j * cw, y, cw + 1, h + 8); silueta(c, q.n, x + j * cw + cw / 2 - z / 2, y + h + 6 - z, z, z); } c.restore(); if (j) { c.fillStyle = INK; c.fillRect(x + j * cw - 1.2, y, 2.4, h + 8); } }); c.fillStyle = b.col; c.fillRect(x, y, w, 5); },
      fn: ok ? () => { ui.bSel = i; } : null }); });
    if (ui.bSel !== undefined && M().BANDAS[ui.bSel]) fichaBanda({ banda: ui.bSel }, () => { ui.bSel = undefined; });
  }
  // ---------- CABALLITOS ----------
  let ayuda = false;
  function caballitos() {
    const c = G.ctx, d = M().data(), b = d.best, n = v => Math.round(v || 0).toLocaleString('es-ES'); cab('CABALLITOS', 'costa'); if (G.Semana) G.Semana.boton(Math.min(G.hdrEnd + 6, G.mbLeft - 150), 4, 138, 36, 'cab');
    const L = [['dist', 'DISTANCIA', '60 segundos', 'costa', 'sendasm', 'Mamen', 0.72, n(b.cab) + ' m', '#ff7a2f'], ['lento', 'CONTROL LENTO', 'A menos de 20 km/h', 'casco', 'zip', 'Rulo', 0.95, n(b.cabL), '#2b9bff'], ['prec', 'PRECISIÓN', b.cabPrH && !b.cabPz ? TR('Histórico') + ' ' + n(b.cabPrH) : 'Clava la zona verde', 'poligono', 'aerox', 'Sheila', 0.6, n(b.cabPz), '#33dd86'], ['superv', 'SUPERVIVENCIA', 'Hasta que caiga', 'puerto', 'mrt', 'Bruno', 0.85, n(b.cabSv) + ' m', '#ffb347'], ['libre', 'ESTILO LIBRE', 'Sin reloj', 'neon', 'smrodada', 'Kiko', 1.05, '', '#b07bff']], B = rejilla(6, 3, 54, 350);
    L.forEach((o, i) => pega(...B(i), { n: o[1], sub: o[2], dato: o[7], col: o[8], bh: 46, pinta: calle(o[3], 1.15, 40 + i * 80, moto(o[5], o[4], o[6])), fn: () => M().start('cab', { v: o[0] }) }));
    const q = B(5); G.plate(q[0], q[1], q[2], q[3], { f: K.pa, d: '#e6dec8', o: INK }, { sk: 0, sh: 5, lw: 3.4 }); G.outlined(b.cab ? n(b.cab) + ' m' : '0 m', q[0] + q[2] / 2, q[1] + 56, 44, K.am, 'center', 8); G.textFit('Tu mejor caballito', q[0] + q[2] / 2, q[1] + 78, 16, q[2] - 20, INK, 'center', 900, true); G.button(q[0] + 26, q[1] + q[3] - 50, q[2] - 52, 38, '¿CÓMO PUNTÚA?', 'blue', () => { ayuda = true; Snd.click(); }, 18);
    if (ayuda) hoja('¿CÓMO PUNTÚA?', [['📏', 'Metros con la rueda arriba'], ['🎯', 'Aguja en la zona verde'], ['🙌', 'Trucos: cada uno distinto suma combo'], ['✔', 'Bajarla suave lo cobra'], ['💥', 'Si te caes, pierdes ese caballito']], () => { ayuda = false; });
  }
  function hoja(tit, L, fuera) { const c = G.ctx; G.hit(G.X0, 0, G.X1 - G.X0, H, fuera); c.fillStyle = 'rgba(5,7,20,.74)'; c.fillRect(0, 0, W, H); G.panel(120, 50, 400, 260, 0.98); G.outlined(tit, 320, 92, 28, K.am, 'center', 6); L.forEach(([, t], i) => { const y = 128 + i * 28; c.fillStyle = K.am; c.beginPath(); c.moveTo(146, y - 11); c.lineTo(156, y - 5); c.lineTo(146, y + 1); c.fill(); G.textFit(t, 166, y, 17, 330, '#ffffff', 'left', 800); }); G.button(250, 262, 140, 38, 'VALE', 'primary', () => { fuera(); Snd.click(); }, 20); }
  // ---------- SALTOS ----------
  function saltos() {
    const d = M().data(), C = M().CIRCUITOS; cab('SALTOS', 'canon'); const QU = [['Dani', 'mrt'], ['Jessi', 'pulga'], ['Lore', 'rodada'], ['Bruno', 'smrodada'], ['Nacho', 'zip'], ['Kiko', 'mrt']], n = C.length, cols = n > 4 ? 3 : 2, B = rejilla(Math.max(n, 6), cols, 54, 350);
    C.forEach((q, i) => { const r = d.best.salt[q.id] || { p: 0, med: 0 }, pv = i ? (d.best.salt[C[i - 1].id] || {}).med | 0 : 1, lock = !pv && !q.practice, u = QU[i % QU.length], nom = q.practice && G.MotoWorkshop ? G.MotoWorkshop.tx('patio') : q.n; pega(...B(i), { n: String(TR(nom)).toUpperCase(), dato: r.p ? r.p.toLocaleString('es-ES') : '', sub: lock ? TR('Saca bronce en ' + C[i - 1].n) : '', col: '#33dd86', lock, oscuro: lock, pinta: calle(q.scene, 1.1, 60 + i * 70, lock ? null : moto(u[0], M().MOTOS[u[1]] ? u[1] : 'zip', 0.3)), extra: lock ? null : estrellas(r.med | 0), fn: lock ? null : () => M().start('salto', { circ: i }) }); });
    const c = G.ctx, q = B(5); if (n === 5) { let m = 0; for (const x of C) m += ((d.best.salt[x.id] || {}).med | 0); G.plate(q[0], q[1], q[2], q[3], { f: K.pa, d: '#e6dec8', o: INK }, { sk: 0, sh: 5, lw: 3.4 }); G.outlined('★ ' + m + '/' + n * 3, q[0] + q[2] / 2, q[1] + 66, 40, K.am, 'center', 8); G.textFit('Mortales, trucos y caer bien', q[0] + q[2] / 2, q[1] + 98, 16, q[2] - 20, INK, 'center', 900, true); void c; }
  }
  // ---------- CONTRARRELOJ ----------
  function crono() {
    const d = M().data(), X = I(), B0 = d.best.crono || {}; cab('CONTRARRELOJ', 'sierra'); if (G.Semana) G.Semana.boton(Math.min(G.hdrEnd + 6, G.mbLeft - 150), 4, 138, 36, 'crono'); const B = rejilla(3, 3, 54, 296), U = [['Sheila', 'neos'], ['Kiko', 'rodada'], ['Rayo', 'gpr']];
    X.CRONO.forEach((T, i) => { const r = B0[T.id], pv = i ? (B0[X.CRONO[i - 1].id] || {}).med | 0 : 1, b = B(i), lock = !pv; pega(...b, { n: TR(T.n).toUpperCase(), sub: lock ? TR('Saca bronce en') + ' ' + TR(X.CRONO[i - 1].n) : r ? G.fmt(r.t, 3) + ' s' : TR('Bronce') + ' ' + G.fmt(X.cronoL(T)[0], 1) + ' s', col: '#ff4fd8', bh: 56, lock, oscuro: lock, pinta: calle(T.scene, 1.1, 90 + i * 60, lock ? null : moto(U[i][0], U[i][1], 0, 0.3)), extra: lock ? null : estrellas(r ? (r.med | 0) + (r.pl ? 1 : 0) : 0, 4), fn: lock ? null : () => M().start('crono', { tr: i }) }); if (!lock) G.button(b[0] + 14, 306, b[2] - 28, 40, '🏆 RANKING', 'ghost', () => { X.ui.ctr = i; go('cronoTop'); }, 18); });
  }
  // ---------- COPAS ----------
  function copas() {
    const c = G.ctx, d = M().data(), X = I(), lv = d.banda | 0, ui = copas.ui; cab('COPAS', 'fundicion'); const B = rejilla(3, 3, 54, 350);
    X.COPAS.forEach((C, i) => { const lock = lv < C.need, cur = d.copa && d.copa.id === C.id ? d.copa : null, won = (d.copas || {})[C.id] | 0; pega(...B(i), { n: TR(C.n), col: C.col, sel: !!cur, lock, hecho: won > 0, bh: lock ? 56 : 88, boton: !lock, sub: lock ? faltaB(C.need - lv) : '', dato: lock || cur ? '' : G.money(won ? Math.round(C.premio * 0.3 / 10) * 10 : C.premio),
      pinta: (c, x, y, w, h) => { C.b.forEach((bi, j) => { const b = M().BANDAS[bi], hh = h / 3; c.save(); c.beginPath(); c.rect(x, y + j * hh, w, hh + 8); c.clip(); c.fillStyle = b.col; c.fillRect(x, y + j * hh, w, hh + 8); b.riders.slice(0, 3).forEach((q, k) => { const u = w / 3; if (lock) { const z = Math.min(u * 1.1, hh + 6); c.fillStyle = '#101a42'; c.fillRect(x + k * u, y + j * hh, u + 1, hh + 8); silueta(c, q.n, x + k * u + u / 2 - z / 2, y + j * hh + hh + 8 - z, z, z); } else G.Gente.retrato(c, x + k * u, y + j * hh - 4, u, u, q.n); }); c.restore(); c.fillStyle = INK; c.fillRect(x, y + j * hh - 1.5, w, 3); }); },
      fn: lock ? null : () => { if (!cur) { d.copa = { id: C.id, i: 0, pts: [0, 0] }; Save.write(); } ui.sel = C.id; } }); const b = B(i); if (!lock) G.button(b[0] + 12, b[1] + b[3] - 48, b[2] - 24, 38, cur ? TR('SEGUIR') + ' ' + (cur.i + 1) + '/3' : 'EMPEZAR', cur || !d.copa ? 'primary' : 'ghost', () => { if (!cur) { d.copa = { id: C.id, i: 0, pts: [0, 0] }; Save.write(); } ui.sel = C.id; Snd.click(); }, 20); });
    const s = ui.sel && X.copaOf(ui.sel); if (s && d.copa && d.copa.id === s.id) fichaBanda({ banda: s.b[d.copa.i], copa: s.id }, () => { ui.sel = undefined; }); else ui.sel = undefined;
  }
  copas.ui = {};
  // ---------- PEÑA: tú y los tuyos, de pie en la calle ----------
  function pena() {
    const c = G.ctx, d = M().data(), X = I(), m49 = X.moto49() || d.cur, C3 = X.crew(), lv = d.banda | 0, N = M().BANDAS[Math.min(lv, 5)]; cab('MI PEÑA', 'casco', () => { G.puerta = null; go('home'); }); G.puerta = 'pena';
    const libres = X.CREW_IDS.filter(n => X.crewOk(n, d)), L = [[null, m49, 'TÚ']].concat(C3.map((n, j) => [n, N.pena[j].moto, n])), B = rejilla(4, 4, 54, 236); // cada uno con su moto
    L.forEach(([q, m, n], i) => pega(...B(i), { n, col: '#4fd2ff', sub: q ? X.CREW[q].t : M().fullName(m), bh: 46, sel: !i, pinta: q ? (c, x, y, w, h) => G.Gente.retrato(c, x, y - 2, w, h + 8, q) : calle('casco', 1.3, 120, moto(null, m, 0, 0.27, (d.own[m] || {}).col)), extra: q && libres.length > 3 ? (c, x, y, w) => { G.plate(x + w - 34, y + 6, 28, 22, G.STY.primary, { sk: 4, sh: 2, lw: 2.4 }); G.text('⇄', x + w - 20, y + 23, 16, INK, 'center', 900); } : null,
      fn: q && libres.length > 3 ? () => { const cur = C3.slice(), o = cur.filter((z, k) => k !== i - 1), pool = libres.filter(z => !o.includes(z)); cur[i - 1] = pool[(pool.indexOf(cur[i - 1]) + 1) % pool.length]; d.crew = cur; Save.write(); } : i ? null : () => go('motos') }));
    pega(14, 248, 300, 102, { n: lv < 6 ? N.n : 'EL BARRIO ES VUESTRO', dato: Math.min(6, lv) + '/6', col: N.col, bh: 34, sel: true, pinta: (c, x, y, w, h) => { N.riders.forEach((q, j) => { const u = w / 4; c.save(); c.beginPath(); c.rect(x + j * u, y, u, h + 8); c.clip(); G.Gente.retrato(c, x + j * u, y - 4, u, u, q.n); c.restore(); }); }, fn: () => go('motoBanda') });
    let e = 0; for (const k in d.best.salt) e += d.best.salt[k].med | 0; const R = [['Arrancón', d.best.arr ? G.fmt(d.best.arr, 2) + ' s' : '—'], ['Caballito', Math.round(d.best.cab || 0) + ' m'], ['Saltos', '★ ' + e], ['Rivales', Math.min(16, d.liga | 0) + '/16']];
    G.plate(326, 248, 300, 102, { f: K.pa, d: '#e6dec8', o: INK }, { sk: 0, sh: 5, lw: 3.4 }); R.forEach(([a, b], i) => { const x = 340 + (i % 2) * 100, y = 270 + (i >> 1) * 44; G.textFit(a, x, y, 14, 92, '#3a466c', 'left', 800); G.textFit(b, x, y + 22, 22, 92, INK, 'left', 900, true); });
    if (G.Card) G.button(544, 278, 74, 44, 'FOTO', 'blue', () => G.Card.open({ title: 'MIS RÉCORDS', mode: M().fullName(d.cur), bike: d.cur, st: (d.own[d.cur] || {}).st, rows: [['Arrancón ⅛', d.best.arr ? G.fmt(d.best.arr, 3) + ' s' : '—'], ['Reacción', d.best.rt ? G.fmt(d.best.rt, 3) + ' s' : '—'], ['Caballito', Math.round(d.best.cab || 0) + ' m'], ['Saltos', '★ ' + e + ' / ' + M().CIRCUITOS.length * 3]] }, G.mode), 20);
  }
  if (on) { S.motoArr = arr; S.motoBanda = banda; S.motoCab = caballitos; S.motoSaltos = saltos; S.motoModos = crono; S.motoCopas = copas; S.pena = pena; }
  G.Carteles = { on, pega, silueta, rejilla, cab, moto, calle, estrellas, falta, hoja };
})(window);
