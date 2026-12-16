// Comprueba una traducción: node tools/i18n/check.cjs <trozo.json> <traducción.json> [--parcial]
// Mira: JSON válido, mismas claves (salvo --parcial), huecos {..} idénticos, nada vacío.
'use strict';
const fs = require('fs');
const [src, out, flag] = process.argv.slice(2), S = JSON.parse(fs.readFileSync(src, 'utf8'));
let T; try { T = JSON.parse(fs.readFileSync(out, 'utf8')); } catch (e) { console.log('JSON NO VÁLIDO:', e.message); process.exit(1); }
const holes = s => (String(s).match(/\{\w+\}/g) || []).sort().join(',');
const bad = [];
for (const kind of ['exact', 'tpl']) {
  const s = S[kind] || {}, t = (T && T[kind]) || {};
  for (const k of Object.keys(s)) {
    if (!(k in t)) { if (flag !== '--parcial') bad.push('FALTA ' + kind + ': ' + k); continue; }
    if (typeof t[k] !== 'string' || !t[k].trim()) bad.push('VACÍO: ' + k);
    else if (holes(k) !== holes(t[k])) bad.push('HUECOS ' + JSON.stringify(k) + ' → ' + JSON.stringify(t[k]));
  }
  for (const k of Object.keys(t)) if (!(k in s)) bad.push('CLAVE QUE NO EXISTE: ' + k);
}
console.log(bad.length ? bad.slice(0, 40).join('\n') + '\n' + bad.length + ' problemas' : 'OK');
process.exit(bad.length ? 1 : 0);
