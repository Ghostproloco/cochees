// Junta las traducciones (tools/i18n/out/<idioma>/*.json) en tools/i18n/<idioma>.json y genera js/lang/<idioma>.js
// Uso: node tools/i18n/build.cjs   (todos los idiomas)  ·  Solo guarda claves que existen en strings.json.
'use strict';
const fs = require('fs'), path = require('path');
const D = __dirname, S = require('./strings.json');
const LANGS = ['es-419', 'en', 'pt', 'fr', 'de', 'it'];
const holes = s => (String(s).match(/\{\w+\}/g) || []).sort().join(',');
for (const lang of LANGS) {
  const file = path.join(D, lang + '.json');
  const all = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : { exact: {}, tpl: {} };
  const outDir = path.join(D, 'out', lang);
  if (fs.existsSync(outDir)) for (const f of fs.readdirSync(outDir).filter(f => f.endsWith('.json')).sort()) {
    const t = JSON.parse(fs.readFileSync(path.join(outDir, f), 'utf8'));
    for (const kind of ['exact', 'tpl']) Object.assign(all[kind] = all[kind] || {}, t[kind] || {});
  }
  const keep = { exact: {}, tpl: {} }; let bad = 0, total = 0, have = 0;
  for (const kind of ['exact', 'tpl']) for (const k of Object.keys(S[kind])) {
    total++; const v = all[kind][k]; if (typeof v !== 'string' || !v.trim()) continue;
    if (holes(k) !== holes(v)) { bad++; continue; }
    keep[kind][k] = v; have++;
  }
  fs.writeFileSync(file, JSON.stringify(keep, null, 1));
  if (!have) { console.log(lang, 'sin traducciones todavía'); continue; }
  // en js/lang solo va lo que cambia respecto al español (menos peso)
  const slim = { exact: {}, tpl: {} };
  for (const kind of ['exact', 'tpl']) for (const [k, v] of Object.entries(keep[kind])) if (v !== k) slim[kind][k] = v;
  fs.mkdirSync(path.join(D, '..', '..', 'js', 'lang'), { recursive: true });
  const js = '// Generado por tools/i18n/build.cjs: no editar a mano (editar tools/i18n/' + lang + '.json)\nZA.load(' + JSON.stringify(slim) + ');\n';
  fs.writeFileSync(path.join(D, '..', '..', 'js', 'lang', lang + '.js'), js);
  console.log(lang, (lang === 'es-419' ? 'cambios ' + have : have + '/' + total + ' (' + Math.round(100 * have / total) + ' %)'), bad ? '· huecos mal: ' + bad : '', '·', Math.round(js.length / 1024) + ' KB');
}
