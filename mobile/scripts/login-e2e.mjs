// Prueba de extremo a extremo del inicio de sesión en la app Android (emulador + Firebase de verdad).
// Escribe con el teclado del emulador (adb input) y pulsa con toques reales (DevTools Input.dispatchTouchEvent).
// Uso: RR_QA_EMAIL=… RR_QA_PASS=… node login-e2e.mjs <apk> <etiqueta> [--informe]
//   La contraseña no se imprime nunca (solo se compara dentro de la página).
//   Sin --informe, si falla un paso obligatorio el proceso sale con código 1.
import { execFileSync } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
const PKG = 'com.ricjuram.redlinerush';
const [APK, LABEL = 'app'] = process.argv.slice(2), INFORME = process.argv.includes('--informe');
const EMAIL = process.env.RR_QA_EMAIL, PASS = process.env.RR_QA_PASS;
if (!APK || !EMAIL || !PASS) throw Error('Faltan la APK, RR_QA_EMAIL o RR_QA_PASS');
const QA = 'mobile/qa'; mkdirSync(QA, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const adb = (...a) => execFileSync('adb', a, { encoding: 'utf8', timeout: 120000 }).trim();
const shot = name => { try { adb('shell', 'screencap', '-p', '/sdcard/qa.png'); adb('pull', '/sdcard/qa.png', `${QA}/${LABEL}-${name}.png`); } catch {} };
const results = [];
const note = (step, ok, detail, must = true) => { results.push({ step, ok, must, detail }); console.log(`${ok ? '✅' : must ? '❌' : '⚠️'} [${LABEL}] ${step}: ${detail}`); };

// ---------- DevTools del WebView ----------
let ws = null, id = 0; const wait = {};
async function connect() {
  if (ws) { try { ws.close(); } catch {} ws = null; }
  let pid = '';
  for (let i = 0; i < 60 && !pid; i++) { try { pid = adb('shell', 'pidof', PKG); } catch { pid = ''; } if (!pid) await sleep(1000); }
  if (!pid) throw Error('La app no arrancó');
  adb('forward', 'tcp:9222', 'localabstract:webview_devtools_remote_' + pid.split(/\s+/)[0]);
  let page = null;
  for (let i = 0; i < 60 && !page; i++) {
    try { const l = await (await fetch('http://127.0.0.1:9222/json')).json(); page = l.find(p => p.type === 'page' && p.webSocketDebuggerUrl); } catch {}
    if (!page) await sleep(1000);
  }
  if (!page) throw Error('No hay WebView');
  console.log(`   [${LABEL}] WebView: ${page.url}`);
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((ok, ko) => { ws.onopen = ok; ws.onerror = ko; });
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m); delete wait[m.id]; } };
}
const cdp = (method, params = {}) => new Promise((ok, ko) => {
  const i = ++id; const t = setTimeout(() => { delete wait[i]; ko(Error('DevTools no contesta: ' + method)); }, 30000);
  wait[i] = m => { clearTimeout(t); ok(m); }; ws.send(JSON.stringify({ id: i, method, params }));
});
async function ev(expr) {
  const m = await cdp('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  return m.result && m.result.result ? m.result.result.value : undefined;
}
async function until(expr, ms = 45000) { const t = Date.now(); while (Date.now() - t < ms) { try { if (await ev(expr)) return true; } catch {} await sleep(500); } return false; }
const STATE = `JSON.stringify((() => { const $ = i => document.getElementById(i), A = window.AccountCloud;
  return { mode: window.G && G.mode, ready: !!(A && A.ready), uid: A && A.uid || null, guest: !!(A && A.guest), open: !!($('account') && $('account').open),
    title: $('account-title') && $('account-title').textContent, message: $('account-message') && $('account-message').textContent,
    status: $('cloud-status') && $('cloud-status').textContent, form: !!($('account-form') && !$('account-form').hidden && !$('account-form').closest('[hidden]')),
    profile: !!($('profile-form') && !$('profile-form').hidden), money: window.G && G.save ? G.save.money : null,
    retry: !!($('retry-load') && !$('retry-load').hidden), lang: window.ZA ? ZA.lang : 'es',
    crea: (window.ZA ? ZA.L('Crea tu piloto') : 'Crea tu piloto'), mal: (window.ZA ? ZA.L('Correo o contraseña incorrectos.') : 'Correo o contraseña incorrectos.') }; })())`;
const state = async () => JSON.parse(await ev(STATE) || '{}');
const brief = s => `modo ${s.mode} · listo ${s.ready} · sesión ${s.uid ? 'sí' : 'no'} · título «${s.title}» · mensaje «${(s.message || '').slice(0, 160)}» · dinero ${s.money}`;

// ---------- toques y teclado ----------
async function tap(selector) {
  const r = JSON.parse(await ev(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); if (!e) return 'null'; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return JSON.stringify({ x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width }); })()`) || 'null');
  if (!r || !r.w) throw Error('No se ve ' + selector);
  await cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r.x, y: r.y }] });
  await cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await sleep(500);
}
const typing = {};
async function typeInto(selector, text) {
  const q = JSON.stringify(selector), same = `document.querySelector(${q}).value === ${JSON.stringify(text)}`;
  await ev(`(() => { const e = document.querySelector(${q}); e.value = ''; return 1; })()`);
  await tap(selector);
  const focused = await ev(`document.activeElement === document.querySelector(${q})`);
  if (!focused) await ev(`document.querySelector(${q}).focus(), 1`);
  // como un teclado: de 3 en 3 letras (de golpe, el emulador perdía letras en el WebView). Dos intentos: a veces el
  // teclado del emulador aún no está listo y no escribe nada
  for (let intento = 0; intento < 2; intento++) {
    if (intento) { await ev(`(() => { const e = document.querySelector(${q}); e.value = ''; e.focus(); return 1; })()`); await sleep(1500); }
    for (let i = 0; i < text.length; i += 3) { adb('shell', 'input', 'text', text.slice(i, i + 3).replace(/[^\w@.-]/g, c => '\\' + c)); await sleep(120); }
    await sleep(600);
    if (await ev(same)) { typing[selector] = 'teclado (adb)'; return true; }
  }
  const why = await ev(`JSON.stringify({ tocado: ${!!focused}, foco: document.activeElement && (document.activeElement.id || document.activeElement.tagName), largo: document.querySelector(${q}).value.length, esperado: ${text.length} })`);
  console.log(`   [${LABEL}] el teclado no escribió en ${selector}: ${why}`);
  // plan B: el mismo camino que usa un teclado al confirmar texto (IME)
  await ev(`(() => { const e = document.querySelector(${q}); e.value = ''; e.focus(); return 1; })()`);
  await cdp('Input.insertText', { text }); await sleep(300);
  typing[selector] = 'IME (DevTools)';
  return ev(same);
}
async function launch(fresh) {
  if (fresh) { try { adb('uninstall', PKG); } catch {} adb('install', APK); }
  adb('shell', 'am', 'start', '-n', PKG + '/.MainActivity');
  await sleep(4000); await connect();
  const ready = `!!(window.RR_APP && window.G && window.AccountCloud && document.getElementById('auth-controls') && !document.getElementById('auth-controls').disabled)`;
  for (let i = 0; i < 6; i++) {   // la primera vez el WebView puede tardar o cambiar de página: se reconecta
    if (await until(ready, 20000)) return true;
    console.log(`   [${LABEL}] esperando a la app: ${await ev('JSON.stringify({ url: location.href, rr: window.RR_APP, g: !!window.G, cuenta: !!window.AccountCloud, controles: document.getElementById("auth-controls") && document.getElementById("auth-controls").disabled })').catch(e => e.message)}`);
    await connect();
  }
  return false;
}
async function login(email, pass, how = 'button') {
  if (!await typeInto('#email', email)) throw Error('El correo no se escribió bien');
  if (!await typeInto('#password', pass)) throw Error('La contraseña no se escribió bien');
  if (how !== 'enter') { await tap('#account-form button[value=login]'); return 'botón'; }
  // tecla Ir/Intro del teclado: primero la del emulador; si el teclado del emulador no responde, la misma tecla por DevTools
  adb('shell', 'input', 'keyevent', '66');
  if (await until(`!!window.AccountCloud.uid || /…$/.test(document.getElementById('account-message').textContent.trim())`, 8000)) return 'tecla Intro (teclado del emulador)';
  await ev(`document.getElementById('password').focus(), 1`);
  for (const type of ['rawKeyDown', 'char', 'keyUp']) await cdp('Input.dispatchKeyEvent', { type, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13, text: type === 'char' ? '\r' : undefined });
  return 'tecla Intro (DevTools)';
}
async function signout() {
  await ev(`document.getElementById('account-button').click(), 1`); await sleep(800);
  await tap('#signout');
  return until(`!window.AccountCloud.uid && document.getElementById('account').open && !document.getElementById('account-form').hidden`, 20000);
}
const loaded = (uid, money) => until(`window.AccountCloud.ready && window.AccountCloud.uid === ${JSON.stringify(uid)} && G.save.money === ${money} && G.mode !== 'title'`, 45000);
const settled = () => until(`(() => { const m = document.getElementById('account-message').textContent; return m && !/…$/.test(m.trim()); })()`, 30000);   // «Conectando…», «Cargando tu partida…» (en cualquier idioma)
const credOk = s => { const t = (s.message || '') + ' ' + (s.status || ''); return !/incorrect/i.test(t) && !(s.mal && t.includes(s.mal.replace(/\.$/, ''))); };
const wrongPass = s => /incorrect/i.test(s.message || '') || !!(s.mal && (s.message || '').includes(s.mal.replace(/\.$/, '')));

// ---------- el recorrido ----------
let uid = null, money = null;
try {
  if (!await launch(true)) throw Error('La app no llegó a la pantalla de cuenta');
  const s0 = await state(); note('instalación limpia: pide cuenta', s0.open && s0.form, brief(s0)); shot('1-inicio');

  // 1) Crear cuenta con correo y contraseña (pulsando CREAR CUENTA)
  if (!await typeInto('#email', EMAIL) || !await typeInto('#password', PASS)) throw Error('No se pudo escribir el correo o la contraseña');
  await tap('#account-form button[value=register]');
  const prof = await until(`!document.getElementById('profile-form').hidden && !!window.AccountCloud.uid`, 45000);
  note('crear cuenta (correo y contraseña)', prof, brief(await state())); shot('2-perfil');
  if (!prof) throw Error('No se pudo crear la cuenta');
  await typeInto('#pilot-name', 'QA' + Math.floor(Math.random() * 1e6));
  await ev(`(() => { const s = document.getElementById('pilot-age'); s.value = '30'; s.dispatchEvent(new Event('change', { bubbles: true })); return 1; })()`);
  await tap('#profile-form button[type=submit]');
  const ok1 = await until(`window.AccountCloud.ready && !!window.AccountCloud.uid && !document.getElementById('account').open`, 45000);
  const s1 = await state(); uid = s1.uid; note('crear perfil y cargar la partida', ok1, brief(s1)); shot('3-dentro');
  if (!ok1) throw Error('No cargó el perfil nuevo');

  // 2) Progreso guardado en la nube (dinero gastado)
  await ev(`(async () => { Save.spend(1234); await AccountCloud.flush(); return 1; })()`);
  const saved = await until(`window.AccountCloud.ready && !AccountCloud.dirty && !/…/.test(document.getElementById('cloud-status').textContent)`, 30000);
  money = (await state()).money; note('guardar progreso en la nube', saved && money === s1.money - 1234, `dinero ${money}`);

  // 3) Cerrar sesión y volver a entrar con los mismos datos (botón ENTRAR)
  note('cerrar sesión', await signout(), brief(await state()));
  await login(EMAIL, PASS, 'button');
  const ok3 = await loaded(uid, money); const s3 = await state();
  note('volver a entrar con el mismo correo y contraseña', ok3, brief(s3)); shot('4-reentrar');

  // 4) Cerrar del todo la app y abrirla
  adb('shell', 'am', 'force-stop', PKG); await sleep(1500);
  await launch(false);
  const ok4 = await loaded(uid, money); note('cerrar la app del todo y abrirla: sigue dentro y con su partida', ok4, brief(await state())); shot('5-reabrir');

  // 5) Instalación limpia y entrar (con la tecla «Ir» del teclado)
  if (!await launch(true)) throw Error('La app reinstalada no llegó a la pantalla de cuenta');
  const via = await login(EMAIL, PASS, 'enter');
  const ok5 = await loaded(uid, money); note('instalación limpia y entrar (tecla Ir del teclado)', ok5, `${via} · ` + brief(await state())); shot('6-limpia');
  if (!ok5) { await login(EMAIL, PASS, 'button'); await loaded(uid, money); }   // para poder seguir con los demás pasos

  // 6) Contraseña incorrecta
  await signout();
  await login(EMAIL, PASS + 'x', 'button'); await settled();
  const s6 = await state();
  note('contraseña incorrecta: lo dice y no entra', !s6.uid && wrongPass(s6), brief(s6)); shot('7-incorrecta');

  // 7) Sin conexión: no debe decir «contraseña incorrecta»
  adb('shell', 'cmd', 'connectivity', 'airplane-mode', 'enable'); await sleep(4000);
  await login(EMAIL, PASS, 'button'); await settled();
  const s7 = await state();
  note('sin conexión: no culpa a la contraseña', credOk(s7) && !s7.uid, brief(s7)); shot('8-sin-red');
  adb('shell', 'cmd', 'connectivity', 'airplane-mode', 'disable'); await sleep(8000);

  // 8) Instalación limpia (sin copia en el móvil) y Firebase Auth acepta, pero Firestore no contesta:
  //    no es «contraseña incorrecta» ni «Crea tu piloto»; debe decir que entró y ofrecer REINTENTAR
  if (!await launch(true)) throw Error('La app reinstalada no llegó a la pantalla de cuenta');
  await cdp('Network.enable'); await cdp('Network.setBlockedURLs', { urls: ['*firestore.googleapis.com*'] });
  await login(EMAIL, PASS, 'button');
  await until(`!!window.AccountCloud.uid`, 30000); await settled(); await sleep(2000);
  const s8 = await state();
  const okCloud = !!s8.uid && !s8.ready && credOk(s8) && !s8.profile && s8.title !== s8.crea && s8.retry;
  note('cuenta aceptada pero la nube no carga: lo explica bien (instalación limpia)', okCloud, brief(s8) + ` · formulario de perfil ${s8.profile ? 'visible' : 'oculto'} · REINTENTAR ${s8.retry ? 'sí' : 'no'}`); shot('9-nube-caida');
  await cdp('Network.setBlockedURLs', { urls: [] });
  // al volver la nube, REINTENTAR (o lo que enseñe la app; si no hay, el formulario de perfil NO se toca) recupera la partida
  if (s8.retry) await tap('#retry-load');
  const ok8 = await loaded(uid, money);
  note('al volver la nube recupera la partida', ok8, brief(await state())); shot('10-recupera');
} catch (e) {
  note('recorrido', false, e.message + ' · ' + (ws ? brief(await state().catch(() => ({}))) : '')); shot('error');
}
writeFileSync(`${QA}/${LABEL}-login.json`, JSON.stringify({ label: LABEL, email: EMAIL.replace(/^(.{6}).*(@.*)$/, '$1…$2'), typing, results }, null, 1));
console.log(`   [${LABEL}] cómo se escribió: ${JSON.stringify(typing)}`);
try { ws && ws.close(); } catch {}
const failed = results.filter(r => !r.ok && r.must);
console.log(`[${LABEL}] ${results.length - failed.length}/${results.length} pasos bien${failed.length ? ' · FALLAN: ' + failed.map(r => r.step).join(' | ') : ''}`);
process.exit(failed.length && !INFORME ? 1 : 0);
