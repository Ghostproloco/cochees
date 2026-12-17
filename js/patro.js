// v0.41: PATROCINADORES (marcas inventadas). Logotipos dibujados a mano en código que se pegan en tres sitios del coche
// (puerta, aleta delantera y aleta trasera). Se desbloquean jugando (victorias, liga, km…) y cada uno puesto da +2 % de premio en las
// carreras (+6 % como mucho). Cars.sprite llama a Patro.paint para pintarlos dentro de la chapa, con sus brillos y sombras.
(function (root) {
  'use strict';
  const G = root.G;
  // n: nombre · bg/fg: colores · sh: forma (rr redondeado, par paralelogramo, ov óvalo, tag etiqueta) · ic: icono · r: cómo se consigue
  const SP = {
    redline:  { n: 'ZONA', sub: 'AZUL', bg: '#111418', fg: '#2fd6ff', sh: 'par', ic: 'bolt', r: null },
    nils:     { n: 'TALLER NILS', bg: '#1f4fa8', fg: '#ffffff', sh: 'rr', ic: 'gear', r: { tut: 1, t: 'Haz tu primera carrera' } },
    piston:   { n: 'PISTÓN ROJO', bg: '#d6312f', fg: '#ffffff', sh: 'par', ic: 'gear', r: { wins: 3, t: 'Gana 3 carreras' } },
    fresko:   { n: 'FRESKO', sub: 'COLA', bg: '#ffffff', fg: '#d6312f', sh: 'ov', ic: 'wave', r: { races: 10, t: 'Corre 10 carreras' } },
    kaiju:    { n: 'KAIJU OIL', bg: '#0f3d22', fg: '#7dff6a', sh: 'rr', ic: 'drop', r: { career: 3, t: 'Llega al rival 4 de la LIGA' } },
    voltara:  { n: 'VOLTARA', bg: '#0c1e3d', fg: '#4fd0ff', sh: 'par', ic: 'bolt', r: { km: 10, t: 'Recorre 10 km en LIBRE' } },
    halcon:   { n: 'HALCÓN', sub: 'FRENOS', bg: '#2b2f36', fg: '#ffd36b', sh: 'tag', ic: 'wing', r: { wins: 10, t: 'Gana 10 carreras' } },
    cometa:   { n: 'COMETA', sub: 'PIZZA', bg: '#ffb000', fg: '#5a1a00', sh: 'ov', ic: 'star', r: { races: 25, t: 'Corre 25 carreras' } },
    radio:    { n: 'RADIO 99.1', sub: 'PUERTO ROJO', bg: '#ff4fa0', fg: '#ffffff', sh: 'rr', ic: 'wave', r: { career: 6, t: 'Llega al rival 7 de la LIGA' } },
    aurora:   { n: 'AURORA', sub: 'LUBES', bg: '#5b2bb5', fg: '#ffe4ff', sh: 'par', ic: 'drop', r: { cars: 4, t: 'Ten 4 coches' } },
    nitrolux: { n: 'NITROLUX', bg: '#ffe600', fg: '#111111', sh: 'par', ic: 'flame', r: { wins: 25, t: 'Gana 25 carreras' } },
    trueno:   { n: 'TRUENO', sub: 'BUJÍAS', bg: '#111111', fg: '#4fd0ff', sh: 'tag', ic: 'bolt', r: { career: 10, t: 'Llega al rival 11 de la LIGA' } },
    cuernos:  { n: 'LOS CUERNOS', bg: '#2a0a0a', fg: '#ffc53d', sh: 'rr', ic: 'horn', r: { career: 15, t: 'Gana la LIGA entera' } },
    ozono:    { n: 'OZONO', sub: 'RACING FUEL', bg: '#e8f4ff', fg: '#0a4fb5', sh: 'par', ic: 'flame', r: { wins: 50, t: 'Gana 50 carreras' } },
    neon:     { n: 'NOCHE NEÓN', bg: '#12001f', fg: '#ff4fd8', sh: 'rr', ic: 'star', r: { g: 30, t: '30 ♦' } },
    gold:     { n: 'GOLD CLUB', bg: '#1a1406', fg: '#ffd36b', sh: 'ov', ic: 'star', r: { g: 60, t: '60 ♦ o VIP' } },
  };
  const SLOTS = [['spA', 'PUERTA'], ['spB', 'ALETA'], ['spC', 'TRASERA']];
  const s = () => G.save;
  function has(id) {
    const P = SP[id]; if (!P) return false; const r = P.r; if (!r) return true;
    if (r.g) return !!(s().unlocks || {})['patro:' + id] || (id === 'gold' && G.vip && G.vip());
    const st = s().stats || {};
    if (r.tut) return !!s().tut.race;
    if (r.wins) return (st.wins || 0) >= r.wins;
    if (r.races) return (st.races || 0) >= r.races;
    if (r.career) return (s().career || 0) >= r.career;
    if (r.km) return ((s().free || {}).km || 0) >= r.km;
    if (r.cars) return Object.keys(s().cars).filter(k => !s().cars[k].cliente).length >= r.cars;
    return false;
  }
  // +2 % por patrocinador distinto puesto en el coche (solo si sigue desbloqueado)
  function bonus(look) { const L = look || {}, u = new Set(SLOTS.map(([k]) => L[k]).filter(id => id && has(id))); return u.size * 0.02; }

  // ---------- Dibujo del logotipo en un rectángulo (x, y = centro) ----------
  function icon(g, ic, x, y, r, col) {
    g.save(); g.fillStyle = col; g.strokeStyle = col; g.lineWidth = Math.max(1, r * 0.28); g.beginPath();
    if (ic === 'bolt') { g.moveTo(x + r * 0.3, y - r); g.lineTo(x - r * 0.6, y + r * 0.15); g.lineTo(x, y + r * 0.15); g.lineTo(x - r * 0.3, y + r); g.lineTo(x + r * 0.6, y - r * 0.15); g.lineTo(x, y - r * 0.15); g.closePath(); g.fill(); }
    else if (ic === 'flame') { g.moveTo(x, y - r); g.quadraticCurveTo(x + r * 0.9, y - r * 0.1, x + r * 0.5, y + r); g.lineTo(x - r * 0.5, y + r); g.quadraticCurveTo(x - r * 0.9, y, x - r * 0.1, y - r * 0.4); g.quadraticCurveTo(x - r * 0.05, y - r * 0.1, x, y - r); g.fill(); }
    else if (ic === 'star') { for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * 0.42 : r, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); }
    else if (ic === 'drop') { g.moveTo(x, y - r); g.quadraticCurveTo(x + r * 0.85, y + r * 0.1, x, y + r); g.quadraticCurveTo(x - r * 0.85, y + r * 0.1, x, y - r); g.fill(); }
    else if (ic === 'gear') { for (let i = 0; i < 16; i++) { const rr = i % 2 ? r * 0.72 : r, a = i * Math.PI / 8; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(x, y, r * 0.32, 0, 7); g.fill(); }
    else if (ic === 'wing') { g.moveTo(x - r, y + r * 0.2); g.quadraticCurveTo(x, y - r * 1.1, x + r, y - r * 0.5); g.quadraticCurveTo(x + r * 0.2, y - r * 0.1, x + r * 0.7, y + r * 0.1); g.quadraticCurveTo(x, y + r * 0.2, x - r, y + r * 0.2); g.fill(); }
    else if (ic === 'horn') { g.moveTo(x - r, y + r * 0.3); g.quadraticCurveTo(x - r * 0.9, y - r, x - r * 0.2, y - r * 0.6); g.lineTo(x - r * 0.45, y + r * 0.2); g.closePath(); g.moveTo(x + r, y + r * 0.3); g.quadraticCurveTo(x + r * 0.9, y - r, x + r * 0.2, y - r * 0.6); g.lineTo(x + r * 0.45, y + r * 0.2); g.closePath(); g.fill(); g.beginPath(); g.arc(x, y + r * 0.35, r * 0.42, 0, 7); g.fill(); }
    else if (ic === 'wave') { for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(x - r, y - r * 0.3 + i * r * 0.7); g.bezierCurveTo(x - r * 0.4, y - r + i * r * 0.7, x + r * 0.2, y + r * 0.3 + i * r * 0.7, x + r, y - r * 0.4 + i * r * 0.7); g.stroke(); } }
    g.restore();
  }
  function logo(g, id, cx, cy, w, h) {
    const P = SP[id]; if (!P) return;
    const x = cx - w / 2, y = cy - h / 2, sk = P.sh === 'par' ? h * 0.35 : 0;
    g.save(); g.beginPath();
    if (P.sh === 'par') { g.moveTo(x + sk, y); g.lineTo(x + w, y); g.lineTo(x + w - sk, y + h); g.lineTo(x, y + h); g.closePath(); }
    else if (P.sh === 'ov') g.ellipse(cx, cy, w / 2, h / 2, 0, 0, 7);
    else if (P.sh === 'tag') { g.moveTo(x + h * 0.4, y); g.lineTo(x + w, y); g.lineTo(x + w, y + h); g.lineTo(x + h * 0.4, y + h); g.lineTo(x, cy); g.closePath(); }
    else g.roundRect(x, y, w, h, Math.min(h * 0.3, 6));
    g.fillStyle = P.bg; g.fill(); g.lineWidth = Math.max(0.6, h * 0.07); g.strokeStyle = P.fg; g.globalAlpha = 0.9; g.stroke(); g.globalAlpha = 1; g.clip();
    const ir = h * 0.3, hasIc = w / h > 2.2, tx = hasIc ? x + sk + ir * 2.6 : x + sk * 0.5 + w * 0.08, tw = x + w - sk * 0.5 - w * 0.06 - tx;
    if (hasIc) icon(g, P.ic, x + sk + ir * 1.4, cy, ir, P.fg);
    g.fillStyle = P.fg; g.textBaseline = 'middle'; g.textAlign = 'center';
    const fit = (t, size, yy) => { g.font = `italic 900 ${size}px "Saira Condensed", "Arial Narrow", sans-serif`; const m = g.measureText(t).width; g.save(); g.translate(tx + tw / 2, yy); if (m > tw) g.scale(tw / m, 1); g.fillText(t, 0, 0); g.restore(); };
    if (P.sub) { fit(P.n, h * 0.5, cy - h * 0.14); fit(P.sub, h * 0.28, cy + h * 0.29); } else fit(P.n, h * 0.62, cy + h * 0.03);
    g.restore();
  }
  // Dentro de Cars.sprite (unidades de juego): o.belt = línea de cintura, o.bot = bajo de las puertas
  function paint(g, cfg, b, o, K) {
    const r = b.wheels[0] * K, f = b.wheels[1] * K, gap = f - r, H = o.bot - o.belt;
    const put = (id, cx, cy, w, h) => { if (id && SP[id]) logo(g, id, cx, cy, w, h); };
    put(cfg.spA, (r + f) / 2 + 2, o.belt + H * 0.66, gap * 0.46, Math.min(15, H * 0.32));
    put(cfg.spB, f - 4, o.belt + H * 0.2, Math.min(36, gap * 0.28), Math.min(10, H * 0.24));
    put(cfg.spC, r - 4, o.belt + H * 0.22, Math.min(32, gap * 0.26), Math.min(9, H * 0.22));
  }

  // ---------- Pantalla ----------
  const ui = { slot: 0 };
  const S = G.screens, W = 640;
  S.patro = () => {
    const c = G.ctx, own = Save.car(), look = own.look;
    c.fillStyle = G.COL.BG; c.fillRect(0, 0, W, 360);
    const bg = Scenes.img('ui/taller3d'); if (bg) { c.globalAlpha = 0.3; c.drawImage(bg, 0, 0, W, 360); c.globalAlpha = 1; }
    G.header('PATROCINADORES', () => { G.customTab = 'vinilos'; G.mode = 'custom'; });
    { // coche grande
      const b = Cars.BODIES[look.body], P = Math.min(2.4, 286 / (b.L * Cars.K)), Lp = b.L * Cars.K * P, gy = 238;
      c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(152, gy + 2, Lp * 0.55, 9, 0, 0, 7); c.fill();
      Cars.draw(c, look, 152 + Lp / 2, gy, P, 0, {});
    }
    const bn = bonus(look);
    G.panel(10, 262, 290, 64, 0.92);
    G.text('BONO DE PATROCINIO', 22, 282, 11, G.COL.MUTED, 'left', 800);
    G.text('+' + Math.round(bn * 100) + ' % de premio', 22, 306, 20, bn ? G.COL.GREEN : '#ffffff', 'left', 900, true);
    G.text('+2 % por cada marca distinta (máx. +6 %)', 22, 320, 9.5, G.COL.MUTED, 'left', 700);
    // huecos
    SLOTS.forEach(([k, n], i) => {
      const x = 312 + i * 108, on = ui.slot === i;
      G.rr(x, 50, 102, 40, 9); c.fillStyle = on ? 'rgba(255,122,47,.2)' : 'rgba(10,15,22,.85)'; c.fill(); c.lineWidth = on ? 2.5 : 1.2; c.strokeStyle = on ? G.COL.ORANGE : '#33404e'; c.stroke();
      G.text(n, x + 8, 63, 9.5, on ? G.COL.ORANGE : G.COL.MUTED, 'left', 900);
      if (look[k] && SP[look[k]]) logo(c, look[k], x + 51, 77, 86, 15); else G.text('vacío', x + 51, 81, 10, '#4f5d6c', 'center', 700);
      G.hit(x, 50, 102, 40, () => { ui.slot = i; Snd.click(); });
    });
    // catálogo
    const ids = Object.keys(SP), key = SLOTS[ui.slot][0];
    ids.forEach((id, i) => {
      const x = 312 + (i % 4) * 81, y = 98 + Math.floor(i / 4) * 58, ok = has(id), on = look[key] === id, P = SP[id];
      G.rr(x, y, 77, 54, 8); c.fillStyle = on ? 'rgba(77,255,154,.14)' : 'rgba(10,15,22,.85)'; c.fill(); c.lineWidth = on ? 2.5 : 1; c.strokeStyle = on ? G.COL.GREEN : '#2c3a4a'; c.stroke();
      c.globalAlpha = ok ? 1 : 0.28; logo(c, id, x + 38.5, y + 20, 66, 22); c.globalAlpha = 1;
      if (ok) G.text(on ? '✔ PUESTO' : 'PONER', x + 38.5, y + 46, 9.5, on ? G.COL.GREEN : '#bfe1ff', 'center', 800);
      else { G.text('🔒', x + 10, y + 12, 10, '#ffffff', 'center', 700); G.text(P.r.t, x + 38.5, y + 46, 8.5, P.r.g ? '#7fe8ff' : '#ffb347', 'center', 700); }
      G.hit(x, y, 77, 54, () => {
        if (!ok) {
          if (P.r.g) { if (Save.unlockGems('patro:' + id, P.r.g)) { Snd.gem(); G.toast('🏷️ ' + P.n + ' ya es tu patrocinador', '#bff1ff'); } else G.abrirTienda ? G.abrirTienda('gemas', 'patro') : G.toast('Te faltan diamantes', '#bff1ff'); }
          else { Snd.beep(220, 0.08); G.toast('🔒 ' + P.r.t, '#ffb347'); }
          return;
        }
        look[key] = on ? '' : id; Save.write(); Snd.fx ? Snd.click() : 0; if (!on) { G.vib && G.vib([12]); G.Guia && G.Guia.marcarEstilo(); }
      });
    });
  };
  // aviso en el menú cuando un patrocinador nuevo te quiere
  const home = S.home;
  S.home = function () {
    const r = home.apply(this, arguments);
    if (G.mode === 'home' && !G.SOLO_MOTOS && G.save && !(G.clock % 1 < 0.95) && !(G.Guia && G.Guia.paso())) { // v0.83: no durante la guía (se tapaba con el premio diario)
      const seen = G.save.patroSeen = G.save.patroSeen || {};
      for (const id in SP) if (SP[id].r && !SP[id].r.g && !seen[id] && has(id)) { seen[id] = 1; Save.write(); G.toast('🏷️ ¡' + SP[id].n + (SP[id].sub ? ' ' + SP[id].sub : '') + ' quiere patrocinarte! TALLER › VINILOS', '#ffd36b'); break; }
    }
    return r;
  };
  root.Patro = { SP, SLOTS, has, bonus, logo, paint };
})(window);
