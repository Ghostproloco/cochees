// Ayudante (no es una prueba): pinta todas las pantallas en los idiomas pedidos. Comprueba que no hay errores, que ninguna letra baja de 12 px
// y, en español, que las pantallas principales no pasan de 45 palabras. Sin servicios externos.
const assert = require('node:assert/strict'), { abrir, limpia } = require('./navegador.cjs');
const MODOS = ['home', 'title', 'barrio', 'modos', 'noche', 'garaje', 'motoArr', 'motoCab', 'motoSaltos', 'motoBanda', 'motoModos', 'motoCopas', 'motos', 'motoTaller', 'motoCarnet', 'metas', 'pena', 'piloto', 'settings', 'mandos', 'mezcla', 'fama', 'tienda', 'pase', 'ropero', 'nocheSellos', 'nocheRetos', 'penaOn', 'penaAmigos', 'semana'];
const CORTAS = ['home', 'title', 'barrio', 'modos', 'noche', 'garaje', 'motoArr', 'motoCab', 'motoSaltos', 'motoBanda', 'motoModos', 'motoCopas', 'pena', 'nocheSellos'];
exports.repasa = async idiomas => {
  const cuenta = {};
  for (const lang of idiomas) {
    const g = await abrir({ partida: 'media', w: 640, h: 360, q: 0, congela: true, lang });
    try {
      await limpia(g.p); await g.p.evaluate(() => { G.save.guia.nube = 1; });
      const r = await g.p.evaluate(MODOS => { window.__stop = true; const out = {}, T = CanvasRenderingContext2D.prototype, viejo = T.fillText; let pal = 0, chica = [];
        T.fillText = function (s, ...a) { if (this === G.ctx) { const n = String(s).split(/[\s·]+/).filter(w => /[\p{L}\d]/u.test(w)).length; pal += n; const px = +(/(\d+(?:\.\d+)?)px/.exec(this.font) || [])[1]; if (px < 11.9 && n && String(s).length > 1) chica.push(s + ' ' + px); } return viejo.call(this, s, ...a); };
        for (const m of MODOS) { try { for (let i = 0; i < 3; i++) { G.clock += 1; G.mode = m; G.ui = []; pal = 0; chica = []; G.screens[m](); } out[m] = { pal, chica: chica.slice(0, 5), botones: G.ui.length, sigue: G.mode === m }; } catch (e) { out[m] = { error: e.stack.slice(0, 300) }; } }
        T.fillText = viejo; return out; }, MODOS);
      for (const m of MODOS) { assert.ok(!r[m].error, `${lang}/${m}: ${r[m].error}`); assert.ok(r[m].sigue, `${lang}/${m} se va a otra pantalla`); assert.ok(r[m].botones > 0, `${lang}/${m} sin botones`); if (!process.env.MIDE) assert.deepEqual(r[m].chica, [], `${lang}/${m}: letra de menos de 12 px`); }
      cuenta[lang] = r; if (lang === 'es' && !process.env.MIDE) for (const m of CORTAS) assert.ok(r[m].pal <= (m === 'home' ? 32 : 45), `${m}: ${r[m].pal} palabras`);
      assert.deepEqual(g.errores, [], lang);
    } finally { await g.cerrar(); }
  }
  return cuenta;
};
