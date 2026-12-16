// Parte strings.json en trozos para traducir (tools/i18n/chunks/NN.json). Solo los textos que aún no tiene <idioma>.json
// si se pasa un idioma: node tools/i18n/chunk.cjs [idioma]
'use strict';
const fs = require('fs'), path = require('path');
const S = require('./strings.json'), lang = process.argv[2];
const have = lang && fs.existsSync(path.join(__dirname, lang + '.json')) ? require('./' + lang + '.json') : { exact: {}, tpl: {} };
const items = [];
for (const kind of ['exact', 'tpl']) for (const [k, f] of Object.entries(S[kind])) if (!(k in (have[kind] || {}))) items.push([kind, k, f.split(' ')[0]]);
items.sort((a, b) => a[2].localeCompare(b[2]) || a[1].localeCompare(b[1]));
const dir = path.join(__dirname, 'chunks'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
const target = 2200; let cur = { exact: {}, tpl: {} }, words = 0, n = 0;
const flush = () => { if (!Object.keys(cur.exact).length && !Object.keys(cur.tpl).length) return; fs.writeFileSync(path.join(dir, String(++n).padStart(2, '0') + '.json'), JSON.stringify(cur, null, 1)); cur = { exact: {}, tpl: {} }; words = 0; };
for (const [kind, k, f] of items) { cur[kind][k] = f; words += k.split(/\s+/).length; if (words >= target) flush(); }
flush();
console.log(items.length, 'textos en', n, 'trozos');
