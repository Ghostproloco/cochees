// v0.53: HABILIDADES DEL PILOTO · cada carrera da experiencia (XP); cada nivel, 1 punto para un árbol de 6 habilidades (5 niveles cada una).
// Se usan en race.js (zona azul, salida perfecta, nitro, agarre, dinero) y en el desgaste/reparación del motor (screens.js).
(function (root) {
  'use strict';
  const G = root.G, S = G.screens, W = 640, H = 360;
  const MAXL = 5, RESET_GEMS = 20;
  const SK = [
    { k: 'zona', n: 'Ojo de cambio', ico: '🎯', d: l => 'Zona azul ' + (l * 5) + ' % más ancha', col: '#2fd6ff' },
    { k: 'reflejos', n: 'Reflejos', ico: '⚡', d: l => 'Salida perfecta hasta ' + (150 + l * 10) + ' ms', col: '#ffd36b' },
    { k: 'nitro', n: 'Pie de nitro', ico: '🔥', d: l => 'Nitro ' + (l * 6) + ' % más largo', col: '#ff5a3c' },
    { k: 'agarre', n: 'Tacto', ico: '🛞', d: l => 'Agarre +' + l + ' %', col: '#4dff9a' },
    { k: 'mecanico', n: 'Mecánico', ico: '🔧', d: l => 'Motor −' + (l * 12) + ' % desgaste · reparar −' + (l * 6) + ' %', col: '#9fc4ff' },
    { k: 'negocio', n: 'Negociante', ico: '💼', d: l => '+' + (l * 3) + ' % de dinero en cada carrera', col: '#ffb347' },
  ];
  // v0.97: en el juego de motos, habilidades de moto (las de coche siguen guardadas aparte, para el modo coches)
  const SKM = [
    { k: 'mtacto', n: 'Tacto', ico: '🛞', d: l => 'Agarre de la rueda +' + G.fmt(l * 1.5, 1) + ' %', col: '#4dff9a' },
    { k: 'mreflejos', n: 'Salida limpia', ico: '⚡', d: l => 'Rueda arriba al salir −' + (l * 8) + ' %', col: '#ffd36b' },
    { k: 'mfrio', n: 'Sangre fría', ico: '🌡', d: l => 'Calor del motor −' + (l * 6) + ' %', col: '#2fd6ff' },
    { k: 'macro', n: 'Acróbata', ico: '🚀', d: l => '+' + (l * 4) + ' % de puntos en SALTOS', col: '#ff5a3c' },
    { k: 'mmeca', n: 'Mecánico', ico: '🔧', d: l => 'Golpes −' + (l * 12) + ' % · Paco cobra −' + (l * 6) + ' %', col: '#9fc4ff' },
    { k: 'mnego', n: 'Negociante', ico: '💼', d: l => '+' + (l * 3) + ' % de dinero en cada carrera', col: '#ffb347' },
  ];
  const LIST = () => G.SOLO_MOTOS ? SKM : SK;
  const need = L => 100 + 25 * L; // XP para pasar del nivel L al L+1
  const st = () => { const s = G.save; const p = s.pil = s.pil || { xp: 0, sk: {} }; if (!p.sk || typeof p.sk !== 'object') p.sk = {}; p.xp = Math.max(0, Math.floor(+p.xp || 0)); return p; };
  function lvlOf(xp) { let L = 1; while (L < 99 && xp >= need(L)) { xp -= need(L); L++; } return { L, into: xp, next: need(L) }; }
  const level = () => lvlOf(st().xp).L;
  const lv = k => { if (!G.save) return 0; const v = Math.floor(+st().sk[k] || 0); return Math.max(0, Math.min(MAXL, v)); };
  const spent = () => LIST().reduce((a, s) => a + lv(s.k), 0);
  const points = () => Math.max(0, level() - 1 - spent());
  // efectos (los usa la carrera)
  const fx = {
    zone: () => 1 + 0.05 * lv('zona'),
    perfectRt: () => 0.15 + 0.01 * lv('reflejos'),
    nitro: () => 1 + 0.06 * lv('nitro'),
    grip: () => 1 + 0.01 * lv('agarre'),
    wear: () => 1 - 0.12 * lv('mecanico'),
    repair: () => 1 - 0.06 * lv('mecanico'),
    money: () => 0.03 * lv('negocio'),
    // motos (v0.97)
    mGrip: () => 1 + 0.015 * lv('mtacto'),
    mLaunch: () => 1 - 0.08 * lv('mreflejos'),
    mHeat: () => 1 - 0.06 * lv('mfrio'),
    mTricks: () => 1 + 0.04 * lv('macro'),
    mHurt: () => 1 - 0.12 * lv('mmeca'),
    mRepair: () => 1 - 0.06 * lv('mmeca'),
    mMoney: () => 1 + 0.03 * lv('mnego'),
  };
  // XP de una carrera: participar, ganar, salida y cambios perfectos
  function gain(o) {
    const n = Math.round(15 + (o.win ? 25 : 0) + (o.pos && o.pos <= 3 && !o.win ? 8 : 0) + (o.pstart ? 8 : 0) + 4 * Math.min(8, o.pshift || 0));
    const before = level(); st().xp += n; const after = level();
    if (after > before) { G.toast('⭐ ¡NIVEL ' + after + ' DE PILOTO! Tienes ' + points() + (points() === 1 ? ' punto' : ' puntos') + ' en PILOTO', '#ffd36b'); Snd.fx && Snd.fx('nivel', 0.7); }
    return { xp: n, up: after > before, L: after };
  }
  function buy(k) {
    if (points() <= 0 || lv(k) >= MAXL) return false;
    st().sk[k] = lv(k) + 1; Save.write(); Snd.fx && Snd.fx('pieza', 0.6); return true;
  }
  function reset() {
    if (!spent()) return;
    if (!Save.gemsSpend(RESET_GEMS)) { G.toast('Te faltan diamantes', G.COL.RED); return; }
    const sk = st().sk; LIST().forEach(s => { delete sk[s.k]; }); Save.write(); // v0.97: solo las de este juego G.toast('Puntos devueltos: repártelos otra vez', G.COL.GREEN);
  }
  // Chip en el menú: nivel y aviso si hay puntos
  function chip(x, y) {
    const c = G.ctx, p = points(), L = lvlOf(st().xp), pulse = 0.5 + 0.5 * Math.sin(G.clock * 5);
    G.plate(x, y, 132, 26, { f: '#0c1118', d: '#080b10', ink: '#fff', o: p ? `rgba(255,210,31,${0.5 + 0.5 * pulse})` : '#2a3546' }, { sk: 6, sh: 2 }); // v0.93
    G.text('PILOTO NV ' + L.L, x + 12, y + 17, 12, '#ffffff', 'left', 900);
    c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x + 92, y + 11, 32, 5); c.fillStyle = '#ffd36b'; c.fillRect(x + 92, y + 11, 32 * L.into / L.next, 5);
    if (p) { c.fillStyle = `rgba(255,59,82,${0.75 + 0.25 * pulse})`; c.fillRect(x + 121, y - 3, 13, 13); c.lineWidth = 1.5; c.strokeStyle = '#000'; c.strokeRect(x + 121, y - 3, 13, 13); G.text(String(p), x + 127.5, y + 7.5, 9, '#fff', 'center', 900); }
    G.hit(x, y, 132, 26, () => { G.mode = 'piloto'; Snd.click(); });
  }
  S.piloto = () => {
    const c = G.ctx, L = lvlOf(st().xp), p = points();
    const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0b1420'); g.addColorStop(1, '#1a0f24'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    G.header(G.SOLO_MOTOS ? 'MI PILOTO' : 'PILOTO', () => { G.mode = 'home'; Snd.click(); }); G.moneyBadge(W - 10, 8);
    // ficha
    G.panel(12, 46, 176, 300, 0.92);
    if (G.Vida) G.Vida.drawPilot(c, 100, 104, 66);
    G.outlined('NIVEL ' + L.L, 100, 168, 26, '#ffd36b', 'center');
    c.fillStyle = 'rgba(255,255,255,.1)'; G.rr(26, 180, 148, 10, 5); c.fill(); c.fillStyle = '#ffd36b'; G.rr(26, 180, Math.max(10, 148 * L.into / L.next), 10, 5); c.fill();
    G.text(L.into + ' / ' + L.next + ' XP', 100, 204, 11, G.COL.MUTED, 'center', 700);
    G.outlined(String(p), 100, 242, 30, p ? G.COL.GREEN : '#ffffff', 'center');
    G.text(p === 1 ? 'punto para gastar' : 'puntos para gastar', 100, 258, 11, G.COL.INK, 'center', 700);
    if (G.SOLO_MOTOS && G.Fama) { const r = G.Fama.rango(); G.button(26, 272, 148, 30, '🏅 ' + G.L(r.R.n) + ' ›', 'ghost', () => G.Fama.open('piloto'), 10.5); } // v1.07: fama, títulos y dominio
    else if (G.SOLO_MOTOS) { G.text('Cada carrera de moto da XP:', 100, 284, 9.5, G.COL.MUTED, 'center', 600); G.text('más si ganas o sales perfecto.', 100, 297, 9.5, G.COL.MUTED, 'center', 600); }
    else { G.text('Cada carrera da XP: más si ganas,', 100, 284, 9.5, G.COL.MUTED, 'center', 600);
      G.text('sales perfecto o cambias en azul.', 100, 297, 9.5, G.COL.MUTED, 'center', 600); }
    G.button(26, 310, 148, 26, spent() ? 'REPARTIR DE NUEVO · ' + RESET_GEMS + ' ♦' : 'REPARTIR DE NUEVO', spent() ? 'ghost' : 'off', reset, 11);
    // habilidades
    LIST().forEach((s, i) => {
      const x = 198 + (i % 2) * 216, y = 46 + Math.floor(i / 2) * 102, w = 210, h = 96, l = lv(s.k), can = p > 0 && l < MAXL;
      G.rr(x, y, w, h, 10); c.fillStyle = 'rgba(8,13,20,.9)'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = l ? s.col : 'rgba(255,255,255,.12)'; c.stroke();
      G.text(s.ico, x + 20, y + 26, 20, '#fff', 'center', 400);
      G.text(s.n, x + 36, y + 24, 15, '#ffffff', 'left', 900, true);
      for (let j = 0; j < MAXL; j++) { G.rr(x + 36 + j * 16, y + 32, 12, 6, 3); c.fillStyle = j < l ? s.col : 'rgba(255,255,255,.14)'; c.fill(); }
      G.textFit(l ? s.d(l) : 'Sin mejorar', x + 12, y + 60, 10.5, w - 24, l ? G.COL.INK : G.COL.MUTED, 'left', 700);
      if (l < MAXL) G.textFit('Siguiente: ' + (root.ZA ? ZA.t(s.d(l + 1)) : s.d(l + 1)), x + 12, y + 78, 9.5, w - 24, G.COL.MUTED, 'left', 600);
      if (l >= MAXL) G.text('¡AL MÁXIMO!', x + w - 12, y + 26, 11, s.col, 'right', 900);
      else G.button(x + w - 56, y + 10, 46, 26, '+1', can ? 'green' : 'off', () => { if (!buy(s.k)) G.toast(p ? 'Al máximo' : 'Sube de nivel para tener puntos', G.COL.RED); }, 14);
    });
  };
  G.Piloto = { SK, SKM, lv, fx, gain, level, points, chip, lvlOf, need };
})(window);
