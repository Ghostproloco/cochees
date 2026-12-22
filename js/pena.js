// v2.0 · CON AMIGOS: amigos por código, tu peña de verdad (hasta 8), la meta de la semana, el evento del finde, bloquear y denunciar.
// Sin chat: solo seis gestos fijos. Los premios son solo de estética y nadie pierde nada por no entrar. Interruptor: ?pena=0
// Lo lleva el servidor (rr-pena.js). Si contesta que no lo conoce (404), se dice y no se insiste.
(function (root) {
  'use strict';
  const G = root.G, Snd = root.Snd, S = G.screens, Q = (root.location && root.location.search) || '', on = G.SOLO_MOTOS && !/[?&]pena=0\b/.test(Q), W = 640, H = 360, INK = '#070a14', TR = s => G.L ? G.L(s) : s;
  const M = () => root.Motos, N = () => G.Net, go = m => { G.mode = m; Snd.click(); };
  const GES = ['¡Buenas!', '¡Vaya vuelta!', 'Otra más', '¡Casi!', '¿Un pique?', '¡Gracias!'], REGLA = ['Vuelta al barrio', 'Ruta del canal', 'Subida a la sierra', 'Acaba sin caerte'], TRAZ = ['cr_barrio', 'cr_canal', 'cr_sierra'];
  const D = { d: null, at: 0, err: '', viejo: 0, busy: 0, am: null, amAt: 0, amBusy: 0, bl: null, verBl: 0, fi: null, pag: 0, a: 0, b: 0, col: 0, ges: 0, inv: '', si: '' };
  // un solo reloj, igual que el del servidor: la semana empieza el lunes a las 06:00 UTC y el finde, el viernes a las 06:00
  const reloj = ms => { const k = Math.floor((ms - 6 * 36e5) / 864e5) + 3, w = Math.floor(k / 7); return { w, D: k, ab: k - w * 7 >= 4, regla: w % 4, fin: (w * 7 + 4) * 864e5 + 6 * 36e5 }; };
  // apodos y nombres de peña: se encogen si no caben, pero no se traducen
  const MED = new Map();
  function nombre(s, x, y, size, mx, col, al, it) { // primero más pequeño, luego más estrecho y, si aún no cabe, con «…»
    const c = G.ctx, k = s + '|' + size + '|' + (mx | 0) + (it ? 'i' : ''); let q = MED.get(k); if (!q) { const an = (t, z) => { c.font = `${it ? 'italic ' : ''}900 ${z}px ${G.FONT}`; return c.measureText(t).width; }; let t = s, z = size, w = an(t, z); if (w > mx) { z = Math.max(12, size * mx / w); w = an(t, z); } while (w > mx / 0.72 && t.length > 2) { t = [...t.replace(/…$/, '')].slice(0, -1).join('') + '…'; w = an(t, z); } q = { t, z, e: Math.min(1, mx / w) }; if (MED.size > 300) MED.clear(); if (!root.document.fonts || root.document.fonts.status !== 'loading') MED.set(k, q); }
    if (q.e > 0.995) { G.crudo(q.t, x, y, q.z, col, al || 'left', 900, it); return; } c.save(); c.translate(x, 0); c.scale(q.e, 1); G.crudo(q.t, 0, y, q.z, col, al || 'left', 900, it); c.restore();
  }
  const queda = ms => { const h = Math.max(1, Math.ceil((ms - Date.now()) / 36e5)); return h > 47 ? TR(`Quedan ${Math.round(h / 24)} días`) : TR(`Quedan ${h} h`); };

  // ---------- hablar con el servidor ----------
  // cada petición lleva su número: si mientras tanto has hecho algo (o ha entrado otra cuenta), lo que llegue es viejo y se pide otra vez
  let vez = 0; function vacia() { vez++; Object.assign(D, { d: null, at: 0, am: null, amAt: 0, bl: null, fi: null, verBl: 0, pag: 0, err: '', viejo: 0, ini: 0, si: '' }); }
  async function carga(f) {
    if (D.busy) { if (f) D.otra = 1; return D.busy; } if (D.viejo || (!f && Date.now() - D.at < 20000)) return; D.at = Date.now();
    D.busy = (async () => { do { D.otra = 0; const v = vez; try { const d = await N().api('/rr/pena'); if (v !== vez) { D.otra = 1; continue; } D.d = d && typeof d === 'object' && Array.isArray(d.gente) ? d : null; D.dia = reloj(Date.now()).D; D.err = ''; if (D.d) premia(D.d); } catch (e) { if (e.status === 404) D.viejo = 1; D.err = e.message; } } while (D.otra && N().signed()); D.busy = 0; })(); return D.busy;
  }
  async function amigos(f) {
    if (D.amBusy) { if (f) D.amOtra = 1; return D.amBusy; } if (D.viejo || (!f && Date.now() - D.amAt < 20000)) return; D.amAt = Date.now();
    D.amBusy = (async () => { do { D.amOtra = 0; const v = vez; try { const [r, b] = await Promise.all([N().api('/rr/friends'), N().api('/rr/blocks')]), q = (p, k) => ({ code: String(p.code || ''), name: String(p.name || 'Piloto').slice(0, 16), k }); if (v !== vez) { D.amOtra = 1; continue; } D.am = (r.fans || []).map(p => q(p, 'pide')).concat((r.mine || []).map(p => q(p, p.mutuo ? 'si' : 'espera'))); D.bl = b.list || []; D.err = ''; } catch (e) { if (e.status === 404) D.viejo = 1; D.err = e.message; } } while (D.amOtra && N().signed()); D.amBusy = 0; })(); return D.amBusy;
  }
  let cola = Promise.resolve();
  function hace(ruta, body, bien) { // una cosa detrás de otra, sin perder ninguna; al acabar se vuelve a pedir todo
    D.hace = (D.hace | 0) + 1; const u = N().N.uid; cola = cola.then(async () => { let r = null; try { if (N().signed() && N().N.uid === u) { r = await N().api(ruta, body); vez++; if (bien) G.toast(typeof bien === 'function' ? bien(r) : bien, G.COL.GREEN); } } catch (e) { G.toast(e.message, G.COL.RED); } if (/block|friend|sacar/.test(ruta)) G.Moto.topFuera(); if (/pena\/|club\/leave/.test(ruta)) N().refresh(true); await Promise.all([carga(1), amigos(1)]); D.hace--; return r; }); return cola;
  }
  // antes de nada: con cuenta, con el online en marcha y con un apodo elegido (nunca el nombre de la cuenta sin preguntar)
  function listo(c) {
    if (N().gate(c, W, H)) return false; const O = G.Online.O;
    if (!(G.save.online && G.save.online.apodo)) { caja(120, 96, 400, 190); G.outlined('¿CÓMO TE LLAMAMOS?', W / 2, 140, 28, '#ffc61a', 'center', 6); G.wrap('Elige un apodo. Es lo que verán los demás: no pongas tu nombre real.', W / 2, 172, 340, 17, '#ffffff', 22, 'center', 700); G.button(200, 220, 240, 52, 'PONER APODO', 'primary', apodo, 24); return false; }
    if (O.st !== 'ok' && !O.busy && Date.now() - (D.ini || 0) > 8000) { D.ini = Date.now(); G.Online.init(); }
    if (D.viejo) { G.wrap('El servidor se está actualizando. Vuelve en un rato.', W / 2, 180, 420, 20, '#ffffff', 26, 'center', 800); return false; }
    if (O.st !== 'ok') { G.text('Conectando' + '.'.repeat(1 + ((G.clock * 3) | 0) % 3), W / 2, 190, 20, '#ffffff', 'center', 900); return false; }
    return true;
  }
  const mio = () => (N().N.me && N().N.me.name) || N().name();
  function apodo() {
    const pide = t => G.ask(TR(t), (G.save.online && G.save.online.apodo) || (N().N.me && N().N.me.name) || '', v => { if (v === null) return; const n = G.Apodos.limpio(v); if (n.length < 2 || !G.Apodos.ok(n)) { pide('Ese apodo no vale: prueba otro'); return; }
      const o = G.save.online = G.save.online || {}; o.apodo = n; root.Save.write(); if (G.Online.O.st !== 'ok') { G.Online.init(); return; } G.Online.publish(true).then(ok => ok && N().refresh(true)).then(me => { if (me) G.toast(TR('Te ven como:') + ' ' + me.name, G.COL.GREEN); else G.toast('Sin conexión: tu apodo cambiará al volver', G.COL.RED); vez++; carga(1); }); }, 16); pide('Tu apodo (no tu nombre real)');
  }
  const codigo = () => String((N().N.me && N().N.me.code) || (G.Online && G.Online.O.code) || '');
  const enlace = () => G.Share.SITE + '#amigo=' + codigo();
  // el botón se toca al bajar el dedo; la hoja de compartir solo se abre al soltarlo
  const comparte = () => { Snd.click(); G.hold = v => { if (!v) G.Share.shareText(TR('Añádeme en Zona Azul. Mi código:') + ' ' + codigo(), enlace()); }; };
  const suma = code => hace('/rr/friend', { code }, r => r && r.mutuo ? '¡Ya sois amigos!' : 'Petición enviada: falta que acepte');
  const pon = () => G.ask(TR('El código de tu amigo (6 letras)'), '', v => { if (v === null) return; const c = v.trim().toUpperCase(); if (!/^[A-Z0-9]{6}$/.test(c)) { G.toast('Son 6 letras o números', G.COL.RED); return; } suma(c); }, 6);

  // ---------- premios: solo estética ----------
  function limpia(m) { const p = m.pen; if (p === undefined) return; if (!p || typeof p !== 'object' || Array.isArray(p)) { delete m.pen; return; } const n = v => { v = Math.floor(Number(v)); return v > 0 ? Math.min(999, v) : 0; }; m.pen = { v: n(p.v), f: n(p.f) }; }
  function premia(d) { const m = M().data(); if (!m) return; const p = m.pen = m.pen || { v: 0, f: 0 }, v = Math.max(p.v | 0, Math.min(999, d.sem | 0)), f = Math.max(p.f | 0, Math.min(999, d.findes | 0)); if (v === p.v && f === p.f) return; p.v = v; p.f = f; const n = G.Ropero.revisa(); root.Save.write(); for (const i of n) G.toast('🎁 ' + TR('Premio para tu ropero:') + ' ' + TR(i.n), G.K.yellow); }

  // ---------- tus vueltas: suman a la peña y al finde ----------
  function cumple(track, f) { const R = reloj(Date.now()); if (!R.ab) return false; if (R.regla < 3) return track === TRAZ[R.regla]; for (let i = 3; i < f.length; i += 4) if (f[i]) return false; return true; }
  // una vuelta que no es récord: se manda en silencio solo si sirve para algo
  function vuelta(T, t, f) { if (!on || D.viejo || !N() || !N().signed() || N().N.st !== 'ok') return; const y = D.d && D.d.yo, en = (D.d ? !!D.d.pena : /^p/.test((N().N.me && N().N.me.club) || '')) && !(y && y.dn >= 5 && D.dia === reloj(Date.now()).D); if (en || cumple(T.id, f)) G.Moto.sube(T, t, f); }
  function sumada(p, luego) { if (!on || !p) return; if (luego) { setTimeout(() => sumada(p), luego); return; } D.at = 0; if (p.mas) G.toast(TR(`+${p.mas} para tu peña`) + ' · ' + Math.min(p.suma, p.meta) + '/' + p.meta, '#4fd2ff'); else if (p.finde) G.toast('Vuelta apuntada para el finde', '#4fd2ff'); if (p.hecha || p.finde) carga(1); }

  // ---------- ficha de una persona: encima de cualquier pantalla ----------
  const ficha = p => { D.fi = Object.assign({}, p); D.si = ''; D.den = 0; D.toca = G.clock; Snd.click(); amigos(1); };
  const deno = why => { const p = D.fi; D.den = 0; hace('/rr/report', { code: p.code, reason: why }, 'Denuncia enviada. Gracias.'); D.fi = null; };
  function capa() {
    const p = D.fi, c = G.ctx; if (!p) return; const cierra = () => { D.fi = null; Snd.click(); }; if (G.mode !== p.m) { if (p.m) { D.fi = null; return; } p.m = G.mode; }
    c.fillStyle = 'rgba(5,7,20,.72)'; c.fillRect(G.X0, G.Y0, G.X1 - G.X0, G.Y1 - G.Y0); G.hit(G.X0, G.Y0, G.X1 - G.X0, G.Y1 - G.Y0, cierra); G.panel(130, 50, 380, 264, 0.98); G.hit(130, 50, 380, 264, () => {});
    nombre(p.name, 150, 88, 30, 260, '#ffffff', 'left', true); G.text(p.code, 150, 110, 15, '#9fd8ff', 'left', 900); G.button(452, 60, 46, 44, ' ', 'ghost', cierra, 26); c.lineCap = 'round'; c.lineWidth = 4.5; c.strokeStyle = '#ffffff'; c.beginPath(); c.moveTo(468, 75); c.lineTo(482, 89); c.moveTo(482, 75); c.lineTo(468, 89); c.stroke(); const ya = G.clock - D.toca > 0.45; /* un doble toque no llega a los botones que acaban de salir */
    const a = (D.am || []).find(q => q.code === p.code), k = a ? a.k : '', B = (i, t, st, fn, w) => G.button(150 + (i % 2) * 174, 124 + (i >> 1) * 58, w || 166, 48, t, t === TR('¿SEGURO?') && !ya ? 'off' : st, () => { if (ya) fn(); }, 17), seguro = (id, t, fn) => D.si === id ? [TR('¿SEGURO?'), 'primary', () => { fn(); D.fi = null; }] : [t, 'ghost', () => { D.si = id; D.toca = G.clock; Snd.click(); }];
    if (p.yo) { B(0, 'CAMBIAR APODO', 'blue', () => { D.fi = null; apodo(); }); B(1, ...seguro('sal', 'SALIR DE LA PEÑA', () => hace('/rr/club/leave', {}, 'Has salido de la peña'))); G.wrap('Lo que sumaste esta semana se queda en la peña.', 150, 206, 340, 15, G.K.mute, 19, 'left', 700); return; }
    if (D.den) { B(0, 'SU APODO', 'blue', () => deno('nombre')); B(1, 'SU VINILO', 'blue', () => deno('vinilo')); B(2, 'HACE TRAMPAS', 'blue', () => deno('trampas')); B(3, 'VOLVER', 'ghost', () => { D.den = 0; Snd.click(); }); G.wrap('Solo se manda el motivo. La otra persona no lo sabrá.', 150, 256, 340, 15, G.K.mute, 19, 'left', 700); return; }
    if (k === 'si' || k === 'espera') B(0, ...seguro('quita', 'QUITAR AMIGO', () => hace('/rr/friend', { code: p.code, on: false }, 'Quitado'))); else B(0, k === 'pide' ? 'ACEPTAR' : 'AÑADIR', 'green', () => { D.fi = null; suma(p.code); });
    B(1, ...seguro('blo', 'BLOQUEAR', () => hace('/rr/block', { code: p.code }, 'Bloqueado: no os veréis'))); B(2, 'DENUNCIAR', 'ghost', () => { D.den = 1; D.toca = G.clock; Snd.click(); }); if (p.saca) B(3, ...seguro('saca', 'ECHAR DE LA PEÑA', () => hace('/rr/pena/sacar', { code: p.code }, 'Ya no está en la peña')));
    const av = { quita: 'Dejaréis de ser amigos.', blo: 'No os veréis en ningún sitio y dejaréis de ser amigos.', saca: 'Tampoco seréis amigos: así no puede volver a entrar.' }[D.si]; if (av) G.wrap(av, 150, 256, 340, 15, '#ffc61a', 19, 'left', 800);
  }

  // ---------- PANTALLA: tu peña ----------
  const barra = (x, y, w, h, k, col) => { const c = G.ctx; G.slant(x, y, w, h, 6); c.fillStyle = '#0b1026'; c.fill(); c.save(); c.clip(); c.fillStyle = col; c.fillRect(x - 4, y, (w + 8) * Math.max(0, Math.min(1, k)), h); c.restore(); G.slant(x, y, w, h, 6); c.lineWidth = 2.6; c.strokeStyle = INK; c.stroke(); };
  const caja = (x, y, w, h) => G.plate(x, y, w, h, { f: '#18214a', d: '#10173a', o: INK }, { sk: 0, sh: 4, lw: 3 });
  const inicial = (n, x, y, r, col) => { const c = G.ctx; c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = col; c.fill(); c.lineWidth = 2.6; c.strokeStyle = INK; c.stroke(); G.crudo([...n][0].toUpperCase(), x, y + r * 0.42, r * 1.2, INK, 'center', 900, true); };
  const corre = i => { const X = M(); Snd.click(); X.start('crono', { tr: i }); };
  function finde(x, y, w, h) {
    const R = reloj(Date.now()), f = (D.d && D.d.finde) || {}, n = Math.min(3, f.f | 0); caja(x, y, w, h);
    G.textFit('EVENTO DEL FINDE', x + 14, y + 20, 14, w - 28, '#ffc61a', 'left', 900); G.textFit(REGLA[R.regla], x + 14, y + 43, 20, w - 132, '#ffffff', 'left', 900, true);
    if (R.ab) { for (let i = 0; i < 3; i++) { const c = G.ctx; c.beginPath(); c.arc(x + 24 + i * 22, y + 59, 7.5, 0, 7); c.fillStyle = i < n ? '#33dd86' : '#0b1026'; c.fill(); c.lineWidth = 2.4; c.strokeStyle = i < n ? INK : '#4a5a90'; c.stroke(); } G.text(n + '/3', x + 88, y + 64, 15, '#ffffff', 'left', 900); G.button(x + w - 108, y + 14, 96, 46, 'CORRER', 'primary', () => corre(R.regla < 3 ? R.regla : 0), 19); }
    else { G.textFit('3 vueltas y es tuya una pintura', x + 14, y + 63, 14, w - 128, G.K.mute, 'left', 700); G.textFit('EL VIERNES', x + w - 14, y + 40, 17, 96, '#9fd8ff', 'right', 900); }
  }
  S.penaOn = () => {
    const c = G.ctx; G.bg('casco'); G.header('CON AMIGOS', () => go('pena')); if (!listo(c)) { capa(); return; } carga(); amigos(); const d = D.d;
    const pi = (D.am || []).filter(a => a.k === 'pide').length, bx = Math.min(G.hdrEnd + 6, G.mbLeft - 150); G.button(bx, 4, 138, 36, TR('AMIGOS') + (pi ? ' (' + pi + ')' : ''), pi ? 'primary' : 'blue', () => go('penaAmigos'), 17);
    if (!d) { G.text(D.err || 'Cargando…', W / 2, 190, 18, '#ffffff', 'center', 800); capa(); return; }
    if (d.pena) con(c, d); else sin(c, d); capa();
  };
  function con(c, d) {
    const P = d.pena, k = d.meta ? d.suma / d.meta : 0; caja(14, 54, 300, 296); G.slant(14, 54, 300, 40, 0); c.fillStyle = P.col; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); nombre(P.name, 26, 83, 24, 226, INK, 'left', true); G.text(d.gente.length + '/' + P.max, 304, 82, 18, INK, 'right', 900);
    for (let i = 0; i < 8; i++) { const g = d.gente[i], x = 20 + (i % 2) * 146, y = 100 + (i >> 1) * 62; if (!g) { if (i > d.gente.length) continue; G.button(x, y, 140, 54, '+ INVITAR', 'ghost', () => go('penaAmigos'), 17); continue; }
      G.plate(x, y, 140, 54, { f: g.yo ? '#28407e' : '#222d5a', d: '#141b3c', o: INK }, { sk: 5, sh: 3, lw: 2.8 }); inicial(g.name, x + 24, y + 27, 16, g.jefe ? '#ffc61a' : '#9fd8ff'); nombre(g.name, x + 46, y + 24, 16, 88, '#ffffff'); G.text(g.n + (g.n === 1 ? ' punto' : ' puntos'), x + 46, y + 43, 14, g.n >= 3 ? '#33dd86' : G.K.mute, 'left', 800);
      G.hit(x, y, 140, 54, () => ficha({ code: g.code, name: g.name, yo: g.yo, saca: P.soy && !g.yo })); }
    caja(326, 54, 300, 84); G.textFit(d.hecha ? '¡META HECHA!' : 'META DE LA SEMANA', 340, 75, 16, 190, d.hecha ? '#33dd86' : '#ffc61a', 'left', 900); G.outlined(Math.min(d.suma, 999) + '/' + d.meta, 614, 80, 26, '#ffffff', 'right', 5); barra(342, 86, 270, 16, k, d.hecha ? '#33dd86' : '#1f8bff');
    G.textFit(d.hecha ? 'Con 3 puntos o más te llevas premio' : 'Cada contrarreloj suma', 340, 126, 14, 180, '#ffffff', 'left', 700); G.textFit(queda(d.fin), 614, 126, 14, 88, G.K.mute, 'right', 800); finde(326, 146, 300, 72);
    const u = d.gestos[0]; caja(326, 226, 300, 26); if (u && GES[u.g]) { nombre(u.name, 338, 245, 15, 110, '#9fd8ff'); G.textFit(GES[u.g], 614, 245, 15, 150, '#ffffff', 'right', 900); } else G.textFit('Aún nadie ha saludado', 338, 245, 15, 270, G.K.mute, 'left', 700);
    const lib = Date.now() - D.ges > 5000; GES.forEach((t, i) => G.button(326 + (i % 3) * 101, 260 + (i > 2 ? 1 : 0) * 47, 98, 42, t, lib ? 'ghost' : 'off', () => { if (!lib) return; D.ges = Date.now(); hace('/rr/club/msg', { g: i }); }, 15));
  }
  function rueda(x, y, w, L, k) { const v = D[k], n = L.length, m = q => { D[k] = (v + q + n) % n; Snd.click(); }; G.button(x, y, 46, 44, '‹', 'blue', () => m(-1), 26); G.button(x + w - 46, y, 46, 44, '›', 'blue', () => m(1), 26); G.plate(x + 50, y, w - 100, 44, G.STY.dark, { sk: 0, sh: 3, lw: 3 }); nombre(L[v], x + w / 2, y + 30, 21, w - 112, '#ffffff', 'center', true); }
  function sin(c, d) {
    const L = d.nombres || [[''], ['']], C = d.cols || ['#1f8bff']; D.a %= L[0].length; D.b %= L[1].length; D.col %= C.length;
    caja(14, 54, 300, 296); G.outlined('CREA TU PEÑA', 28, 84, 24, '#ffc61a', 'left', 5); rueda(24, 96, 280, L[0], 'a'); rueda(24, 148, 280, L[1], 'b');
    C.forEach((q, i) => { const x = 40 + i * 35.4, s = i === D.col; c.beginPath(); c.arc(x, 220, s ? 15 : 11, 0, 7); c.fillStyle = q; c.fill(); c.lineWidth = s ? 4 : 2.4; c.strokeStyle = s ? '#ffffff' : INK; c.stroke(); G.hit(x - 17.7, 200, 35.4, 42, () => { D.col = i; Snd.click(); }); });
    G.wrap('Hasta 8 amigos. Una meta juntos cada semana.', 28, 258, 272, 15, '#ffffff', 19, 'left', 700); G.button(24, 290, 280, 50, 'CREAR', 'primary', () => hace('/rr/pena/crear', { a: D.a, b: D.b, col: D.col }, '¡Peña creada! Invita a tus amigos'), 26);
    const A = d.abiertas; caja(326, 54, 300, 214); if (A.length) { G.textFit('PEÑAS DE TUS AMIGOS', 340, 76, 16, 270, '#ffc61a', 'left', 900); A.slice(0, 3).forEach((p, i) => { const y = 88 + i * 58; G.plate(336, y, 280, 50, { f: '#222d5a', d: '#141b3c', o: INK }, { sk: 5, sh: 3, lw: 2.8 }); c.fillStyle = p.col; c.fillRect(342, y + 4, 8, 42); nombre(p.name, 360, y + 23, 17, 154, '#ffffff'); G.text(p.n + '/8', 360, y + 42, 14, '#9fd8ff', 'left', 900); nombre(p.de, 388, y + 42, 14, 124, G.K.mute); G.button(520, y + 3, 90, 44, 'ME APUNTO', 'green', () => hace('/rr/pena/entrar', { code: p.code }, '¡Ya estás dentro!'), 17); }); }
    else { G.outlined('¿TUS AMIGOS TIENEN PEÑA?', 476, 100, 19, '#ffffff', 'center', 5); G.wrap('Añádelos y aparecerá aquí para entrar.', 476, 134, 250, 17, '#ffffff', 22, 'center', 700); G.button(356, 194, 240, 56, 'AÑADIR AMIGOS', 'primary', () => go('penaAmigos'), 22); }
    finde(326, 278, 300, 72);
  }

  // ---------- PANTALLA: amigos ----------
  S.penaAmigos = () => {
    const c = G.ctx; G.bg('casco'); G.header('AMIGOS', () => go('penaOn')); if (!listo(c)) { capa(); return; } amigos();
    caja(14, 54, 250, 296); G.text('TU CÓDIGO', 28, 78, 15, '#ffc61a', 'left', 900); G.outlined(codigo(), 139, 122, 42, '#ffffff', 'center', 8); G.button(24, 136, 230, 48, 'COMPARTIR', 'primary', comparte, 22); G.button(24, 192, 230, 48, 'PONER UN CÓDIGO', 'blue', pon, 20);
    G.textFit('Te ven como:', 28, 266, 14, 222, G.K.mute, 'left', 700); nombre(mio(), 28, 289, 22, 222, '#ffffff', 'left', true); G.button(24, 300, 230, 42, 'CAMBIAR APODO', 'ghost', apodo, 17);
    const nb = (D.bl || []).length, L = D.verBl ? (D.bl || []).map(b => ({ code: b.code, name: b.name, k: 'blo' })) : D.am; caja(276, 54, 350, 296); G.textFit(D.verBl ? 'BLOQUEADOS' : 'TUS AMIGOS', 290, 78, 17, 170, '#ffc61a', 'left', 900); if (nb || D.verBl) G.button(476, 60, 142, 32, D.verBl ? 'VOLVER' : `Bloqueados (${nb})`, 'ghost', () => { D.verBl = D.verBl ? 0 : 1; D.pag = 0; Snd.click(); }, 14);
    if (!L) { G.text(D.err || 'Cargando…', 451, 200, 17, '#ffffff', 'center', 800); capa(); return; } if (!L.length) { G.wrap(D.verBl ? 'No has bloqueado a nadie.' : 'Pásale tu código a un amigo o pon aquí el suyo. Con los dos, ya podéis hacer peña.', 451, 180, 300, 18, '#ffffff', 24, 'center', 700); capa(); return; }
    const pg = Math.ceil(L.length / 4); D.pag = Math.min(D.pag, pg - 1); const nv = pg > 1;
    L.slice(D.pag * 4, D.pag * 4 + 4).forEach((p, i) => { const y = 100 + i * 51; G.plate(286, y, 330, 45, { f: p.k === 'pide' ? '#3a3a1c' : '#222d5a', d: '#141b3c', o: INK }, { sk: 5, sh: 3, lw: 2.8 }); inicial(p.name, 310, y + 22, 14, p.k === 'pide' ? '#ffc61a' : '#9fd8ff'); const t = { pide: 'Quiere ser tu amigo', espera: 'Falta que acepte', si: '', blo: '' }[p.k];
      nombre(p.name, 332, y + (t ? 20 : 29), 18, p.k === 'si' ? 240 : p.k === 'blo' ? 138 : 160, '#ffffff'); if (t) G.textFit(t, 332, y + 38, 14, 162, G.K.mute, 'left', 700); if (p.k !== 'blo') G.hit(286, y, 330, 45, () => ficha({ code: p.code, name: p.name }));
      if (p.k === 'pide') { G.button(500, y + 1, 52, 42, 'SÍ', 'green', () => suma(p.code), 18); G.button(556, y + 1, 54, 42, 'NO', 'ghost', () => hace('/rr/friend', { code: p.code, on: false }), 18); } else if (p.k === 'blo') G.button(478, y + 1, 132, 42, 'DESBLOQUEAR', 'ghost', () => hace('/rr/block', { code: p.code, on: false }, 'Desbloqueado'), 15); else { c.lineCap = c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = '#9fd8ff'; c.beginPath(); c.moveTo(594, y + 14); c.lineTo(602, y + 22); c.lineTo(594, y + 30); c.stroke(); } });
    if (nv) { G.button(286, 306, 60, 38, '‹', D.pag ? 'blue' : 'off', () => { if (D.pag) D.pag--; }, 22); G.button(556, 306, 60, 38, '›', D.pag < pg - 1 ? 'blue' : 'off', () => { if (D.pag < pg - 1) D.pag++; }, 22); G.text(D.pag + 1 + ' / ' + pg, 451, 331, 16, '#ffffff', 'center', 900); } capa();
  };

  // ---------- enlace de amigo: #amigo=ABC123 ----------
  // se guarda 7 días: quien aún no tiene cuenta puede crearla con calma y la ficha le sale después
  const guarda = c => { try { if (c) localStorage.setItem('za.amigo', JSON.stringify({ c, t: Date.now() })); else localStorage.removeItem('za.amigo'); } catch (e) { /* sin sitio */ } };
  function hash() { const m = /^#amigo=([A-Z0-9]{6})$/i.exec(root.location.hash || ''); if (m) { D.inv = m[1].toUpperCase(); D.invV = 0; guarda(D.inv); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* da igual */ } } else if (!D.inv) try { const g = JSON.parse(localStorage.getItem('za.amigo') || 'null'); if (g && /^[A-Z0-9]{6}$/.test(g.c) && Date.now() - g.t < 7 * 864e5) D.inv = g.c; } catch (e) { /* nada */ } }
  function mira() { // lo llama main en cada fotograma
    if (!on || !D.inv || D.invP || (G.Pique && G.Pique.D.abierto) || (G.mode !== 'home' && G.mode !== 'penaAmigos')) return; const si = N().signed() && N().N.st === 'ok' && G.save.online && G.save.online.apodo;
    if (G.mode === 'home') { if (!si && D.invV) return; D.invV = 1; G.mode = 'penaAmigos'; return; } if (!si || G.Online.O.st !== 'ok' || D.fi) return; // sin cuenta se enseña una vez; con ella, la ficha
    const code = D.inv, acaba = () => { D.inv = ''; guarda(''); }; if (code === codigo()) { acaba(); return; } D.invP = 1;
    N().api('/rr/search?q=' + code).then(r => { D.invP = 0; const p = (r.list || []).find(q => q.code === code || q.id === code) || (r.list || [])[0]; acaba(); if (p) ficha({ code, name: String(p.name).slice(0, 16) }); else G.toast('Ese jugador no existe', G.COL.RED); }, e => { D.invP = 0; if (e.status >= 400 && e.status < 500) acaba(); else D.inv = ''; /* sin red: se guarda para la próxima visita */ G.toast(e.message, G.COL.RED); });
  }
  if (on) { // la puerta: un botón en MI PEÑA
    const p0 = S.pena; S.pena = function () { const r = p0.apply(this, arguments); if (G.mode !== 'pena') return r; const pi = N().N.st === 'ok' && (D.am || []).some(a => a.k === 'pide'); G.button(Math.min(G.hdrEnd + 6, G.mbLeft - 150), 4, 138, 36, 'CON AMIGOS', pi ? 'primary' : 'blue', () => go('penaOn'), 17); return r; };
    root.addEventListener('hashchange', hash); hash();
  }
  G.Pena = { vacia, apodo, on, D, reloj, cumple, vuelta, sumada, limpia, premia, ficha, capa, mira, carga, amigos, nombre };
})(window);
