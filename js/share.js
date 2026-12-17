// v0.70 · COMPARTIR: clips en vertical para TikTok, retos con enlace (fantasma) y enlaces de fuera (Discord).
// - Clip: mientras juegas (carrera, ciudad, motos) se guardan los últimos 15 s en pequeño (fotos JPEG a 15 por segundo y el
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
    setTimeout(() => URL.revokeObjectURL(a.href), 60e3); G.toast('Clip descargado: ' + name, G.COL.GREEN); return true;
  }

  // ---------- CLIP: búfer de los últimos segundos ----------
  const KEEP = 15, FPS = 15, FW = 768, FH = 432;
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
  function tick() { // desde el bucle principal, después de dibujar
    if (C.busy) { drawBusy(); return; }
    if (!enabled() || !playing()) { if (!playing() && C.frames.length && G.mode !== 'race') reset(); return; }
    audioTap();
    const now = performance.now(), D = root.DEVICE, fps = D && D.q === 0 ? 8 : D && D.low ? 12 : FPS; if (now - C.last < 1000 / fps - 4 || C.pend > 2) return; C.last = now; // v0.84: menos fotos por segundo con calidad baja
    if (!small) { small = document.createElement('canvas'); small.width = FW; small.height = FH; }
    const g = small.getContext('2d'); g.drawImage(G.ctx.canvas, 0, 0, FW, FH); C.pend++;
    small.toBlob(b => { C.pend--; if (!b) return; C.frames.push({ t: now, b }); while (C.frames.length && now - C.frames[0].t > KEEP * 1000) C.frames.shift(); }, 'image/jpeg', 0.72);
  }
  function reset() { C.frames = []; C.aFill = 0; }
  // texto del clip (lo ponen los modos: «¡9,84 s!», «¡Caballito de 52 m!»…)
  function caption(t) { C.cap = String(t || '').slice(0, 40); C.capAt = G.clock; }
  const ready = () => enabled() && C.frames.length > FPS * 2;

  async function makeClip() {
    if (C.busy) return; if (!ready()) { G.toast(enabled() ? 'Juega unos segundos más para grabar un clip' : 'Este navegador no puede grabar vídeo', G.COL.MUTED); return; }
    const fr = C.frames.slice(), dur = (fr[fr.length - 1].t - fr[0].t) / 1000 + 1 / FPS;
    C.busy = { p: 0, t0: performance.now(), dur };
    try {
      const imgs = await Promise.all(fr.map(f => createImageBitmap(f.b)));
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
          const i = Math.min(imgs.length - 1, Math.floor(t * imgs.length / dur));
          frameV(g, imgs[i], cap, t, dur);
          if (t >= dur + 0.15) { res(); return; }
          setTimeout(step, 1000 / 30);
        };
        step();
      });
      rec.stop(); await done; imgs.forEach(b => b.close && b.close());
      const blob = new Blob(parts, { type: (type || 'video/webm').split(';')[0] }), ext = blob.type.includes('mp4') ? 'mp4' : 'webm';
      C.busy = null;
      G.Metas && G.Metas.ev && G.Metas.ev('clip');
      await shareFile(blob, 'zona-azul-' + Date.now().toString(36) + '.' + ext, cap + ' 🏁 Juega gratis a Zona Azul: ' + SITE + ' #ZonaAzulDrag');
    } catch (e) { console.error(e); C.busy = null; G.toast('No se pudo montar el clip', G.COL.RED); }
  }
  // un fotograma del vídeo vertical: fondo, logo, frase, la partida en grande y el enlace
  const F = '"Saira Condensed", "Arial Narrow", sans-serif';
  function frameV(g, img, cap, t, dur) {
    const gr = g.createLinearGradient(0, 0, 0, 1280); gr.addColorStop(0, '#120a1e'); gr.addColorStop(0.5, '#05090e'); gr.addColorStop(1, '#1a0b10');
    g.fillStyle = gr; g.fillRect(0, 0, 720, 1280);
    // la partida ocupa el centro, ampliada (se ve el 76 % del ancho, un poco a la izquierda, donde va tu coche o tu moto)
    const sw = FW * 0.76, sh = sw * 9 / 16, sx = Math.max(0, Math.min(FW - sw, FW * 0.44 - sw / 2)), sy = (FH - sh) / 2;
    g.save(); g.shadowColor = 'rgba(255,122,47,.5)'; g.shadowBlur = 40; g.fillStyle = '#000'; g.fillRect(0, 440, 720, 405); g.restore();
    g.drawImage(img, sx, sy, sw, sh, 0, 440, 720, 405);
    const bar = g.createLinearGradient(0, 0, 720, 0); bar.addColorStop(0, '#ff7a2f'); bar.addColorStop(1, '#ff3d9a');
    g.fillStyle = bar; g.fillRect(0, 434, 720, 6); g.fillRect(0, 845, 720, 6);
    const pop = Math.min(1, t / 0.35), s = 0.6 + 0.4 * pop + 0.06 * Math.sin(Math.min(1, t / 0.35) * Math.PI);
    g.textAlign = 'center'; g.lineJoin = 'round';
    const txt = (str, x, y, size, fill, stroke) => { g.font = `italic 900 ${size}px ${F}`; g.lineWidth = Math.max(6, size / 7); g.strokeStyle = stroke || '#05070c'; g.strokeText(str, x, y); g.fillStyle = fill; g.fillText(str, x, y); };
    g.save(); g.translate(360, 150); g.scale(s, s); txt('ZONA', -6, 0, 120, '#ffffff'); txt('AZUL', 10, 110, 130, '#2fd6ff'); g.restore();
    txt(G.L(cap).toUpperCase(), 360, 365, cap.length > 18 ? 52 : 66, '#ffd36b');
    txt(G.L('JUEGA GRATIS 🏁'), 360, 970, 64, '#6dffa8');
    g.font = `800 34px ${F}`; g.fillStyle = '#cfe3ff'; g.fillText(G.L('Zona Azul · juego de arrancones'), 360, 1030);
    g.font = `700 26px ${F}`; g.fillStyle = '#7f90a3'; g.fillText('legendcourt.com/zona-azul', 360, 1072);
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
  G.Clip = { tick: () => { tick(); watch(); }, button, caption, make: makeClip, ready, reset, shareRun };
})(window);
