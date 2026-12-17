// Ayudantes de dibujo de la interfaz (lienzo lógico de 640×360, en horizontal) y estado compartido G.
(function (root) {
  'use strict';
  const G = root.G = { W: 640, H: 360, ui: [], clock: 0, mode: 'title', screens: {} };
  const ORANGE = '#ff7a2f', INK = '#c5d2df', MUTED = '#7f90a3';
  // v0.90: SOLO MOTOS. Los coches se esconden (no se borran: el código y las partidas siguen). Con ?coches=1 en la dirección vuelven.
  G.SOLO_MOTOS = !/[?&]coches=1\b/.test((root.location && root.location.search) || '');
  G.COL = { ORANGE, INK, MUTED, BG: '#0b1118', PANEL: '#121a23', LINE: '#2c3a4a', GREEN: '#6dffa8', RED: '#ff5a6e', GOLD: '#ffd36b', BLUE: '#3d8bff' };
  const FONT = '"Saira Condensed", "Arial Narrow", sans-serif'; G.FONT = FONT;
  G.rr = (x, y, w, h, r) => { const c = G.ctx; c.beginPath(); c.roundRect(x, y, w, h, r); };
  // v0.87: idiomas (js/i18n.js). Todo texto que pinta el juego pasa por L(); raw() pinta sin traducir (ya traducido)
  const L = s => root.ZA ? root.ZA.L(s) : s;
  G.L = L;
  const raw = (s, x, y, size, color, align, weight, italic) => {
    const c = G.ctx; c.font = `${italic ? 'italic ' : ''}${weight || 800} ${size}px ${FONT}`;
    c.textAlign = align || 'left'; c.fillStyle = color; c.fillText(s, x, y);
  };
  // v0.87: si el texto traducido es bastante más ancho que el español, se encoge (hasta el 72 %) para ocupar casi lo mismo.
  // Las pantallas están medidas para el español; así el alemán o el francés no se salen de botones y tarjetas.
  const fitK = new Map();
  const fitScale = (o, t, font) => {
    const k = font + '\u0001' + t; let f = fitK.get(k);
    if (f === undefined) {
      const c = G.ctx, wt = c.measureText(t).width, wo = c.measureText(String(o)).width;
      // solo textos largos (los cortos, como «PESO» → «GEWICHT», suelen tener sitio de sobra)
      f = (wo >= 60 && wt > wo * 1.08) || wt - wo > 30 ? Math.max(0.72, wo * 1.04 / wt) : 1;
      if (f === 0.72 && root.__largos) root.__largos.push([G.mode, String(o), t, Math.round(wt * f - wo)]);   // pruebas: textos que aún no caben
      if (fitK.size > 4000) fitK.clear(); fitK.set(k, f);
    }
    return f;
  };
  G.text = (s, x, y, size, color, align, weight, italic) => {
    const t = L(s);
    if (t !== s && typeof s === 'string') { G.ctx.font = `${italic ? 'italic ' : ''}${weight || 800} ${size}px ${FONT}`; size *= fitScale(s, t, G.ctx.font); }
    raw(t, x, y, size, color, align, weight, italic);
  };
  // v0.74: texto que se encoge si no cabe en maxW (títulos de tarjetas, nombres de kits…)
  G.textFit = (s, x, y, size, maxW, color, align, weight, italic) => {
    const c = G.ctx; c.font = `${italic ? 'italic ' : ''}${weight || 800} ${size}px ${FONT}`; s = L(s);
    const w = c.measureText(s).width; raw(s, x, y, w > maxW ? Math.max(7, size * maxW / w) : size, color, align, weight, italic);
  };
  G.outlined = (s, x, y, size, color, align, stroke) => {
    const c = G.ctx; s = L(s); c.font = `italic 900 ${size}px ${FONT}`; c.textAlign = align || 'left'; c.lineJoin = 'round';
    c.lineWidth = stroke || 5; c.strokeStyle = '#0a0f16'; c.strokeText(s, x, y); c.fillStyle = color; c.fillText(s, x, y);
  };
  G.fmt = (v, n) => v.toFixed(n === undefined ? 3 : n);
  G.money = v => Math.round(v).toLocaleString(root.ZA ? root.ZA.locale : 'es-ES') + ' €';
  G.panel = (x, y, w, h, a) => { const c = G.ctx; c.fillStyle = `rgba(8,14,22,${a || 0.88})`; G.rr(x, y, w, h, 14); c.fill(); c.lineWidth = 2; c.strokeStyle = G.COL.LINE; c.stroke(); };
  // ---------- Animaciones de la interfaz (v0.16) ----------
  // Entrada escalonada de cada botón al cambiar de pantalla, botón que se hunde al tocarlo y brillo que recorre los principales.
  const ease = k => 1 - Math.pow(1 - k, 3), back = k => 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
  G.modeAt = 0; G.press = null;
  G.enter = (c, x, y, w, h) => { // devuelve true si ha hecho save(): quien llama hace restore()
    const i = G.ui.length, k = Math.max(0, Math.min(1, (G.clock - G.modeAt - 0.05 - Math.min(i, 14) * 0.028) / 0.3));
    const p = G.press, pk = p && p.x === x && p.y === y && p.w === w ? Math.max(0, 1 - (G.clock - p.at) / 0.22) : 0;
    if (k >= 1 && !pk) return false;
    c.save(); const cx = x + w / 2, cy = y + h / 2, sc = (k < 1 ? 0.86 + 0.14 * back(k) : 1) * (1 - 0.07 * Math.sin(pk * Math.PI));
    c.globalAlpha *= ease(k); c.translate(cx, cy + (1 - ease(k)) * 16); c.scale(sc, sc); c.translate(-cx, -cy);
    return true;
  };
  G.shine = (x, y, w, h, r, a) => { // franja de luz que cruza el botón cada pocos segundos
    const c = G.ctx, t = ((G.clock * 0.45 + x * 0.003 + y * 0.002) % 1.6) / 1.6; if (t > 0.5) return;
    const sx = x - 40 + (w + 80) * (t / 0.5);
    c.save(); G.rr(x, y, w, h, r); c.clip(); const g = c.createLinearGradient(sx - 26, 0, sx + 26, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, `rgba(255,255,255,${a || 0.35})`); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.transform(1, 0, -0.35, 1, y * 0.35, 0); c.fillRect(sx - 26, y, 52, h); c.restore();
  };
  // Botón: estilo 'primary' (naranja), 'ghost' (oscuro), 'on' (seleccionado), 'off' (desactivado)
  G.button = (x, y, w, h, label, style, go, size) => {
    const c = G.ctx, st = style || 'ghost', anim = G.enter(c, x, y, w, h), r = Math.min(12, h / 3);
    const top = { primary: '#ff9a52', on: '#ff9a52', ghost: '#222e3c', off: '#141b23', green: '#2bb86d' }[st];
    const fill = { primary: '#e85e1c', on: '#e85e1c', ghost: '#151d27', off: '#11171e', green: '#17804a' }[st];
    const stroke = { primary: '#ffc09a', on: '#ffc09a', ghost: '#3a4858', off: '#222c38', green: '#6dffa8' }[st];
    const ink = { primary: '#1a0d05', on: '#1a0d05', ghost: INK, off: '#4f5d6c', green: '#eafff3' }[st];
    if (st !== 'off') { c.fillStyle = 'rgba(0,0,0,.35)'; G.rr(x, y + 2.5, w, h, r); c.fill(); } // sombra
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, top); g.addColorStop(1, fill);
    G.rr(x, y, w, h, r); c.fillStyle = g; c.fill(); c.lineWidth = 1.5; c.strokeStyle = stroke; c.stroke();
    if (st === 'primary' || st === 'on' || st === 'green') { c.fillStyle = 'rgba(255,255,255,.16)'; G.rr(x + 3, y + 3, w - 6, h * 0.38, Math.min(9, h / 4)); c.fill(); }
    else if (st === 'ghost') { c.fillStyle = 'rgba(255,255,255,.05)'; G.rr(x + 2, y + 2, w - 4, h * 0.4, Math.min(9, h / 4)); c.fill(); }
    if (st === 'primary') { G.shine(x, y, w, h, r); const p = 0.5 + 0.5 * Math.sin(G.clock * 3); c.save(); c.shadowColor = 'rgba(255,122,47,.8)'; c.shadowBlur = 6 + 8 * p; G.rr(x, y, w, h, r); c.strokeStyle = 'rgba(255,190,140,.5)'; c.stroke(); c.restore(); }
    const fs = size || Math.min(22, Math.max(12, h * 0.38));
    G.textFit(label, x + w / 2, y + h / 2 + fs * 0.36, fs, w - 10, ink, 'center', 800, true);   // v0.87: en alemán o francés los textos son más largos
    if (anim) c.restore();
    if (go && st !== 'off') G.ui.push({ x, y, w, h, go });
  };
  // Al cambiar de pantalla: la anterior se va con un corte en diagonal y una franja naranja
  let snap = null, snapMode = null;
  G.snapshot = () => {
    const cv = G.ctx.canvas; if (!snap) snap = document.createElement('canvas');
    if (snap.width !== cv.width || snap.height !== cv.height) { snap.width = cv.width; snap.height = cv.height; }
    snap.getContext('2d').drawImage(cv, 0, 0); snapMode = G.mode;
  };
  G.dropSnap = () => { if (snapMode === G.mode) snapMode = null; };
  G.transition = () => {
    if (!snap || snapMode === null) return; const k = (G.clock - G.modeAt) / 0.42;
    if (snapMode === G.mode || k >= 1 || k < 0) { if (k >= 1) snapMode = null; return; }
    const c = G.ctx, e = ease(k), W = G.W, H = G.H, edge = -120 + (W + 240) * e, sl = 90;
    c.save(); c.beginPath(); c.moveTo(edge, 0); c.lineTo(W + 10, 0); c.lineTo(W + 10, H); c.lineTo(edge - sl, H); c.closePath(); c.clip();
    const m = c.getTransform(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1 - 0.5 * e; c.drawImage(snap, 0, 0); c.setTransform(m);
    c.restore();
    c.save(); c.globalAlpha = 1 - e * 0.6;
    c.fillStyle = G.COL.ORANGE; c.beginPath(); c.moveTo(edge - 10, 0); c.lineTo(edge + 6, 0); c.lineTo(edge - sl + 6, H); c.lineTo(edge - sl - 10, H); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(edge + 9, 0); c.lineTo(edge + 12, 0); c.lineTo(edge - sl + 12, H); c.lineTo(edge - sl + 9, H); c.fill();
    c.restore();
  };
  // Onda al tocar la pantalla
  G.tap = null;
  G.drawTap = () => {
    const t = G.tap; if (!t) return; const k = (G.clock - t.at) / 0.4; if (k > 1) { G.tap = null; return; }
    const c = G.ctx; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = (1 - k) * 0.55;
    c.strokeStyle = t.hit ? '#ffb08a' : '#9fc4ff'; c.lineWidth = 3 * (1 - k) + 0.5; c.beginPath(); c.arc(t.x, t.y, 6 + 34 * ease(k), 0, 7); c.stroke();
    c.globalAlpha = (1 - k) * 0.25; c.fillStyle = c.strokeStyle; c.beginPath(); c.arc(t.x, t.y, 4 + 14 * ease(k), 0, 7); c.fill(); c.restore();
  };
  G.hit = (x, y, w, h, go) => G.ui.push({ x, y, w, h, go });
  // Deslizador: se arrastra o se toca. v entre a y b, con paso st; set(v) al cambiar
  G.slider = (x, y, w, v, a, b, st, set, col) => {
    const c = G.ctx, k = Math.max(0, Math.min(1, (v - a) / (b - a))), cl = col || ORANGE;
    c.fillStyle = '#1c2632'; G.rr(x, y - 3, w, 6, 3); c.fill();
    c.fillStyle = cl; G.rr(x, y - 3, Math.max(6, w * k), 6, 3); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x + w * k, y, 6.5, 0, 7); c.fill(); c.lineWidth = 2.5; c.strokeStyle = cl; c.stroke();
    let last = v;
    const f = px => { let nv = a + Math.max(0, Math.min(1, (px - x) / w)) * (b - a); nv = +(Math.round(nv / st) * st).toFixed(4); if (nv !== last) { last = nv; set(nv); } };
    G.ui.push({ x: x - 10, y: y - 13, w: w + 20, h: 26, go: () => {}, drag: f });
  };
  // Botones de elegir uno: opts = { clave: 'Texto' }
  G.choice = (x, y, w, h, opts, cur, set, size) => {
    const ks = Object.keys(opts), bw = (w - (ks.length - 1) * 5) / ks.length;
    ks.forEach((k, i) => G.button(x + i * (bw + 5), y, bw, h, opts[k], String(cur) === k ? 'on' : 'ghost', () => { set(k); }, size || 11));
  };
  // Texto en varias líneas
  G.wrap = (s, x, y, maxW, size, color, lh, align, weight) => {
    const c = G.ctx; c.font = `${weight || 600} ${size}px ${FONT}`; let line = '', n = 0; s = String(L(s));
    for (const w of s.split(' ')) { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > maxW && line) { raw(line, x, y + n * lh, size, color, align, weight || 600); n++; line = w; } else line = t; }
    if (line) { raw(line, x, y + n * lh, size, color, align, weight || 600); n++; }
    return n * lh;
  };
  G.header = (title, back) => {
    const c = G.ctx; c.fillStyle = '#0b1620'; c.fillRect(0, 0, G.W, 42);
    c.fillStyle = G.COL.LINE; c.fillRect(0, 42, G.W, 1);
    if (back) { G.button(8, 6, 38, 30, '‹', 'ghost', back, 24); }
    G.outlined(title, back ? 56 : 14, 31, 24, '#ffffff');
    G.moneyBadge(G.W - 10, 12);
  };
  G.gemIcon = (x, y, r) => { // diamante: rombo tallado
    const c = G.ctx; c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r * 0.9, y - r * 0.25); c.lineTo(x, y + r); c.lineTo(x - r * 0.9, y - r * 0.25); c.closePath();
    const g = c.createLinearGradient(x - r, y - r, x + r, y + r); g.addColorStop(0, '#d6f7ff'); g.addColorStop(0.5, '#3fd0ff'); g.addColorStop(1, '#2a6bff');
    c.fillStyle = g; c.fill(); c.lineWidth = 1; c.strokeStyle = '#0b2a4a'; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.moveTo(x, y - r); c.lineTo(x - r * 0.45, y - r * 0.25); c.lineTo(x, y - r * 0.05); c.closePath(); c.fill();
  };
  G.gemBadge = (xr, y) => {
    const c = G.ctx, s = String(G.save.gems | 0);
    c.font = `800 15px ${FONT}`; const w = c.measureText(s).width + 30;
    G.rr(xr - w, y - 4, w, 26, 13); c.fillStyle = '#0f1922'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#2a5a7a'; c.stroke();
    G.gemIcon(xr - w + 13, y + 9, 7);
    G.text(s, xr - 10, y + 14.5, 15, '#bff1ff', 'right', 800);
    return w;
  };
  G.moneyBadge = (xr, y) => {
    const x1 = xr; xr -= G.gemBadge(xr, y) + 6;
    const c = G.ctx, s = G.money(G.save.money);
    c.font = `800 15px ${FONT}`; const w = c.measureText(s).width + 30;
    G.rr(xr - w, y - 4, w, 26, 13); c.fillStyle = '#0f1922'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#3a4a5c'; c.stroke();
    c.fillStyle = G.COL.GOLD; c.beginPath(); c.arc(xr - w + 13, y + 9, 6, 0, 7); c.fill();
    G.text('€', xr - w + 13, y + 13, 10, '#5a3d00', 'center', 900);
    G.text(s, xr - 10, y + 14.5, 15, '#ffffff', 'right', 800);
    // v0.38: tocar el dinero o los diamantes abre la TIENDA; corona si eres VIP
    if (G.vip && G.vip()) G.text('👑', xr - w - 4, y + 15, 15, '#ffc53d', 'right', 900);
    if (G.abrirTienda && !['tienda', 'race', 'entrega', 'libre'].includes(G.mode)) {
      G.ctx.fillStyle = '#2bb86d'; G.ctx.beginPath(); G.ctx.arc(x1 - 2, y + 18, 6, 0, 7); G.ctx.fill(); G.text('+', x1 - 2, y + 21.5, 11, '#ffffff', 'center', 900);
      G.hit(xr - w, y - 6, x1 - (xr - w) + 4, 30, () => G.abrirTienda(null, G.mode));
    }
    return x1 - (xr - w);
  };
  G.bar = (x, y, w, k, col, label, val) => {
    const c = G.ctx; G.text(label, x, y, 12, MUTED, 'left', 700); G.text(val, x + w, y, 12, INK, 'right', 800);
    c.fillStyle = '#1c2632'; G.rr(x, y + 5, w, 6, 3); c.fill();
    c.fillStyle = col; G.rr(x, y + 5, Math.max(6, w * Math.min(1, k)), 6, 3); c.fill();
  };
  // Aviso corto abajo (p. ej. "Te faltan diamantes"); main.js lo pinta encima de todo
  G.toast = (t, col) => { G.toastMsg = { t, col, at: G.clock }; };
  // v0.84: CARGA POR TURNOS. Primero lo que se ve al entrar (portada, menú, tu coche, la primera pista); el resto de
  // imágenes empieza cuando eso ha cargado (evento load) o a los 15 s. Con 4G flojo la portada tardaba ~100 s
  // porque las ~300 imágenes se pedían a la vez. Lo que se pide antes de tiempo (Scenes.img, un coche) se carga en el momento.
  G.afterLoad = f => { let done = false; const go = () => { if (!done) { done = true; setTimeout(f, 0); } };
    if (document.readyState === 'complete') go(); else { addEventListener('load', go, { once: true }); setTimeout(go, 15000); } };
  // v0.33: vibración. Android: navigator.vibrate. iPhone (Safari no la tiene): el interruptor nativo de iOS 18 da un toque
  // háptico al cambiar, así que se pulsa uno invisible (un toque por cada tramo «on» del patrón). Se quita en AJUSTES.
  G.vib = pat => {
    if (G.save && G.save.vibra === false) return;
    const now = performance.now(); if (now - (G._vibAt || 0) < 70) return; G._vibAt = now;
    pat = Array.isArray(pat) ? pat : [pat || 20];
    try { if (navigator.vibrate && navigator.vibrate(pat)) return; } catch (e) { /* sin vibración */ }
    try {
      let l = G._hap;
      if (!l) { l = G._hap = document.createElement('label'); l.style.cssText = 'position:fixed;left:-50px;top:0;width:1px;height:1px;opacity:0;pointer-events:none'; l.setAttribute('aria-hidden', 'true');
        const i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); i.tabIndex = -1; l.appendChild(i); document.body.appendChild(l); }
      let t = 0; for (let k = 0; k < pat.length && k < 6; k++) { if (k % 2 === 0) setTimeout(() => l.click(), t); t += pat[k]; }
    } catch (e) { /* sin háptica */ }
  };
  G.drawToast = () => {
    const m = G.toastMsg; if (!m) return; const age = G.clock - m.at; if (age > 2.2) { G.toastMsg = null; return; }
    const c = G.ctx; c.globalAlpha = Math.min(1, (2.2 - age) * 3); c.font = `800 14px ${FONT}`; const mt = L(m.t), w = c.measureText(mt).width + 36;
    G.rr(G.W / 2 - w / 2, G.H - 52, w, 30, 15); c.fillStyle = 'rgba(8,14,22,.94)'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = m.col || G.COL.ORANGE; c.stroke();
    raw(mt, G.W / 2, G.H - 32, 14, '#ffffff', 'center', 800); c.globalAlpha = 1;
  };
  G.speed = v => G.save.units === 'mph' ? Math.round(v * 2.23694) : Math.round(v * 3.6);
  G.unit = () => G.save.units === 'mph' ? 'mph' : 'km/h';
})(window);
// v0.19: caja para escribir texto (apodo, buscar amigos). Ventana HTML encima del juego; cb(texto) o cb(null) si se cancela.
(function () {
  const G = window.G;
  G.ask = (title, initial, cb, max) => {
    const old = document.getElementById('rr-ask'); if (old) old.remove();
    const wrap = document.createElement('div'); wrap.id = 'rr-ask';
    wrap.style.cssText = 'position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;background:rgba(3,6,10,.72);font-family:"Saira Condensed",sans-serif';
    const box = document.createElement('div');
    box.style.cssText = 'background:#101820;border:2px solid #ff7a2f;border-radius:14px;padding:16px;width:min(86vw,380px);box-shadow:0 10px 40px rgba(0,0,0,.6)';
    const h = document.createElement('div'); h.textContent = title; h.style.cssText = 'color:#fff;font-weight:800;font-size:20px;margin-bottom:10px';
    const inp = document.createElement('input'); inp.type = 'text'; inp.value = initial || ''; inp.maxLength = max || 16; inp.autocomplete = 'off'; inp.spellcheck = false;
    inp.style.cssText = 'width:100%;box-sizing:border-box;font-size:20px;padding:10px 12px;border-radius:10px;border:1px solid #33404e;background:#05090e;color:#fff;outline:none;font-family:inherit';
    const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:10px;margin-top:12px';
    const mk = (t, bg, fn) => { const b = document.createElement('button'); b.textContent = t; b.style.cssText = `flex:1;font-size:18px;font-weight:800;padding:10px;border-radius:10px;border:0;color:#fff;background:${bg};font-family:inherit`; b.onclick = fn; return b; };
    const done = v => { wrap.remove(); cb(v); };
    row.append(mk('CANCELAR', '#2a3440', () => done(null)), mk('ACEPTAR', '#ff7a2f', () => done(inp.value.trim())));
    inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') done(inp.value.trim()); if (e.key === 'Escape') done(null); });
    inp.addEventListener('keyup', e => e.stopPropagation());
    box.append(h, inp, row); wrap.append(box); document.body.append(wrap); setTimeout(() => inp.focus(), 50);
  };
})();
