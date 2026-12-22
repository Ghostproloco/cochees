// v0.88: inicio de sesión. Distingue «correo o contraseña incorrectos» (rechazo de Firebase Auth) de los fallos de red
// y de que la partida no se pueda leer DESPUÉS de entrar bien. Antes del arreglo, una cuenta buena con la nube caída
// y sin copia en el dispositivo salía como «Crea tu piloto» con el error técnico: esta prueba fallaba ahí.
// Emuladores de Firebase: npx firebase emulators:exec --project demo-redline-rush --only auth,firestore "npm test"
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('@playwright/test'),portable=require('@sparticuz/chromium').default;
test('login: entrar de nuevo, contraseña mal, sin red y nube caída tras entrar',{skip:!process.env.FIRESTORE_EMULATOR_HOST,timeout:120000},async t=>{
  const server=http.createServer((req,res)=>{const file=path.join(process.cwd(),req.url==='/'?'index.html':decodeURIComponent(req.url.split('?')[0]));if(!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}const ext=path.extname(file);res.setHeader('Content-Type',ext==='.js'?'text/javascript':ext==='.html'?'text/html':ext==='.png'?'image/png':ext==='.jpg'?'image/jpeg':'application/octet-stream');fs.createReadStream(file).pipe(res);});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>new Promise(r=>server.close(r)));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||await portable.executablePath(),args:portable.args.filter(a=>!/angle|swiftshader|use-gl|webgl|ignore-gpu/.test(a)&&(!a.includes('disable-web-security')&&!a.startsWith('--disable-features')&&!a.includes('disable-site-isolation'))).concat('--disable-gpu','--disable-accelerated-2d-canvas')});t.after(()=>browser.close());
  const origin='http://127.0.0.1:'+server.address().port,errors=[];
  const setup=async()=>{const context=await browser.newContext({viewport:{width:1000,height:600}});await context.addInitScript(()=>{const R=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>setTimeout(()=>R(f),120);/* v2.0: aquí se prueba la cuenta, no el dibujo: pocos fotogramas para no saturar la máquina */window.REDLINE_FIREBASE_TEST={projectId:'demo-redline-rush',auth:'http://127.0.0.1:9099',host:'127.0.0.1',port:8085};try{if(!localStorage.getItem('rr.lang'))localStorage.setItem('rr.lang','es');}catch(e){}});const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(origin,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>!document.getElementById('auth-controls').disabled);await page.waitForFunction(()=>AccountCloud.fuera);await page.waitForTimeout(400);await page.evaluate(()=>AccountCloud.open());/* v2.0: la cuenta se abre desde «Ya tengo cuenta» */return{context,page};};
  const msg=p=>p.evaluate(()=>document.getElementById('account-message').textContent);
  const settled=p=>p.waitForFunction(()=>{const m=document.getElementById('account-message').textContent;return m&&!/Conectando|Cargando/.test(m);},null,{timeout:30000});
  const login=async(p,email,pass)=>{await p.fill('#email',email);await p.fill('#password',pass);await p.click('button[value=login]');};
  const email='login-'+Date.now()+'@example.com',password='correct-horse-77';

  // cuenta con correo y contraseña, con progreso guardado
  const a=await setup();
  await a.page.fill('#email',email);await a.page.fill('#password',password);await a.page.click('button[value=register]');
  await a.page.waitForSelector('#profile-form:visible');await a.page.fill('#pilot-name','Piloto Login');await a.page.selectOption('#pilot-age','30');
  await a.page.click('#profile-form button');await a.page.waitForFunction(()=>AccountCloud.ready);
  await a.page.evaluate(async()=>{Save.spend(4321);await AccountCloud.flush();});await a.page.waitForFunction(()=>!AccountCloud.dirty&&/Guardado/.test(document.getElementById('cloud-status').textContent));
  const money=await a.page.evaluate(()=>G.save.money),uid=await a.page.evaluate(()=>AccountCloud.uid);

  // otro dispositivo (sin copia local): entra con el mismo correo y contraseña y ve su partida
  const b=await setup();await login(b.page,email,password);await b.page.waitForFunction(()=>AccountCloud.ready);
  assert.equal(await b.page.evaluate(()=>AccountCloud.uid),uid);assert.equal(await b.page.evaluate(()=>G.save.money),money);

  // contraseña mal: dice «incorrectos», orienta (CREAR CUENTA / ¿Olvidaste…?) y no entra
  const c=await setup();await login(c.page,email,password+'x');await settled(c.page);
  assert.match(await msg(c.page),/^Correo o contraseña incorrectos\./);assert.match(await msg(c.page),/CREAR CUENTA/);
  assert.equal(await c.page.evaluate(()=>AccountCloud.uid),null);
  // correo que no existe (con la protección contra enumeración de Firebase sale igual): también orienta a CREAR CUENTA
  await login(c.page,'nadie-'+Date.now()+'@example.com',password);await settled(c.page);assert.match(await msg(c.page),/CREAR CUENTA/);

  // ver la contraseña (para no teclearla mal)
  await c.page.check('#show-pass');assert.equal(await c.page.getAttribute('#password','type'),'text');
  await c.page.uncheck('#show-pass');assert.equal(await c.page.getAttribute('#password','type'),'password');

  // sin conexión: NO culpa a la contraseña
  const d=await setup();await d.context.setOffline(true);await login(d.page,email,password);await settled(d.page);
  assert.doesNotMatch(await msg(d.page),/incorrect/i);assert.match(await msg(d.page),/conexión/);
  await d.context.setOffline(false);

  // dispositivo nuevo, Firebase Auth acepta pero Firestore no contesta: ni «incorrectos» ni «Crea tu piloto» ni texto técnico
  const e=await setup();await e.context.route('http://127.0.0.1:8085/**',r=>r.abort());
  await login(e.page,email,password);await e.page.waitForFunction(()=>!!AccountCloud.uid);await settled(e.page);
  const m=await msg(e.page);
  assert.doesNotMatch(m,/incorrect/i);assert.match(m,/Has entrado en tu cuenta/);
  assert.notEqual(await e.page.evaluate(()=>document.getElementById('account-title').textContent),'Crea tu piloto');
  assert.equal(await e.page.locator('#profile-form').isVisible(),false);
  assert.equal(await e.page.locator('#retry-load').isVisible(),true);
  assert.equal(await e.page.evaluate(()=>AccountCloud.ready),false);
  // vuelve la nube: REINTENTAR carga la partida de siempre (no se crea otra)
  await e.context.unroute('http://127.0.0.1:8085/**');await e.page.click('#retry-load');
  await e.page.waitForFunction(()=>AccountCloud.ready,null,{timeout:30000});
  assert.equal(await e.page.evaluate(()=>G.save.money),money);assert.equal(await e.page.evaluate(()=>G.profile.name),'Piloto Login');
  assert.deepEqual(errors,[]);
});
