// Modo historia (v0.14): mapa de Puerto Rojo, diálogos con los personajes, decisiones, carreras y finales.
// El guion está en js/historia_datos.js.
(function (root) {
  'use strict';
  const G = root.G, W = 640, H = 360, S = G.screens;
  const HD = () => root.HISTORIA;
  const ui = { typed: 0, lastKey: '', shake: 0 };
  const go = m => { G.mode = m; Snd.click(); };

  function fresh() { return { esc: HD().INICIO, paso: 0, rel: {}, honor: 0, rep: 0, marcas: {}, hechas: {}, finales: (G.save.story && G.save.story.finales) || {}, apodo: 'Chispa', fin: null, vista: {} }; }
  const st = () => { if (!G.save.story) G.save.story = fresh(); return G.save.story; };
  const scene = () => HD().E[st().esc];
  const step = () => { const e = scene(); return e && e.pasos[st().paso]; };
  const sub = t => String(t).replace(/\{apodo\}/g, st().apodo).replace(/\{coche\}/g, Cars.fullName(G.save.cur));

  function fx(f) {
    if (!f) return; const s = st();
    if (f.rel) for (const k in f.rel) s.rel[k] = (s.rel[k] || 0) + f.rel[k];
    if (f.honor) s.honor += f.honor;
    if (f.rep) s.rep += f.rep;
    if (f.marcas) Object.assign(s.marcas, f.marcas);
  }
  function goto(id) { const s = st(); s.hechas[s.esc] = 1; s.esc = id; s.paso = 0; ui.typed = 0; Save.write(); }
  function next() { st().paso++; ui.typed = 0; Save.write(); auto(); }
  // Pasos que se resuelven solos (premios, saltos, finales)
  function auto() {
    for (let n = 0; n < 50; n++) {
      const p = step(), s = st();
      if (!p) { const e = scene(); if (!e) return; goto(HD().INICIO); return; }
      if (Array.isArray(p) || p.elige || p.apodo || p.carrera || p.libre || p.requiere) return;
      if (p.premio || p.fx) {
        if (p.fx) fx(p.fx);
        if (p.premio) {
          const P = p.premio;
          if (P.dinero > 0) Save.earn(P.dinero); else if (P.dinero < 0) { G.save.money = Math.max(0, G.save.money + P.dinero); Save.write(); }
          if (P.gemas) Save.gemsEarn(P.gemas);
          if (P.fx) fx(P.fx);
          const parts = []; if (P.dinero) parts.push((P.dinero > 0 ? '+' : '') + G.money(P.dinero)); if (P.gemas) parts.push('+' + P.gemas + ' diamantes');
          if (parts.length) { G.toast(parts.join(' · '), G.COL.GOLD); Snd.cash(); }
        }
        s.paso++; continue;
      }
      if (p.si) { for (const [c, id] of p.si) if (!c || c(s)) { goto(id); break; } continue; }
      if (p.ir) { goto(p.ir); continue; }
      if (p.fin) return; // la pantalla del final lo enseña
      s.paso++;
    }
  }
  // ---------- Carreras de la historia ----------
  function raceOpts(p) {
    const C = p.carrera, r = C.rival, s = st();
    const cfg = Object.assign(Cars.defaultCfg(r.body), r.look), spec = Cars.spec(r.body, r.up);
    const sk = root.SKILL[r.skill] || root.SKILL.medio;
    const pack = (r.pack || []).map(([name, body, look], i) => ({ name, cfg: Object.assign(Cars.defaultCfg(body), look), spec: Cars.spec(body, r.up), skill: sk, perf: [0.97, 0.99, 1.0][i] }));
    const pj = HD().PJ[r.who] || {};
    return { rivalName: r.name, rivalCfg: cfg, rivalSpec: spec, rivalUp: r.up, rivalFace: pj.cara, skill: sk, reward: r.reward, map: r.map, dist: r.dist, pack, career: -1, back: 'talk',
      story: { gana: p.gana, pierde: p.pierde, gems: r.gems, amanyo: C.amanyo }, tutorial: C.tutorial, myPerf: s.marcas.sabotaje ? 0.96 : s.marcas.ayudaRata && st().esc === 'c4e' ? 1.03 : 1 };
  }
  // Vuelta de una carrera (o del reto de conducción libre)
  function after(win) {
    const p = step(); if (!p) return;
    const s = st();
    if (p.carrera) {
      if (win && p.carrera.rival.gems && !s.vista['g:' + s.esc]) { s.vista['g:' + s.esc] = 1; Save.gemsEarn(p.carrera.rival.gems); G.toast('+' + p.carrera.rival.gems + ' diamantes', '#7fe8ff'); }
      if (s.marcas.sabotaje) s.marcas.sabotaje = 0;
      if (win) goto(p.gana); else if (p.pierde) goto(p.pierde); else { Save.write(); }
    } else if (p.libre && win) goto(p.ok);
    auto(); G.mode = 'talk';
  }
  // ---------- Dibujo de caras ----------
  function portrait(c, who, x, y, size, flip) {
    const P = HD().PJ[who] || HD().PJ.narr, im = P.cara && Scenes.img(P.cara);
    c.save();
    const gl = c.createRadialGradient(x, y + size * 0.1, 4, x, y + size * 0.1, size * 0.75); gl.addColorStop(0, P.col + '55'); gl.addColorStop(1, P.col + '00');
    c.fillStyle = gl; c.fillRect(x - size, y - size, size * 2, size * 2);
    if (im) { if (flip) { c.translate(x, 0); c.scale(-1, 1); c.translate(-x, 0); } c.drawImage(im, x - size / 2, y - size / 2, size, size * im.height / im.width); }
    else { // silueta: cabeza, hombros y detalle según el personaje
      const s = size / 240; c.translate(x, y - size * 0.05);
      const g = c.createLinearGradient(0, -110 * s, 0, 120 * s); g.addColorStop(0, '#2a3440'); g.addColorStop(1, '#0d1218'); c.fillStyle = g;
      const one = dx => { c.beginPath(); c.ellipse(dx, -40 * s, 40 * s, 48 * s, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(dx - 95 * s, 120 * s); c.quadraticCurveTo(dx - 90 * s, 20 * s, dx, 10 * s); c.quadraticCurveTo(dx + 90 * s, 20 * s, dx + 95 * s, 120 * s); c.closePath(); c.fill(); };
      if (P.dos) { c.save(); c.globalAlpha = 0.75; one(-48 * s); c.restore(); one(40 * s); } else one(0);
      c.strokeStyle = P.col; c.lineWidth = 3 * s; c.beginPath(); c.ellipse(P.dos ? 40 * s : 0, -40 * s, 41 * s, 49 * s, 0, 0, 7); c.stroke();
      if (P.gorra) { c.fillStyle = '#1b2a44'; c.fillRect(-46 * s, -96 * s, 92 * s, 26 * s); c.fillRect(-60 * s, -74 * s, 120 * s, 8 * s); c.fillStyle = '#ffd36b'; c.fillRect(-8 * s, -90 * s, 16 * s, 12 * s); }
      c.fillStyle = P.col; c.fillRect(-60 * s, 70 * s, 120 * s, 5 * s);
    }
    c.restore();
  }
  // ---------- Fondo del lugar ----------
  function backdrop(c, lugar) {
    const L = HD().LUGARES[lugar] || HD().LUGARES.taller, f = L.fondo, im = Scenes.img(f);
    if (im) { const k = Math.max(W / im.width, H / im.height); c.drawImage(im, (W - im.width * k) / 2, (H - im.height * k) / 2, im.width * k, im.height * k); }
    else if (Scenes.SCENES[f]) { Scenes.draw(c, f, G.clock * 2, 40, G.clock, { W, top: 0, horizon: 170, roadTop: 220, laneY: 9999, curbY: 344, bottom: H }); Scenes.rain(c, f, G.clock, { W, top: 0, bottom: H }, 0); }
    else { c.fillStyle = G.COL.BG; c.fillRect(0, 0, W, H); }
  }

  // ---------- Pantalla: mapa de la historia ----------
  S.story = () => {
    const c = G.ctx, s = st(), D = HD(), e = scene(), map = Scenes.img('mapa_historia');
    if (map) c.drawImage(map, 0, 0, W, H); else { c.fillStyle = '#0b1620'; c.fillRect(0, 0, W, H); }
    c.fillStyle = 'rgba(5,9,14,.25)'; c.fillRect(0, 0, W, H);
    G.header('HISTORIA · PUERTO ROJO', () => go('home'));
    // lugares
    const here = e && e.lugar, pulse = 0.5 + 0.5 * Math.sin(G.clock * 4);
    for (const k in D.LUGARES) {
      const L = D.LUGARES[k], cur = k === here && !s.fin;
      const visited = Object.keys(s.hechas).some(id => D.E[id] && D.E[id].lugar === k);
      if (cur) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(L.x, L.y, 2, L.x, L.y, 30 + pulse * 10); g.addColorStop(0, 'rgba(255,122,47,.8)'); g.addColorStop(1, 'rgba(255,122,47,0)'); c.fillStyle = g; c.fillRect(L.x - 44, L.y - 44, 88, 88); c.restore(); }
      c.beginPath(); c.arc(L.x, L.y, cur ? 10 : 7, 0, 7); c.fillStyle = cur ? G.COL.ORANGE : visited ? '#3d8bff' : '#2a3440'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#ffffff'; c.stroke();
      c.font = '800 11px "Saira Condensed", sans-serif'; const tw = c.measureText(G.L(L.n)).width + 12;
      G.rr(L.x - tw / 2, L.y + 13, tw, 16, 8); c.fillStyle = cur ? 'rgba(255,122,47,.92)' : 'rgba(6,10,16,.8)'; c.fill();
      G.text(L.n, L.x, L.y + 25, 11, cur ? '#1a0d05' : '#d5e0ea', 'center', 800);
      if (cur) G.hit(L.x - 40, L.y - 24, 80, 56, () => { auto(); go('talk'); });
    }
    // ficha: capítulo, objetivo y relaciones
    G.rr(8, 50, 214, s.fin ? 120 : 104, 10); c.fillStyle = 'rgba(6,10,16,.86)'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#2c3a4a'; c.stroke();
    if (e && !s.fin) {
      G.text(D.CAPS[e.cap], 18, 70, 12, G.COL.ORANGE, 'left', 800, true);
      G.wrap('Siguiente: ' + e.titulo + ' · ' + D.LUGARES[e.lugar].n, 18, 88, 196, 11, '#ffffff', 13, 'left', 700);
    } else if (s.fin) {
      G.text('HISTORIA COMPLETADA', 18, 70, 13, G.COL.GOLD, 'left', 900, true);
      G.wrap('Final: ' + D.FINALES[s.fin].t + '. Hay ' + Object.keys(D.FINALES).length + ' finales: vuelve a empezar y elige otro camino.', 18, 88, 196, 11, '#ffffff', 13, 'left', 700);
    }
    G.text('Honor ' + (s.honor > 0 ? '+' : '') + s.honor + ' · Fama ' + s.rep, 18, s.fin ? 146 : 128, 11, G.COL.INK, 'left', 700);
    let x = 18; const ry = s.fin ? 162 : 144;
    for (const k of ['nils', 'rata', 'nova', 'toro', 'reina']) {
      if (s.rel[k] === undefined && !(k === 'nils')) continue;
      const v = s.rel[k] || 0; c.fillStyle = HD().PJ[k].col; c.beginPath(); c.arc(x + 4, ry - 4, 4, 0, 7); c.fill();
      G.text(HD().PJ[k].n + ' ' + (v > 0 ? '+' : '') + v, x + 11, ry, 9.5, v < 0 ? G.COL.RED : '#d5e0ea', 'left', 700); c.font = '700 9.5px "Saira Condensed", sans-serif'; x += c.measureText(G.L(HD().PJ[k].n + ' ' + (v > 0 ? '+' : '') + v)).width + 22;
    }
    // finales conseguidos
    const F = D.FINALES, got = Object.keys(s.finales).length;
    G.rr(W - 168, 50, 160, 22, 8); c.fillStyle = 'rgba(6,10,16,.86)'; c.fill();
    G.text('Finales: ' + got + ' / ' + Object.keys(F).length, W - 88, 65, 11, got ? G.COL.GOLD : G.COL.INK, 'center', 800);
    if (!s.fin) G.button(W - 168, 300, 160, 46, 'CONTINUAR', 'primary', () => { auto(); go('talk'); }, 18);
    else G.button(W - 168, 300, 160, 46, 'EMPEZAR DE NUEVO', 'primary', () => { G.save.story = fresh(); Save.write(); go('story'); }, 14);
    G.button(W - 168, 256, 160, 36, 'TALLER', 'ghost', () => { G.backTo = 'story'; go('garage'); }, 14);
  };

  // ---------- Pantalla: diálogo ----------
  S.talk = () => {
    const c = G.ctx, s = st(), e = scene(); if (!e) { go('story'); return; }
    const p = step();
    backdrop(c, e.lugar);
    const vg = c.createLinearGradient(0, 0, 0, H); vg.addColorStop(0, 'rgba(3,6,10,.55)'); vg.addColorStop(0.5, 'rgba(3,6,10,.2)'); vg.addColorStop(1, 'rgba(3,6,10,.85)');
    c.fillStyle = vg; c.fillRect(0, 0, W, H);
    // cabecera: capítulo y título
    G.text(HD().CAPS[e.cap].toUpperCase(), 14, 22, 11, G.COL.ORANGE, 'left', 800, true);
    G.outlined(e.titulo, 14, 46, 22, '#ffffff', 'left', 4);
    G.button(W - 92, 8, 84, 28, 'MAPA', 'ghost', () => go('story'), 12);
    if (!p) { go('story'); return; }
    if (p.fin) return ending(c, p.fin);
    if (Array.isArray(p)) return line(c, p);
    if (p.apodo) return pickName(c, p.apodo);
    if (p.elige) return choose(c, p.elige);
    if (p.carrera) return racePanel(c, p);
    if (p.libre) return librePanel(c, p);
    if (p.requiere) return needPanel(c, p);
    auto();
  };
  function box(c, h) { G.rr(14, H - h - 12, W - 28, h, 12); c.fillStyle = 'rgba(6,10,16,.92)'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#2c3a4a'; c.stroke(); }
  function line(c, p) {
    const [who, txt] = p, P = HD().PJ[who] || HD().PJ.narr, t = sub(G.L(txt)), // v0.87: se traduce entero antes de escribirlo letra a letra
      key = st().esc + ':' + st().paso;
    if (ui.lastKey !== key) { ui.lastKey = key; ui.typed = 0; if (who !== 'narr') Snd.beep(who === 'tu' ? 700 : 520, 0.025); }
    ui.typed = Math.min(t.length, ui.typed + 1.6);
    const npc = who !== 'narr' && who !== 'tu';
    if (npc) portrait(c, who, 128, 178, 214);
    if (who === 'tu') { const b = Cars.BODIES[G.save.cur], Pp = 210 / (b.L * Cars.K); Cars.draw(c, Save.car().look, W - 40, 252, Pp, 0, { beam: true }); }
    box(c, 104);
    if (P.n) { const nm = sub(P.n); c.font = 'italic 900 16px "Saira Condensed", sans-serif'; const w = c.measureText(G.L(nm)).width + 26;
      G.rr(28, H - 128, w, 26, 9); c.fillStyle = P.col; c.fill(); G.text(nm, 41, H - 110, 16, '#0b0f14', 'left', 900, true);
      if (P.rol) G.text(P.rol, 36 + w, H - 110, 10.5, G.COL.MUTED, 'left', 700); }
    G.wrap(t.slice(0, ui.typed | 0), 32, H - 84, W - 70, who === 'narr' ? 14 : 15, who === 'narr' ? '#c9d6e3' : '#ffffff', 19, 'left', who === 'narr' ? 600 : 700);
    if (ui.typed >= t.length && (G.clock * 2 | 0) % 2) G.text('▼', W - 34, H - 22, 12, G.COL.ORANGE, 'center', 900);
    G.hit(0, 56, W, H - 56, () => { if (ui.typed < t.length) ui.typed = t.length; else next(); });
  }
  function pickName(c, list) {
    portrait(c, 'nils', 128, 178, 214); box(c, 112);
    G.text('Elige tu apodo', 32, H - 98, 15, '#ffffff', 'left', 800, true);
    list.forEach((n, i) => G.button(32 + (i % 3) * 196, H - 86 + Math.floor(i / 3) * 40, 186, 34, n, 'ghost', () => { st().apodo = n; Snd.click(); next(); }, 15));
  }
  function choose(c, opts) {
    box(c, 34 + opts.length * 40);
    G.text('¿Qué haces?', 32, H - opts.length * 40 - 22, 13, G.COL.ORANGE, 'left', 800, true);
    opts.forEach((o, i) => {
      const y = H - opts.length * 40 - 12 + i * 40;
      G.button(28, y, W - 56, 34, '', 'ghost', () => { fx(o.fx); Snd.click(); goto(o.ir); auto(); }, 13);
      G.text(sub(o.t), 44, y + 22, 13.5, '#ffffff', 'left', 700);
    });
  }
  function racePanel(c, p) {
    const r = p.carrera.rival, pj = HD().PJ[r.who] || {}, D = Phys.DISTS[r.dist] || Phys.DISTS.cuarto;
    portrait(c, r.who, 128, 170, 200);
    G.panel(268, 70, 358, 230, 0.93);
    G.text(p.carrera.tutorial ? 'CARRERA DE PRÁCTICA' : p.carrera.amanyo ? 'CARRERA AMAÑADA' : 'CARRERA', 286, 96, 13, p.carrera.amanyo ? G.COL.RED : G.COL.ORANGE, 'left', 900, true);
    G.outlined('VS ' + r.name.toUpperCase(), 286, 126, 24, '#ffffff');
    G.text(Cars.fullName(r.body) + (r.pack ? ' y ' + r.pack.length + ' más' : ''), 286, 146, 12, G.COL.INK, 'left', 700);
    G.text(Scenes.SCENES[r.map].name + ' · ' + D.name + (r.pack ? ' · 1 contra 4' : ''), 286, 164, 12, G.COL.INK, 'left', 700);
    const mine = Cars.estimate(G.save.cur, Save.car().up), theirs = Cars.estimate(r.body, r.up);
    G.text('Tu coche: ' + Cars.fullName(G.save.cur) + ' · ' + Cars.power(G.save.cur, Save.car().up) + ' CV', 286, 188, 11, '#9fb2c6', 'left', 700);
    G.text('¼ milla: tú ~' + G.fmt(mine, 2) + ' s · rival ~' + G.fmt(theirs, 2) + ' s', 286, 204, 11, mine <= theirs ? G.COL.GREEN : G.COL.RED, 'left', 700);
    if (r.reward) G.text('Premio ' + G.money(r.reward) + (r.gems ? ' + ' + r.gems + ' diamantes' : ''), 286, 226, 13, G.COL.GOLD, 'left', 800);
    if (p.carrera.amanyo) G.text('Tienes que PERDER (por poco) para cumplir el trato.', 286, 226, 11.5, G.COL.RED, 'left', 800);
    G.button(286, 246, 200, 42, '¡A CORRER!', 'primary', () => { Snd.click(); G.Race.start(raceOpts(p)); }, 19);
    G.button(494, 246, 116, 42, 'TALLER', 'ghost', () => { G.backTo = 'talk'; go('garage'); }, 13);
  }
  function librePanel(c, p) {
    G.panel(160, 90, 320, 190, 0.93);
    G.text('RETO DE CONDUCCIÓN LIBRE', W / 2, 120, 14, G.COL.ORANGE, 'center', 900, true);
    G.wrap(p.libre.pelos + ' adelantamientos por los pelos en un paseo por ' + Scenes.SCENES[p.libre.mapa].name + '.', W / 2, 150, 280, 14, '#ffffff', 18, 'center', 700);
    G.text('Cambia de carril con ▲▼ y pasa rozando a los coches.', W / 2, 200, 11, G.COL.INK, 'center', 600);
    G.button(200, 222, 240, 42, 'EMPEZAR', 'primary', () => { Snd.click(); G.Libre.start(p.libre.mapa, { story: true, pelos: p.libre.pelos }); }, 18);
  }
  function needPanel(c, p) {
    const pw = Cars.power(G.save.cur, Save.car().up);
    if (pw >= p.requiere.cv) { next(); return; }
    portrait(c, 'reina', 128, 170, 200);
    G.panel(268, 90, 358, 190, 0.93);
    G.text('NECESITAS MÁS COCHE', 286, 118, 14, G.COL.RED, 'left', 900, true);
    G.wrap(sub(p.texto), 286, 144, 320, 13, '#ffffff', 17, 'left', 700);
    G.text('Tu coche ahora: ' + pw + ' CV', 286, 200, 12, G.COL.INK, 'left', 700);
    G.button(286, 222, 156, 40, 'TALLER', 'primary', () => { G.backTo = 'talk'; go('garage'); }, 15);
    G.button(450, 222, 160, 40, 'CONCESIONARIO', 'ghost', () => go('dealer'), 13);
  }
  function ending(c, k) {
    const s = st(), F = HD().FINALES[k];
    if (!s.finales[k]) { s.finales[k] = 1; Save.gemsEarn(F.gemas); G.toast('+' + F.gemas + ' diamantes por el final', '#7fe8ff'); }
    s.fin = k; Save.write();
    c.fillStyle = 'rgba(3,6,10,.6)'; c.fillRect(0, 0, W, H);
    G.panel(110, 70, 420, 220, 0.95);
    G.text('FIN', W / 2, 104, 14, G.COL.ORANGE, 'center', 900, true);
    G.outlined(F.t.toUpperCase(), W / 2, 140, 26, G.COL.GOLD, 'center');
    G.wrap(F.d, W / 2, 172, 360, 14, '#ffffff', 18, 'center', 700);
    G.text('Finales conseguidos: ' + Object.keys(s.finales).length + ' de ' + Object.keys(HD().FINALES).length, W / 2, 222, 12, G.COL.INK, 'center', 700);
    G.button(150, 240, 160, 38, 'VER EL MAPA', 'ghost', () => go('story'), 14);
    G.button(330, 240, 160, 38, 'OTRO CAMINO', 'primary', () => { G.save.story = fresh(); Save.write(); go('story'); }, 14);
  }
  G.Story = { st, after, fresh, auto, portrait, ui };
})(window);
