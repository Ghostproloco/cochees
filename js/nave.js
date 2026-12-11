// Mi garaje (v0.14): tus coches aparcados, decoración que se compra y código para enseñárselo a otros.
(function (root) {
  'use strict';
  const G = root.G, W = 640, H = 360, S = G.screens;
  const ui = { page: 0, deco: false, cat: 'pared', visit: null, code: '' };
  const go = m => { G.mode = m; Snd.click(); };
  // Catálogo: precio en euros (p) o en diamantes (g)
  const DECO = {
    pared: { n: 'Pared', o: { ladrillo: { n: 'Ladrillo', p: 0 }, hormigon: { n: 'Hormigón', p: 2500 }, chapa: { n: 'Chapa', p: 3500 }, azulejo: { n: 'Azulejo blanco', p: 5000 }, negra: { n: 'Negra mate', g: 10 } } },
    suelo: { n: 'Suelo', o: { hormigon: { n: 'Hormigón', p: 0 }, damero: { n: 'Damero', p: 4000 }, epoxi: { n: 'Epoxi negro', p: 6000 }, rejilla: { n: 'Rejilla', p: 3000 }, rojo: { n: 'Epoxi rojo', g: 10 } } },
    luz: { n: 'Luces', o: { blanca: { n: 'Blanca', p: 0 }, calida: { n: 'Cálida', p: 1500 }, rosa: { n: 'Neón rosa', p: 3000 }, azul: { n: 'Neón azul', p: 3000 }, fiesta: { n: 'Fiesta', g: 15 } } },
    cartel: { n: 'Cartel', o: { no: { n: 'Ninguno', p: 0 }, redline: { n: 'REDLINE', p: 2000 }, apodo: { n: 'Tu apodo', g: 8 }, nils: { n: 'TALLER NILS', p: 2500 }, asfalto: { n: 'HAMBRE DE ASFALTO', p: 3000 }, corona: { n: 'Corona', g: 12 } } },
    posters: { n: 'Pósters', o: { no: { n: 'Ninguno', p: 0 }, clasicos: { n: 'Clásicos', p: 800 }, japo: { n: 'JDM', p: 800 }, carreras: { n: 'Carreras', p: 1200 }, chicas: { n: 'Pilotos', p: 1200 } } },
    extra: { n: 'Extras', o: { no: { n: 'Nada', p: 0 }, herramientas: { n: 'Carro de herramientas', p: 1500 }, neumaticos: { n: 'Neumáticos', p: 900 }, banderas: { n: 'Banderas', p: 1200 }, refrescos: { n: 'Máquina de refrescos', p: 2500 }, sofa: { n: 'Sofá', p: 3000 }, elevador: { n: 'Elevador', g: 15 } } },
  };
  const NEONC = { redline: '#ff7a2f', apodo: '#2fd6ff', nils: '#3d8bff', asfalto: '#ff4fd8', corona: '#ffd36b' };
  const gar = () => G.save.gar;
  const cur = k => (ui.visit ? ui.visit.d : gar().deco)[k] || Object.keys(DECO[k].o)[0];
  const owns = (k, v) => { const o = DECO[k].o[v]; return (!o.p && !o.g) || !!gar().owned[k + ':' + v]; };
  function buy(k, v) {
    const o = DECO[k].o[v];
    if (!owns(k, v)) {
      if (o.g) { if (!Save.gemsSpend(o.g)) { G.toast('Te faltan diamantes'); return; } }
      else if (!Save.spend(o.p)) { G.toast('Te falta dinero'); return; }
      gar().owned[k + ':' + v] = 1; Snd.cash();
    } else Snd.click();
    gar().deco[k] = v; Save.write();
  }
  // ---------- Código para compartir ----------
  const LOOK_KEYS = ['body', 'paint', 'finish', 'wheel', 'rim', 'size', 'sticker', 'stickerColor', 'num', 'height', 'caliper', 'tire', 'lights', 'neon', 'neonMode', 'kit', 'kitColor', 'tip', 'decal', 'outlet', 'smoke', 'diesel'];
  function code() {
    const ids = Object.keys(G.save.cars).slice(0, 12);
    const d = { a: G.save.story ? G.save.story.apodo : 'Piloto', c: ids.map(id => LOOK_KEYS.map(k => G.save.cars[id].look[k])), d: gar().deco, f: G.save.story ? Object.keys(G.save.story.finales || {}) : [] };
    return btoa(unescape(encodeURIComponent(JSON.stringify(d)))).replace(/=+$/, '');
  }
  function decode(s) {
    try {
      const d = JSON.parse(decodeURIComponent(escape(atob(s.trim().replace(/^.*garaje=/, '')))));
      const cars = (d.c || []).map(v => { const o = {}; LOOK_KEYS.forEach((k, i) => { if (v[i] !== undefined && v[i] !== null) o[k] = v[i]; }); return Cars.BODIES[o.body] ? Object.assign(Cars.defaultCfg(o.body), o) : null; }).filter(Boolean);
      return { a: String(d.a || 'Piloto').slice(0, 20), cars, d: d.d || {}, f: d.f || [] };
    } catch (e) { return null; }
  }
  function share() {
    const c = code(), url = location.href.split('#')[0] + '#garaje=' + c;
    ui.code = url;
    if (navigator.share) navigator.share({ title: 'Mi garaje de Redline Rush', url }).catch(() => {});
    else if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => G.toast('Enlace copiado: pégalo donde quieras', G.COL.GREEN), () => {});
  }
  function visitAsk() {
    const s = root.prompt ? root.prompt('Pega el enlace o el código del garaje de tu amigo:') : null;
    if (!s) return;
    if (root.Cloud) { root.Cloud.send({ type: 'visit', code: s }); return; }
    const v = decode(s); if (!v) { G.toast('Ese código no vale'); return; }
    ui.visit = v; ui.page = 0; go('nave');
  }
  // Abrir un enlace con #garaje=...
  function fromHash() { const m = /garaje=([A-Za-z0-9+/_-]+)/.exec(location.hash || ''); if (!m) return false; const v = decode(m[1]); if (!v) return false; ui.visit = v; return true; }

  // ---------- Dibujo de la sala ----------
  const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  function room(c, t) {
    const wall = cur('pared'), floor = cur('suelo'), luz = cur('luz'), FY = 252;
    // pared
    const WC = { ladrillo: ['#5a2f26', '#6e3a2e'], hormigon: ['#4a4f57', '#585e67'], chapa: ['#3e4650', '#56606c'], azulejo: ['#cfd6dd', '#e6ebf0'], negra: ['#121418', '#1b1e24'] }[wall];
    c.fillStyle = WC[0]; c.fillRect(0, 0, W, FY);
    const r = rnd(7);
    if (wall === 'ladrillo') for (let y = 0; y < FY; y += 9) for (let x = (y / 9 % 2) * -12; x < W; x += 24) { c.fillStyle = `rgba(${150 + r() * 40 | 0},${70 + r() * 25 | 0},${50 + r() * 20 | 0},.55)`; c.fillRect(x + 1, y + 1, 22, 7); }
    if (wall === 'chapa') for (let x = 0; x < W; x += 12) { c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(x, 0, 4, FY); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x + 9, 0, 3, FY); }
    if (wall === 'azulejo') { c.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 0; y < FY; y += 16) c.fillRect(0, y, W, 1); for (let x = 0; x < W; x += 16) c.fillRect(x, 0, 1, FY); }
    if (wall === 'hormigon') for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(255,255,255,${r() * 0.05})`; c.fillRect(r() * W, r() * FY, 2 + r() * 3, 1 + r() * 2); }
    // zócalo
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, FY - 22, W, 22); c.fillStyle = '#ffc53d'; for (let x = 0; x < W; x += 28) { c.beginPath(); c.moveTo(x, FY); c.lineTo(x + 14, FY); c.lineTo(x + 28, FY - 8); c.lineTo(x + 14, FY - 8); c.fill(); }
    // suelo en perspectiva
    const FC = { hormigon: ['#5d636b', '#3c4148'], damero: ['#e9edf1', '#1b1e23'], epoxi: ['#15171b', '#0c0d10'], rejilla: ['#3a3f46', '#2a2e34'], rojo: ['#7a1420', '#4a0b12'] }[floor];
    const fg = c.createLinearGradient(0, FY, 0, H); fg.addColorStop(0, FC[1]); fg.addColorStop(1, FC[0]); c.fillStyle = fg; c.fillRect(0, FY, W, H - FY);
    if (floor === 'damero') for (let row = 0; row < 7; row++) { const y0 = FY + Math.pow(row / 7, 1.6) * (H - FY), y1 = FY + Math.pow((row + 1) / 7, 1.6) * (H - FY); for (let i = -12; i < 12; i++) if ((i + row) % 2 === 0) { const x0 = W / 2 + i * 30 * (1 + row * 0.5), x1 = W / 2 + (i + 1) * 30 * (1 + row * 0.5), x2 = W / 2 + (i + 1) * 30 * (1 + (row + 1) * 0.5), x3 = W / 2 + i * 30 * (1 + (row + 1) * 0.5); c.fillStyle = FC[1]; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y0); c.lineTo(x2, y1); c.lineTo(x3, y1); c.fill(); } }
    if (floor === 'rejilla') { c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1; for (let i = -20; i < 20; i++) { c.beginPath(); c.moveTo(W / 2 + i * 22, FY); c.lineTo(W / 2 + i * 60, H); c.stroke(); } }
    // plazas pintadas en el suelo
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; for (const x of [32, 222, 418, 608]) { c.beginPath(); c.moveTo(x + (x - W / 2) * 0.02, FY + 4); c.lineTo(x + (x - W / 2) * 0.25, H); c.stroke(); }
    // luces del techo
    const LC = { blanca: '230,240,255', calida: '255,200,140', rosa: '255,80,200', azul: '70,140,255', fiesta: null }[luz];
    for (let i = 0; i < 3; i++) {
      const x = 125 + i * 195, col = LC || ['255,80,200', '70,140,255', '120,255,160'][(i + (t * 2 | 0)) % 3];
      c.fillStyle = `rgb(${col})`; c.fillRect(x - 50, 4, 100, 4);
      const g = c.createRadialGradient(x, 8, 2, x, 8, 190); g.addColorStop(0, `rgba(${col},.32)`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - 200, 0, 400, H);
    }
  }
  function sign(c, t) {
    const k = cur('cartel'); if (k === 'no') return;
    const txt = { redline: 'REDLINE', apodo: (ui.visit ? ui.visit.a : (G.save.story ? G.save.story.apodo : 'PILOTO')).toUpperCase(), nils: 'TALLER NILS', asfalto: 'HAMBRE DE ASFALTO', corona: '♛ CORONA ♛' }[k], col = NEONC[k];
    const fl = 0.85 + 0.15 * Math.sin(t * 13) * (Math.sin(t * 0.7) > 0.95 ? 1 : 0);
    c.save(); c.font = 'italic 900 34px "Saira Condensed", sans-serif'; c.textAlign = 'center';
    c.shadowColor = col; c.shadowBlur = 22; c.globalAlpha = fl; c.fillStyle = col; c.fillText(txt, W / 2, 62);
    c.shadowBlur = 6; c.fillStyle = '#ffffff'; c.globalAlpha = 0.7 * fl; c.fillText(txt, W / 2, 62); c.restore();
  }
  function posters(c) {
    const k = cur('posters'); if (k === 'no') return;
    const cols = { clasicos: ['#e63946', '#ffc53d', '#3d8bff'], japo: ['#ff4fd8', '#2fd6ff', '#f4f4f4'], carreras: ['#1fbf75', '#ff7a2f', '#ffffff'], chicas: ['#ff5fa8', '#8f4dff', '#ffd36b'] }[k];
    [[208, 96], [424, 96]].forEach(([x, y], i) => {
      c.save(); c.translate(x, y); c.rotate(i ? 0.03 : -0.04);
      c.fillStyle = '#f2efe6'; c.fillRect(-26, -34, 52, 70); c.fillStyle = cols[i]; c.fillRect(-22, -30, 44, 46);
      const ids = Object.keys(Cars.BODIES), id = ids[(i * 17 + k.length * 5) % ids.length], cfg = Cars.defaultCfg(id); cfg.paint = cols[(i + 1) % 3];
      Cars.draw(c, cfg, 20, 12, 40 / (Cars.BODIES[id].L * Cars.K), 0, {});
      c.fillStyle = '#1b1e23'; c.font = 'italic 900 9px "Saira Condensed", sans-serif'; c.textAlign = 'center'; c.fillText(k === 'chicas' ? 'PILOTOS' : k.toUpperCase(), 0, 28);
      c.restore();
    });
  }
  function trophies(c) {
    // estantería con los trofeos: finales de la historia y jefes ganados
    const n = (ui.visit ? ui.visit.f.length : G.save.story ? Object.keys(G.save.story.finales || {}).length : 0) + (ui.visit ? 0 : Math.min(3, Math.floor(G.save.career / 5)));
    c.fillStyle = '#2a1d14'; c.fillRect(14, 150, 120, 5); c.fillRect(14, 196, 120, 5);
    for (let i = 0; i < Math.min(8, n); i++) { const im = Scenes.img(i < 3 ? 'trofeo_oro' : 'trofeo_plata'); if (im) c.drawImage(im, 18 + (i % 4) * 29, i < 4 ? 122 : 168, 26, 28); }
    if (!n) G.text('(trofeos)', 74, 144, 9, 'rgba(255,255,255,.35)', 'center', 700);
  }
  function extra(c) {
    const k = cur('extra'); if (k === 'no') return;
    c.save();
    if (k === 'herramientas') { c.fillStyle = '#c62828'; c.fillRect(560, 196, 64, 56); c.fillStyle = '#8e1c1c'; for (let i = 0; i < 4; i++) c.fillRect(564, 202 + i * 12, 56, 2); c.fillStyle = '#c9ced6'; c.fillRect(586, 192, 14, 4); }
    if (k === 'neumaticos') for (let i = 0; i < 4; i++) { c.fillStyle = '#16181c'; c.beginPath(); c.ellipse(598, 246 - i * 13, 26, 8, 0, 0, 7); c.fill(); c.strokeStyle = '#2e3138'; c.lineWidth = 2; c.stroke(); }
    if (k === 'banderas') { for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#111' : '#f4f4f4'; c.fillRect(150 + i * 60, 18, 60, 4); c.fillStyle = ['#e63946', '#ffc53d', '#3d8bff', '#1fbf75', '#ff7a2f', '#8f4dff'][i]; c.beginPath(); c.moveTo(152 + i * 60, 22); c.lineTo(178 + i * 60, 22); c.lineTo(165 + i * 60, 40); c.fill(); } }
    if (k === 'refrescos') { c.fillStyle = '#b71c1c'; c.fillRect(570, 140, 54, 112); c.fillStyle = '#ffeb3b'; c.fillRect(576, 150, 42, 52); c.fillStyle = '#e8f4ff'; c.globalAlpha = 0.5; c.fillRect(576, 150, 42, 52); c.globalAlpha = 1; c.fillStyle = '#212121'; c.fillRect(580, 212, 34, 8); }
    if (k === 'sofa') { c.fillStyle = '#5d4037'; c.fillRect(540, 214, 90, 30); c.fillStyle = '#795548'; c.fillRect(540, 196, 90, 22); c.fillRect(534, 206, 12, 38); c.fillRect(624, 206, 12, 38); }
    if (k === 'elevador') { c.fillStyle = '#ffc53d'; c.fillRect(20, 120, 10, 132); c.fillRect(196, 120, 10, 132); c.fillStyle = '#c9a227'; c.fillRect(20, 222, 186, 6); }
    c.restore();
  }
  // ---------- Pantalla ----------
  S.nave = () => {
    const c = G.ctx, t = G.clock, V = ui.visit;
    room(c, t); sign(c, t); posters(c); trophies(c); extra(c);
    const cars = V ? V.cars : Object.keys(G.save.cars).map(id => G.save.cars[id].look), per = 3, pages = Math.max(1, Math.ceil(cars.length / per));
    ui.page = Math.min(ui.page, pages - 1);
    cars.slice(ui.page * per, ui.page * per + per).forEach((cfg, i) => {
      const b = Cars.BODIES[cfg.body], cx = 125 + i * 195, gy = 318, P = Math.min(1.25, 172 / (b.L * Cars.K)), Lp = b.L * Cars.K * P;
      c.save(); c.beginPath(); c.rect(cx - 110, gy, 220, 40); c.clip(); c.globalAlpha = 0.22; c.translate(0, 2 * gy + 2); c.scale(1, -1); Cars.draw(c, cfg, cx + Lp / 2, gy, P, 0, {}); c.restore();
      Cars.draw(c, cfg, cx + Lp / 2, gy, P, 0, { beam: true });
      G.text(Cars.fullName(cfg.body), cx, gy + 22, 10.5, '#ffffff', 'center', 800, true);
      if (!V) G.hit(cx - 90, gy - 70, 180, 80, () => { G.save.cur = cfg.body; Save.write(); G.toast('Ahora llevas el ' + Cars.fullName(cfg.body), G.COL.GREEN); });
    });
    // cabecera
    c.fillStyle = 'rgba(6,10,16,.82)'; c.fillRect(0, 0, W, 0);
    G.button(8, 6, 38, 30, '‹', 'ghost', () => { if (V) { ui.visit = null; history.replaceState && history.replaceState(null, '', location.pathname); } ui.deco = false; go('home'); }, 24);
    G.outlined(V ? 'GARAJE DE ' + V.a.toUpperCase() : 'MI GARAJE', 56, 31, 22, '#ffffff');
    if (!V) G.moneyBadge(W - 10, 10);
    if (pages > 1) { G.button(4, 270, 26, 46, '‹', 'ghost', () => { ui.page = (ui.page + pages - 1) % pages; Snd.click(); }, 20); G.button(W - 30, 270, 26, 46, '›', 'ghost', () => { ui.page = (ui.page + 1) % pages; Snd.click(); }, 20); G.text((ui.page + 1) + '/' + pages, W - 17, 330, 10, '#ffffff', 'center', 800); }
    if (V) { G.text(cars.length + ' coches · ' + V.f.length + ' finales de la historia', W / 2, 352, 11, '#d5e0ea', 'center', 700); return; }
    if (!ui.deco) {
      G.button(150, 6, 96, 30, 'DECORAR', 'primary', () => { ui.deco = true; Snd.click(); }, 13);
      G.button(252, 6, 104, 30, 'COMPARTIR', 'ghost', share, 13); if (G.ui.length) G.ui[G.ui.length - 1].local = true;
      G.button(362, 6, 96, 30, 'VER OTRO', 'ghost', visitAsk, 13); if (G.ui.length) G.ui[G.ui.length - 1].local = true;
      if (ui.code) { G.rr(150, 40, 340, 18, 6); c.fillStyle = 'rgba(6,10,16,.85)'; c.fill(); G.text('Enlace listo: mándaselo a quien quieras para que vea tu garaje', 320, 53, 10, '#bff1ff', 'center', 700); }
      return;
    }
    // panel de decorar
    G.panel(330, 44, 302, 212, 0.95);
    const ks = Object.keys(DECO); ks.forEach((k, i) => G.button(338 + (i % 3) * 96, 52 + Math.floor(i / 3) * 30, 92, 26, DECO[k].n, ui.cat === k ? 'on' : 'ghost', () => { ui.cat = k; Snd.click(); }, 11.5));
    const O = DECO[ui.cat].o;
    Object.keys(O).forEach((v, i) => {
      const o = O[v], x = 338 + (i % 2) * 145, y = 118 + Math.floor(i / 2) * 32, on = cur(ui.cat) === v, has = owns(ui.cat, v);
      G.button(x, y, 140, 28, '', on ? 'on' : 'ghost', () => buy(ui.cat, v), 10);
      G.text(o.n, x + 8, y + 18, 11.5, on ? '#1a0d05' : '#ffffff', 'left', 800);
      if (has) G.text(on ? '✓' : 'TUYO', x + 132, y + 18, 9.5, on ? '#3a1d05' : G.COL.MUTED, 'right', 800);
      else if (o.g) { G.gemIcon(x + 112, y + 14, 4.5); G.text(String(o.g), x + 132, y + 18, 10, '#bff1ff', 'right', 800); }
      else G.text(G.money(o.p), x + 132, y + 18, 9.5, G.COL.GOLD, 'right', 800);
    });
    G.button(338, 220, 286, 28, 'LISTO', 'primary', () => { ui.deco = false; Snd.click(); }, 13);
  };
  G.Nave = { fromHash, ui, code, decode };
})(window);
