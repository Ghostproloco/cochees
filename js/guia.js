// v0.39: PRIMER MINUTO. Al entrar por primera vez sale una bienvenida que te lleva directo a la primera carrera (con Nils,
// a cámara lenta). Después, una GUÍA de 6 objetivos con premio (mejora, liga, estilo, libre, segundo coche) y, al acabarla,
// la tarjeta «PRÓXIMO OBJETIVO» del menú te sugiere siempre qué hacer (premios pendientes, siguiente rival, el coche que persigues…).
(function (root) {
  'use strict';
  const G = root.G, S = G.screens, W = 640;
  const st = () => { const g = G.save.guia = G.save.guia || { got: {}, intro: 0 }; if (!g.got || typeof g.got !== 'object') g.got = {}; return g; }; // v0.90: sin «got» no se rompe
  const mine = () => Object.keys(G.save.cars).filter(k => !G.save.cars[k].cliente);
  // v0.83: «mejora» cuenta también las piezas (van en up.parts y owned 'pieza:…'; antes no se completaba nunca)
  const PASOS = [
    { id: 'carrera', t: 'Tu primera carrera', d: 'Nils te enseña a salir y a cambiar', ok: () => !!G.save.tut.race, go: () => G.tutorialRace(), g: 5 },
    { id: 'mejora', t: 'Mejora tu coche', d: 'TALLER › PIEZAS: compra una pieza', ok: () => mine().some(id => { const o = G.save.cars[id], u = o.up || {}; return Object.keys(u).some(k => k !== 'mec' && +u[k] > 0) || Object.values(u.parts || {}).some(v => +v > 0) || Object.keys(o.owned || {}).some(k => k.startsWith('pieza:')); }), go: () => { G.backTo = 'home'; G.mode = 'garage'; }, g: 10 },
    { id: 'liga', t: 'Gana en la LIGA', d: 'Vence al primer rival de la liga', ok: () => G.save.career >= 1, go: () => { G.mode = 'career'; }, g: 15, m: 5000 },
    { id: 'estilo', t: 'Dale tu estilo', d: 'Cambia el color, las llantas o el neón', ok: () => !!st().estilo, go: () => { G.customTab = 'pintura'; G.mode = 'custom'; }, g: 10 },
    { id: 'libre', t: 'Sal a la carretera', d: 'Recorre 1 km en LIBRE', ok: () => (G.save.free.km || 0) >= 1, go: () => { G.mode = 'libreMenu'; }, g: 10 },
    { id: 'coche', t: 'Tu segundo coche', d: 'Cómprate otro en COCHES', ok: () => mine().length >= 2, go: () => { G.mode = 'dealer'; }, g: 25 },
  ];
  // v0.90: SOLO MOTOS. Otra guía con sus propios objetivos (ids m_…: quien ya hizo la de coches empieza esta de cero)
  const MD = () => root.Motos.data(), MG = m => () => { G.mode = m; };
  const PASOS_M = [
    { id: 'm_arr', t: 'Tu primer arrancón', d: 'ARRANCÓN: gana a Lolo', ok: () => MD().liga >= 1, go: () => { root.Motos.giveStarter(); root.Motos.start('arr', { rival: 0, vs: 1 }); }, g: 5 },
    // v0.99: primeros 5 minutos del plan maestro: arrancón → tu estilo (Paco regala el primero) → caballito → ciudad; después lo de siempre
    { id: 'm_estilo', t: 'Hazla tuya', d: 'ROPERO: Paco te regala el primero', ok: () => Object.values(MD().own).some(o => o.st && Object.keys(o.st).some(k => k !== 'vins' && o.st[k])), go: () => { const T = S.motoTaller; T.ui = Object.assign(T.ui || {}, { tab: 'estilo', sub: 'pintura' }); G.mode = 'motoTaller'; }, g: 5 },
    { id: 'm_cab', t: 'Haz un caballito', d: 'CABALLITOS: aguanta 10 m', ok: () => (MD().best.cab || 0) >= 10, go: () => root.Motos.start('cab'), g: 10 },
    { id: 'm_ciudad', t: 'Sal a la ciudad', d: 'CIUDAD ABIERTA: date una vuelta', ok: () => (MD().best.city | 0) >= 1, go: () => root.Motos.startCity(), g: 5, m: 200 },
    { id: 'm_mejora', t: 'Mejora tu moto', d: 'TALLER: compra una mejora', ok: () => Object.values(MD().own).some(o => Object.values(o.up || {}).some(v => +v > 0)), go: MG('motoTaller'), g: 10, m: 300 },
    { id: 'm_salto', t: 'Tu primer salto', d: 'SALTOS: llega a la meta en Polígono', ok: () => { const q = MD().best.salt.poligono || {}; return !!(q.fin || q.med > 0); }, /* v0.94: llegar de verdad a la meta */ go: MG('motoSaltos'), g: 10 },
    { id: 'm_banda', t: 'Tú y tu peña', d: '4 CONTRA 4: gana a Los del Parque', ok: () => (MD().banda | 0) >= 1, go: MG('motoBanda'), g: 15, m: 500 },
    { id: 'm_moto2', t: 'Tu segunda moto', d: 'Cómprate otra en MOTOS', ok: () => Object.keys(MD().own).length >= 2, go: MG('motos'), g: 25 },
  ];
  const pasos = () => G.SOLO_MOTOS && root.Motos ? PASOS_M : PASOS;
  const paso = () => pasos().find(p => !st().got[p.id]);
  G.guiaPaso = paso;
  function recoger(p) {
    const s = st(); if (s.got[p.id] || !p.ok()) return;
    s.got[p.id] = 1; Save.gemsEarn(p.g); if (p.m) Save.earn(p.m); Save.write();
    Snd.gem(); Snd.fx('cofre', 0.5); G.vib && G.vib([30, 40, 60]);
    (G.logro || G.toast)('✔ ' + p.t + ': +' + p.g + ' ♦' + (p.m ? ' y +' + G.money(p.m) : ''), '#bff1ff');
    if (!paso()) setTimeout(() => (G.logro || G.toast)('🏆 ¡Guía completada! Ya eres de Puerto Rojo', G.COL.GOLD), 1600);
  }
  // sugerencia cuando ya no queda guía
  function sugerencia() {
    if (G.Metas && G.Metas.pending()) return { t: 'Premios por recoger', d: G.Metas.pending() + ' en METAS', go: () => { G.mode = 'metas'; }, col: '#ff4058' };
    if (G.SOLO_MOTOS && root.Motos) { // v0.90
      const M = root.Motos, d = MD();
      if (d.liga < 8) return { t: 'Siguiente rival del ARRANCÓN', d: M.RIVALES[d.liga].n + ' · ' + (d.liga + 1) + ' de 8', go: MG('motoArr'), col: G.COL.ORANGE };
      if ((d.banda | 0) < M.BANDAS.length) return { t: '4 CONTRA 4: ' + M.BANDAS[d.banda | 0].n, d: 'Tu peña contra la siguiente banda', go: MG('motoBanda'), col: G.COL.ORANGE };
      const next = M.IDS.filter(k => !d.own[k] && M.MOTOS[k].price > G.save.money).sort((a, b) => M.MOTOS[a].price - M.MOTOS[b].price)[0];
      if (next) return { t: 'Ahorra para la ' + M.fullName(next), d: 'Te faltan ' + G.money(M.MOTOS[next].price - G.save.money), go: MG('motos'), col: G.COL.GOLD };
      return { t: 'Sal a la ciudad', d: 'Pizzas, carreras y policía', go: () => M.startCity(), col: '#7fe8ff' };
    }
    const u = (Save.car().up || {}); if ((+u.mec || 0) >= 0.4) return { t: 'Tu motor está tocado', d: 'TALLER › REPARAR antes de correr', go: () => { G.customTab = 'chapa'; G.mode = 'custom'; }, col: '#ffb347' };
    if (G.save.career < 15) return { t: 'Siguiente rival de la LIGA', d: 'Carrera ' + (G.save.career + 1) + ' de 15', go: () => { G.mode = 'career'; }, col: G.COL.ORANGE };
    const ids = Object.keys(Cars.BODIES).filter(k => !G.save.cars[k] && !(G.Secretos && G.Secretos.locked(k)) && Cars.BODIES[k].price > G.save.money).sort((a, b) => Cars.BODIES[a].price - Cars.BODIES[b].price);
    if (ids[0]) return { t: 'Ahorra para el ' + Cars.fullName(ids[0]), d: 'Te faltan ' + G.money(Cars.BODIES[ids[0]].price - G.save.money), go: () => G.verCoche(ids[0]), col: G.rareza ? G.rareza(ids[0]).c : G.COL.GOLD };
    return { t: 'Reta a tus amigos', d: 'ONLINE: carreras en directo', go: () => { G.mode = 'vivo'; }, col: '#7fe8ff' };
  }
  function tarjeta() {
    const c = G.ctx, p = paso(), x = 14, y = G.SOLO_MOTOS ? 68 : 80, w = G.SOLO_MOTOS ? 378 : 300, h = G.SOLO_MOTOS ? 54 : 44, // v1.13: objetivo amplio sobre el garaje, separado del piloto
      pul = 0.5 + 0.5 * Math.sin(G.clock * 4);
    let t, d, col, done = false, fn, n = 0;
    if (p) { done = p.ok(); t = p.t; d = done ? '¡Hecho! Toca para recoger +' + p.g + ' ♦' : p.d; col = done ? G.COL.GREEN : G.COL.GOLD; fn = done ? () => recoger(p) : () => { Snd.click(); p.go(); }; n = pasos().indexOf(p); }
    else { const s = sugerencia(); t = s.t; d = s.d; col = s.col; fn = () => { Snd.click(); s.go(); }; }
    c.save(); if (done) { c.shadowColor = col; c.shadowBlur = 8 + 10 * pul; }
    G.cutBox(x + 3, y + 3, w, h, 12); c.fillStyle = 'rgba(0,0,0,.55)'; c.fill(); // v0.93: caja con la esquina cortada
    G.cutBox(x, y, w, h, 12); c.fillStyle = 'rgba(8,11,16,.92)'; c.fill(); c.lineWidth = done ? 2.5 : 2; c.strokeStyle = col; c.stroke(); c.restore();
    c.fillStyle = col; c.fillRect(x, y, 4, h);
    G.text(p ? 'OBJETIVO ' + (n + 1) + '/' + pasos().length : 'PRÓXIMO OBJETIVO', x + 12, y + 14, 9, col, 'left', 900);
    G.textFit(t, x + 12, y + (G.SOLO_MOTOS ? 33 : 30), 14, w - 40, '#ffffff', 'left', 800, true);
    G.textFit(d, x + 12, y + (G.SOLO_MOTOS ? 47 : 41), 9.5, w - 34, done ? G.COL.GREEN : G.COL.MUTED, 'left', 700);
    if (p) for (let i = 0; i < pasos().length; i++) { c.fillStyle = i < n ? G.COL.GREEN : i === n ? col : '#2a3644'; c.fillRect(x + (G.SOLO_MOTOS ? w - 14 - pasos().length * 11 : w < 300 ? w - 100 : 156) + i * 11, y + 8, 8, 5); }
    if (G.icon) G.icon(done ? 'gift' : 'next', x + w - 16, y + 26, done ? 18 : 15, col, '#080b10'); else G.text(done ? '🎁' : '›', x + w - 16, y + 30, done ? 18 : 22, col, 'center', 900);
    G.hit(x, y, w, h, fn);
  }
  // bienvenida: solo la primera vez, antes de la primera carrera
  function bienvenida() {
    const c = G.ctx, H = 360;
    G.hit(0, 0, W, H, () => {});
    c.fillStyle = 'rgba(2,5,9,.82)'; c.fillRect(0, 0, W, H);
    const moto = G.SOLO_MOTOS && root.Motos; // v0.90
    const face = moto ? null : Scenes.img('cara_nils');
    G.panel(W / 2 - 220, 52, 440, 250, 0.97);
    if (moto && root.Motos.paco) root.Motos.paco(c, W / 2 - 154, 124, 46); // v0.99: en motos te recibe Paco, el mecánico
    else if (face) { c.save(); G.rr(W / 2 - 200, 78, 92, 92, 14); c.clip(); c.drawImage(face, W / 2 - 200, 78, 92, 92); c.restore(); }
    G.outlined(moto ? '¡BIENVENIDO AL BARRIO!' : '¡BIENVENIDO A PUERTO ROJO!', W / 2 - 92, 100, 20, G.COL.GOLD, 'left');
    G.wrap(moto ? 'Soy Paco, el mecánico del barrio. Aquí todos empezamos con una 49. Elige moto, gánale un arrancón a Lolo y luego hablamos.' : 'Soy Nils, el del taller. Aquí todo se decide en un cuarto de milla. Te reto a una carrera: te enseño a salir y a cambiar de marcha. ¿Vamos?', W / 2 - 92, 122, 300, 12, '#e6eef6', 16, 'left', 700);
    const p = 0.5 + 0.5 * Math.sin(G.clock * 5);
    c.save(); c.shadowColor = 'rgba(255,198,26,.9)'; c.shadowBlur = 10 + 12 * p;
    G.button(W / 2 - 130, 196, 260, 56, moto ? '🏁 EMPEZAR A JUGAR' : '🏁 ¡A CORRER!', 'primary', () => { st().intro = 1; Save.write(); if (moto) { Snd.click(); if (root.Motos.canChoose && root.Motos.canChoose()) G.mode = 'motoInicio'; else PASOS_M[0].go(); } else G.tutorialRace(); }, 24);
    c.restore();
    G.button(W / 2 - 60, 264, 120, 26, 'Más tarde', 'ghost', () => { st().intro = 1; Save.write(); Snd.click(); }, 11);
  }
  // v0.83: FOCO. En la pantalla a la que te lleva un objetivo, un aro que late y una flecha señalan qué tocar.
  function foco(id, x, y, w, h, msg, abajo) {
    const p = paso(); if (!p || p.id !== id || p.ok()) return;
    if (root.Motos && root.Motos.hud && root.Motos.hud.get().ay === 0) return; // v0.99: ayudas apagadas
    const c = G.ctx, k = 0.5 + 0.5 * Math.sin(G.clock * 6), up = y > 70 && !abajo; // flecha encima (o debajo si no cabe)
    c.save(); c.lineWidth = 3; c.strokeStyle = `rgba(255,211,107,${0.55 + 0.45 * k})`; c.shadowColor = '#ffd36b'; c.shadowBlur = 8 + 12 * k;
    G.rr(x - 3, y - 3, w + 6, h + 6, 11); c.stroke(); c.restore();
    const ax = x + w / 2, ay = up ? y - 6 - 5 * k : y + h + 6 + 5 * k, d = up ? -1 : 1;
    c.fillStyle = '#ffd36b'; c.beginPath(); c.moveTo(ax - 8, ay + d * 10); c.lineTo(ax + 8, ay + d * 10); c.lineTo(ax, ay); c.closePath(); c.fill();
    if (!msg) return;
    c.font = 'italic 900 12px ' + G.FONT; const tw = c.measureText(G.L(msg)).width + 18, ty = up ? ay - 30 : ay + 12;
    const tx = Math.max(6, Math.min(W - 6 - tw, ax - tw / 2));
    G.rr(tx, ty, tw, 19, 9); c.fillStyle = '#ffd36b'; c.fill();
    G.text(msg, tx + tw / 2, ty + 14, 12, '#1a1205', 'center', 900, true);
  }
  // v0.83: el premio de cada objetivo se recoge solo en cuanto lo cumples (antes había que volver al menú y tocar la tarjeta)
  setInterval(() => {
    if (!G.save || !G.save.cars || ['race', 'libre', 'moto', 'title'].includes(G.mode) || (root.document && document.querySelector('dialog[open]'))) return;
    const p = paso(); if (!p || p.id === 'carrera' || !p.ok()) return;
    recoger(p); const n = paso();
    if (n) setTimeout(() => { if (paso() === n && !n.ok() && G.mode !== 'moto') G.toast('Siguiente objetivo: ' + n.t + ' · ' + n.d, '#ffd36b'); }, 2200);
  }, 700);
  const home = S.home;
  S.home = function () {
    const r = home.apply(this, arguments);
    if (G.mode !== 'home') return r;
    if (G.Inicio && G.Inicio.on) return r; // v2.0: el inicio vivo pinta el objetivo, la bienvenida y el aviso de la cuenta a su manera
    tarjeta(); nube();
    if ((G.SOLO_MOTOS || !G.save.tut.race) && !st().intro && !(root.document && document.querySelector('dialog[open]'))) bienvenida();
    return r;
  };
  // v0.99: Paco regala el primer cambio de estilo mientras el objetivo es «Hazla tuya»; reparar es gratis mientras aprendes
  const regalo = () => G.SOLO_MOTOS && !st().regalo && !!paso() && paso().id === 'm_estilo';
  const aprendiendo = () => { if (!G.SOLO_MOTOS) return false; const p = paso(), i = p ? PASOS_M.indexOf(p) : PASOS_M.length; return i >= 0 && i <= PASOS_M.findIndex(q => q.id === 'm_ciudad'); };
  function repetir() { // el tutorial otra vez: bienvenida, frases de cómo se juega y flechas (la partida no se toca)
    const s = st(); s.intro = 0; s.nube = 0; const t = G.save.tut || {}; for (const k of Object.keys(t)) if (/^moto_/.test(k)) delete t[k];
    if (root.Motos && root.Motos.hud) root.Motos.hud.set('ay', 1); Save.write(); Snd.click(); G.mode = 'home'; G.toast('Tutorial reiniciado: tu partida sigue igual', '#bff1ff');
  }
  // v0.99: minuto 5: si juegas sin cuenta, una vez, se ofrece guardar en la nube (sin obligar; se cierra con AHORA NO)
  function nube() {
    const s = st(); if (s.nube || !G.SOLO_MOTOS || !s.got.m_ciudad || G.save.uid) return;
    const el = root.document && document.getElementById('cloud-status'), t = el ? el.textContent : '';
    if (/nube|sincroniz/i.test(t) && !/sin cuenta/i.test(t)) return;
    const c = G.ctx, x = 14, y = 132, w = 196, h = 86;
    G.cutBox(x, y, w, h, 12); c.fillStyle = 'rgba(8,11,16,.94)'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#7fe8ff'; c.stroke();
    G.text('💾 GUARDA TU PARTIDA', x + 12, y + 17, 10, '#7fe8ff', 'left', 900);
    G.wrap('Ahora solo está en este móvil. Con una cuenta, va a la nube.', x + 12, y + 32, w - 24, 9.5, '#ffffff', 12, 'left', 700);
    const shut = () => { s.nube = 1; Save.write(); Snd.click(); };
    G.button(x + 10, y + 54, 84, 24, 'ENTRAR', 'primary', () => { shut(); const b = root.document && document.getElementById('account-button'); if (b) b.click(); }, 11);
    G.button(x + 100, y + 54, 86, 24, 'AHORA NO', 'ghost', shut, 10);
  }
  G.Guia = { PASOS, PASOS_M, paso, recoger, foco, regalo, regalado: () => { st().regalo = 1; Save.write(); }, aprendiendo, repetir, marcarEstilo: () => { if (!st().estilo) { st().estilo = 1; Save.write(); } } };
})(window);
