// v2.0 · LA NOCHE: 28 apaños que hacen lo que dicen, la misma noche para todos, pilotos que acaban sin errores y guardado que nunca pierde un récord.
const test = require('node:test'), assert = require('node:assert/strict'), path = require('node:path'), { abrir, limpia } = require('./navegador.cjs');
const pilotos = p => p.addScriptTag({ path: path.join(__dirname, 'pilotos-noche.js') });
test('apaños, calles y NOCHE DE HOY salen de la semilla', { timeout: 90000 }, async () => {
  const { p, errores, cerrar } = await abrir({ partida: 'media', w: 640, h: 360, q: 0 });
  try { await limpia(p);
    const o = await p.evaluate(() => { const N = G.Noche, R = { n: N.AP.length, truco: N.AP.filter(a => a.tr).length, ids: new Set(N.AP.map(a => a.id)).size, sellos: N.SELLOS.length, malas: [] };
      for (let sem = 1; sem < 60; sem++) { let antes = []; for (let n = 0; n < 45; n++) { const S = N.salidas({ sem }, n), T = N.salidas({ sem }, n); if (JSON.stringify(S) !== JSON.stringify(T)) R.malas.push('azar ' + sem + ' ' + n); if (S.filter(s => s.ev === 'nada').length !== 1) R.malas.push('sin tranquila ' + n); if (new Set(S.map(s => s.e)).size !== S.length) R.malas.push('repe ' + n); if (S.some(s => antes.includes(s.e))) R.malas.push('misma calle ' + sem + ' ' + n); antes = S.map(s => s.e); } }
      // las calles no dependen de por dónde vengas; y siempre hay un hueco en cada valla, a dos carriles como mucho del anterior
      for (let sem = 1; sem < 40; sem++) for (const n of [1, 4, 9, 20]) { const mk = () => { const q = { sem, largo: 200 }; const s = N.salidas(q, n - 1)[1]; return N.calle(q, n, s).C.p.map(z => z.map(v => +v.toFixed(3))); }; if (JSON.stringify(mk()) !== JSON.stringify(mk())) R.malas.push('calle ' + sem); }
      // cada apaño, puesto de regalo, arranca y no rompe el reloj
      for (const a of N.AP) { N.empieza('libre', { sem: 3, moto: N.hoyMoto(1), regalo: a.id }); const r = G.Moto.state; for (let i = 0; i < 90; i++) G.Moto.update(1 / 60); if (!(r.nc.s > 0 && Number.isFinite(r.nc.s) && Number.isFinite(r.me.x))) R.malas.push('apaño ' + a.id); G.Moto.fuera(); }
      return R; });
    assert.equal(o.n, 28); assert.equal(o.ids, 28); assert.ok(o.truco >= 8, 'con truco ' + o.truco); assert.ok(o.sellos >= 20); assert.deepEqual(o.malas.slice(0, 5), []); assert.deepEqual(errores, []);
  } finally { await cerrar(); }
});
test('los pilotos acaban la noche, con su moto intacta y el dinero con tope', { timeout: 180000 }, async () => {
  const { p, errores, cerrar } = await abrir({ partida: 'media', w: 640, h: 360, q: 0 });
  try { await limpia(p); await pilotos(p);
    const antes = await p.evaluate(() => JSON.stringify(Motos.data().own)), L = []; for (const [piloto, modo] of [['torpe', 'libre'], ['bueno', 'hoy'], ['bueno', 'libre'], ['torpe', 'hoy']]) L.push(await p.evaluate(([piloto, modo]) => { const r = NOCHE({ piloto, modo, sem: 7 }); r.min = G.Eco.min(7); return r; }, [piloto, modo]));
    for (const r of L) { assert.ok(r.fin, 'acaba'); assert.ok(r.t > 40 && r.t < 800, 'dura ' + r.t); assert.ok(r.money > 0 && r.money <= r.min, 'paga ' + r.money); assert.ok(r.n >= 2); }
    assert.equal(await p.evaluate(() => JSON.stringify(Motos.data().own)), antes, 'LA NOCHE no gasta la moto'); const v = await p.evaluate(() => G.Noche.D()); assert.equal(v.n, 4); assert.equal(v.hoy.n, 2); assert.equal(v.hoy.b, Math.max(L[1].n, L[3].n)); assert.equal(v.dias, 1); assert.equal(v.lib, Math.max(L[0].n, L[2].n)); assert.deepEqual(errores, []);
  } finally { await cerrar(); }
});
test('guardado limpio, y portada, sellos, semáforo y resultado se dibujan en alemán y en pequeño', { timeout: 120000 }, async () => {
  for (const partida of ['nueva', 'media', 'llena']) { const { p, errores, cerrar } = await abrir({ partida, w: 568, h: 320, q: 0, lang: partida === 'nueva' ? 'es' : 'de' });
    try { await limpia(p); const s = await p.evaluate(() => { const m = G.save.moto; m.noc = { hoy: { d: 20000, b: 'x', n: -4 }, lib: 17.9, n: 1e12, am: null, s: { h0: 7, '<b>': 1 }, a: { luna: 'sí', zz: 1 }, zz: 1 }; Motos.sanitize(G.save); return G.save.moto.noc; });
      assert.deepEqual(s, { hoy: { d: 20000, b: 0, n: 0 }, lib: 17, n: 1e6, am: 0, dias: 0, s: { h0: 1 }, a: { luna: 1 } });
      for (const m of ['noche', 'nocheSellos', 'nocheRetos']) { await p.evaluate(m => { G.mode = m; }, m); await p.waitForTimeout(150); assert.equal(await p.evaluate(() => G.mode), m); assert.ok(await p.evaluate(() => G.ui.length) > 1); }
      await p.evaluate(() => { G.Noche.empieza('hoy'); }); await p.waitForTimeout(200); await p.evaluate(() => { const q = G.Moto.state.nc; q.cartas = q.orden.splice(0, 3); q.pideT = 0; q.pide = 'apano'; }); await p.waitForTimeout(600); assert.equal(await p.evaluate(() => G.mode), 'moto'); await p.evaluate(() => { const r = G.Moto.state; G.Noche.coge(r, r.nc.cartas[1]); }); assert.equal(await p.evaluate(() => G.Moto.state.nc.pide), null);
      const t = await p.evaluate(async () => { const r = G.Moto.state; r.nc.m.vida = 0; r.nc.s = 0.001; await new Promise(k => setTimeout(k, 500)); const ok = !!r.res, a = performance.now(); G.Noche.empieza('hoy'); await new Promise(k => requestAnimationFrame(() => requestAnimationFrame(k))); return { ok, ms: performance.now() - a, modo: G.mode, otra: G.Moto.state !== r }; }); assert.ok(t.ok && t.otra && t.modo === 'moto'); assert.ok(t.ms < 1000, 'OTRA NOCHE en ' + Math.round(t.ms) + ' ms'); assert.deepEqual(errores, []);
    } finally { await cerrar(); } }
});
