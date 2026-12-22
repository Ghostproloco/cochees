// Saca todos los textos en español del juego (literales y frases con huecos) para traducirlos.
// Uso: node tools/i18n/extract.cjs  →  tools/i18n/strings.json
// Frases con huecos: 'Premio ' + G.money(x)  →  "Premio {0}". En el juego se reconocen al pintarlas (js/i18n.js).
'use strict';
const fs = require('fs'), path = require('path'), acorn = require('acorn');
const ROOT = path.join(__dirname, '..', '..');
const SKIP = new Set(['colyseus.js', 'firebase-cloud.js', 'antilag-samples.js', 'i18n.js', 'android-app.js', 'admin.js', 'diag.js', 'apodos.js']);
const files = fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js') && !SKIP.has(f)).map(f => 'js/' + f).concat(['src/firebase-cloud.js']);
// mensajes del servidor del online (repositorio Basketball-game): se copian a tools/i18n/servidor.js con
// node tools/i18n/extract.cjs --servidor ../Basketball-game/server/src/redline.js,../Basketball-game/server/src/rr-pena.js,../Basketball-game/server/src/rr-sem.js
{ const i = process.argv.indexOf('--servidor'); if (i > 0) {
  const src = process.argv[i + 1].split(',').map(f => fs.readFileSync(f, 'utf8')).join('\n'), msgs = new Set();
  for (const m of src.matchAll(/bad\(((?:'[^']*'|[^()'])*?)(?:,\s*\d+)?\)/g)) msgs.add(m[1].trim());
  fs.writeFileSync(path.join(__dirname, 'servidor.js'), '// Mensajes del servidor (/rr) que el juego enseña: solo para sacar sus textos. Generado.\n' + [...msgs].map(x => 'msg(' + x + ');').join('\n') + '\n');
} }
if (fs.existsSync(path.join(__dirname, 'servidor.js'))) files.push('tools/i18n/servidor.js');
const CODE = /^(rgba?\(|hsla?\(|#[0-9a-f]{3,8}$|https?:|\.\/|ui\/|fx\/|assets\/|data:|[\w-]+\.(png|jpe?g|webp|mp3|ogg|wav|js|json|css|html)$)|\b(px|em|vh|vw)\b|^(bold |italic |\d{3} )|Saira|sans-serif|monospace|^[\w.-]+:[\w.-]+$/i;
const letters = s => /\p{L}/u.test(s);
const special = s => /[áéíóúüñÁÉÍÓÚÜÑ¿¡€♦]|\p{Extended_Pictographic}/u.test(s);
function textual(s) {           // ¿literal que se ve en pantalla?
  const t = s.trim(); if (!t || !letters(t) || t.length > 600) return false;
  if (CODE.test(t)) return false;
  if (/^[a-z][a-zA-Z0-9]*[A-Z]\w*$/.test(t) || /^[A-Z][a-z0-9]+[A-Z]\w*$/.test(t)) return false;  // camelCase / CamelCase
  if (!/\s/.test(t)) {          // una sola palabra
    if (special(t)) return true;
    if (/^[a-z0-9_.:\-\/#@]+$/.test(t)) return false;   // identificadores
    if (/[()¡!?¿…%]/.test(t)) return true;               // «(trofeos)», «¡vamos!»
    return /[A-Z]/.test(t) && /\p{L}{2}/u.test(t);
  }
  return /\p{L}{2}/u.test(t);
}
function tplOk(lits) {          // ¿frase con huecos que se ve en pantalla?
  const j = lits.join(' ').trim(); if (!j || CODE.test(j)) return false;
  if (special(j)) return true;
  if (/\p{L}{3}/u.test(j) && (/\p{L}\s|\s\p{L}/u.test(j) || /[A-ZÁÉÍÓÚÑ]{3}/.test(j))) return !/^[\w.\/:-]*$/.test(j);
  // cortas con números: «Nv {0}», «{0} CV», «{0} de {1}» (en el juego solo valen si los huecos son números)
  if (/(^|[\s\d])\p{L}{2,}($|[\s\d.])/u.test(lits.join(' ')) && (/\s/.test(lits.join('')) || !/^[a-z]+$/.test(j))) return true;
  return false;
}
const exact = new Map(), tpl = new Map();
const add = (m, k, f) => { if (!m.has(k)) m.set(k, new Set()); m.get(k).add(f); };
function flat(n, out) { if (n.type === 'BinaryExpression' && n.operator === '+') { flat(n.left, out); flat(n.right, out); } else out.push(n); return out; }
const isStr = n => n.type === 'Literal' && typeof n.value === 'string';
function walk(n, f, parent) {
  if (!n || typeof n.type !== 'string') return;
  if (n.type === 'BinaryExpression' && n.operator === '+' && !(parent && parent.type === 'BinaryExpression' && parent.operator === '+')) {
    const parts = flat(n, []);
    if (parts.some(isStr)) {
      const out = [], lits = []; let slot = 0, lastDyn = false;
      for (const p of parts) {
        if (isStr(p) || (p.type === 'TemplateLiteral' && !p.expressions.length)) { const v = isStr(p) ? p.value : p.quasis[0].value.cooked; out.push(v.replace(/[{}]/g, '')); lits.push(v); lastDyn = false; }
        else { if (!lastDyn) out.push('{' + slot++ + '}'); lastDyn = true; }
      }
      if (slot && tplOk(lits)) add(tpl, out.join(''), f);
    }
  }
  // palabras sueltas en minúscula que se pegan a otras al pintarlas: n + ' diamantes', ['mínima', 'ahorro', 'alta']
  const word = v => typeof v === 'string' && /^\s*\p{L}{3,}\s*$/u.test(v) && !CODE.test(v.trim()) && !/^(left|right|center|top|middle|bottom|ghost|primary|green|off|on|bold|italic|normal|auto|none|block|hidden|round|butt|square|source|lighter|multiply|screen|overlay|copy|xor|evenodd|nonzero|alphabetic|ideographic|hanging|start|end|ltr|rtl|anonymous|use|strict|function|object|string|number|boolean|undefined|symbol|bigint|true|false|null|click|touchstart|touchend|touchmove|keydown|keyup|resize|load|error|message|open|close|visibilitychange|pagehide|online|offline|blur|focus|input|change|submit|text|image|audio|video|canvas|div|span|button|style|script|default)$/i.test(v.trim());
  if (n.type === 'BinaryExpression' && n.operator === '+') for (const p of [n.left, n.right]) {
    for (const q of p.type === 'ConditionalExpression' ? [p.consequent, p.alternate] : [p]) {
      if (isStr(q) && word(q.value) && /\s/.test(q.value)) add(exact, q.value.trim(), f);
      // trozos pegados con separador: ' · atmosférico', ' · sin escape' → «atmosférico», «sin escape»
      if (isStr(q) && !/\w\/|\/\w|[?=]/.test(q.value)) { const v = q.value.replace(/^[\s·—→:|\/,]+/, '').replace(/[\s·—→:|\/,]+$/, ''); if (v !== q.value.trim() && /\p{L}{3}/u.test(v) && !CODE.test(v) && (word(v) || textual(v))) add(exact, v, f); }
    }
  }
  if (n.type === 'ArrayExpression' && n.elements.some(e => e && isStr(e) && textual(e.value))) for (const e of n.elements) if (e && isStr(e) && word(e.value)) add(exact, e.value.trim(), f);
  if (n.type === 'TemplateLiteral' && n.expressions.length) {
    const lits = n.quasis.map(q => q.value.cooked);
    if (tplOk(lits)) { let s = ''; n.quasis.forEach((q, i) => { s += q.value.cooked.replace(/[{}]/g, ''); if (i < n.expressions.length) s += '{' + i + '}'; }); add(tpl, s, f); }
  }
  if (isStr(n) && !(parent && parent.type === 'Property' && parent.key === n) && !(parent && (parent.type === 'ImportDeclaration'))) {
    if (textual(n.value)) add(exact, n.value.trim(), f);
  }
  if (n.type === 'TemplateLiteral' && !n.expressions.length && textual(n.quasis[0].value.cooked)) add(exact, n.quasis[0].value.cooked.trim(), f);
  for (const k in n) { if (k === 'type' || k === 'start' || k === 'end') continue; const v = n[k]; if (Array.isArray(v)) v.forEach(x => walk(x, f, n)); else if (v && typeof v.type === 'string') walk(v, f, n); }
}
for (const f of files) {
  const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
  let ast; try { ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: f.startsWith('src/') ? 'module' : 'script', allowHashBang: true }); }
  catch (e) { console.error('No se pudo leer', f, e.message); process.exitCode = 1; continue; }
  walk(ast, f, null);
}
// index.html: textos visibles y atributos
{
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<!--[\s\S]*?-->/g, '');
  for (const m of html.matchAll(/>([^<>]+)</g)) { const t = m[1].replace(/\s+/g, ' ').trim(); if (t && letters(t) && !CODE.test(t)) add(exact, t, 'index.html'); }
  for (const m of html.matchAll(/\s(?:placeholder|aria-label|title|alt)="([^"]+)"/g)) { const t = m[1].trim(); if (t && letters(t)) add(exact, t, 'index.html'); }
}
const obj = m => Object.fromEntries([...m.keys()].sort().map(k => [k, [...m.get(k)].join(' ')]));
const out = { exact: obj(exact), tpl: obj(tpl) };
fs.writeFileSync(path.join(__dirname, 'strings.json'), JSON.stringify(out, null, 1));
const words = Object.keys(out.exact).concat(Object.keys(out.tpl)).join(' ').split(/\s+/).length;
console.log('textos:', exact.size, '· frases con huecos:', tpl.size, '· palabras ~', words);
