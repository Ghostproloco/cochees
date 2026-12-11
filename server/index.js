'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { randomBytes } = require('node:crypto');
const { WebSocketServer } = require('ws');
const { Game } = require('./game');
const { firebaseStore } = require('./firebase');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.js': 'text/javascript', '.html': 'text/html; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
function profileInput(b) {
  if (!b || Object.keys(b).some(k => !['name', 'age'].includes(k))) throw Error('Perfil inválido.');
  const name = typeof b.name === 'string' ? b.name.trim().normalize('NFC') : '';
  if (name.length < 2 || name.length > 24 || !/^[\p{L}\p{N} _.-]+$/u.test(name)) throw Error('Nombre de piloto: entre 2 y 24 letras, números, espacios, puntos o guiones.');
  if (!Number.isInteger(b.age) || b.age < 1 || b.age > 120) throw Error('Elige una edad válida (1–120).');
  return { name, age: b.age };
}
function createServer({ store, config = {}, origin, allowLocal = false } = {}) {
  if (!origin && !allowLocal) throw Error('Configura PUBLIC_ORIGIN con la URL HTTPS del juego.');
  const tickets = new Map(), active = new Map(), limits = new Map();
  const publicConfig = Object.fromEntries(['apiKey', 'authDomain', 'projectId', 'appId'].filter(k => config[k]).map(k => [k, config[k]]));
  function limited(key, max, ms) {
    const now = Date.now(), v = limits.get(key);
    if (!v || now > v.until) { limits.set(key, { n: 1, until: now + ms }); return false; }
    return ++v.n > max;
  }
  function sameOrigin(req) {
    const expected = origin || `http://${req.headers.host}`;
    return req.headers.origin === expected || (!req.headers.origin && req.headers['sec-fetch-site'] === 'same-origin');
  }
  const send = (res, code, body) => { res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(body)); };
  async function identity(req) {
    const token = /^Bearer ([^\s]+)$/.exec(req.headers.authorization || '')?.[1];
    if (!token || token.length > 8192) throw Error('Inicia sesión para continuar.');
    return store.verify(token);
  }
  async function body(req) {
    let str = '';
    for await (const chunk of req) { str += chunk; if (Buffer.byteLength(str) > 2048) throw Error('Solicitud demasiado grande.'); }
    return JSON.parse(str || '{}');
  }
  const server = http.createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff'); res.setHeader('Referrer-Policy', 'same-origin');
    try {
      const url = new URL(req.url, 'http://localhost');
      if (url.pathname === '/healthz') return send(res, 200, { ok: true });
      if (url.pathname === '/api/config' && req.method === 'GET') return send(res, 200, { firebase: publicConfig, configured: !!publicConfig.projectId,
        ...(allowLocal && process.env.FIREBASE_AUTH_EMULATOR_HOST ? { authEmulator: 'http://' + process.env.FIREBASE_AUTH_EMULATOR_HOST } : {}) });
      if (url.pathname.startsWith('/api/')) {
        if ((req.method !== 'GET' || req.headers.origin) && !sameOrigin(req)) return send(res, 403, { error: 'Origen no autorizado.' });
        const ip = req.socket.remoteAddress;
        if (limited('api:' + ip, 120, 60000)) return send(res, 429, { error: 'Espera un minuto y vuelve a intentar.' });
        let user;
        try { user = await identity(req); } catch { return send(res, 401, { error: 'Inicia sesión para continuar.' }); }
        if (url.pathname === '/api/profile' && req.method === 'GET') return send(res, 200, { profile: await store.profile(user.uid) });
        if (url.pathname === '/api/profile' && req.method === 'POST') {
          let profile;
          try { profile = profileInput(await body(req)); } catch (e) { return send(res, 400, { error: e.message }); }
          await store.create(user.uid, profile); return send(res, 200, { profile: await store.profile(user.uid) });
        }
        if (url.pathname === '/api/ticket' && req.method === 'POST') {
          if (!await store.profile(user.uid)) return send(res, 409, { error: 'Completa tu perfil.' });
          if (limited('ticket:' + user.uid, 10, 60000)) return send(res, 429, { error: 'Espera antes de reconectar.' });
          const ticket = randomBytes(32).toString('base64url');
          tickets.set(ticket, { uid: user.uid, until: Date.now() + 30000, token: req.headers.authorization.slice(7), exp: user.exp * 1000 });
          return send(res, 200, { ticket });
        }
        return send(res, 404, { error: 'Ruta no disponible.' });
      }
      if (!['GET', 'HEAD'].includes(req.method)) return send(res, 405, { error: 'Método no permitido.' });
      // Explicit allowlist prevents serving credentials, source backend, .git, or env files.
      let file;
      if (url.pathname === '/' || url.pathname === '/index.html') file = path.join(ROOT, 'index.html');
      else if (url.pathname === '/cloud-client.js') file = path.join(ROOT, 'dist/cloud-client.js');
      else if (/^\/(js|assets)\/[a-zA-Z0-9_./-]+$/.test(url.pathname) && !url.pathname.includes('..') && !url.pathname.endsWith('/cloud.js')) file = path.join(ROOT, url.pathname.slice(1));
      if (!file || !fs.existsSync(file) || !fs.statSync(file).isFile()) return send(res, 404, { error: 'Archivo no encontrado.' });
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
      if (req.method === 'HEAD') res.end(); else fs.createReadStream(file).pipe(res);
    } catch (e) { console.error('HTTP:', e.message); if (!res.headersSent) send(res, 503, { error: 'No se pudo conectar con la nube. Vuelve a intentar.' }); else res.end(); }
  });
  const wss = new WebSocketServer({ noServer: true, maxPayload: 24000, perMessageDeflate: true });
  server.on('upgrade', (req, socket, head) => {
    if (!sameOrigin(req) || new URL(req.url, 'http://localhost').pathname !== '/play') { socket.end('HTTP/1.1 403 Forbidden\r\n\r\n'); return; }
    wss.handleUpgrade(req, socket, head, ws => wss.emit('connection', ws));
  });
  wss.on('connection', ws => {
    let live = null, busy = false, disposed = false, sequence = 0, count = 0, countAt = Date.now();
    const pending = [];
    const authDeadline = setTimeout(() => ws.close(1008, 'Inicia sesión.'), 5000);
    function error(message) { if (ws.readyState === 1) ws.send(JSON.stringify({ type: 'error', message })); }
    async function flush(release = false) {
      if (!live) return;
      const json = live.game.saveJSON();
      try { await store.save(live.uid, live.owner, JSON.parse(json), ++live.savedRevision, release); }
      catch (e) { live.failed = true; throw e; }
      live.saved = json; live.savedAt = Date.now(); live.failed = false;
    }
    function publish() {
      if (!live || ws.readyState !== 1 || ws.bufferedAmount > 512000) return;
      const snapshot = live.game.snapshot(); snapshot.sequence = sequence;
      snapshot.saved = live.saved === JSON.stringify(snapshot.save); snapshot.savedAt = live.savedAt;
      ws.send(JSON.stringify(snapshot));
    }
    async function consume() {
      if (busy || disposed || !pending.length) return;
      const raw = pending.shift();
      if (Date.now() - countAt > 1000) { countAt = Date.now(); count = 0; }
      if (++count > 160) { ws.close(1008, 'Demasiados controles.'); return; }
      busy = true;
      try {
        const m = JSON.parse(raw.toString());
        if (!live) {
          if (m.type !== 'auth' || typeof m.ticket !== 'string') throw Error('Inicia sesión.');
          const ticket = tickets.get(m.ticket); tickets.delete(m.ticket);
          if (!ticket || ticket.until < Date.now()) throw Error('La conexión ha caducado. Reconecta.');
          if (active.has(ticket.uid)) throw Error('Tu cuenta está abierta en otro dispositivo. Cierra la otra sesión primero.');
          const claim = await store.acquire(ticket.uid);
          live = { ...claim, uid: ticket.uid, token: ticket.token, exp: ticket.exp, verifiedAt: Date.now(), savedRevision: claim.revision,
            game: new Game(claim.save, claim.profile), saved: JSON.stringify(claim.save), savedAt: 0, failed: false };
          active.set(live.uid, live); clearTimeout(authDeadline);
          await flush();
          if (disposed) { await flush(true); active.delete(live.uid); return; }
          ws.send(JSON.stringify({ type: 'profile', profile: live.profile })); publish();
        } else {
          if (live.failed) throw Error('Esperando a que se guarde la partida.');
          if (!Number.isSafeInteger(m.sequence) || m.sequence !== sequence + 1) throw Error('Control repetido o desordenado.');
          sequence = m.sequence; delete m.sequence;
          live.game.input(m);
          if (live.game.saveJSON() !== live.saved) await flush();
          publish();
        }
      } catch (e) { error(e.message); if (!live) ws.close(1008); }
      finally { busy = false; if (pending.length) setImmediate(consume); }
    }
    ws.on('message', raw => {
      if (pending.length >= 256) { ws.close(1008, 'Demasiados controles.'); return; }
      pending.push(raw); consume();
    });
    let last = performance.now(), frame = 0;
    const timer = setInterval(async () => {
      const now = performance.now(), dt = (now - last) / 1000; last = now;
      if (!live || busy || disposed) return;
      busy = true;
      try {
        if (Date.now() > live.exp - 30000) { ws.close(4001, 'Renueva la sesión.'); return; }
        if (Date.now() - live.verifiedAt > 60000) { await store.verify(live.token); live.verifiedAt = Date.now(); }
        if (live.failed && Date.now() < (live.retryAfter || 0)) return;
        if (!live.failed) live.game.tick(dt);
        // Persist only actual progress changes, plus a periodic lease renewal.
        if (live.game.saveJSON() !== live.saved || Date.now() - live.savedAt > 20000) await flush();
        if (++frame % 3 === 0) publish(); // 20 snapshots/s; server physics uses its own clock.
      } catch (e) { live.failed = true; live.retryAfter = Date.now() + 2000; live.game.release(); error('Guardado interrumpido. La partida está en pausa; estamos reintentando.'); }
      finally { busy = false; if (pending.length) setImmediate(consume); }
    }, 1000 / 60);
    ws.on('close', async () => {
      disposed = true; clearInterval(timer); clearTimeout(authDeadline);
      // Serialize the last save after any pending write; avoid stale overwrite.
      while (busy) await new Promise(resolve => setTimeout(resolve, 10));
      if (live && active.get(live.uid) === live) {
        try { live.game.release(); if (live.game.G.mode === 'libre') live.game.G.Libre.end(); await flush(true); }
        catch (e) { console.error('Final save:', e.message); }
        active.delete(live.uid);
      }
    });
    ws.on('error', () => {});
  });
  const cleanup = setInterval(() => {
    const now = Date.now();
    for (const [k, v] of tickets) if (v.until < now) tickets.delete(k);
    for (const [k, v] of limits) if (v.until < now) limits.delete(k);
  }, 30000); cleanup.unref();
  async function close() {
    clearInterval(cleanup); for (const ws of wss.clients) ws.close(1001, 'Reiniciando el servidor.');
    await new Promise(resolve => wss.close(resolve));
    while (active.size) await new Promise(resolve => setTimeout(resolve, 10));
    await new Promise(resolve => server.close(resolve));
  }
  return { server, close, active };
}
if (require.main === module) {
  const config = JSON.parse(process.env.FIREBASE_WEB_CONFIG || fs.readFileSync(path.join(ROOT, 'firebase.web.json'), 'utf8'));
  const app = createServer({ store: firebaseStore(), config, origin: process.env.PUBLIC_ORIGIN, allowLocal: process.env.NODE_ENV !== 'production' });
  app.server.listen(process.env.PORT || 8080, '0.0.0.0', () => console.log('Redline Rush listo.'));
  for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => { app.close().then(() => process.exit()); setTimeout(() => process.exit(1), 9000).unref(); });
}
module.exports = { createServer, profileInput };
