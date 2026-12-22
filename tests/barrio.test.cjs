// v2.0 · EL BARRIO: farolas que se encienden y se quedan, zonas completas, mapa que se dibuja con las tres partidas.
const test = require('node:test'), assert = require('node:assert/strict'), { abrir, limpia } = require('./navegador.cjs');
test('barrio: 6 zonas con todo dentro, 51 farolas y se guardan', { timeout: 120000 }, async () => {
  const { p, errores, cerrar } = await abrir({ partida: 'media', w: 844, h: 390, q: 1 });
  try {
    await limpia(p);
    const z = await p.evaluate(() => { const Z = G.Barrio.ZONAS, u = k => Z.flatMap(q => q[k]); return { n: Z.length, r: u('r').sort((a, b) => a - b), b: u('b').sort(), c: u('c').sort(), t: u('t').sort(), e: u('e').sort(), ids: Motos.CALLES.map(q => q.id).sort(), R: Motos.RIVALES.length, B: Motos.BANDAS.length, C: Motos.CIRCUITOS.length }; });
    assert.equal(z.n, 6); assert.deepEqual(z.r, [...Array(z.R).keys()]); assert.deepEqual(z.b, [...Array(z.B).keys()]); assert.deepEqual(z.c, [...Array(z.C).keys()]); assert.deepEqual(z.t, [0, 1, 2]); assert.deepEqual(z.e, z.ids); assert.equal(z.e.length * 3, 51);
    // una pasada entera: con caballito en la zona se encienden las de 3 y 5; al llegar limpio, la primera
    const f = await p.evaluate(() => { delete Motos.data().fars; Motos.startCity({ e: 'v11', dir: 1, x: 5 }); const r = G.Moto.state, B = G.Barrio, m0 = G.save.money, out = []; for (let i = 0; i < 60 * 6; i++) { r.me.wheelie = 0.6; r.me.air = false; r.t += 1 / 60; B.paso(r, 1 / 60); if (i % 60 === 59) out.push(B.fars().v11 | 0); } B.cruza(r); out.push(B.fars().v11); return { out, n: B.farolas(), gana: G.save.money - m0 }; });
    assert.deepEqual(f.out, [0, 0, 2, 2, 6, 6, 7]); assert.equal(f.n, 3); assert.ok(f.gana > 0);
    // con caída no cuenta como limpia; repetida no vuelve a pagar
    const g = await p.evaluate(() => { const B = G.Barrio; Motos.startCity({ e: 'h11', dir: 1, x: 5 }); let r = G.Moto.state; B.paso(r, 1 / 60); r.me.crash = { t: 0 }; B.paso(r, 1 / 60); r.me.crash = null; B.cruza(r); const a = B.fars().h11 | 0; Motos.startCity({ e: 'v11', dir: 1, x: 5 }); r = G.Moto.state; B.paso(r, 1 / 60); const m = G.save.money; B.cruza(r); B.azul(r, 5); return { a, paga: G.save.money - m }; });
    assert.equal(g.a, 0); assert.equal(g.paga, 0);
    // la limpieza de la partida deja las buenas y quita lo raro
    const s = await p.evaluate(() => { const d = { moto: { own: { zip: { up: {} } }, cur: 'zip', best: {}, fars: { h00: 3, zz: 7, v11: 'x', h01: 99 } } }; Motos.sanitize(d); return d.moto.fars; }); assert.deepEqual(s, { h00: 3, h01: 3 });
    // y la física de verdad: cruzar la calle entera sin tocar nada raro no da errores
    await p.evaluate(() => { Motos.startCity({ e: 'h12', dir: 1, x: 5 }); const r = G.Moto.state; r.me.cold = 0; r.me.eng = true; for (let i = 0; i < 60 * 30 && G.Moto.state.tr.e === 'h12'; i++) { r.me.x += 0.3; G.Moto.update(1 / 60); } G.Moto.draw(); });
    assert.deepEqual(errores, []);
  } finally { await cerrar(); }
});
test('barrio: el mapa y las seis zonas se dibujan con las tres partidas y sus botones llevan a correr', { timeout: 120000 }, async () => {
  for (const partida of ['nueva', 'media', 'llena']) { const { p, errores, cerrar } = await abrir({ partida, w: 568, h: 320, q: 0, lang: partida === 'llena' ? 'de' : 'es' });
    try { await limpia(p);
      for (const z of [null, 'centro', 'poligono', 'puerto', 'neon', 'sierra', 'autovia']) { await p.evaluate(q => G.Barrio.abre(q), z); await p.waitForTimeout(z ? 250 : 700); assert.equal(await p.evaluate(() => G.mode), 'barrio'); assert.ok(await p.evaluate(() => G.ui.length) > 4); }
      await p.evaluate(() => { G.Barrio.abre('centro', 'r0'); }); await p.waitForTimeout(200); await p.evaluate(() => { G.Barrio.corre({ k: 'r', i: 0, abierta: 1 }); }); assert.equal(await p.evaluate(() => G.mode), 'moto'); assert.deepEqual(errores, []); } finally { await cerrar(); } }
});
