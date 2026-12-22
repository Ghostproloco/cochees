// Ayudante: el servidor de verdad (carpeta hermana Basketball-game/server) con una base de datos de mentira en memoria. No es una prueba.
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const DIR = process.env.RR_SERVER || path.join(__dirname, '..', '..', 'Basketball-game', 'server'), hay = fs.existsSync(path.join(DIR, 'node_modules')) && fs.existsSync(path.join(DIR, 'src', 'rr-pena.js'));
async function servidor() {
  process.env.QUIET = '1'; const { newDb } = require(path.join(DIR, 'node_modules', 'pg-mem')), { createServer } = require(path.join(DIR, 'src', 'server')), { Redline } = require(path.join(DIR, 'src', 'redline'));
  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 }), b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
  const Pool = newDb().adapters.createPg().Pool, pool = new Pool(), rr = new Redline(pool, { cloud: false, project: 'rrtest', certProvider: async () => ({ k1: publicKey.export({ type: 'spki', format: 'pem' }) }) }); await rr.init(); await rr.repasado;
  const rrOrigins = [], srv = createServer({ allowedOrigins: [], rr, rrOrigins }); await srv.gameServer.listen(0, '127.0.0.1'); const url = 'http://127.0.0.1:' + srv.httpServer.address().port;
  const tok = uid => { const h = b64({ alg: 'RS256', kid: 'k1' }), t = Math.floor(Date.now() / 1000), p = b64({ iss: 'https://securetoken.google.com/rrtest', aud: 'rrtest', sub: uid, iat: t, auth_time: t, exp: t + 3600 }); return h + '.' + p + '.' + crypto.sign('RSA-SHA256', Buffer.from(h + '.' + p), privateKey).toString('base64url'); };
  const pide = async (uid, ruta, body) => { const r = await fetch(url + ruta, { method: body === undefined ? 'GET' : 'POST', headers: { authorization: 'Bearer ' + tok(uid), 'content-type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) }); return r.json(); };
  // deja una página del juego conectada con la cuenta `uid`
  const conecta = async (p, uid, nombre) => { rrOrigins.push(new URL(p.url()).origin); await p.evaluate(async ([t, n, u]) => { window.REDLINE_RR_TEST = { token: async () => t, uid: u }; G.save.online = Object.assign({}, G.save.online, { apodo: n }); await G.Online.init(); }, [tok(uid), nombre, uid]); };
  return { url, rr, pool, pide, conecta, cerrar: async () => { await srv.gameServer.gracefullyShutdown(false).catch(() => {}); try { srv.httpServer.close(); } catch (e) { /* ya */ } } };
}
module.exports = { servidor, hay };
