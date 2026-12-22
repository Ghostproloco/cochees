// v2.0 · TEMPORADAS: 4 temporadas de 7 semanas que se turnan solas por fecha. Al acabar la última vuelve la primera, así que nada se pierde.
// 30 niveles en 12-15 h de juego. Dos filas: GRATIS (15 de 30 casillas se lucen) y ORO (con diamantes, solo cosas para lucirse).
// Se guarda en save.moto.temp = { k: temporada, x: XP, g: {nivel: 1}, o: {nivel: 1}, oro, siempre }. El dibujo, en js/temporadas-arte.js. Interruptor: ?temp=0
(function (root) {
  'use strict';
  const G = root.G || (root.G = {}), on = !/[?&](temp|ropero)=0/.test((root.location || {}).search || '') && !!G.TArte && !!G.SOLO_MOTOS, W = 640, H = 360, MAX = 30, DIAS = 49, INI = 20808; // INI: 21/12/2026 en días
  const TEMP = [
    { id: 'neon', n: 'NOCHES DE NEÓN', c: '#ff3ea5', c2: '#25e0ff', f: '#1a0b3f', esc: 'neon', a: 'Retroneón', b: 'Circuito', hu: 'Notas', es: 'Ecualizador', eb: 'Cinta de neón', ge: 'Discoteca',
      G: ['vis:iris', 'vinilo:hex', 'pg:ojos', 'rueda:17', 'letras:blancas', 'claxon:timbre', 'placa:neon', 'vinilo:grafiti', 'cd:arcoiris'], O: ['vis:azul', 'vinilo:fade', 'acc:orejas', 'rueda:22', 'cd:estrellas', 'fin:cama'] },
    { id: 'goma', n: 'GOMA QUEMADA', c: '#ff7a1f', c2: '#ffd21f', f: '#2a0f12', esc: 'poligono', a: 'Llamarada', b: 'Huella', hu: 'Llamitas', es: 'Fuego azul', eb: 'Cinta de goma', ge: 'Quemarrueda',
      G: ['acc:cresta', 'vinilo:llamas', 'pg:llama', 'rueda:14', 'masc:perro', 'claxon:claxon2', 'placa:negra', 'vinilo:cuadros', 'cd:llamas'], O: ['vis:rojo', 'vinilo:rayas', 'letras:blancas', 'rueda:24', 'cd:cuadros', 'fin:mate'] },
    { id: 'marea', n: 'MAREA ALTA', c: '#12c7b0', c2: '#7fe0ff', f: '#06283f', esc: 'costa', a: 'Gran ola', b: 'Mandíbula', hu: 'Gotas', es: 'Salpicón', eb: 'Cinta de mar', ge: 'Surfista',
      G: ['vis:plata', 'vinilo:ola', 'pg:calavera', 'rueda:16', 'masc:loro', 'claxon:claxon_barco', 'placa:blanca', 'vinilo:tiburon', 'cd:liso'], O: ['acc:aleron', 'vinilo:puntos', 'vis:verde', 'rueda:18', 'cd:camo', 'fin:perla'] },
    { id: 'trueno', n: 'TORMENTA', c: '#8a5cff', c2: '#ffe01f', f: '#15133a', esc: 'sierra', a: 'Rayazo', b: 'Nubarrón', hu: 'Rayitos', es: 'Calambres', eb: 'Cinta de tormenta', ge: 'Trueno',
      G: ['acc:antena', 'vinilo:rayo', 'pg:rayo', 'rueda:19', 'masc:gato', 'claxon:claxon_tren', 'placa:carbono', 'vinilo:chevron', 'cd:rayo'], O: ['vis:oro', 'vinilo:tribal', 'acc:cuernos', 'rueda:12', 'cd:carbono', 'fin:metal'] },
  ];
  const ORO = 120, YA = 6; // ♦ de la fila ORO y ♦ que dan por algo que ya era tuyo
  // ---------- las 30 casillas ----------
  const zz = (T, v, ...s) => s.map(q => `z:${q}:${T.id}_${v}`);
  for (const T of TEMP) {
    const a = T.G, b = T.O, m = n => ({ m: n }), g = n => ({ g: n }), i = (...q) => ({ i: q }), Z = (v, ...s) => ({ i: zz(T, v, ...s) });
    T.g = [0, Z('a', 'humo'), i(a[0]), m(1), i(a[2]), i(a[1]), Z('a', 'luz'), i(a[3]), g(4), m(2), Z('a', 'chupa', 'cd'), g(3), m(2), g(4), m(3), Z('a', 'lla'), g(5), i(a[4]), m(3), i(a[5]), Z('a', 'estela', 'gesto'), m(3), i(a[6]), g(5), m(4), i(a[7]), g(6), m(4), i(a[8]), g(8), Object.assign(Z('a', 'fin'), { g: 20 })];
    T.o = [0, i(b[0]), g(4), g(4), i(b[1]), Z('b', 'humo'), g(4), g(4), i(b[2]), g(5), Z('b', 'chupa', 'cd'), g(5), i(b[3]), g(5), g(5), Z('b', 'luz'), g(5), i(b[4]), g(5), g(5), Z('b', 'lla'), g(5), g(5), i(b[5]), g(6), Z('b', 'estela'), g(6), g(6), g(6), g(6), Object.assign(Z('b', 'fin'), { g: 10 })];
  }
  // las 60 cosas nuevas se apuntan en el ropero: «cuenta» nunca llega sola, solo las da la temporada
  if (on && G.Ropero && G.Ropero.ZITEMS) for (const T of TEMP) for (const [fila, v, L] of [['GRATIS', 'a', T.g], ['ORO', 'b', T.o]]) L.forEach((r, lv) => { if (r && r.i) for (const id of r.i) { const [z, s, val] = id.split(':'); if (z !== 'z') continue; G.Ropero.ZITEMS.push({ id, s, v: val, n: s === 'estela' ? (v === 'a' ? T.es : T.eb) : s === 'gesto' ? T.ge : s === 'humo' && v === 'b' ? T.hu : T[v], q: '', c: 'temporada', m: 1, t: T, lv, fila }); } });
  // ---------- fechas ----------
  const dia = t => { const d = new Date(t || Date.now()); return Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5); };
  const idx = t => Math.max(0, Math.floor((dia(t) - INI) / DIAS)), quedan = t => DIAS - (((dia(t) - INI) % DIAS) + DIAS) % DIAS, de = k => TEMP[((k % 4) + 4) % 4];
  // ---------- niveles ----------
  const K = { a: 150, b: 81, min: 25 }, need = L => L * K.a + K.b * L * (L - 1) / 2, nivel = x => { let L = 0; while (L < MAX && x >= need(L + 1)) L++; return L; };
  const D = () => root.Motos && G.save && G.save.moto ? root.Motos.data() : null;
  const num = (v, m) => { v = Number(v); return Number.isFinite(v) ? Math.max(0, Math.min(m, Math.floor(v))) : 0; };
  function limpia(d) { if (!on || !d || d.temp === undefined) return; const t = d.temp && typeof d.temp === 'object' && !Array.isArray(d.temp) ? d.temp : null; if (!t) { delete d.temp; return; } const o = { k: num(t.k, 9999), x: num(t.x, 1e6), g: {}, o: {} }; for (const f of ['g', 'o']) for (let L = 1; L <= MAX; L++) if (t[f] && t[f][L]) o[f][L] = 1; if (t.oro) o.oro = 1; if (t.siempre) o.siempre = o.oro = 1; if (t.av && typeof t.av === 'object') o.av = { n: num(t.av.n, 60), k: num(t.av.k, 9999), v: t.av.v ? 1 : 0 }; d.temp = o; }
  const item = id => (G.Ropero.tienda().find(i => i.id === id) || G.Ropero.ZITEMS.find(i => i.id === id) || { id, n: id });
  function da(r) { // entrega un premio y dice qué ha dado
    const d = D(), out = []; if (!r) return out; if (r.g) { root.Save.gemsEarn(r.g); out.push({ g: r.g }); } if (r.m) { const m = G.Eco ? G.Eco.min(r.m) : r.m * 200; root.Save.earn(m); out.push({ m }); }
    for (const id of r.i || []) { if (G.Ropero.tengo(id)) { root.Save.gemsEarn(YA); out.push({ g: YA, i: id }); } else { d.rop.t[id] = 1; (d.rop.nu = d.rop.nu || {})[id] = 1; out.push({ i: id }); } } return out;
  }
  // la partida de la temporada: la crea, trae lo del pase antiguo y, si ha cambiado la fecha, entrega lo que no recogiste
  function st() {
    const d = D(); if (!d || !on) return null; G.Ropero.tengo(''); let t = d.temp;
    if (!t) { const p = G.save.pase || {}, L0 = Math.min(MAX, Math.floor((p.xp || 0) / 250)); t = d.temp = { k: idx(), x: L0 ? need(L0) : Math.min(need(1) - 1, num(p.xp, 249)), g: {}, o: {} }; if (p.oro) t.oro = t.siempre = 1; let n = 0;
      for (const [f, q] of [['g', p.got], ['o', p.got2]]) for (let L = 1; L <= MAX; L++) if (q && q[L]) { t[f][L] = 1; const r = de(t.k)[f][L]; if (r.i) { da({ i: r.i }); n += r.i.length; } } // lo ya cobrado trae también su premio nuevo
      if (n) t.av = { n, k: t.k, v: 1 }; root.Save.write(); return t; }
    const k = idx(); if (k > t.k && (!root.Save.clockOK || root.Save.clockOK())) { const L = nivel(t.x), T = de(t.k); let n = 0; for (const f of ['g', 'o']) if (f === 'g' || t.oro) for (let l = 1; l <= L; l++) if (!t[f][l]) { da(T[f][l]); n++; } const si = t.siempre; t = d.temp = { k, x: 0, g: {}, o: {}, av: { n, k: t.k, v: 0 } }; if (si) t.oro = t.siempre = 1; root.Save.write(); }
    return t;
  }
  const lvl = () => { const t = st(); return t ? nivel(t.x) : 0; };
  function xp(n) { const t = st(); if (!t) return; const a = nivel(t.x); t.x = Math.min(1e6, t.x + n); const b = nivel(t.x); if (b > a) { root.Snd.fx && root.Snd.fx('nivel', 0.6); ui.sube = b; if (G.Moto && G.Moto.state && G.mode === 'moto') return; G.toast && G.toast(`¡Nivel ${b} de temporada!`, '#ffd36b'); } }
  // acabar cualquier prueba da XP por el tiempo que has estado: 25 por minuto, menús incluidos
  const corre = r => { if (!on || !r || r.mode === 'lec' || r.mode === 'ciudad' && !(r.nc && r.nc.n) || !r.res || r.res.why === 'nula') return; const s = Math.max(5, Math.min(180, r.nc ? r.nc.t : (r.t || 0) - (r.goAt || 0))); xp(Math.round((s + 12) / 60 * K.min)); };
  const abierta = (t, f, L) => L <= nivel(t.x) && !t[f][L] && (f === 'g' || t.oro);
  const pend = () => { const t = st(); let n = 0; if (t) for (let L = 1; L <= MAX; L++) n += (abierta(t, 'g', L) ? 1 : 0) + (abierta(t, 'o', L) ? 1 : 0); return n; };
  function coge(f, L) { const t = st(); if (!t || !abierta(t, f, L)) return null; t[f][L] = 1; const o = da(de(t.k)[f][L]); root.Save.write(); return o; }
  function compraOro() { const t = st(); if (!t || t.oro) return false; if (!root.Save.gemsSpend(ORO)) { G.toast(`Te faltan ${ORO - G.save.gems} ♦`, G.COL.RED); return false; } t.oro = 1; root.Save.write(); root.Snd.fx && root.Snd.fx('fanfarria', 0.8); return true; }
  // ---------- PANTALLA ----------
  const ui = { pg: -1, sel: null, fx: null, sube: 0 }, PER = 4;
  const primero = t => { for (let L = 1; L <= MAX; L++) if (abierta(t, 'g', L) || abierta(t, 'o', L)) return L; return Math.min(MAX, nivel(t.x) + 1); };
  const nombre = r => r.i ? r.i.map(i => item(i)).map((i, j, A) => j && A[0].n === i.n ? '' : i.n).filter(Boolean).join(' + ') : r.m ? '+' + G.money(G.Eco ? G.Eco.min(r.m) : r.m * 200) : r.g + ' ♦';
  const TIPO = { humo: 'HUMO', luz: 'LUCES', chupa: 'CHUPA', cd: 'CASCO', lla: 'LLANTAS', estela: 'ESTELA', gesto: 'GESTO', fin: 'PINTURA', vis: 'VISERA', acc: 'ADORNO', vinilo: 'VINILO', pg: 'PEGATINA', rueda: 'RUEDAS', letras: 'RUEDAS', masc: 'MASCOTA', claxon: 'CLAXON', placa: 'MATRÍCULA' };
  const tipo = r => r.i ? r.i.map(i => TIPO[item(i).s || item(i).k]).map(q => G.L(q)).join(' + ') : r.m ? 'DINERO' : 'DIAMANTES';
  function dibuja(c, r, x, y, w, h, st0) {
    if (r.i) { const n = r.i.length, q = w / n; r.i.forEach((id, j) => G.Ropero.dibujo(c, item(id), x + j * q, y, q, h, st0)); }
    else if (r.g) { const n = r.g > 5 ? 3 : r.g > 3 ? 2 : 1; for (let j = 0; j < n; j++) G.gemIcon(x + w / 2 + (j - (n - 1) / 2) * 17, y + h / 2 - (j & 1) * 6, 12); }
    else for (let j = 0; j < Math.min(3, r.m); j++) { const X = x + w / 2 + (j - (Math.min(3, r.m) - 1) / 2) * 16, Y = y + h / 2 + (j & 1) * -5; c.fillStyle = '#ffcd1f'; c.strokeStyle = '#070a14'; c.lineWidth = 2; c.beginPath(); c.arc(X, Y, 12, 0, 7); c.fill(); c.stroke(); G.text('€', X, Y + 5, 14, '#5a3d00', 'center', 900); }
  }
  // tu moto con el premio elegido puesto
  function escaparate(c, T, r, x0, x1, gy, alto) {
    const M = root.Motos, A = G.Moto.arte, d = M.data(), own = d.own[d.cur]; if (!own) return; const s0 = Object.assign({}, own.st || {}); s0.z = Object.assign({}, s0.z); const Q = r && r.i ? r.i.map(item) : [], CH = { fin: 'fin', cd: 'cd', claxon: 'cla' }; let es = null, ge = null, hu = 0;
    for (const i of Q) if (i.s === 'estela') es = i.v; else if (i.s === 'gesto') ge = i.v; else if (i.s) { s0.z[i.s] = i.v; if (i.s === 'humo') hu = 1; } else { s0[i.k] = i.v; if (CH[i.k]) delete s0.z[CH[i.k]]; }
    const key = M.keyOf(d.cur, own.col), mt = root.MOTOMETA[key]; if (!mt) return; const s = Math.min(0.46, (x1 - x0) * 0.62 / mt.w, alto / 330), wb = (mt.f[0] - mt.r[0]) * s, cx = (x0 + x1) / 2 + (es || hu ? 26 : 0), t = G.clock, q = ge ? G.RArte.GESTO[ge](t % 5) : null;
    c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(cx, gy + 1, wb * 0.85, 6, 0, 0, 7); c.fill();
    if (hu) for (let n = 0; n < 9; n++) { const k = (n / 9 + t * 0.4) % 1, hz = G.RArte.HUMO[s0.z.humo](n), x = cx - wb / 2 - 10 - k * 80, y = gy - 20 - k * 26; if (hz.fo) G.RArte.motita(c, { col: hz.col, fo: hz.fo, size: 5 + k * 12, x: n }, x, y, 1 - k); else { c.globalAlpha = 0.6 * (1 - k); c.fillStyle = hz.col; c.beginPath(); c.arc(x, y, 5 + k * 12, 0, 7); c.fill(); c.globalAlpha = 1; } }
    if (es) G.RArte.estela(c, es, 0.95, cx - wb / 2, gy, 95, t);
    G.Moto.drawBike(c, key, cx - wb / 2, gy - (q && q.y || 0) * 0.7, q && q.a || 0, s, { esc: own.up.escape | 0, up: own.up, st: s0, pose: q ? q.pose : undefined, lean: q ? q.lean : Math.sin(t * 1.7) * 0.02, bob: Math.sin(t * 2.2) * 0.5, spin: es ? t * 22 : 0 });
  }
  const barra = (c, x, y, w, h, k, col) => { c.fillStyle = '#070a14'; c.fillRect(x, y, w, h); c.fillStyle = col; c.fillRect(x + 2, y + 2, Math.max(0, (w - 4) * k), h - 4); };
  const avance = t => { const L = nivel(t.x); return L >= MAX ? [1, 0, 0] : [(t.x - need(L)) / (need(L + 1) - need(L)), t.x - need(L), need(L + 1) - need(L)]; };
  function pantalla() {
    const c = G.ctx, t = st(); if (!t) { G.mode = 'home'; return; } const T = de(t.k), L = nivel(t.x), pages = Math.ceil(MAX / PER); if (ui.pg < 0 || ui.k !== t.k) { ui.k = t.k; const p = primero(t); ui.pg = Math.floor((p - 1) / PER); ui.sel = { f: 'g', L: p }; }
    const X0 = G.X0, X1 = G.X1, own = root.Motos.data().own[root.Motos.data().cur] || {}, px = 214 + G.PL * 0.5, sel = ui.sel, r = T[sel.f][sel.L];
    // izquierda: el sitio de la temporada y tu moto con el premio puesto
    c.fillStyle = T.f; c.fillRect(X0, G.Y0, X1 - X0, G.Y1 - G.Y0); if (!G.Ropero.fondo(c, X0, G.Y0, px - X0, G.Y1 - G.Y0, T.esc)) { c.fillStyle = '#10173a'; c.fillRect(X0, G.Y0, px - X0, G.Y1 - G.Y0); } c.fillStyle = 'rgba(5,6,22,.3)'; c.fillRect(X0, G.Y0, px - X0, G.Y1 - G.Y0);
    escaparate(c, T, r, X0, px, 262, 150); c.fillStyle = T.c; c.fillRect(px, G.Y0, 4, G.Y1 - G.Y0);
    G.header(T.n, () => { G.mode = ui.back || 'metas'; root.Snd.click(); }); G.moneyBadge(W - 10, 8);
    G.outlined(String(L), X0 + 16, 88, 38, '#ffffff', 'left', 6); const lw = L > 9 ? 48 : 28, A = avance(t); G.text('NIVEL', X0 + 20 + lw, 70, 12, T.c2, 'left', 900); barra(c, X0 + 20 + lw, 75, px - X0 - lw - 34, 13, A[0], T.c); G.text(L >= MAX ? '¡COMPLETA!' : `${A[1]}/${A[2]} XP`, X0 + 20 + lw, 103, 11, '#e9e4ff', 'left', 800);
    const q = quedan(); G.text(q === 1 ? 'Último día' : `Quedan ${q} días`, X0 + 16, 124, 12, '#ffffff', 'left', 800); G.text('Volverá: nada se pierde', X0 + 16, 139, 11, '#c9c4ea', 'left', 700);
    // abajo a la izquierda: el premio elegido
    c.fillStyle = 'rgba(7,10,20,.82)'; c.fillRect(X0, 274, px - X0, G.Y1 - 274); G.textFit(tipo(r), X0 + 14, 291, 12, px - X0 - 24, sel.f === 'o' ? '#ffd36b' : T.c2, 'left', 900); G.textFit(nombre(r), X0 + 14, 311, 18, px - X0 - 24, '#ffffff', 'left', 900, true);
    const got = t[sel.f][sel.L], can = abierta(t, sel.f, sel.L), n = pend(), bw = px - X0 - 24;
    if (n > 1 && can) { G.button(X0 + 12, 318, bw / 2 - 3, 36, 'COGER', 'green', () => coger([[sel.f, sel.L]]), 15); G.button(X0 + 15 + bw / 2, 318, bw / 2 - 3, 36, `TODO (${n})`, 'primary', todo, 15); }
    else if (can) G.button(X0 + 12, 318, bw, 36, 'COGER', 'green', () => coger([[sel.f, sel.L]]), 17); else if (n) G.button(X0 + 12, 318, bw, 36, `COGER TODO (${n})`, 'green', todo, 15);
    else if (got) G.text('✓ YA ES TUYO', X0 + 14, 336, 13, '#4dffb4', 'left', 900); else G.textFit(sel.f === 'o' && !t.oro ? 'Con la fila ORO' : `Al llegar al nivel ${sel.L}`, X0 + 14, 336, 13, bw, '#c9c4ea', 'left', 800);
    // derecha: dos filas de casillas
    const x0 = px + 12, ex = X1 - 8, gap = 6, cw = (ex - x0 - gap * (PER - 1)) / PER, y1 = 72, ch = 104, y2 = y1 + ch + 34, base = Math.min(ui.pg * PER, MAX - PER);
    G.text('GRATIS', x0 + 2, 64, 13, '#ffffff', 'left', 900, true); if (t.oro) G.text('★ FILA ORO', ex - 2, 64, 13, '#ffd36b', 'right', 900, true);
    for (let i = 0; i < PER; i++) { const lv = base + i + 1; if (lv > MAX) break; const x = x0 + i * (cw + gap), yes = lv <= L, my = y1 + ch + 17; c.fillStyle = yes ? T.c : '#070a14'; c.fillRect(x - (i ? gap : 0), my - 4, cw + (i ? gap : 0), 8); c.fillStyle = yes ? T.c : '#2a2f55'; c.beginPath(); c.arc(x + cw / 2, my, 13, 0, 7); c.fill(); c.lineWidth = 3; c.strokeStyle = lv === L + 1 ? '#ffffff' : '#070a14'; c.stroke(); G.text(String(lv), x + cw / 2, my + 5, 13, '#ffffff', 'center', 900);
      for (const f of ['g', 'o']) { const y = f === 'g' ? y1 : y2, rr = T[f][lv], g = t[f][lv], ab = abierta(t, f, lv), big = lv % 10 === 0, se = sel.f === f && sel.L === lv, lock = !yes || f === 'o' && !t.oro; G.cutBox(x, y, cw, ch, 9); c.fillStyle = g ? '#173a35' : f === 'o' ? (big ? '#6e4c10' : '#3b2a10') : big ? T.c : '#20265a'; c.fill(); if (big && !g) { c.save(); c.clip(); c.globalAlpha = 0.28; c.fillStyle = '#ffffff'; for (let k = -1; k < 6; k++) { c.beginPath(); c.moveTo(x + k * 26, y + ch); c.lineTo(x + k * 26 + 50, y); c.lineTo(x + k * 26 + 60, y); c.lineTo(x + k * 26 + 10, y + ch); c.fill(); } c.restore(); }
        G.cutBox(x, y, cw, ch, 9); c.lineWidth = se ? 4 : ab ? 3 : 2; c.strokeStyle = se ? '#ffffff' : ab ? '#4dffb4' : '#070a14'; c.stroke(); c.save(); if (g) c.globalAlpha = 0.45; dibuja(c, rr, x + 4, y + 8, cw - 8, 58, own.st || {}); c.restore();
        G.textFit(nombre(rr), x + cw / 2, y + 82, 13, cw - 10, '#ffffff', 'center', 900); if (g) G.outlined('✓', x + cw / 2, y + 50, 34, '#4dffb4', 'center', 6); if (ab) G.text('¡COGER!', x + cw / 2, y + 98, 12, '#4dffb4', 'center', 900); else if (!g) { if (big) G.text('GORDO', x + cw / 2, y + 98, 11, f === 'o' ? '#ffd36b' : '#ffffff', 'center', 900); else if (lock && f === 'o' && !t.oro) G.text('ORO', x + cw / 2, y + 98, 11, '#ffd36b', 'center', 900); else G.text(rr.i ? tipo(rr) : '', x + cw / 2, y + 98, 11, '#aeb6e8', 'center', 800); }
        G.hit(x, y, cw, ch, () => { if (se && ab) coger([[f, lv]]); else { ui.sel = { f, L: lv }; const it = rr.i && item(rr.i[0]); if (it && it.k === 'claxon') G.Moto.arte.pita(it.v, 0.7); else root.Snd.click(); } }); } }
    const by = 322; G.button(x0, by, 50, 34, '‹', ui.pg ? 'ghost' : 'off', () => { if (ui.pg) { ui.pg--; root.Snd.click(); } }, 20); G.button(ex - 50, by, 50, 34, '›', ui.pg < pages - 1 ? 'ghost' : 'off', () => { if (ui.pg < pages - 1) { ui.pg++; root.Snd.click(); } }, 20);
    if (!t.oro) G.button(x0 + 56, by, ex - x0 - 112, 34, ui.conf ? `¿SEGURO? ${ORO} ♦` : `ABRIR FILA ORO · ${ORO} ♦`, G.save.gems >= ORO ? 'primary' : 'ghost', () => { if (G.save.gems < ORO || ui.conf) { ui.conf = 0; compraOro(); } else { ui.conf = 1; root.Snd.click(); } }, 15); else G.text(`${base + 1}–${Math.min(MAX, base + PER)} / ${MAX}`, (x0 + ex) / 2, by + 22, 13, '#c9c4ea', 'center', 800);
    if (ui.fx) fiesta(c, T);
  }
  function coger(L) { const o = []; for (const [f, l] of L) { const q = coge(f, l); if (q) o.push(...q); } if (!o.length) return; ui.fx = { at: G.clock, o }; root.Snd.fx && root.Snd.fx('cofre', 0.6); G.vib && G.vib([20, 30, 40]); }
  function todo() { const t = st(), L = []; for (let l = 1; l <= MAX; l++) for (const f of ['g', 'o']) if (abierta(t, f, l)) L.push([f, l]); coger(L); }
  function fiesta(c, T) { // lo que te acabas de llevar
    const a = Math.min(1, (G.clock - ui.fx.at) * 5), O = ui.fx.o, own = root.Motos.data().own[root.Motos.data().cur] || {}, V = O.filter(q => q.i && !q.g), g = O.reduce((s, q) => s + (q.g || 0), 0), m = O.reduce((s, q) => s + (q.m || 0), 0), cs = V.slice(0, 5); G.hit(G.X0, G.Y0, G.X1 - G.X0, G.Y1 - G.Y0, () => { ui.fx = null; });
    c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(4,5,18,.86)'; c.fillRect(G.X0, G.Y0, G.X1 - G.X0, G.Y1 - G.Y0); c.fillStyle = T.c; c.beginPath(); c.moveTo(G.X0, 96); c.lineTo(G.X1, 72); c.lineTo(G.X1, 250); c.lineTo(G.X0, 274); c.fill(); G.outlined(V.length ? '¡ES TUYO!' : '¡PREMIO!', 320, 62, 34, '#ffffff', 'center', 7);
    const w = 108, n = cs.length + (g || m ? 1 : 0); let x = 320 - n * w / 2; for (const q of cs) { const i = item(q.i); G.cutBox(x + 4, 112, w - 8, 112, 9); c.fillStyle = '#10173a'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#ffffff'; c.stroke(); G.Ropero.dibujo(c, i, x + 8, 118, w - 16, 66, own.st || {}); G.textFit(i.n, x + w / 2, 202, 14, w - 18, '#ffffff', 'center', 900); G.text(TIPO[i.s || i.k], x + w / 2, 217, 11, T.c2, 'center', 800); x += w; }
    if (g || m) { if (g) { G.gemIcon(x + 26, 150, 12); G.outlined('+' + g, x + 44, 159, 24, '#bff1ff', 'left', 5); } if (m) G.outlined('+' + G.money(m), x + w / 2, 200, 19, G.COL.GOLD, 'center', 5); } c.restore(); if (a < 0.9) return;
    if (V.length > 5) G.text(`y ${V.length - 5} más`, 320, 246, 13, '#ffffff', 'center', 900); if (V.length) G.button(180, 290, 136, 44, 'PONÉRMELO', 'green', () => { const d = root.Motos.data(), o = d.own[d.cur]; for (const q of V) { const i = item(q.i); G.Ropero.pon(o, i.s || i.k, i.v, i.s ? 1 : 0); if (d.rop.nu) delete d.rop.nu[i.id]; } ui.fx = null; root.Snd.click(); }, 16); G.button(V.length ? 324 : 252, 290, 136, 44, 'SEGUIR', 'primary', () => { ui.fx = null; root.Snd.click(); }, 16);
  }
  // en RETOS: resumen de la temporada
  function resumen(c, x, y, w, h) {
    const t = st(), T = de(t.k), L = nivel(t.x), n = pend(), p = primero(t), A = avance(t), r = T.g[p], own = root.Motos.data().own[root.Motos.data().cur] || {}; c.save(); G.cutBox(x, y, w, h, 12); c.clip(); c.fillStyle = T.f; c.fillRect(x, y, w, h); G.Ropero.fondo(c, x, y, w, h * 0.62, T.esc); c.fillStyle = 'rgba(5,6,22,.35)'; c.fillRect(x, y, w, h * 0.62); c.fillStyle = T.f; c.fillRect(x, y + h * 0.62, w, h * 0.4); c.fillStyle = T.c; c.fillRect(x, y + h * 0.62, w, 4); escaparate(c, T, r, x, x + w * 0.66, y + h * 0.59, 120); c.restore(); G.cutBox(x, y, w, h, 12); c.lineWidth = 3; c.strokeStyle = '#070a14'; c.stroke();
    G.outlined(T.n, x + 14, y + 28, 21, '#ffffff', 'left', 5); const q = quedan(); G.text(q === 1 ? 'Último día' : `Quedan ${q} días`, x + w - 14, y + 48, 12, '#ffffff', 'right', 800);
    const bx = x + w * 0.66, bw = w * 0.34 - 12; G.cutBox(bx, y + 58, bw, 96, 8); c.fillStyle = 'rgba(16,23,58,.94)'; c.fill(); c.lineWidth = 2; c.strokeStyle = n ? '#4dffb4' : T.c; c.stroke(); dibuja(c, r, bx + 3, y + 62, bw - 6, 52, own.st || {}); G.textFit(nombre(r), bx + bw / 2, y + 128, 12, bw - 8, '#ffffff', 'center', 900); G.text(n ? '¡COGER!' : `Nivel ${p}`, bx + bw / 2, y + 145, 12, n ? '#4dffb4' : T.c2, 'center', 900);
    const yb = y + h * 0.62 + 12; G.outlined(String(L), x + 14, yb + 32, 36, '#ffffff', 'left', 6); const lw = L > 9 ? 50 : 30; G.text('NIVEL', x + 18 + lw, yb + 12, 12, T.c2, 'left', 900); G.text(L >= MAX ? '¡COMPLETA!' : `${A[1]}/${A[2]} XP`, x + w - 14, yb + 12, 12, '#e9e4ff', 'right', 800); barra(c, x + 18 + lw, yb + 18, w - lw - 32, 15, A[0], T.c);
    G.button(x + 12, y + h - 50, w - 24, 42, n ? `COGER ${n} PREMIOS` : 'VER PREMIOS', n ? 'green' : 'primary', () => abre('metas'), 18);
  }
  // al acabar una carrera, si has subido de nivel (y no has ganado nada del ropero): el premio, con su botón
  function enResultado(c, a, x, y, w) {
    if (!ui.sube) return; const t = st(), T = de(t.k), L = ui.sube, r = T.g[L]; if (!r || t.g[L]) { ui.sube = 0; return; } const own = root.Motos.data().own[root.Motos.data().cur] || {}; c.save(); c.globalAlpha = a; G.cutBox(x, y, w, 40, 8); c.fillStyle = T.f; c.fill(); c.lineWidth = 2.5; c.strokeStyle = T.c; c.stroke(); dibuja(c, r, x + 4, y + 2, 58, 36, own.st || {});
    G.text(`NIVEL ${L} DE TEMPORADA`, x + 70, y + 15, 12, T.c2, 'left', 900); G.textFit(nombre(r), x + 70, y + 33, 17, w - 176, '#ffffff', 'left', 900, true); c.restore(); if (a < 0.6) return; G.button(x + w - 100, y + 3, 94, 34, 'COGER', 'green', () => { coge('g', L); ui.sube = 0; if (r.i) { const i = item(r.i[0]), d = root.Motos.data(); G.Ropero.pon(d.own[d.cur], i.s || i.k, i.v, i.s ? 1 : 0); } root.Snd.fx && root.Snd.fx('cofre', 0.6); }, 13);
  }
  function abre(back) { ui.pg = -1; ui.fx = null; ui.conf = 0; ui.back = back || G.mode; G.mode = 'pase'; root.Snd && root.Snd.click(); }
  // aviso en el inicio: temporada nueva, o premios que te debíamos
  function aviso() {
    const d = D(), t = d && d.temp && st(); if (!t || !t.av || G.mode !== 'home' || G.ui.some(u => !u.x && !u.y && u.w >= W && u.h >= H)) return; const c = G.ctx, T = de(t.k), v = t.av.v; G.hit(G.X0, G.Y0, G.X1 - G.X0, G.Y1 - G.Y0, () => {}); c.fillStyle = 'rgba(4,5,18,.8)'; c.fillRect(G.X0, G.Y0, G.X1 - G.X0, G.Y1 - G.Y0);
    c.save(); G.cutBox(90, 40, 460, 280, 16); c.clip(); c.fillStyle = T.f; c.fillRect(90, 40, 460, 280); G.Ropero.fondo(c, 90, 40, 460, 180, T.esc); c.fillStyle = 'rgba(5,6,22,.3)'; c.fillRect(90, 40, 460, 180); escaparate(c, T, T.g[30], 310, 545, 208, 118); c.fillStyle = T.c; c.fillRect(90, 216, 460, 5); c.restore(); G.cutBox(90, 40, 460, 280, 16); c.lineWidth = 4; c.strokeStyle = '#ffffff'; c.stroke();
    G.text(v ? 'PREMIOS QUE TE FALTABAN' : 'TEMPORADA NUEVA', 108, 74, 14, T.c2, 'left', 900); G.outlined(T.n, 106, 106, 28, '#ffffff', 'left', 6); if (t.av.n) G.textFit(v ? `Lo que ya habías cobrado trae ${t.av.n} cosas nuevas. Están en tu ropero.` : `Te hemos guardado ${t.av.n} premios que no recogiste.`, 320, 246, 14, 430, '#ffffff', 'center', 800); else G.text('30 premios nuevos. Los de antes volverán.', 320, 246, 14, '#ffffff', 'center', 800);
    const fin = f => () => { delete t.av; root.Save.write(); root.Snd.click(); f && f(); }; G.button(110, 264, 204, 44, 'VER PREMIOS', 'primary', fin(() => abre('home')), 17); G.button(326, 264, 204, 44, 'VALE', 'ghost', fin(), 17);
  }
  G.Temp = { on, TEMP, MAX, K, need, nivel, idx, quedan, de, st, lvl, xp, corre, pend, coge, coger, todo, limpia, item, compraOro, resumen, enResultado, abre, aviso, ui, ORO, dia, INI, DIAS };
  if (!on) return; const S = G.screens; S.pase = pantalla; const h0 = S.home; S.home = function () { const r = h0.apply(this, arguments); aviso(); return r; };
})(typeof window !== 'undefined' ? window : globalThis);
