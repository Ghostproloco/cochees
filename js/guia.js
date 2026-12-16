// v0.39: PRIMER MINUTO. Al entrar por primera vez sale una bienvenida que te lleva directo a la primera carrera (con Nils,
// a cámara lenta). Después, una GUÍA de 6 objetivos con premio (mejora, liga, estilo, libre, segundo coche) y, al acabarla,
// la tarjeta «PRÓXIMO OBJETIVO» del menú te sugiere siempre qué hacer (premios pendientes, siguiente rival, el coche que persigues…).
(function (root) {
  'use strict';
  const G = root.G, S = G.screens, W = 640;
  const st = () => (G.save.guia = G.save.guia || { got: {}, intro: 0 });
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
  const paso = () => PASOS.find(p => !st().got[p.id]);
  G.guiaPaso = paso;
  function recoger(p) {
    const s = st(); if (s.got[p.id] || !p.ok()) return;
    s.got[p.id] = 1; Save.gemsEarn(p.g); if (p.m) Save.earn(p.m); Save.write();
    Snd.gem(); Snd.fx('cofre', 0.5); G.vib && G.vib([30, 40, 60]);
    G.toast('✔ ' + p.t + ': +' + p.g + ' ♦' + (p.m ? ' y +' + G.money(p.m) : ''), '#bff1ff');
    if (!paso()) setTimeout(() => G.toast('🏆 ¡Guía completada! Ya eres de Puerto Rojo', G.COL.GOLD), 1600);
  }
  // sugerencia cuando ya no queda guía
  function sugerencia() {
    if (G.Metas && G.Metas.pending()) return { t: 'Premios por recoger', d: G.Metas.pending() + ' en METAS', go: () => { G.mode = 'metas'; }, col: '#ff4058' };
    const u = (Save.car().up || {}); if ((+u.mec || 0) >= 0.4) return { t: 'Tu motor está tocado', d: 'TALLER › REPARAR antes de correr', go: () => { G.customTab = 'chapa'; G.mode = 'custom'; }, col: '#ffb347' };
    if (G.save.career < 15) return { t: 'Siguiente rival de la LIGA', d: 'Carrera ' + (G.save.career + 1) + ' de 15', go: () => { G.mode = 'career'; }, col: G.COL.ORANGE };
    const ids = Object.keys(Cars.BODIES).filter(k => !G.save.cars[k] && !(G.Secretos && G.Secretos.locked(k)) && Cars.BODIES[k].price > G.save.money).sort((a, b) => Cars.BODIES[a].price - Cars.BODIES[b].price);
    if (ids[0]) return { t: 'Ahorra para el ' + Cars.fullName(ids[0]), d: 'Te faltan ' + G.money(Cars.BODIES[ids[0]].price - G.save.money), go: () => G.verCoche(ids[0]), col: G.rareza ? G.rareza(ids[0]).c : G.COL.GOLD };
    return { t: 'Reta a tus amigos', d: 'ONLINE: carreras en directo', go: () => { G.mode = 'vivo'; }, col: '#7fe8ff' };
  }
  function tarjeta() {
    const c = G.ctx, p = paso(), x = 14, y = 80, w = 300, h = 44, pul = 0.5 + 0.5 * Math.sin(G.clock * 4);
    let t, d, col, done = false, fn, n = 0;
    if (p) { done = p.ok(); t = p.t; d = done ? '¡Hecho! Toca para recoger +' + p.g + ' ♦' : p.d; col = done ? G.COL.GREEN : G.COL.GOLD; fn = done ? () => recoger(p) : () => { Snd.click(); p.go(); }; n = PASOS.indexOf(p); }
    else { const s = sugerencia(); t = s.t; d = s.d; col = s.col; fn = () => { Snd.click(); s.go(); }; }
    c.save(); if (done) { c.shadowColor = col; c.shadowBlur = 8 + 10 * pul; }
    G.rr(x, y, w, h, 11); c.fillStyle = 'rgba(5,9,14,.86)'; c.fill(); c.lineWidth = done ? 2.5 : 1.5; c.strokeStyle = col; c.stroke(); c.restore();
    G.text(p ? 'OBJETIVO ' + (n + 1) + '/' + PASOS.length : 'PRÓXIMO OBJETIVO', x + 12, y + 14, 9, col, 'left', 900);
    G.text(t, x + 12, y + 30, 14, '#ffffff', 'left', 800, true);
    G.text(d, x + 12, y + 41, 9.5, done ? G.COL.GREEN : G.COL.MUTED, 'left', 700);
    if (p) for (let i = 0; i < PASOS.length; i++) { c.fillStyle = i < n ? G.COL.GREEN : i === n ? col : '#2a3644'; c.beginPath(); c.arc(x + 160 + i * 11, y + 11, 3.2, 0, 7); c.fill(); }
    G.text(done ? '🎁' : '›', x + w - 16, y + 30, done ? 18 : 22, col, 'center', 900);
    G.hit(x, y, w, h, fn);
  }
  // bienvenida: solo la primera vez, antes de la primera carrera
  function bienvenida() {
    const c = G.ctx, H = 360;
    G.hit(0, 0, W, H, () => {});
    c.fillStyle = 'rgba(2,5,9,.82)'; c.fillRect(0, 0, W, H);
    const face = Scenes.img('cara_nils');
    G.panel(W / 2 - 220, 52, 440, 250, 0.97);
    if (face) { c.save(); G.rr(W / 2 - 200, 78, 92, 92, 14); c.clip(); c.drawImage(face, W / 2 - 200, 78, 92, 92); c.restore(); }
    G.outlined('¡BIENVENIDO A PUERTO ROJO!', W / 2 - 92, 100, 20, G.COL.GOLD, 'left');
    G.wrap('Soy Nils, el del taller. Aquí todo se decide en un cuarto de milla. Te reto a una carrera: te enseño a salir y a cambiar de marcha. ¿Vamos?', W / 2 - 92, 122, 300, 12, '#e6eef6', 16, 'left', 700);
    const p = 0.5 + 0.5 * Math.sin(G.clock * 5);
    c.save(); c.shadowColor = 'rgba(255,122,47,.9)'; c.shadowBlur = 10 + 12 * p;
    G.button(W / 2 - 130, 196, 260, 56, '🏁 ¡A CORRER!', 'primary', () => { st().intro = 1; Save.write(); G.tutorialRace(); }, 24);
    c.restore();
    G.button(W / 2 - 60, 264, 120, 26, 'Más tarde', 'ghost', () => { st().intro = 1; Save.write(); Snd.click(); }, 11);
  }
  // v0.83: FOCO. En la pantalla a la que te lleva un objetivo, un aro que late y una flecha señalan qué tocar.
  function foco(id, x, y, w, h, msg, abajo) {
    const p = paso(); if (!p || p.id !== id || p.ok()) return;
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
    if (n) setTimeout(() => { if (paso() === n && !n.ok()) G.toast('Siguiente objetivo: ' + n.t + ' · ' + n.d, '#ffd36b'); }, 2200);
  }, 700);
  const home = S.home;
  S.home = function () {
    const r = home.apply(this, arguments);
    if (G.mode !== 'home') return r;
    tarjeta();
    if (!G.save.tut.race && !st().intro && !(root.document && document.querySelector('dialog[open]'))) bienvenida();
    return r;
  };
  G.Guia = { PASOS, paso, recoger, foco, marcarEstilo: () => { if (!st().estilo) { st().estilo = 1; Save.write(); } } };
})(window);
