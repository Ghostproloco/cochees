// Ayudantes de dibujo de la interfaz (lienzo lógico de 640×360, en horizontal) y estado compartido G.
(function (root) {
  'use strict';
  const G = root.G = { W: 640, H: 360, ui: [], clock: 0, mode: 'title', screens: {}, ox: 0, oy: 0, X0: 0, X1: 640, Y0: 0, Y1: 360, PL: 0, PR: 0, k0: 1 };
  const ORANGE = '#ffc61a', /* v0.93: el acento pasa del naranja al amarillo de la marca */ INK = '#c5d2df', MUTED = '#7f90a3';
  // v0.90: SOLO MOTOS. Los coches se esconden (no se borran: el código y las partidas siguen). Con ?coches=1 en la dirección vuelven.
  G.VERSION = '2.0.1'; // v0.96: versión del juego (panel de diagnóstico, informes de fallos)
  G.SOLO_MOTOS = !/[?&]coches=1\b/.test((root.location && root.location.search) || '');
  G.COL = { ORANGE, INK, MUTED, BG: '#0b1118', PANEL: '#121a23', LINE: '#2c3a4a', GREEN: '#6dffa8', RED: '#ff5a6e', GOLD: '#ffd36b', BLUE: '#3d8bff' };
  const FONT = '"Saira Condensed", "Arial Narrow", sans-serif'; G.FONT = FONT;
  G.rr = (x, y, w, h, r) => { const c = G.ctx; c.beginPath(); c.roundRect(x, y, w, h, Math.max(0, Math.min(r || 0, 4, w / 2, h / 2))); }; // v0.93: esquinas duras en todo el juego
  // v0.87: idiomas (js/i18n.js). Todo texto que pinta el juego pasa por L(); raw() pinta sin traducir (ya traducido)
  const L = s => root.ZA ? root.ZA.L(s) : s;
  G.L = L;
  // v0.96: los emojis que tienen icono dibujado (js/iconos.js) se pintan con él, al principio o en mitad del texto, como en los botones;
  // los emojis cambian según el móvil y dejaban avisos y consejos con otro estilo.
  const EMOJ = /((?:\p{Extended_Pictographic}|[\u2B05-\u2B07])\uFE0F?)/u, ANY = /[\u2190-\u2BFF\uD83C-\uD83E]/;
  const raw = (s, x, y, size, color, align, weight, italic) => {
    const c = G.ctx; c.font = `${italic ? 'italic ' : ''}${weight || 800} ${size}px ${FONT}`;
    c.textAlign = align || 'left'; c.fillStyle = color;
    if (typeof s === 'string' && G.iconOf && ANY.test(s)) {
      const parts = s.split(EMOJ); let n = 0;
      for (let i = 1; i < parts.length; i += 2) { const ic = G.iconOf(parts[i]); if (ic) { parts[i] = { ic }; n++; } }
      if (n) {
        const ic = size * 0.95, pad = size * 0.06; let w = 0;
        for (const p of parts) w += typeof p === 'string' ? (p ? c.measureText(p).width : 0) : ic + pad * 2;
        let xx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; c.textAlign = 'left';
        for (const p of parts) {
          if (typeof p === 'string') { if (p) { c.fillStyle = color; c.fillText(p, xx, y); xx += c.measureText(p).width; } }
          else { G.icon(p.ic, xx + pad + ic / 2, y - size * 0.33, ic, color); xx += ic + pad * 2; }
        }
        return;
      }
    }
    c.fillText(s, x, y);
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
  // v2.0: nada por debajo de 12 px: lo pequeño se pinta a 12 y algo más estrecho, para que quepa donde cabía
  const MIN = 12; G.crudo = raw; // sin traducir: apodos y nombres de peña
  const chico = (t, x, y, size, color, align, weight, italic, k) => { const c = G.ctx; c.save(); c.translate(x, y); c.scale(k, 1); raw(t, 0, 0, MIN, color, align, weight, italic); const f = c.font; c.restore(); c.font = f; };
  G.text = (s, x, y, size, color, align, weight, italic) => {
    const t = L(s);
    if (t !== s && typeof s === 'string') { G.ctx.font = `${italic ? 'italic ' : ''}${weight || 800} ${size}px ${FONT}`; size *= fitScale(s, t, G.ctx.font); }
    if (size < MIN) return chico(t, x, y, size, color, align, weight, italic, Math.max(0.8, size / MIN));
    raw(t, x, y, size, color, align, weight, italic);
  };
  // v0.74: texto que se encoge si no cabe en maxW (títulos de tarjetas, nombres de kits…)
  G.textFit = (s, x, y, size, maxW, color, align, weight, italic) => {
    const c = G.ctx; c.font = `${italic ? 'italic ' : ''}${weight || 800} ${size}px ${FONT}`; s = L(s);
    let w = c.measureText(s).width, z = w > maxW ? size * maxW / w : size;
    if (z < MIN) return chico(s, x, y, z, color, align, weight, italic, Math.max(0.62, Math.min(1, z / MIN * (size < MIN ? 1.06 : 1))));
    raw(s, x, y, z, color, align, weight, italic);
  };
  G.outlined = (s, x, y, size, color, align, stroke) => {
    const c = G.ctx; s = L(s); c.font = `italic 900 ${size}px ${FONT}`; c.textAlign = align || 'left'; c.lineJoin = 'round';
    const sp = G.splitIcon && typeof s === 'string' && s.charCodeAt(0) >= 0x2190 ? G.splitIcon(s) : null; // v0.96: emoji del principio → icono dibujado
    if (sp && sp[0]) { const ic = size * 0.9, gap = size * 0.25, w = ic + gap + c.measureText(sp[1]).width, x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
      G.icon(sp[0], x0 + ic / 2 + 2, y - size * 0.33 + 2, ic, '#0a0f16'); G.icon(sp[0], x0 + ic / 2, y - size * 0.33, ic, color); s = sp[1]; x = x0 + ic + gap; c.textAlign = 'left'; }
    c.lineWidth = stroke || 5; c.strokeStyle = '#0a0f16'; c.strokeText(s, x, y); c.fillStyle = color; c.fillText(s, x, y);
  };
  // v2.0: fondo de las pantallas: una calle pintada (cada sitio, la suya) oscurecida, hasta los bordes
  G.bg = (id, a) => { const c = G.ctx, w = G.X1 - G.X0, h = G.Y1 - G.Y0; if (!(root.Calles && root.Calles.postal(c, id || 'ciudad', G.X0, G.Y0, w, h, { suelo: 0.7, x: 40 }))) { c.fillStyle = G.COL.BG; c.fillRect(0, 0, 640, 360); return; } c.fillStyle = `rgba(8,11,30,${a === undefined ? 0.66 : a})`; c.fillRect(0, 0, 640, 360); };
  // v2.0: rótulo corto sobre la calle: siempre con su placa de tinta detrás, para que se lea
  G.tag = (s, x, y, size, color, align) => { const c = G.ctx; c.font = `italic 900 ${size}px ${FONT}`; const w = Math.min(420, c.measureText(L(s)).width) + 18, h = size + 8, x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2; G.slant(x0, y - size - 1, w, h, 5); c.fillStyle = 'rgba(7,10,20,.82)'; c.fill(); G.textFit(s, x0 + w / 2, y, size, w - 12, color, 'center', 900, true); };
  G.fmt = (v, n) => { const s = v.toFixed(n === undefined ? 3 : n); return root.ZA && ZA.lang !== 'en' && ZA.lang !== 'es-419' ? s.replace('.', ',') : s; }; // v2.0: coma decimal donde toca (en inglés y en Latinoamérica, punto)
  G.money = v => Math.round(v).toLocaleString(root.ZA ? root.ZA.locale : 'es-ES') + ' €';
  G.panel = (x, y, w, h, a) => { // v0.93: panel plano con la esquina cortada y sombra dura
    const c = G.ctx, k = Math.min(14, h * 0.2); G.cutBox(x + 4, y + 4, w, h, k); c.fillStyle = 'rgba(0,0,0,.55)'; c.fill();
    G.cutBox(x, y, w, h, k); c.fillStyle = 'rgba(17,24,54,.95)'; c.fill(); if (G.Gente && h > 60) { c.save(); c.clip(); c.globalAlpha = 0.5; G.Gente.trama(c, x + w * 0.55, y + h - 44, w * 0.45, 44); c.restore(); G.cutBox(x, y, w, h, k); } c.lineWidth = 3.4; c.strokeStyle = '#05070b'; c.lineJoin = 'round'; c.stroke();
    c.fillStyle = G.K.yellow; c.beginPath(); c.moveTo(x + w - k, y); c.lineTo(x + w, y + k); c.lineTo(x + w, y + k + 5); c.lineTo(x + w - k - 5, y); c.closePath(); c.fill(); };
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
  // ---------- v0.93: ESTILO «PEGATINA DE BARRIO» ----------
  // Botones como pegatinas de taller: inclinados, color plano, contorno negro y sombra dura (sin brillos ni degradados).
  // Amarillo = la acción buena (jugar, comprar); azul «zona azul» = lo elegido; verde = confirmar; oscuro = el resto.
  const K = G.K = { ink: '#07090d', paper: '#f4f0e6', yellow: '#ffd21f', yellowD: '#c99700', blue: '#2b78ff', blueD: '#1a4fc4',
    green: '#33dd86', greenD: '#179a55', red: '#ff3b52', surf: '#141b38', surf2: '#222d5a', line: '#3c4b80', mute: '#a4b0d0' };
  G.STY = {
    primary: { f: K.yellow, d: K.yellowD, ink: '#0b0b0b', o: K.ink }, on: { f: K.blue, d: K.blueD, ink: '#ffffff', o: K.ink },
    green: { f: K.green, d: K.greenD, ink: '#06210f', o: K.ink }, ghost: { f: K.surf2, d: '#18204a', ink: K.paper, o: K.ink },
    off: { f: '#151b38', d: '#11162e', ink: '#6f7ba6', o: '#0a0d1c' }, red: { f: K.red, d: '#b8202f', ink: '#ffffff', o: K.ink },
    blue: { f: K.blue, d: K.blueD, ink: '#ffffff', o: K.ink }, dark: { f: '#121936', d: '#0d122a', ink: K.paper, o: K.ink },
  };
  // paralelogramo (sk = cuánto se inclina) con las esquinas apenas redondeadas
  G.slant = (x, y, w, h, sk) => {
    const c = G.ctx; c.beginPath(); c.moveTo(x + sk, y); c.lineTo(x + w, y); c.lineTo(x + w - sk, y + h); c.lineTo(x, y + h); c.closePath();
  };
  // placa: fondo + contorno + sombra dura, en cualquier forma (slant o caja con una esquina cortada)
  G.plate = (x, y, w, h, s, o) => {
    const c = G.ctx; o = o || {}; const sk = o.sk === undefined ? Math.min(8, h * 0.22) : o.sk, sh = o.sh === undefined ? 3 : o.sh;
    const path = (px, py) => o.cut ? G.cutBox(px, py, w, h, o.cut) : G.slant(px, py, w, h, sk);
    if (sh) { path(x + sh, y + sh); c.fillStyle = o.shadow || 'rgba(0,0,0,.72)'; c.fill(); }
    path(x, y); c.fillStyle = s.f; c.fill();
    c.save(); path(x, y); c.clip(); c.fillStyle = s.d; c.fillRect(x - 2, y + h * 0.72, w + 4, h); // franja de abajo más oscura (da cuerpo)
    c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(x - 2, y, w + 4, 1.6); c.restore(); // filo de luz arriba
    path(x, y); c.lineWidth = o.lw || (h > 26 ? 2.8 : 2.2); c.strokeStyle = s.o; c.lineJoin = 'round'; c.stroke();
  };
  // caja con la esquina de arriba a la derecha cortada (casillas y paneles)
  G.cutBox = (x, y, w, h, k) => { const c = G.ctx; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w - k, y); c.lineTo(x + w, y + k); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.closePath(); };
  // etiqueta con icono dibujado delante (si empieza por un emoji que tenga icono). Devuelve el ancho pintado.
  G.iconText = (label, cx, y, size, maxW, ink, bg, align) => {
    const c = G.ctx, sp = G.splitIcon ? G.splitIcon(L(label)) : [null, L(label)], ico = sp[0], t = sp[1];
    c.font = `italic 900 ${size}px ${FONT}`; let tw = c.measureText(t).width;
    const iw = ico ? size * 1.05 : 0, gap = ico && t ? size * 0.3 : 0, room = maxW - iw - gap, k0 = tw > room ? Math.max(0.42, room / tw) : 1, fs = Math.max(Math.min(size, MIN), size * k0), k = fs / size, sx = Math.min(1, k0 / k); tw *= k * sx; // v2.0: no baja de 12 px: antes se estrecha
    const total = iw + gap + tw, x0 = align === 'left' ? cx : cx - total / 2;
    if (ico) G.icon(ico, x0 + iw / 2, y - size * 0.36, iw, ink, bg);
    if (t && sx < 0.995) { c.save(); c.translate(x0 + iw + gap, y); c.scale(sx, 1); raw(t, 0, 0, fs, ink, 'left', 900, true); c.restore(); } else if (t) raw(t, x0 + iw + gap, y, fs, ink, 'left', 900, true);
    return total;
  };
  // Botón: 'primary' (amarillo), 'ghost' (oscuro), 'on' (elegido, azul), 'green', 'off' (desactivado), 'red', 'blue', 'dark'
  G.button = (x, y, w, h, label, style, go, size) => {
    const c = G.ctx, st = G.STY[style] ? style : 'ghost', s = G.STY[st], anim = G.enter(c, x, y, w, h);
    const p = G.press, down = p && p.x === x && p.y === y && p.w === w && G.clock - p.at < 0.12 ? 2 : 0; // al tocarlo se hunde en su sombra
    const sk = Math.min(8, h * 0.22);
    G.plate(x + down, y + down, w, h, s, { sk, sh: st === 'off' ? 0 : 3 - down });
    const fs = Math.max(size || Math.min(22, h * 0.42), Math.min(16, h * 0.47), MIN), lab = String(label);
    if (lab === '‹' || lab === '›') G.icon(lab === '‹' ? 'back' : 'next', x + down + w / 2, y + down + h / 2, Math.min(h * 0.62, 20), s.ink, s.f);
    else G.iconText(lab, x + down + w / 2, y + down + h / 2 + fs * (fs > 30 ? 0.31 : 0.36), fs, w - sk * 2 - 8, s.ink, s.f);
    if (anim) c.restore();
    if (go && st !== 'off') G.ui.push({ x, y, w, h, go });
  };
  // v0.93: CASILLA (modos del inicio, accesos del concesionario…). o = { sub, main, col, tall }
  // Normal: caja oscura con la esquina cortada pintada del color del modo, icono dibujado y flecha.
  // main: pegatina amarilla grande (la acción principal de la pantalla).
  G.card = (x, y, w, h, title, go, o) => {
    o = o || {}; const c = G.ctx, anim = G.enter(c, x, y, w, h), col = o.col || G.K.yellow, sp = G.splitIcon ? G.splitIcon(L(title)) : [null, L(title)];
    const p = G.press, dn = p && p.x === x && p.y === y && p.w === w && G.clock - p.at < 0.12 ? 2 : 0; x += dn; y += dn;
    if (o.main) {
      const S = { f: G.K.yellow, d: G.K.yellowD, ink: '#0b0b0b', o: G.K.ink }; G.plate(x, y, w, h, S, { sk: 12, sh: 4 - dn, lw: 2.5 });
      c.save(); G.slant(x, y, w, h, 12); c.clip(); c.fillStyle = 'rgba(0,0,0,.09)'; // rayas de velocidad
      for (let i = 0; i < 5; i++) { const sx = x + w - 70 + i * 13 + ((G.clock * 26) % 13); c.beginPath(); c.moveTo(sx, y); c.lineTo(sx + 6, y); c.lineTo(sx - 8, y + h); c.lineTo(sx - 14, y + h); c.fill(); }
      c.restore();
      const ih = Math.min(30, h * 0.56); let tx = x + 18; if (sp[0]) { G.icon(sp[0], x + 18 + ih / 2, y + h / 2, ih, '#0b0b0b', G.K.yellow); tx += ih + 9; }
      G.textFit(sp[1], tx, y + (o.sub ? h / 2 + 2 : h / 2 + 7), Math.min(22, h * 0.4), w - (tx - x) - 34, '#0b0b0b', 'left', 900, true);
      if (o.sub) G.textFit(o.sub, tx + 1, y + h / 2 + 16, 10, w - (tx - x) - 34, '#3b2c00', 'left', 800);
      G.icon('next', x + w - 22 + Math.sin(G.clock * 5) * 2, y + h / 2, 18, '#0b0b0b', G.K.yellow);
    } else {
      const k = Math.min(16, h * 0.32);
      G.cutBox(x + 3, y + 3, w, h, k); c.fillStyle = 'rgba(0,0,0,.6)'; c.fill();
      G.cutBox(x, y, w, h, k); c.fillStyle = o.locked ? 'rgba(14,18,24,.95)' : 'rgba(17,23,32,.95)'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#2e3a4c'; c.stroke();
      c.fillStyle = col; c.beginPath(); c.moveTo(x + w - k - 7, y); c.lineTo(x + w - k, y); c.lineTo(x + w, y + k); c.lineTo(x + w, y + k + 7); c.closePath(); c.fill(); // la esquina, de color
      if (o.tall) { // icono grande arriba, nombre y detalle abajo
        if (sp[0]) G.icon(sp[0], x + 25, y + 26, 28, col, '#111720');
        G.textFit(sp[1], x + 12, y + h - 24, 15, w - 20, '#ffffff', 'left', 900, true);
        if (o.sub) G.textFit(o.sub, x + 12, y + h - 10, 9.5, w - 18, o.subCol || G.K.mute, 'left', 700);
        c.fillStyle = col; c.fillRect(x + 12, y + h - 42, 18, 3);
      } else {
        const ih = Math.min(22, h * 0.55); let tx = x + 12; if (sp[0]) { G.icon(sp[0], x + 12 + ih / 2, y + h / 2, ih, col, '#111720'); tx += ih + 9; }
        G.textFit(sp[1], tx, y + (o.sub ? h / 2 + 1 : h / 2 + 6), Math.min(16, h * 0.42), w - (tx - x) - 30, '#ffffff', 'left', 900, true);
        if (o.sub) G.textFit(o.sub, tx + 1, y + h / 2 + 13, 9.5, w - (tx - x) - 28, o.subCol || G.K.mute, 'left', 700);
        G.icon('next', x + w - 16, y + h / 2 + 2, 14, col, '#111720');
      }
    }
    if (anim) c.restore();
    if (go) G.hit(x - dn, y - dn, w, h, go);
  };
  // v0.93: LOGO. «ZONA» en blanco y «AZUL» dentro de una placa azul como las de la zona azul de aparcar.
  G.logo = (x, y, sz, sub) => {
    const c = G.ctx; c.font = `italic 900 ${sz}px ${FONT}`; const w1 = c.measureText('ZONA').width, w2 = c.measureText('AZUL').width;
    G.outlined('ZONA', x, y, sz, '#ffffff', 'left', Math.max(4, sz / 7));
    const px = x + w1 + sz * 0.22, ph = sz * 1.02, py = y - sz * 0.84, pw = w2 + sz * 0.68, sk = sz * 0.18; // v2.0: la L ya no se sale del marco
    G.plate(px, py, pw, ph, { f: '#1d5fe8', d: '#1647b5', o: '#05070b' }, { sk, sh: Math.max(3, sz / 10), lw: Math.max(2, sz / 16) });
    c.save(); G.slant(px + sz * 0.1, py + sz * 0.1, pw - sz * 0.2, ph - sz * 0.2, sk * 0.85); c.lineWidth = Math.max(1, sz / 26); c.strokeStyle = 'rgba(255,255,255,.85)'; c.stroke(); c.restore();
    raw('AZUL', px + sk * 0.5 + sz * 0.22, y, sz, '#ffffff', 'left', 900, true);
    if (sub) { const sw = sub.length * sz * 0.2 + 16; G.plate(x + 2, y + sz * 0.22, sw, sz * 0.36, G.STY.primary, { sk: 5, sh: 2, lw: 1.5 }); raw(sub, x + 11, y + sz * 0.22 + sz * 0.27, sz * 0.26, '#0b0b0b', 'left', 900, true); }
    return px + pw - x;
  };
  // v2.0: el logo en dos alturas (portada): ZONA arriba y la placa AZUL debajo, girado como una pegatina
  G.logoAlto = (x, y, sz) => { const c = G.ctx; c.save(); c.translate(x, y); c.rotate(-0.045); G.outlined('ZONA', 0, 0, sz, '#ffffff', 'left', sz / 6); c.font = `italic 900 ${sz}px ${FONT}`; const w = c.measureText('AZUL').width + sz * 0.62, h = sz, py = sz * 0.14, sk = sz * 0.16, px = sz * 0.16; G.plate(px, py, w, h, { f: '#2b78ff', d: '#1a55cc', o: '#05070b' }, { sk, sh: sz / 11, lw: sz / 14 }); G.slant(px + sz * 0.085, py + sz * 0.085, w - sz * 0.17, h - sz * 0.17, sk * 0.85); c.lineWidth = sz / 24; c.strokeStyle = '#ffffff'; c.stroke(); raw('AZUL', px + sz * 0.29, py + sz * 0.84, sz, '#ffffff', 'left', 900, true); c.restore(); };
  // Al cambiar de pantalla: la anterior se va con un corte en diagonal y una franja naranja
  let snap = null, snapMode = null;
  G.snapshot = () => {
    const cv = G.ctx.canvas; if (!snap) snap = document.createElement('canvas');
    if (snap.width !== cv.width || snap.height !== cv.height) { snap.width = cv.width; snap.height = cv.height; }
    snap.getContext('2d').drawImage(cv, 0, 0); snapMode = G.mode;
  };
  G.dropSnap = () => { if (snapMode === G.mode) snapMode = null; };
  // v2.0: persiana de taller entre pantallas (0,3 s) y humo de goma al salir a la calle
  const HUM = (() => { let v = null; return () => { if (!v) { v = document.createElement('canvas'); v.width = v.height = 64; const g = v.getContext('2d'), q = g.createRadialGradient(32, 32, 4, 32, 32, 32); q.addColorStop(0, 'rgba(236,240,255,1)'); q.addColorStop(0.6, 'rgba(214,222,246,.75)'); q.addColorStop(1, 'rgba(214,222,246,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); } return v; }; })();
  G.transition = () => {
    if (!snap || snapMode === null) return; const k = (G.clock - G.modeAt) / 0.3;
    if (snapMode === G.mode || k >= 1 || k < 0) { if (k >= 1) snapMode = null; return; }
    const c = G.ctx, e = ease(k), x0 = G.X0, w = G.X1 - G.X0, T0 = G.Y0, h = G.Y1 - G.Y0, foto = a => { const m = c.getTransform(); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a; c.drawImage(snap, 0, 0); c.restore(); c.setTransform(m); };
    if (G.mode === 'moto') { foto(Math.max(0, 1 - k * 2)); c.save(); c.globalAlpha = Math.sin(Math.min(1, k * 1.15) * Math.PI) * 0.95; for (let i = 0; i < 9; i++) { const r = 90 + ((i * 37) % 60) + k * 90, x = x0 + ((i * 0.618) % 1) * w + (k - 0.5) * 120, y = T0 + h * (0.35 + ((i * 0.37) % 1) * 0.6); c.drawImage(HUM(), x - r, y - r, r * 2, r * 2); } c.restore(); return; }
    const y = T0 + h * (1 - e); c.save(); c.beginPath(); c.rect(x0, T0, w, y - T0); c.clip(); foto(1); c.restore(); // la pantalla anterior sube como una persiana
    c.fillStyle = '#05070b'; c.fillRect(x0, y - 13, w, 15); c.fillStyle = '#27325f'; c.fillRect(x0, y - 11, w, 3.4); c.fillRect(x0, y - 5.6, w, 3.4); c.fillStyle = G.K.yellow; c.fillRect(x0, y + 1, w, 3);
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
    for (const w of s.split(' ')) { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > maxW && line) { size < MIN ? chico(line, x, y + n * lh, size, color, align, weight || 600, false, size / MIN) : raw(line, x, y + n * lh, size, color, align, weight || 600); c.font = `${weight || 600} ${size}px ${FONT}`; n++; line = w; } else line = t; }
    if (line) { size < MIN ? chico(line, x, y + n * lh, size, color, align, weight || 600, false, size / MIN) : raw(line, x, y + n * lh, size, color, align, weight || 600); n++; }
    return n * lh;
  };
  G.header = (title, back) => { // v0.93: barra negra, filo amarillo inclinado y título en cursiva gorda
    const c = G.ctx, xa = G.X0 - 2, xb = G.X1 + 2, tira = (y0, y1, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(xa, G.Y0); c.lineTo(xb, G.Y0); c.lineTo(xb, y1); c.lineTo(xa, y0); c.fill(); }; tira(47, 43, 'rgba(0,0,0,.4)'); tira(44.6, 40.6, G.K.yellow); tira(42, 38, '#070a14'); // v2.0: tinta con el filo inclinado, hasta los bordes
    let tx = 14; if (back) { G.button(8, 5, 42, 30, '‹', 'ghost', back, 22); G.hit(G.X0, 0, 56 - G.X0, 46, back); tx = 58; }
    c.fillStyle = G.K.yellow; c.beginPath(); c.moveTo(tx + 6, 10); c.lineTo(tx + 12, 10); c.lineTo(tx + 6, 33); c.lineTo(tx, 33); c.closePath(); c.fill();
    const sp = G.splitIcon ? G.splitIcon(L(title)) : [null, L(title)];
    raw(sp[1], tx + 18, 31, 26, '#ffffff', 'left', 900, true);
    const end = tx + 18 + c.measureText(sp[1]).width + 12; // v0.96: se mide antes de pintar el dinero (cambia la letra y salía corto)
    G.moneyBadge(G.W - 10, 12);
    G.hdrEnd = end; // v1.12: para colocar botones junto al título sin taparlo (otras pantallas lo envuelven)
    return end; // v0.94: dónde acaba el título (para poner algo al lado)
  };
  G.gemIcon = (x, y, r) => { // diamante: rombo tallado
    const c = G.ctx; c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r * 0.9, y - r * 0.25); c.lineTo(x, y + r); c.lineTo(x - r * 0.9, y - r * 0.25); c.closePath();
    const g = c.createLinearGradient(x - r, y - r, x + r, y + r); g.addColorStop(0, '#d6f7ff'); g.addColorStop(0.5, '#3fd0ff'); g.addColorStop(1, '#2a6bff');
    c.fillStyle = g; c.fill(); c.lineWidth = 1; c.strokeStyle = '#0b2a4a'; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.moveTo(x, y - r); c.lineTo(x - r * 0.45, y - r * 0.25); c.lineTo(x, y - r * 0.05); c.closePath(); c.fill();
  };
  G.gemBadge = (xr, y) => {
    const c = G.ctx, s = String(G.save.gems | 0);
    c.font = `800 15px ${FONT}`; const w = c.measureText(s).width + 38;
    G.plate(xr - w, y - 4, w, 26, G.STY.dark, { sk: 6, sh: 2 });
    G.gemIcon(xr - w + 15, y + 9, 7);
    G.text(s, xr - 10, y + 14.5, 15, '#bff1ff', 'right', 800);
    return w;
  };
  G.moneyBadge = (xr, y) => {
    const x1 = xr; xr -= G.gemBadge(xr, y) + 6;
    const c = G.ctx, s = G.money(G.save.money);
    c.font = `800 15px ${FONT}`; const w = c.measureText(s).width + 38;
    G.mbLeft = xr - w; // v1.12: borde izquierdo del dinero (para no taparlo)
    G.plate(xr - w, y - 4, w, 26, G.STY.dark, { sk: 6, sh: 2 });
    c.fillStyle = G.K.yellow; c.beginPath(); c.arc(xr - w + 15, y + 9, 6.5, 0, 7); c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#000'; c.stroke();
    raw('€', xr - w + 15, y + 13, 10, '#000000', 'center', 900);
    G.text(s, xr - 10, y + 14.5, 15, '#ffffff', 'right', 800);
    // v0.38: tocar el dinero o los diamantes abre la TIENDA; corona si eres VIP
    if (G.vip && G.vip()) G.text('👑', xr - w - 4, y + 15, 15, '#ffc53d', 'right', 900);
    if (G.abrirTienda && !['tienda', 'race', 'entrega', 'libre'].includes(G.mode)) {
      G.ctx.fillStyle = G.K.green; G.ctx.fillRect(x1 - 9, y + 11, 13, 13); G.ctx.lineWidth = 1.5; G.ctx.strokeStyle = '#000'; G.ctx.strokeRect(x1 - 9, y + 11, 13, 13); raw('+', x1 - 2.5, y + 22, 13, '#06210f', 'center', 900);
      G.hit(xr - w, y - 6, x1 - (xr - w) + 4, 30, () => G.abrirTienda(null, G.mode));
    }
    return x1 - (xr - w);
  };
  G.bar = (x, y, w, k, col, label, val) => {
    const c = G.ctx; G.text(label, x, y, 12, MUTED, 'left', 700); G.text(val, x + w, y, 12, INK, 'right', 800);
    c.fillStyle = '#0a0e14'; c.fillRect(x, y + 5, w, 7); // v0.93: barra a tramos, como un cuentarrevoluciones
    c.fillStyle = col; c.fillRect(x, y + 5, Math.max(4, w * Math.min(1, k)), 7);
    c.fillStyle = '#0a0e14'; for (let i = 1; i < 12; i++) c.fillRect(x + w * i / 12 - 0.75, y + 5, 1.5, 7);
    c.lineWidth = 1; c.strokeStyle = '#2c3849'; c.strokeRect(x + 0.5, y + 5.5, w - 1, 6);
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
