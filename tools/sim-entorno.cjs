// v2.0 · El juego sin pantalla: carga los archivos de física en node:vm con piezas de mentira (dibujo, sonido, red). Lo usan tools/sim-servidor.cjs (el juez del servidor)
// y tests/graba.test.cjs. Todo va dentro de una función que se copia tal cual al paquete: no puede usar nada de fuera.
module.exports = function entorno(L, pilotos) { // L: [[nombre, código]] · pilotos: código de los pilotos de prueba (fantasmas de la casa)
  'use strict';
  const vm = require('node:vm'), nada = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === 'length' ? 0 : k === Symbol.iterator ? function* () {} : k === 'then' ? undefined : nada(), apply: () => nada(), construct: () => nada(), set: () => true });
  const no = () => {}, g = { console: { log: no, warn: no, error: no, info: no }, performance, setTimeout: () => 0, clearTimeout: no, setInterval: () => 0, clearInterval: no, requestAnimationFrame: () => 0, addEventListener: no, removeEventListener: no, dispatchEvent: no, fetch: async () => { throw new Error('sin red'); }, matchMedia: () => ({ matches: false, addEventListener: no, addListener: no }), location: { search: '', hash: '', href: 'http://x/', pathname: '/', hostname: 'x' }, history: { replaceState: no }, navigator: { language: 'es', userAgent: '' }, innerWidth: 640, innerHeight: 360, devicePixelRatio: 1, Image: function () { this.addEventListener = no; }, URLSearchParams, URL, TextEncoder, TextDecoder, crypto: globalThis.crypto, btoa, atob };
  g.window = g.self = g.globalThis = g; const ls = {}; g.localStorage = { getItem: k => k in ls ? ls[k] : null, setItem: (k, v) => { ls[k] = String(v); }, removeItem: k => { delete ls[k]; }, key: () => null, length: 0 };
  g.document = { createElement: () => nada(), getElementById: () => nada(), querySelector: () => null, querySelectorAll: () => [], addEventListener: no, body: nada(), head: nada(), documentElement: nada(), hidden: false, fonts: { load: async () => [], ready: Promise.resolve() } };
  const ctx = vm.createContext(g); for (const [n, s] of L) vm.runInContext(s, ctx, { filename: n });
  const G = g.G, limpia = () => { G.save = g.Save.fresh(); g.Motos.sanitize(G.save); }; G.calidad = () => 0; limpia(); let ult = null; const rn = G.Resultado && G.Resultado.nuevo; G.Resultado = G.Resultado || {}; G.Resultado.nuevo = () => { if (G.Moto.state && G.Moto.state.res) ult = G.Moto.state; if (rn) rn(); };
  const cat = c => /^(?:(crono|cab):([012])|noche)$/.exec(c);
  return { G, g, F: G.Graba.F,
    juega(c, per, b) { limpia(); return G.Graba.juega(c, per, b); },
    /** Una carrera con un piloto de prueba. → { k, r (grabación), n, gh, key } */
    piloto(c, per, pil, sem, torpe) {
      if (!g.PILOTO) for (const s of pilotos) vm.runInContext(s, ctx); limpia(); ult = null; const m = cat(c); if (!m) throw new Error('modo');
      if (!m[1]) g.NOCHE({ piloto: pil, sem: per * 31 + 7, modo: 'hoy', moto: G.Noche.hoyMoto(per), dia: per, max: 900 }); else { const P = G.Semana.pide(m[1], per, +m[2]), Q = g.PILOTO.manos, q0 = Q[m[1]]; if (torpe) Q[m[1]] = function (r, me, I, t) { const x = q0.apply(this, arguments); if (torpe(r, me)) { I.gas = m[1] === 'cab' ? 0 : 1; I.up = 0; I.down = m[1] === 'cab' ? 1 : 0; } return x; }; try { g.PILOTO.corre({ modo: m[1], moto: P.moto, piloto: pil, semilla: sem, opt: { pique: P, tr: P.tr, v: 'dist' } }); } finally { Q[m[1]] = q0; } }
      const r = G.Moto.state && G.Moto.state.res ? G.Moto.state : ult, k = r ? G.Graba.marca(r) : null, s = r ? G.Graba.saca(r) : null, o = k === null || !s ? null : { k, r: s.r, n: s.n, gh: r.cr ? r.cr.gh.slice() : null, key: r.cr ? r.me.key : null }; if (G.Moto.fuera) G.Moto.fuera(); return o;
    },
    /** Tres fantasmas de la casa (van marcados como tales). */
    casa(c, per) { // Don Ramón va a lo suyo, Rosa se defiende y Marta aprieta: baja la rueda cada tantos segundos, o hace a medias los obstáculos
      const m = cat(c)[1], baja = n => r => r.t % n > n - 0.9, T = !m ? [['torpe'], ['bueno'], ['experto']] : m === 'crono' ? [['gas'], ['bueno', (r, me) => me.x < r.course.fin * 0.55], ['bueno']] : [['bueno', baja(6)], ['bueno', baja(13)], ['bueno', baja(24)]], o = []; for (const [p, f] of T) { const q = this.piloto(c, per, p, 3, f); if (q) o.push(q); } o.sort((a, b) => b.k - a.k); return o.map((q, i) => ({ name: ['Don Ramón', 'Rosa', 'Marta'][i + 3 - o.length], k: q.k, gh: q.gh, key: q.key })); } };
};
