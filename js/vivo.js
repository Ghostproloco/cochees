// v0.25: ONLINE EN DIRECTO · carreras 1 contra 1 a la vez. v0.32: sala propia 'redline' en el servidor del juego
// (api.legendcourt.com, el mismo del fútbol) con tu cuenta: PARTIDA RÁPIDA contra quien esté buscando o sala con código.
// Cada uno simula SU coche y manda su posición cada 0,05 s; el otro lo ve en el carril de al lado. El SERVIDOR da la salida
// (mapa y semáforo) y decide quién gana: comprueba cada tiempo con su grabación (si no cuadra o es imposible, no cuenta).
// Mensajes al servidor: car, lobby, go (anfitrión con código), pos {n,i,d}, fin {n,rt,et}, bye. Del servidor: role, start, car,
// lobby, go, pos, fin, res {n, win, times}, peer, bye.
(function (root) {
  'use strict';
  const G = root.G, S = G.screens, W = 640, H = 360;
  const go = m => { G.mode = m; Snd.click(); };
  // ?srv= solo en localhost (pruebas): en la web real nunca se manda el token a otro servidor
  const SERVER = (() => { try { const q = new URLSearchParams(location.search).get('srv'); if (q && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /^wss?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(q)) return q; } catch (e) {} return 'wss://api.legendcourt.com'; })();
  const V = { st: 'idle', code: '', role: null, quick: false, net: null, peer: null, peerCar: null, peerLobby: false, msg: '', score: [0, 0], last: null, t0: 0, res: {}, paid: {} };
  const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const newCode = () => { let c = ''; for (let i = 0; i < 4; i++) c += A[Math.random() * A.length | 0]; return c; };
  const cleanCode = v => String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
  const clean = t => String(t || '').replace(/[^\p{L}\p{N} _.\-]/gu, '').trim().slice(0, 16);
  const myName = () => (G.Net ? G.Net.name() : clean(G.save.online && G.save.online.apodo)) || 'Piloto';
  const out = (t, m) => V.net && V.net.send(t, m);

  // ---------- conexión (como en el fútbol: reintenta si se corta) ----------
  let lib = null;
  const load = () => lib || (lib = root.Colyseus ? Promise.resolve(root.Colyseus) : new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = 'js/colyseus.js';
    s.onload = () => root.Colyseus ? res(root.Colyseus) : rej(new Error('lib'));
    s.onerror = () => { lib = null; rej(new Error('No se pudo cargar el online (¿sin conexión?)')); };
    document.head.appendChild(s);
  }));
  async function connect(code, role) {
    const C = await load(), tok = await G.Net.token(); if (!tok) throw new Error('Entra con tu cuenta para jugar online');
    const client = new C.Client(SERVER), opts = { code, name: myName(), role, token: tok };
    let room;
    const tryJoin = async () => role === 'host' ? client.create('redline', opts) : role === 'quick' ? client.joinOrCreate('redline', opts) : client.join('redline', opts);
    try { try { room = await tryJoin(); } catch (e) { if (role !== 'quick') throw e; await new Promise(r => setTimeout(r, 800)); room = await tryJoin(); } }
    catch (e) {
      const m = String(e && e.message || e);
      throw new Error(role === 'guest' && /no rooms|not found|locked|full/i.test(m) ? 'No hay ninguna sala con ese código (o ya está llena)' : /cuenta|suspendid|Sesi/i.test(m) ? m : 'No se pudo conectar con el servidor');
    }
    const H = {}, emit = (t, m) => (H[t] || []).forEach(f => f(m));
    let left = false, retrying = false;
    const bind = r => {
      for (const t of ['role', 'start', 'peer', 'car', 'lobby', 'go', 'pos', 'fin', 'res', 'bye', 'pg', 'liga']) r.onMessage(t, m => emit(t, m));
      r.onLeave(code => { if (left || code === 4000) { emit('close', code); return; } reconnect(r.reconnectionToken, code); });
    };
    async function reconnect(token, code) {
      if (retrying) return; retrying = true; emit('reconnecting');
      const until = Date.now() + 16000;
      while (!left && Date.now() < until) { try { room = await client.reconnect(token); bind(room); retrying = false; emit('reconnected'); return; } catch (e) { await new Promise(r => setTimeout(r, 1500)); } }
      retrying = false; if (!left) emit('close', code);
    }
    bind(room);
    return { on: (t, f) => { (H[t] = H[t] || []).push(f); }, send(t, m) { try { room.send(t, m); } catch (e) {} }, leave() { left = true; try { room.leave(true); } catch (e) {} } };
  }

  // ---------- coche del otro (se limpia todo lo que llega) ----------
  const LOOK_KEYS = ['paint', 'finish', 'wheel', 'rim', 'size', 'sticker', 'stickerColor', 'num', 'height', 'caliper', 'tire', 'lights', 'neon', 'neonMode', 'kit', 'kitColor', 'tip', 'decal', 'plate', 'plateTxt', 'diesel', 'smoke', 'outlet', 'dmg'];
  function myCar() {
    const own = Save.car(), look = {}; for (const k of LOOK_KEYS) if (own.look[k] !== undefined) look[k] = own.look[k];
    return { body: G.save.cur, look, up: JSON.parse(JSON.stringify(own.up || {})), name: myName(), cv: Cars.power(G.save.cur, own.up), face: G.Vida ? G.Vida.pilot() : null };
  }
  function safeCar(m) {
    if (!m || typeof m !== 'object') return null;
    const body = Cars.BODIES[m.body] ? m.body : Cars.DEF, def = Cars.defaultCfg(body), look = Object.assign({}, def), L = m.look && typeof m.look === 'object' ? m.look : {};
    for (const k of LOOK_KEYS) {
      const v = L[k], d = def[k];
      if (v === undefined || (typeof v !== 'string' && typeof v !== 'number' && typeof v !== 'boolean')) continue;
      if (typeof v === 'string' && v.length > 24) continue;
      if (typeof d === 'string' && d[0] === '#' && !/^#[0-9a-f]{6}$/i.test(String(v))) continue;
      if (d !== undefined && typeof d !== typeof v) continue;
      look[k] = v;
    }
    look.body = body;
    const up = {}, U = m.up && typeof m.up === 'object' ? m.up : {};
    for (const k of Object.keys(U).slice(0, 30)) { const v = U[k]; if ((typeof v === 'number' && isFinite(v) && v >= 0 && v <= 20) || (typeof v === 'string' && v.length <= 20) || typeof v === 'boolean') up[k] = v; }
    let spec; try { spec = Cars.spec(body, up); } catch (e) { spec = Cars.spec(body, {}); }
    const face = m.face && typeof m.face === 'object' && G.Vida && G.Vida.FACES.includes(m.face.face) ? { face: m.face.face, casco: /^#[0-9a-f]{6}$/i.test(m.face.casco || '') ? m.face.casco : '#ff7a2f' } : null;
    return { body, look, up, spec, name: clean(m.name) || 'Rival', cv: Math.round(+m.cv || 0), face };
  }

  // ---------- flujo ----------
  function reset(msg) { if (V.net) V.net.leave(); Object.assign(V, { st: 'idle', code: '', role: null, quick: false, net: null, peer: null, peerCar: null, peerLobby: false, msg: msg || '', score: [0, 0], last: null, res: {}, paid: {}, liga: null }); }
  async function open(role, code) {
    if (V.net) reset();
    V.st = 'conectando'; V.role = role === 'quick' ? null : role; V.quick = role === 'quick'; V.code = code; V.msg = ''; V.t0 = G.clock;
    try { V.net = await connect(code, role); }
    catch (e) { V.st = 'idle'; V.msg = e.message; return; }
    const n = V.net;
    V.st = role === 'host' ? 'esperando' : role === 'quick' ? 'buscando' : 'uniendo';
    n.on('role', m => { if (m && (m.role === 'host' || m.role === 'guest')) V.role = m.role; });
    n.on('start', m => { V.peer = clean(m && m.names && m.names[V.role === 'host' ? 'guest' : 'host']) || 'Rival'; V.st = 'listo'; V.sentKey = ''; Snd.beep(880, 0.12); out('lobby'); });
    n.on('car', m => { if (m && m.k === 'car') { const c = safeCar(m.car); if (c) V.peerCar = c; } });
    n.on('lobby', () => { V.peerLobby = true; });
    n.on('liga', m => { if (m && m.n > 0) { V.liga = m; G.Liga && G.Liga.onResult(m); } }); // v0.56: puntos de liga (partida rápida)
    n.on('go', m => race(m));
    n.on('fin', m => { const gh = liveGhost(); if (gh && m && (m.n | 0) === gh.n && isFinite(+m.rt) && isFinite(+m.et)) { gh.rt = +m.rt; gh.et = Math.max(1, +m.et); gh.fin = true; } });
    n.on('bye', () => { const gh = liveGhost(); if (gh) gh.gone = true; });
    n.on('pos', m => { // posiciones del otro
      const gh = liveGhost();
      if (!gh || !m || !Array.isArray(m.d) || !(m.i >= 0) || m.n !== gh.n) return;
      for (let j = 0; j < m.d.length && j < 40; j++) { const v = +m.d[j]; if (isFinite(v) && m.i + j < 1500) gh.tr[m.i + j] = Math.max(0, Math.min(2000, v)); }
      for (let j = 0; j < gh.tr.length; j++) if (gh.tr[j] === undefined) gh.tr[j] = j ? gh.tr[j - 1] : 0;
    });
    n.on('res', m => { // el veredicto del servidor (paga la victoria una vez por carrera)
      if (!m || !(m.n > 0)) return; V.res[m.n] = m;
      const mine = m.times && m.times[V.role], theirs = m.times && m.times[V.role === 'host' ? 'guest' : 'host'], win = m.win === V.role;
      V.last = { win, mine: mine && mine.ok ? mine.rt + mine.et : null, theirs: theirs && theirs.ok ? theirs.rt + theirs.et : null, bad: mine && !mine.ok ? mine.why : '', n: m.n };
      if (!V.paid[m.n]) { V.paid[m.n] = 1; V.score[win ? 0 : 1]++; if (win) { G.save.vivoWins = (G.save.vivoWins || 0) + 1; Save.earn(1000); G.Metas && G.Metas.ev('amigo'); G.toast('🏆 ¡Victoria confirmada por el servidor! +1.000 €', G.COL.GREEN); } }
    });
    n.on('peer', m => { const s = m && m.state; if (s === 'gone') { V.st = 'solo'; V.peerLobby = false; V.msg = (V.peer || 'Tu rival') + ' se ha ido'; } else if (s === 'left') V.msg = V.peer + ' se ha cortado: esperando…'; else if (s === 'back') V.msg = V.peer + ' ha vuelto'; });
    n.on('reconnecting', () => { V.msg = 'Conexión perdida: reconectando…'; });
    n.on('reconnected', () => { V.msg = 'Reconectado'; out('car', { k: 'car', car: myCar() }); });
    n.on('close', () => { if (V.net === n) { V.net = null; V.st = 'idle'; V.msg = 'Se cerró la sala'; } });
    out('car', { k: 'car', car: myCar() });
  }
  function liveGhost() { const R = G.Race && G.Race.R; return R && R.o && R.o.ghost && R.o.ghost.live ? R.o.ghost : null; }
  // empieza la carrera en los dos (la salida la da el servidor: mapa y semáforo iguales para los dos)
  function race(m) {
    const pc = V.peerCar; if (!pc || !m) { G.toast('Esperando el coche de ' + V.peer + '…'); return; }
    if (G.mode === 'race' && G.Race.R && !G.Race.R.result) return;
    const map = Scenes.SCENES[m.map] ? m.map : Scenes.ids[0], ghost = { live: true, n: m.n | 0, tr: [], rt: 0.3, et: 99, fin: false, gone: false };
    V.peerLobby = false; V.st = 'carrera';
    G.Race.start({ rivalName: pc.name, rivalFace: null, rivalCfg: pc.look, rivalUp: pc.up, rivalSpec: Object.assign({}, pc.spec, { name: Cars.fullName(pc.body) }), skill: Phys.LEVELS.normal,
      ghost, greenAt: +m.green || 3, reward: 0, map, career: -1, back: 'vivo', dist: 'cuarto', pack: [], afterLabel: 'VOLVER A LA SALA',
      live: { n: ghost.n, send: (i, d) => out('pos', { n: ghost.n, i, d }), fin: (rt, et) => out('fin', { n: ghost.n, rt, et }) },
      after: (w, gh, res) => { if (!V.net) { V.st = 'idle'; G.mode = 'vivo'; return; } if (!V.res[ghost.n]) V.last = { win: w, mine: res && res.mine, theirs: res && res.theirs, wait: true, n: ghost.n }; V.st = V.net ? 'listo' : 'solo'; G.mode = 'vivo'; out('lobby'); } });
  }
  function hostGo() { if (!V.peerCar || !V.peerLobby) return; out('go'); }
  G.Vivo = { V, reset, open, onQuit() { out('bye'); } };

  // ---------- pantalla ----------
  function share() {
    const t = 'Te reto en Redline Rush: entra en ONLINE › UNIRME y pon el código ' + V.code + '\nhttps://ghostproloco.github.io/cochees/';
    if (navigator.share) navigator.share({ text: t }).catch(() => {});
    else if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => G.toast('Copiado: pásaselo a tu amigo', G.COL.GREEN), () => {});
  }
  function bigCard(x, y, w, h, title, sub, col, icon, fn) {
    const c = G.ctx, g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, 'rgba(24,34,48,.96)'); g.addColorStop(1, 'rgba(8,12,18,.96)');
    G.rr(x, y, w, h, 16); c.fillStyle = g; c.fill(); c.lineWidth = 2.5; c.strokeStyle = col; c.stroke();
    G.text(icon, x + w / 2, y + 64, 44, col, 'center', 900);
    G.outlined(title, x + w / 2, y + 110, 22, '#ffffff', 'center', 4);
    G.wrap(sub, x + 20, y + 134, w - 40, 11, G.COL.INK, 15);
    G.shine && G.shine(x, y, w, h, 16, 0.2); G.hit(x, y, w, h, fn);
  }
  function carSide(c, car, x, y, name, sub, flip, face) {
    const b = Cars.BODIES[car.body], P = Math.min(1.1, 230 / (b.L * Cars.K));
    c.save(); if (flip) { c.translate(x * 2, 0); c.scale(-1, 1); }
    Cars.draw(c, car.look, x + b.L * Cars.K * P / 2, y, P, G.clock * 0, {}); c.restore();
    if (face && G.Vida) G.Vida.drawPilot(c, x - 70, y - 96, 34, face);
    G.text(name, x - (face ? 46 : 70), y - 90, 15, '#ffffff', 'left', 900, true);
    G.text(sub, x, y + 22, 10.5, G.COL.MUTED, 'center', 700);
  }
  S.vivo = () => {
    const c = G.ctx; c.fillStyle = G.COL.BG; c.fillRect(0, 0, W, H);
    const g = c.createRadialGradient(W / 2, 200, 20, W / 2, 200, 380); g.addColorStop(0, 'rgba(255,122,47,.16)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    G.header('ONLINE EN DIRECTO', () => { if (V.st === 'idle') go('home'); else { reset(); Snd.click(); } });
    if (V.st === 'idle') {
      if (G.Net && G.Net.gate(c, W, H)) { G.button(W / 2 - 80, 314, 160, 26, 'AMIGOS Y RETOS ›', 'ghost', () => go('amigos'), 10); return; }
      bigCard(16, 54, 200, 226, 'PARTIDA DE LIGA', 'Un rival que esté online ahora mismo. Ganas o pierdes puntos de liga.', '#ffd36b', '⚡', () => { Snd.click(); open('quick', 'RAPIDA'); });
      bigCard(222, 54, 200, 226, 'CREAR SALA', 'Te damos un código de 4 letras para que entre tu amigo.', '#ff7a2f', '🏁', () => { Snd.click(); open('host', newCode()); });
      bigCard(428, 54, 196, 226, 'UNIRME', 'Escribe el código que te ha pasado tu amigo.', '#7fe8ff', '🔑', () => G.ask('Código de la sala (4 letras)', '', t => { const k = cleanCode(t); if (k.length === 4) open('guest', k); else if (t) G.toast('El código tiene 4 letras', G.COL.RED); }));
      G.text('Tu nombre: ' + myName(), 18, 300, 12, '#ffffff', 'left', 800);
      G.button(160, 286, 100, 22, 'CAMBIAR', 'ghost', () => G.ask('Tu apodo (máx. 16)', myName(), t => { t = clean(t); if (t && t.length >= 2) { G.save.online = G.save.online || {}; G.save.online.apodo = t; Save.write(); if (G.Online) G.Online.publish(true); } }), 10);
      G.button(300, 286, 150, 22, '🏅 LIGA', G.Liga ? 'primary' : 'ghost', () => go(G.Liga ? 'liga' : 'ranking'), 10);
      G.button(464, 286, 160, 22, 'AMIGOS Y RETOS ›', 'ghost', () => go('amigos'), 10);
      if (V.msg) G.text(V.msg, W / 2, 336, 11, G.COL.RED, 'center', 800);
      else G.text('Gana el que tarde menos sumando la reacción y el ¼ de milla. Lo decide el servidor. Ganar: +1.000 €.', W / 2, 336, 10.5, G.COL.MUTED, 'center', 700);
      return;
    }
    if (V.st === 'buscando') {
      G.outlined('BUSCANDO RIVAL', W / 2, 160, 26, '#ffffff', 'center', 5);
      for (let i = 0; i < 3; i++) { const a = G.clock * 3 + i * 2.1; c.fillStyle = G.COL.ORANGE; c.beginPath(); c.arc(W / 2 + Math.cos(a) * 22, 206 + Math.sin(a) * 22, 5, 0, 7); c.fill(); }
      G.text('En cuanto entre alguien empieza la carrera. Si tarda, invita a un amigo con CREAR SALA.', W / 2, 256, 11, G.COL.MUTED, 'center', 700);
      G.button(W / 2 - 70, 280, 140, 32, 'CANCELAR', 'ghost', () => reset(), 13);
      return;
    }
    if (V.st === 'conectando' || V.st === 'uniendo') {
      G.outlined(V.st === 'uniendo' ? 'ENTRANDO EN ' + V.code : 'CREANDO SALA', W / 2, 170, 26, '#ffffff', 'center', 5);
      G.text('Conectando' + '.'.repeat(1 + ((G.clock * 3) | 0) % 3), W / 2, 200, 13, G.COL.MUTED, 'center', 700);
      return;
    }
    if (V.st === 'solo' && V.quick) {
      G.panel(140, 100, 360, 170, 0.95);
      G.text(V.msg || 'Tu rival se ha ido', W / 2, 150, 14, G.COL.RED, 'center', 800);
      G.button(160, 200, 150, 40, '🔀 OTRO RIVAL', 'primary', () => { reset(); open('quick', 'RAPIDA'); }, 13);
      G.button(330, 200, 150, 40, 'SALIR', 'ghost', () => reset(), 13);
      return;
    }
    if (V.st === 'esperando' || V.st === 'solo') {
      G.panel(120, 62, 400, 250, 0.95);
      G.text(V.st === 'solo' ? (V.msg || 'Tu amigo se ha ido') : 'Pásale este código a tu amigo', W / 2, 96, 13, V.st === 'solo' ? G.COL.RED : G.COL.INK, 'center', 800);
      for (let i = 0; i < 4; i++) { const x = W / 2 - 138 + i * 72; G.rr(x, 112, 60, 74, 12); c.fillStyle = '#0b1219'; c.fill(); c.lineWidth = 2; c.strokeStyle = G.COL.ORANGE; c.stroke(); G.outlined(V.code[i] || '', x + 30, 164, 42, '#ffffff', 'center', 5); }
      G.text('Esperando a tu amigo' + '.'.repeat(1 + ((G.clock * 3) | 0) % 3), W / 2, 214, 12, G.COL.MUTED, 'center', 700);
      G.button(160, 236, 150, 38, '📤 COMPARTIR', 'primary', share, 14);
      G.button(330, 236, 150, 38, 'CANCELAR', 'ghost', () => reset(), 14);
      G.text('Tu amigo: ONLINE › UNIRME y escribe el código.', W / 2, 296, 10.5, G.COL.MUTED, 'center', 700);
      return;
    }
    // listo: cara a cara
    const me = myCar(), pc = V.peerCar;
    const key = JSON.stringify(me); if (key !== V.sentKey && V.net) { V.sentKey = key; out('car', { k: 'car', car: me }); } // cambió de coche o de piezas en el taller
    G.text(V.quick ? 'Partida rápida contra ' + V.peer : 'Sala ' + V.code + ' · ' + (V.role === 'host' ? 'eres el anfitrión' : 'anfitrión: ' + V.peer), 14, 62, 11, G.COL.MUTED, 'left', 700);
    G.outlined(V.score[0] + ' – ' + V.score[1], W / 2, 76, 28, G.COL.GOLD, 'center', 5);
    carSide(c, { body: me.body, look: Object.assign(Cars.defaultCfg(me.body), Save.car().look) }, 160, 226, 'TÚ', Cars.fullName(me.body) + ' · ' + me.cv + ' CV', false, me.face);
    G.outlined('VS', W / 2, 190, 34, G.COL.ORANGE, 'center', 6);
    if (pc) carSide(c, pc, 480, 226, pc.name.toUpperCase(), Cars.fullName(pc.body) + ' · ' + pc.cv + ' CV', true, pc.face);
    else G.text('Recibiendo su coche…', 480, 200, 12, G.COL.MUTED, 'center', 700);
    if (V.last) {
      const L = V.last, f = t => (t == null || t > 90 ? '—' : t.toFixed(3) + ' s'), sure = !L.wait || V.res[L.n];
      const lg = V.liga && V.liga.n === L.n && V.liga.counted ? ' · ' + (V.liga.d >= 0 ? '+' : '') + V.liga.d + ' liga' : ''; // v0.56
      const tx = !sure ? 'Esperando el veredicto del servidor…' : L.bad ? 'Tu tiempo no ha contado (' + L.bad + ')' + lg : (L.win ? '¡Ganaste la última! ' : 'Perdiste la última: ') + f(L.mine) + ' contra ' + f(L.theirs) + lg;
      G.text(tx, W / 2, 106, 11.5, !sure ? G.COL.MUTED : L.win ? G.COL.GREEN : G.COL.RED, 'center', 800);
    }
    if (V.msg) G.text(V.msg, W / 2, 124, 10.5, G.COL.GOLD, 'center', 700);
    if (V.quick) {
      G.text(pc && V.peerLobby ? '¡Preparados! La carrera empieza sola…' : 'Esperando a ' + V.peer + '…', W / 2, 296, 13, '#ffffff', 'center', 800);
      G.button(W / 2 - 80, 312, 160, 24, '🔀 OTRO RIVAL', 'ghost', () => { reset(); open('quick', 'RAPIDA'); }, 10.5);
    } else if (V.role === 'host') {
      const ok = pc && V.peerLobby;
      G.button(W / 2 - 110, 284, 220, 44, ok ? (V.last ? '🔁 REVANCHA' : '🏁 ¡A CORRER!') : 'ESPERANDO A ' + V.peer.toUpperCase(), ok ? 'primary' : 'off', hostGo, ok ? 18 : 12);
    } else G.text('Esperando a que ' + V.peer + ' dé la salida' + '.'.repeat(1 + ((G.clock * 3) | 0) % 3), W / 2, 306, 13, '#ffffff', 'center', 800);
    G.button(14, 320, 120, 26, 'TALLER', 'ghost', () => { G.backTo = 'vivo'; go('garage'); }, 11);
    G.button(W - 134, 320, 120, 26, 'SALIR', 'ghost', () => reset(), 11);
  };
  // ---------- clasificación del directo (victorias confirmadas por el servidor) ----------
  const RK = { list: null, at: 0 };
  S.ranking = () => {
    const c = G.ctx; c.fillStyle = G.COL.BG; c.fillRect(0, 0, W, H);
    G.header('CLASIFICACIÓN ONLINE', () => go('vivo')); G.moneyBadge(W - 10, 8);
    if (G.Net && G.Net.gate(c, W, H)) return;
    if (Date.now() - RK.at > 30000) { RK.at = Date.now(); G.Net.api('/rr/top').then(r => { RK.list = r.list; }, e => { RK.list = []; G.toast(e.message, G.COL.RED); }); }
    if (!RK.list) { G.text('Cargando…', W / 2, 180, 13, G.COL.MUTED, 'center', 700); return; }
    G.text('Victorias en directo (solo cuentan las que confirma el servidor)', W / 2, 62, 10.5, G.COL.MUTED, 'center', 700);
    if (!RK.list.length) G.text('Todavía nadie ha ganado en directo. ¡Sé el primero!', W / 2, 180, 13, G.COL.INK, 'center', 700);
    const me = (G.Net.N.me || {}).uid;
    RK.list.slice(0, 10).forEach((p, i) => {
      const x = i < 5 ? 14 : 324, y = 74 + (i % 5) * 54, mine = p.id === me;
      G.rr(x, y, 302, 48, 9); c.fillStyle = mine ? 'rgba(255,122,47,.2)' : i < 3 ? 'rgba(255,211,107,.10)' : 'rgba(255,255,255,.05)'; c.fill();
      G.outlined(String(i + 1), x + 22, y + 32, 20, i === 0 ? '#ffd36b' : i === 1 ? '#d9e2ec' : i === 2 ? '#e0a070' : '#ffffff', 'center', 4);
      G.text(clean(p.name), x + 44, y + 21, 12.5, '#ffffff', 'left', 900);
      G.text(Cars.fullName(Cars.BODIES[(p.prof || {}).body] ? p.prof.body : Cars.DEF) + ' · ' + p.vivo + ' victorias de ' + p.n, x + 44, y + 37, 9.5, G.COL.MUTED, 'left', 700);
      if (G.Social) G.hit(x, y, 302, 48, () => G.Social.visit(p.id));
    });
  };
})(window);
