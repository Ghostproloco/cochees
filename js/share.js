// v0.70 · COMPARTIR: clips en vertical para TikTok, retos con enlace (fantasma) y enlaces de fuera (Discord).
// - Clip: mientras juegas (carrera, ciudad, motos) se guardan los últimos 15 s en pequeño (fotos JPEG, hasta 30 por segundo, y el
//   sonido del juego). Al pulsar 🎬 se monta un vídeo 720×1280 con el logo y se comparte (o se descarga en el ordenador).
// - Reto con enlace: tu ¼ de milla (coche, reacción y recorrido) cabe en un enlace. Quien lo abre corre contra tu fantasma
//   sin cuenta y puede devolverte el reto. Los datos del enlace se limpian como los de los retos online.
// - En la app de Android usa window.RRNative (mobile/scripts/native-runtime.js); en la web, Web Share o descarga.
(function (root) {
  'use strict';
  const G = root.G, W = 640, H = 360, S = G.screens;
  const SITE = 'https://legendcourt.com/zona-azul/jugar/'; // v1.03: la web propia (nada de GitHub a la vista de los jugadores)
  const DISCORD = 'https://api.legendcourt.com/rr/discord';
  const clean = t => String(t || '').replace(/[^\p{L}\p{N} _.\-!]/gu, '').trim().slice(0, 16);
  const myName = () => clean((G.save && G.save.online && G.save.online.apodo) || (root.AccountCloud && AccountCloud.name) || '') || 'Un piloto';

  // ---------- abrir y compartir ----------
  const N = () => root.RRNative;
  function open(url) {
    if (N()) return N().openUrl(url).catch(() => { location.href = url; });
    // Ojo: con 'noopener' window.open devuelve SIEMPRE null y antes se iba también la pestaña del juego.
    const w = root.open(url, '_blank'); if (w) { try { w.opener = null; } catch (e) {} return; }
    G.ask('Abrir enlace', url, v => { if (v !== null) location.href = url; }, 200);
  }
  async function shareText(text, url) {
    try {
      if (N()) return await N().shareText(text, url);
      if (navigator.share) return await navigator.share({ title: 'Zona Azul', text, url });
    } catch (e) { if (e && e.name === 'AbortError') return false; }
    try { await navigator.clipboard.writeText(text + ' ' + url); G.toast('Enlace copiado: pégalo en WhatsApp o donde quieras', G.COL.GREEN); return true; }
    catch (e) { G.ask('Copia este enlace', url, () => {}); return false; }
  }
  async function shareFile(blob, name, text) {
    try {
      if (N()) return await N().shareFile(blob, name, text);
      const file = new File([blob], name, { type: blob.type });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text, title: 'Zona Azul' }); return true; }
    } catch (e) { if (e && e.name === 'AbortError') return false; console.warn('compartir', e); }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60e3); G.toast((/^image/.test(blob.type) ? 'Imagen descargada: ' : 'Clip descargado: ') + name, G.COL.GREEN); return true;
  }

  // ---------- CLIP: búfer de los últimos segundos ----------
  const KEEP = 15, PESO = 26e6, FW = 768, FH = 432;
  const C = { frames: [], pend: 0, last: 0, busy: null, sr: 0, aL: null, aR: null, aPos: 0, aFill: 0, node: null, cap: '', capAt: 0, err: '' };
  const enabled = () => G.save && G.save.clips !== false && !!root.MediaRecorder && !!HTMLCanvasElement.prototype.captureStream;
  const playing = () => ['race', 'libre', 'moto'].includes(G.mode);
  let small = null;
  function audioTap() { // copia lo que suena (Snd.master) en un anillo de 15 s, sin sonar dos veces
    if (C.node || !root.Snd || !Snd.ctx || !Snd.master || !Snd.ctx.createScriptProcessor) return;
    try {
      const ac = Snd.ctx, n = ac.createScriptProcessor(4096, 2, 2), mute = ac.createGain(); mute.gain.value = 0;
      C.sr = ac.sampleRate; C.aL = new Float32Array(C.sr * KEEP); C.aR = new Float32Array(C.sr * KEEP);
      n.onaudioprocess = e => {
        if (!playing() || C.busy) return;
        const L = e.inputBuffer.getChannelData(0), R = e.inputBuffer.numberOfChannels > 1 ? e.inputBuffer.getChannelData(1) : L, len = C.aL.length;
        for (let i = 0; i < L.length; i++) { C.aL[C.aPos] = L[i]; C.aR[C.aPos] = R[i]; C.aPos = (C.aPos + 1) % len; }
        C.aFill = Math.min(len, C.aFill + L.length);
      };
      Snd.master.connect(n); n.connect(mute); mute.connect(ac.destination); C.node = n;
    } catch (e) { C.node = false; }
  }
  // v1.08: las fotos se guardan también sin MediaRecorder (sirven para la REPETICIÓN); el vídeo sigue necesitándolo
  const recOn = () => G.save && G.save.clips !== false && !!root.createImageBitmap && !!HTMLCanvasElement.prototype.toBlob;
  function tick() { // desde el bucle principal, después de dibujar
    if (C.busy) { drawBusy(); return; }
    if (G.mode === 'replay' || G.mode === 'tarjeta') return;
    if (C.hold) { if (!playing()) reset(); return; } // v1.08: en los resultados no se graba (la repetición es la carrera)
    if (!recOn() || !playing()) { if (!playing() && C.frames.length && G.mode !== 'race') reset(); return; }
    if (enabled()) audioTap();
    if (G.mode !== 'moto' || !C.ext) grab();
  }
  // v1.08: las motos piden la foto antes de dibujar los mandos y el marcador (repetición y clip limpios)
  function snap(cx) { C.ext = true; C.cx = cx; if (G.mode === 'moto' && !C.busy && !C.hold && recOn()) grab(); }
  function grab() {
    const cx = C.cx;
    const now = performance.now(), fps = ritmo(); if (now - C.last < 1000 / fps - 5) return; if (C.pend > 3) { C.salta++; mira(now); return; } C.last = now;
    if (!small) { small = document.createElement('canvas'); small.width = FW; small.height = FH; }
    const g = small.getContext('2d'); const v = G.view || { x: 0, y: 0, w: G.ctx.canvas.width, h: G.ctx.canvas.height }; g.drawImage(G.ctx.canvas, v.x, v.y, v.w, v.h, 0, 0, FW, FH); C.pend++;
    small.toBlob(b => { C.pend--; if (!b || C.hold) return; C.frames.push({ t: now, b, cx }); C.peso += b.size; while (C.frames.length && (now - C.frames[0].t > KEEP * 1000 || C.peso > PESO)) C.peso -= C.frames.shift().b.size;
      while (C.marks.length && C.frames.length && C.marks[0].t < C.frames[0].t) C.marks.shift(); }, 'image/jpeg', 0.72);
    C.gasto += performance.now() - now; C.hechas++; mira(now);
  }
  // v2.0: fotos por segundo según el móvil. ALTO 30, MEDIO 20, BAJO 10; y si al móvil le cuesta (hacer la foto tarda, se acumulan o el juego baja de 50), un escalón menos y se queda así
  const RITMO = [10, 20, 30], ESC = [10, 15, 20, 30]; C.tope = 30; C.gasto = 0; C.hechas = 0; C.salta = 0; C.peso = 0; C.mira = 0;
  const ritmo = () => Math.min(C.tope, RITMO[G.calidad ? G.calidad() : 2]);
  function mira(now) { if (now - C.mira < 2000) return; if (C.mira && now - C.mira < 4000 && C.hechas > 8) { const mal = C.gasto / C.hechas > 5 || C.salta > C.hechas * 0.25 || (G.fps && G.fps < 50); if (mal && ritmo() > ESC[0]) C.tope = ESC[Math.max(0, ESC.indexOf(ritmo()) - 1)]; } C.mira = now; C.gasto = 0; C.hechas = 0; C.salta = 0; }
  function reset() { C.frames = []; C.peso = 0; C.aFill = 0; C.marks = []; C.hold = false; }
  C.marks = [];
  // v1.08: momentos de la carrera (meta, récord, salto…) para saltar a ellos en la repetición
  function mark(l) { if (recOn() && playing() && !C.hold) { C.marks.push({ t: performance.now(), l: String(l || '').slice(0, 24) }); if (C.marks.length > 12) C.marks.shift(); } }
  function hold(on) { C.hold = !!on; }
  // texto del clip (lo ponen los modos: «¡9,84 s!», «¡Caballito de 52 m!»…)
  function caption(t) { C.cap = String(t || '').slice(0, 40); C.capAt = G.clock; }
  const ready = () => enabled() && C.frames.length > 20 && C.frames[C.frames.length - 1].t - C.frames[0].t > 2000;

  async function makeClip() {
    if (C.busy) return; if (!ready()) { G.toast(enabled() ? 'Juega unos segundos más para grabar un clip' : 'Este navegador no puede grabar vídeo', G.COL.MUTED); return; }
    const fr = C.frames.slice(), dur = (fr[fr.length - 1].t - fr[0].t) / 1000 + 1 / 30;
    C.busy = { p: 0, t0: performance.now(), dur };
    try {
      // las fotos se abren de 12 en 12, según hacen falta: todas a la vez eran cientos de MB y tumbaban móviles con poca memoria
      const imgs = new Map(), abre = i => { if (i < 0 || i >= fr.length || imgs.has(i)) return null; imgs.set(i, null); return createImageBitmap(fr[i].b).then(b => { if (imgs.has(i)) imgs.set(i, b); else b.close && b.close(); }).catch(() => {}); };
      await Promise.all(Array.from({ length: 12 }, (_, i) => abre(i))); let i = 0, ult = imgs.get(0), mir;
      const cv = document.createElement('canvas'); cv.width = 720; cv.height = 1280; const g = cv.getContext('2d');
      const vs = cv.captureStream(30), tracks = [...vs.getVideoTracks()];
      let src = null;
      if (C.aFill > C.sr && Snd.ctx) { // el sonido de esos mismos segundos
        const n = Math.min(C.aFill, Math.round(dur * C.sr)), buf = Snd.ctx.createBuffer(2, n, C.sr), len = C.aL.length, L = buf.getChannelData(0), R = buf.getChannelData(1);
        for (let i = 0; i < n; i++) { const k = (C.aPos - n + i + len) % len; L[i] = C.aL[k]; R[i] = C.aR[k]; }
        const dst = Snd.ctx.createMediaStreamDestination(); src = Snd.ctx.createBufferSource(); src.buffer = buf; src.connect(dst); tracks.push(...dst.stream.getAudioTracks());
      }
      const types = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
      const type = types.find(t => MediaRecorder.isTypeSupported(t)) || '';
      const rec = new MediaRecorder(new MediaStream(tracks), type ? { mimeType: type, videoBitsPerSecond: 5e6 } : undefined), parts = [];
      rec.ondataavailable = e => { if (e.data && e.data.size) parts.push(e.data); };
      const done = new Promise(r => { rec.onstop = r; });
      const cap = C.cap || (G.mode === 'moto' ? '¡MOTOS 49cc!' : '¡ARRANCONES!');
      rec.start(500); if (src) src.start();
      const t0 = performance.now();
      await new Promise(res => {
        const step = () => {
          const t = (performance.now() - t0) / 1000; C.busy.p = Math.min(1, t / dur);
          const T = fr[0].t + t * 1000; while (i < fr.length - 1 && fr[i + 1].t <= T) i++; for (let k = 0; k < 12; k++) abre(i + k); // a su hora de verdad: no se acelera ni se frena
          for (let k = i; k >= 0 && k > i - 6; k--) if (imgs.get(k)) { ult = imgs.get(k); break; } for (const [k, b] of imgs) if (k < i - 6) { if (b === ult) continue; b && b.close && b.close(); imgs.delete(k); }
          const X = fr[i].cx; if (X !== undefined) mir = mir === undefined ? X : mir + (X - mir) * 0.12; // el encuadre sigue a la moto, suave
          if (ult) frameV(g, ult, cap, t, dur, mir);
          if (t >= dur + 0.15) { res(); return; }
          setTimeout(step, 1000 / 30);
        };
        step();
      });
      rec.stop(); await done; imgs.forEach(b => b && b.close && b.close()); imgs.clear();
      const blob = new Blob(parts, { type: (type || 'video/webm').split(';')[0] }), ext = blob.type.includes('mp4') ? 'mp4' : 'webm';
      C.busy = null;
      G.Metas && G.Metas.ev && G.Metas.ev('clip');
      await shareFile(blob, 'zona-azul-' + Date.now().toString(36) + '.' + ext, cap + ' 🏁 Juega gratis a Zona Azul: ' + SITE + ' #ZonaAzulDrag');
    } catch (e) { console.error(e); C.busy = null; G.toast('No se pudo montar el clip', G.COL.RED); }
  }
  // un fotograma del vídeo vertical: fondo, logo, frase, la partida en grande y el enlace
  const F = '"Saira Condensed", "Arial Narrow", sans-serif';
  function frameV(g, img, cap, t, dur, cx) {
    g.fillStyle = '#0b1026'; g.fillRect(0, 0, 720, 1280); g.fillStyle = '#1b2f8f'; g.beginPath(); g.moveTo(0, 0); g.lineTo(720, 0); g.lineTo(720, 262); g.lineTo(0, 310); g.fill();
    // v2.0: la partida, en un cuadrado grande (se ve algo más de la mitad del ancho, donde va tu moto)
    const sx = Math.max(0, Math.min(FW - FH, cx === undefined ? FW * 0.42 - FH / 2 : cx * FW / W - FH * 0.36)); g.drawImage(img, sx, 0, FH, FH, 0, 300, 720, 720); g.fillStyle = '#ffd21f'; g.beginPath(); g.moveTo(0, 304); g.lineTo(720, 256); g.lineTo(720, 270); g.lineTo(0, 318); g.fill(); g.fillStyle = '#1b2f8f'; g.beginPath(); g.moveTo(0, 304); g.lineTo(720, 256); g.lineTo(720, 240); g.lineTo(0, 240); g.fill();
    g.fillStyle = '#0b1026'; g.fillRect(0, 1020, 720, 260); g.fillStyle = '#ffd21f'; g.fillRect(0, 1014, 720, 8);
    const pop = Math.min(1, t / 0.35), s = 0.6 + 0.4 * pop + 0.06 * Math.sin(pop * Math.PI);
    g.textAlign = 'center'; g.lineJoin = 'round';
    const txt = (str, x, y, size, fill, w) => { g.font = `italic 900 ${size}px ${F}`; const m = w ? g.measureText(str).width : 0; if (m > w) { size = Math.floor(size * w / m); g.font = `italic 900 ${size}px ${F}`; } g.lineWidth = Math.max(6, size / 6); g.strokeStyle = '#0b1026'; g.strokeText(str, x, y); g.fillStyle = fill; g.fillText(str, x, y); };
    g.save(); g.translate(360, 118); g.scale(s, s); txt('ZONA AZUL', 0, 0, 128, '#ffffff', 660); g.restore();
    txt(G.L(cap).toUpperCase(), 360, 212, 70, '#ffd21f', 660);
    txt(G.L('JUEGA GRATIS'), 360, 1118, 76, '#ffffff', 660); g.font = `800 34px ${F}`; g.fillStyle = '#9fd8ff'; g.fillText('legendcourt.com/zona-azul', 360, 1172);
    if (t > dur - 0.6) { g.fillStyle = `rgba(255,255,255,${Math.max(0, (t - dur + 0.6) / 0.6) * 0.25})`; g.fillRect(0, 0, 720, 1280); }
  }
  function drawBusy() {
    const c = G.ctx, b = C.busy; c.save(); c.fillStyle = 'rgba(5,9,14,.78)'; c.fillRect(0, 0, W, H);
    G.outlined('🎬 MONTANDO TU CLIP', W / 2, 160, 26, '#ffffff', 'center');
    c.fillStyle = 'rgba(255,255,255,.15)'; G.rr(170, 186, 300, 12, 6); c.fill(); c.fillStyle = G.COL.ORANGE; G.rr(170, 186, 300 * b.p, 12, 6); c.fill();
    G.text(Math.round(b.p * 100) + ' % · vertical para TikTok, Reels y Shorts', W / 2, 220, 12, G.COL.INK, 'center', 700);
    c.restore(); G.ui = [{ x: 0, y: 0, w: W, h: H, go: () => {} }]; // mientras tanto no se toca nada
  }
  // botón redondo 🎬 (lo ponen los marcadores y los resultados)
  function button(x, y, r) {
    if (!enabled()) return;
    const c = G.ctx, ok = ready(); r = r || 15;
    c.save(); c.globalAlpha = ok ? 0.95 : 0.4; c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = 'rgba(255,61,154,.85)'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke();
    G.text('🎬', x, y + r * 0.36, r, '#fff', 'center', 800); c.restore();
    G.ui.push({ x: x - r - 4, y: y - r - 4, w: 2 * r + 8, h: 2 * r + 8, go: () => makeClip() });
  }

  // ---------- v1.08 · REPETICIÓN con cámara lenta ----------
  // Usa las mismas fotos del clip (los últimos 15 s, en pequeño). Se decodifican solo las de alrededor del punto que se ve,
  // para no llenar la memoria de un móvil barato. A ½ y ¼ se funde cada foto con la siguiente para que no vaya a saltos.
  const RP = { on: false };
  const replayReady = () => recOn() && C.frames.length > 10;
  function replay(back) {
    if (!replayReady()) { G.toast('No hay repetición de esta carrera', G.COL.MUTED); return; }
    const fr = C.frames.slice();
    Object.assign(RP, { on: true, fr, marks: C.marks.filter(m => m.t >= fr[0].t), back: back || G.mode, pos: 0, sp: 1, play: true, last: performance.now(), cache: new Map(), pend: new Set(), ui: 1, toca: G.clock, k: 0 });
    G.mode = 'replay'; G.Metas && G.Metas.ev && G.Metas.ev('replay');
  }
  function rpClose() { for (const b of RP.cache.values()) b.close && b.close(); RP.cache.clear(); RP.on = false; G.mode = RP.back; }
  const rpDur = () => RP.fr[RP.fr.length - 1].t - RP.fr[0].t;
  function rpIdx(ms) { const t = RP.fr[0].t + ms, f = RP.fr; let lo = 0, hi = f.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (f[m].t <= t) lo = m; else hi = m - 1; } return lo; }
  function rpWant(i) {
    if (i < 0 || i >= RP.fr.length || RP.cache.has(i) || RP.pend.has(i)) return; RP.pend.add(i);
    createImageBitmap(RP.fr[i].b).then(bm => { RP.pend.delete(i); if (!RP.on) { bm.close && bm.close(); return; } RP.cache.set(i, bm); }).catch(() => RP.pend.delete(i));
  }
  function rpGet(i) { for (let k = i; k >= Math.max(0, i - 8); k--) if (RP.cache.has(k)) return RP.cache.get(k); return null; }
  function rpSeek(ms, sp) { RP.pos = Math.max(0, Math.min(rpDur(), ms)); if (sp) RP.sp = sp; RP.play = true; RP.ui = 1; }
  S.replay = () => {
    const c = G.ctx; if (!RP.on || !RP.fr || !RP.fr.length) { G.mode = RP.back || 'home'; return; }
    const now = performance.now(), dt = Math.min(100, now - RP.last); RP.last = now;
    if (RP.play) { RP.pos += dt * RP.sp; if (RP.pos >= rpDur()) { RP.pos = rpDur(); RP.play = false; } }
    const i = rpIdx(RP.pos), f = RP.fr;
    for (let k = -1; k <= 4; k++) rpWant(i + k);
    for (const k of [...RP.cache.keys()]) if (k < i - 3 || k > i + 8) { const b = RP.cache.get(k); b.close && b.close(); RP.cache.delete(k); }
    // v2.0: con los mandos a la vista la imagen se encoge para que no tapen tu moto; al rato se esconden y se ve entera. Un toque los trae.
    const reloj = G.clock, ver = !RP.play || reloj - RP.toca < 2.6; RP.k = Math.max(0, Math.min(1, RP.k + (ver ? -1 : 1) * dt / 220));
    const e = RP.k * RP.k * (3 - 2 * RP.k), rh = 266 + 94 * e, rw = W * rh / H, rx = (W - rw) / 2, ry = 30 * (1 - e), toca = f => () => { RP.toca = G.clock; f(); };
    c.fillStyle = '#000'; c.fillRect(G.X0 === undefined ? 0 : G.X0, 0, (G.X1 === undefined ? W : G.X1) - (G.X0 || 0), H);
    const a = rpGet(i);
    if (a) {
      c.drawImage(a, rx, ry, rw, rh);
      const b = RP.sp < 1 && i + 1 < f.length && RP.cache.get(i + 1);
      if (b) { const k = (f[0].t + RP.pos - f[i].t) / Math.max(1, f[i + 1].t - f[i].t); c.save(); c.globalAlpha = Math.max(0, Math.min(1, k)); c.drawImage(b, rx, ry, rw, rh); c.restore(); }
    } else G.text('…', W / 2, H / 2, 20, '#ffffff', 'center', 900);
    G.hit(G.X0 === undefined ? 0 : G.X0, 0, (G.X1 === undefined ? W : G.X1) - (G.X0 || 0), H, toca(() => {})); if (e >= 1) return;
    c.save(); c.globalAlpha = 1 - e; // franjas de cine y marca de repetición
    c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(0, 0, W, 30);
    if ((G.clock * 2 | 0) % 2 || !RP.play) { c.beginPath(); c.arc(18, 15, 5, 0, 7); c.fillStyle = RP.play ? '#ff3d3d' : '#888'; c.fill(); }
    G.text('REPETICIÓN', 30, 20, 13, '#ffffff', 'left', 900);
    if (RP.sp < 1) G.outlined(RP.sp === 0.5 ? '½ ' + G.L('CÁMARA LENTA') : '¼ ' + G.L('CÁMARA LENTA'), W / 2, 21, 14, G.COL.GOLD, 'center', 4);
    G.button(W - 92, 4, 84, 22, '✕ ' + G.L('SALIR'), 'ghost', rpClose, 11); if (RP.k > 0.5) { c.restore(); return; }
    // barra de abajo: tiempo, momentos y mandos
    const y = H - 64; c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(0, y, W, 64);
    const bx = 16, bw = W - 32, D = Math.max(1, rpDur());
    c.fillStyle = 'rgba(255,255,255,.2)'; G.rr(bx, y + 10, bw, 6, 3); c.fill();
    c.fillStyle = G.COL.ORANGE; G.rr(bx, y + 10, bw * RP.pos / D, 6, 3); c.fill();
    for (const m of RP.marks) { const mx = bx + bw * (m.t - f[0].t) / D; c.fillStyle = G.COL.GOLD; c.beginPath(); c.moveTo(mx, y + 8); c.lineTo(mx - 4, y + 1); c.lineTo(mx + 4, y + 1); c.fill(); }
    c.beginPath(); c.arc(bx + bw * RP.pos / D, y + 13, 7, 0, 7); c.fillStyle = '#fff'; c.fill();
    G.ui.push({ x: bx - 6, y: y, w: bw + 12, h: 24, drag: x => { RP.pos = Math.max(0, Math.min(1, (x - bx) / bw)) * D; RP.play = false; RP.toca = G.clock; } });
    const by = y + 26;
    G.button(16, by, 44, 30, RP.play ? '❚❚' : '▶', 'primary', toca(() => { if (!RP.play && RP.pos >= rpDur()) RP.pos = 0; RP.play = !RP.play; }), 14);
    [[1, '1×'], [0.5, '½×'], [0.25, '¼×']].forEach(([v, l], k) => G.button(68 + k * 50, by, 46, 30, l, RP.sp === v ? 'primary' : 'ghost', toca(() => { RP.sp = v; }), 13));
    G.button(222, by, 44, 30, '↺', 'ghost', toca(() => rpSeek(0)), 15);
    const last = RP.marks[RP.marks.length - 1];
    if (last) G.button(274, by, 170, 30, '⭐ ' + G.L(last.l || 'EL MOMENTO'), 'ghost', toca(() => rpSeek(last.t - f[0].t - 1500, 0.25)), 12);
    if (enabled() && ready()) G.button(W - 168, by, 152, 30, '🎬 ' + G.L('GUARDAR CLIP'), 'ghost', () => makeClip(), 12);
    G.text(G.fmt(RP.pos / 1000, 1) + ' / ' + G.fmt(D / 1000, 1) + ' s', W - 16, y - 6, 10, '#ffffff', 'right', 800); c.restore();
  };

  // ---------- v1.08 · TARJETA DE RÉCORD (imagen 1080×1350 para compartir) ----------
  // o = { mode: 'ARRANCÓN · ⅛ DE MILLA', val: '16,873 s', sub: 'con …', bike: 'zip', st: {…}, rows: [[k, v]…] (en lugar de val), title }
  const CD = { o: null, cv: null };
  function cardCanvas(o) {
    const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350; const g = cv.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 1350); gr.addColorStop(0, '#0a1524'); gr.addColorStop(0.55, '#05090e'); gr.addColorStop(1, '#141018'); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1350);
    g.save(); g.globalAlpha = 0.07; g.fillStyle = '#ffc61a'; for (let x = -1350; x < 1080; x += 90) { g.beginPath(); g.moveTo(x, 1350); g.lineTo(x + 40, 1350); g.lineTo(x + 1390, 0); g.lineTo(x + 1350, 0); g.fill(); } g.restore();
    g.fillStyle = '#ffc61a'; g.fillRect(0, 0, 1080, 14); g.fillRect(0, 1336, 1080, 14);
    g.textAlign = 'center'; g.lineJoin = 'round';
    const txt = (str, x, y, size, fill, al, w) => { g.textAlign = al || 'center'; g.font = `italic 900 ${size}px ${F}`; let s2 = size; while (w && g.measureText(str).width > w && s2 > 20) { s2 -= 2; g.font = `italic 900 ${s2}px ${F}`; } g.lineWidth = Math.max(6, s2 / 7); g.strokeStyle = '#05070c'; g.strokeText(str, x, y); g.fillStyle = fill; g.fillText(str, x, y); };
    txt('ZONA', 528, 130, 104, '#ffffff', 'right'); txt('AZUL', 556, 130, 104, '#2fd6ff', 'left');
    txt(G.L(o.title || '¡NUEVO RÉCORD!').toUpperCase(), 540, 250, 92, '#ffd36b', 'center', 960);
    txt(G.L(o.mode || '').toUpperCase(), 540, 320, 46, '#cfe3ff', 'center', 960);
    // la moto, en grande, con su sombra
    g.save(); g.fillStyle = 'rgba(255,255,255,.05)'; g.beginPath(); g.ellipse(540, 700, 440, 300, 0, 0, 7); g.fill(); g.restore();
    g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(540, 874, 280, 22, 0, 0, 7); g.fill();
    if (o.bike && G.Moto && G.Moto.cardBike) try { G.Moto.cardBike(g, o.bike, 540, 870, 400); } catch (e) { /* dibujo opcional */ }
    if (o.rows) o.rows.slice(0, 4).forEach(([k, v], i) => { const yy = 940 + i * 66; g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(150, yy - 48, 780, 58);
      g.textAlign = 'left'; g.font = `800 36px ${F}`; g.fillStyle = '#9fb3c8'; g.fillText(G.L(k), 176, yy - 6); txt(String(v), 904, yy - 4, 46, '#ffffff', 'right'); });
    else { txt(String(o.val || ''), 540, 1020, 150, '#ffffff', 'center', 980); if (o.sub) { g.font = `800 40px ${F}`; g.fillStyle = '#cfe3ff'; g.textAlign = 'center'; g.fillText(G.L(o.sub), 540, 1080); } }
    const who = G.L(myName()), tit = G.Fama ? G.L(G.Fama.title()) : '';
    txt(who.toUpperCase(), 540, 1200, 56, '#ffc61a', 'center', 900);
    g.font = `800 34px ${F}`; g.fillStyle = '#9fb3c8'; g.textAlign = 'center';
    let fecha = ''; try { fecha = new Date().toLocaleDateString((root.ZA && ZA.locale) || 'es', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { fecha = new Date().toISOString().slice(0, 10); }
    g.fillText((tit ? '«' + tit + '» · ' : '') + fecha, 540, 1248);
    g.font = `700 30px ${F}`; g.fillStyle = '#6dffa8'; g.fillText(G.L('JUEGA GRATIS') + ' · legendcourt.com/zona-azul', 540, 1306);
    return cv;
  }
  function card(o, back) { try { CD.o = o; CD.cv = cardCanvas(o); CD.back = back || G.mode; G.mode = 'tarjeta'; } catch (e) { console.error(e); G.toast('No se pudo hacer la tarjeta', G.COL.RED); } }
  S.tarjeta = () => {
    const c = G.ctx; c.fillStyle = G.COL.BG; c.fillRect(0, 0, W, H);
    G.header('TARJETA DE RÉCORD', () => { G.mode = CD.back || 'home'; });
    if (!CD.cv) return;
    const h = 290, w = h * 1080 / 1350; c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 18; c.drawImage(CD.cv, 60, 58, w, h); c.restore();
    G.wrap('Comparte tu récord: es una imagen para tus estados, Instagram o el grupo de la peña.', 330, 96, 290, 13, G.COL.INK, 18, 'left', 700);
    G.button(330, 190, 280, 44, '📤 ' + G.L('COMPARTIR'), 'primary', () => {
      CD.cv.toBlob(b => { if (!b) return; G.Metas && G.Metas.ev && G.Metas.ev('tarjeta'); shareFile(b, 'zona-azul-record-' + Date.now().toString(36) + '.png', G.L(CD.o.title || '¡NUEVO RÉCORD!') + ' ' + (CD.o.val || '') + ' 🏁 ' + G.L('¿Me ganas en Zona Azul?') + ' ' + SITE); }, 'image/png'); }, 16);
    G.button(330, 246, 280, 36, 'VOLVER', 'ghost', () => { G.mode = CD.back || 'home'; }, 14);
  };

  // ---------- RETO CON ENLACE ----------
  const b64u = u8 => btoa(String.fromCharCode(...u8)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unb64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), ch => ch.charCodeAt(0));
  async function pipe(u8, Stream) { return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new Stream('deflate-raw'))).arrayBuffer()); }
  async function encode(o) {
    const u8 = new TextEncoder().encode(JSON.stringify(o));
    if (root.CompressionStream) try { return 'z' + b64u(await pipe(u8, CompressionStream)); } catch (e) { /* sin comprimir */ }
    return 'j' + b64u(u8);
  }
  async function decode(s) {
    if (!/^[zj][\w-]{20,9000}$/.test(s)) throw Error('enlace no válido');
    let u8 = unb64u(s.slice(1)); if (s[0] === 'z') u8 = await pipe(u8, DecompressionStream);
    return JSON.parse(new TextDecoder().decode(u8));
  }
  const LOOK = ['paint', 'finish', 'wheel', 'rim', 'size', 'sticker', 'stickerColor', 'num', 'height', 'caliper', 'tire', 'lights', 'neon', 'neonMode', 'kit', 'kitColor', 'tip', 'decal', 'outlet', 'smoke', 'diesel', 'plate', 'plateTxt']; // las de js/online.js
  function packRun(gh, extra) { // el recorrido va en centímetros, como diferencias (números pequeños: enlace corto)
    const own = Save.car(), tr = gh.tr.map(v => Math.round(v * 100)), d = tr.map((v, i) => i ? v - tr[i - 1] : v);
    const look = {}; for (const k of LOOK) if (own.look && own.look[k] !== undefined) look[k] = own.look[k];
    return Object.assign({ v: 1, n: myName(), b: G.save.cur, l: look, u: own.up || {}, rt: Math.round(gh.rt * 1000) / 1000, et: Math.round(gh.et * 1000) / 1000, d }, extra || {});
  }
  async function shareRun(gh, extra) {
    if (!gh || !Array.isArray(gh.tr) || gh.tr.length < 20 || !(gh.et > 0)) { G.toast('Termina una carrera de ¼ de milla para retar', G.COL.MUTED); return; }
    const code = await encode(packRun(gh, extra)), url = SITE + '#reto=' + code, tot = (gh.rt + gh.et).toFixed(3).replace('.', ',');
    shareText('🏁 He hecho ' + tot + ' s en el ¼ de milla en Zona Azul. ¿Me ganas?', url);
  }
  function safeRun(o) {
    if (!o || o.v !== 1 || !Array.isArray(o.d)) throw Error('reto dañado');
    const body = Cars.BODIES[o.b] ? o.b : Cars.DEF, look = {};
    for (const k of LOOK) if (o.l && (typeof o.l[k] === 'string' || typeof o.l[k] === 'number' || typeof o.l[k] === 'boolean')) look[k] = typeof o.l[k] === 'string' ? o.l[k].slice(0, 24) : o.l[k];
    const up = {}; for (const k in (o.u || {})) { const x = Number(o.u[k]); if (/^\w{1,16}$/.test(k) && Number.isFinite(x)) up[k] = Math.max(0, Math.min(10, Math.round(x))); }
    let acc = 0; const tr = o.d.slice(0, 1200).map(Number).filter(Number.isFinite).map(v => (acc += Math.max(0, Math.min(1000, v))) / 100);
    const rt = Math.max(0, Math.min(2, +o.rt || 0.3)), et = Math.max(3, Math.min(60, +o.et || 20));
    if (tr.length < 20) throw Error('reto dañado');
    return { n: clean(o.n) || 'Un piloto', body, look, up, rt, et, tr, map: Scenes.SCENES[o.m] ? o.m : Scenes.ids[0] };
  }
  const RL = { r: null, res: null, err: '' };
  async function checkHash() {
    const m = /[#&]reto=([\w-]+)/.exec(location.hash || ''); if (!m) return;
    history.replaceState(null, '', location.pathname + location.search);
    try { RL.r = safeRun(await decode(m[1])); RL.res = null; } catch (e) { RL.r = null; RL.err = 'Ese enlace de reto no funciona.'; }
    RL.wait = true; // se abre cuando el jugador llega al menú (después de entrar o jugar sin cuenta)
  }
  function runReto() {
    const r = RL.r; if (!r) return; if (!Save.car()) { G.toast('Primero necesitas un coche', G.COL.RED); return; }
    const cfg = Object.assign(Cars.defaultCfg(r.body), r.look, { body: r.body });
    G.raceVs({ rivalName: r.n + ' (fantasma)', rivalFace: null, rivalCfg: cfg, rivalUp: r.up, rivalSpec: Object.assign(Cars.spec(r.body, r.up), { name: Cars.fullName(r.body) }), skill: Phys.LEVELS.normal,
      ghost: { rt: r.rt, et: r.et, tr: r.tr }, reward: 0, map: r.map, career: -1, back: 'retolink', dist: 'cuarto', pack: [], afterLabel: 'VER EL RESULTADO DEL RETO',
      after: (w, gh) => { RL.res = gh && gh.et > 0 ? { mine: gh.rt + gh.et, theirs: r.rt + r.et, gh } : null; G.mode = 'retolink'; } });
  }
  S.retolink = () => {
    const c = G.ctx, r = RL.r; c.fillStyle = G.COL.BG; c.fillRect(0, 0, W, H);
    G.header('RETO DE UN AMIGO', () => { RL.r = null; G.mode = 'home'; });
    if (!r) { G.text(RL.err || 'No hay ningún reto abierto.', W / 2, 170, 15, '#ffffff', 'center', 800); G.button(W / 2 - 90, 220, 180, 34, 'AL MENÚ', 'primary', () => { G.mode = 'home'; }, 14); return; }
    const theirs = (r.rt + r.et).toFixed(3).replace('.', ',');
    G.panel(30, 54, 580, 220, 1);
    try { { const sc = Math.min(1, 250 / (Cars.BODIES[r.body].L * Cars.K)); Cars.draw(c, Object.assign(Cars.defaultCfg(r.body), r.look, { body: r.body }), 172 + Cars.BODIES[r.body].L * Cars.K * sc / 2, 220, sc, 0, {}); } } catch (e) { /* dibujo opcional */ }
    G.outlined(r.n.toUpperCase(), 330, 96, 26, G.COL.ORANGE, 'left');
    G.text('te reta al ¼ de milla con su ' + Cars.fullName(r.body), 330, 120, 13, G.COL.INK, 'left', 700);
    G.text('Su tiempo (reacción + ¼):', 330, 152, 12, G.COL.MUTED, 'left', 700); G.outlined(theirs + ' s', 330, 186, 30, '#ffffff', 'left');
    if (RL.res) {
      const win = RL.res.mine < RL.res.theirs, diff = Math.abs(RL.res.mine - RL.res.theirs).toFixed(3).replace('.', ',');
      G.outlined(win ? '¡GANAS POR ' + diff + ' s!' : 'PIERDES POR ' + diff + ' s', 330, 226, 22, win ? G.COL.GREEN : G.COL.RED, 'left');
      G.text('Tu tiempo: ' + RL.res.mine.toFixed(3).replace('.', ',') + ' s', 330, 248, 12, G.COL.INK, 'left', 700);
      G.button(30, 290, 284, 40, '🔗 DEVOLVER EL RETO', 'primary', () => shareRun(RL.res.gh, { m: r.map }), 14);
      G.button(326, 290, 140, 40, 'OTRA VEZ', 'ghost', () => runReto(), 14);
      G.button(476, 290, 134, 40, 'MENÚ', 'ghost', () => { RL.r = null; G.mode = 'home'; }, 14);
    } else {
      G.text('Corre contra su fantasma: gana el menor tiempo total.', 330, 230, 12, G.COL.INK, 'left', 700);
      G.button(30, 290, 380, 40, '🏁 ACEPTAR EL RETO', 'primary', () => runReto(), 16);
      G.button(420, 290, 190, 40, 'AHORA NO', 'ghost', () => { RL.r = null; G.mode = 'home'; }, 14);
    }
  };
  function watch() { if (RL.wait && G.mode === 'home') { RL.wait = false; G.mode = 'retolink'; } }

  // ---------- Discord ----------
  function discordButton(x, y, w, h, size) {
    G.button(x, y, w, h, '💬 DISCORD', 'ghost', () => { open(DISCORD); G.Metas && G.Metas.ev && G.Metas.ev('discord'); }, size || 12);
    const c = G.ctx; c.save(); c.fillStyle = '#5865f2'; G.rr(x, y, 4, h, 2); c.fill(); c.restore();
  }

  checkHash(); addEventListener('hashchange', checkHash);
  G.Share = { open, shareText, shareFile, SITE, DISCORD, discordButton };
  G.Clip = { tick: () => { tick(); watch(); G.Pique && G.Pique.mira(); G.Pena && G.Pena.mira(); }, snap, button, caption, make: makeClip, ready, reset, shareRun, mark, hold, replay, replayReady };
  G.Card = { open: card, canvas: cardCanvas };
})(window);
