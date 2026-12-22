const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('@playwright/test'),portable=require('@sparticuz/chromium').default;
test('navegador: registro, importar, monedas, recarga, otro dispositivo, conflicto y cerrar sesión',{skip:!process.env.FIRESTORE_EMULATOR_HOST,timeout:120000},async t=>{
 const server=http.createServer((req,res)=>{const file=path.join(process.cwd(),req.url==='/'?'index.html':decodeURIComponent(req.url.split('?')[0]));if(!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}const ext=path.extname(file);res.setHeader('Content-Type',ext==='.js'?'text/javascript':ext==='.html'?'text/html':ext==='.png'?'image/png':ext==='.jpg'?'image/jpeg':'application/octet-stream');fs.createReadStream(file).pipe(res);});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>new Promise(r=>server.close(r)));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||await portable.executablePath(),args:portable.args.filter(a=>!/angle|swiftshader|use-gl|webgl|ignore-gpu/.test(a)&&(!a.includes('disable-web-security')&&!a.startsWith('--disable-features')&&!a.includes('disable-site-isolation'))).concat('--disable-gpu','--disable-accelerated-2d-canvas')});t.after(()=>browser.close());
 const origin='http://127.0.0.1:'+server.address().port,errors=[];
 const setup=async()=>{const context=await browser.newContext({viewport:{width:1000,height:600}});await context.addInitScript(()=>{const R=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>setTimeout(()=>R(f),120);/* v2.0: aquí se prueba la cuenta, no el dibujo: pocos fotogramas para no saturar la máquina */window.REDLINE_FIREBASE_TEST={projectId:'demo-redline-rush',auth:'http://127.0.0.1:9099',host:'127.0.0.1',port:8085};try{if(!localStorage.getItem('rr.lang'))localStorage.setItem('rr.lang','es');}catch(e){}/* v0.87: el navegador de pruebas está en inglés; la prueba mira textos en español */});const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(origin,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>!document.getElementById('auth-controls').disabled);await page.waitForFunction(()=>AccountCloud.fuera);await page.waitForTimeout(400);await page.evaluate(()=>AccountCloud.open());/* v2.0: la cuenta se abre desde «Ya tengo cuenta» */return{context,page};};
 const {page}=await setup(),email='cloud-'+Date.now()+'@example.com',password='correct-horse-22';
 await page.evaluate(()=>localStorage.removeItem('rr.save'));
 assert.equal(await page.locator('#account').evaluate(d=>d.open),true);
 await page.fill('#email',email);await page.fill('#password',password);await page.click('button[value=register]');await page.waitForSelector('#profile-form:visible');await page.fill('#pilot-name','Piloto Gratis');await page.selectOption('#pilot-age','22');await page.click('#profile-form button');await page.waitForFunction(()=>AccountCloud.ready);
 assert.equal(await page.evaluate(()=>G.save.money),0);await page.evaluate(()=>{G.save.money=25000;});
 await page.evaluate(async()=>{Save.spend(2500);await AccountCloud.flush();});await page.waitForFunction(()=>document.getElementById('cloud-status').textContent==='☁ Guardado');
 assert.equal(await page.evaluate(()=>G.save.money),22500);
 await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>AccountCloud.ready);assert.equal(await page.evaluate(()=>G.save.money),22500);
 const second=await setup();await second.page.fill('#email',email);await second.page.fill('#password',password);await second.page.click('button[value=login]');await second.page.waitForFunction(()=>AccountCloud.ready);assert.equal(await second.page.evaluate(()=>G.save.money),22500);
 await page.evaluate(async()=>{Save.spend(500);await AccountCloud.flush();});await page.waitForFunction(()=>document.getElementById('cloud-status').textContent==='☁ Guardado');
 await second.page.evaluate(async()=>{Save.spend(100);await AccountCloud.flush();});await second.page.waitForSelector('#reload-cloud:visible');assert.equal(await second.page.locator('#account').evaluate(d=>d.open),true);
 await second.page.click('#reload-cloud');await second.page.waitForFunction(()=>AccountCloud.ready);assert.equal(await second.page.evaluate(()=>G.save.money),22000);
 // v0.58: elegir la copia de este móvil, y una copia «pendiente» igual a la de la nube no da conflicto
 assert.equal(await second.page.evaluate(()=>document.getElementById('pilot-show').textContent),'Piloto Gratis');
 await page.evaluate(async()=>{Save.spend(1000);await AccountCloud.flush();});await page.waitForFunction(()=>document.getElementById('cloud-status').textContent==='☁ Guardado');
 await second.page.evaluate(async()=>{Save.spend(50);await AccountCloud.flush();});await second.page.waitForSelector('#keep-local:visible');
 assert.match(await second.page.evaluate(()=>document.getElementById('account-message').textContent),/Este móvil: 21\.950 €[\s\S]*Nube: 21\.000 €/);
 assert.equal(await second.page.locator('#continue-game').isVisible(),false);
 await second.page.click('#keep-local');await second.page.waitForFunction(()=>AccountCloud.ready);assert.equal(await second.page.evaluate(()=>G.save.money),21950);
 await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>AccountCloud.ready);assert.equal(await page.evaluate(()=>G.save.money),21950);
 await page.evaluate(()=>{const k='rr.cloud.'+AccountCloud.uid,c=JSON.parse(localStorage.getItem(k));c.pending=true;c.revision-=1;localStorage.setItem(k,JSON.stringify(c));});
 await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>AccountCloud.ready);assert.equal(await page.locator('#reload-cloud').isVisible(),false);assert.equal(await page.evaluate(()=>G.save.money),21950);
 await second.page.evaluate(()=>document.getElementById('account-button').click()); // v0.74: el botón va escondido; se abre desde 👤 CUENTA del menú
 await second.page.click('#signout');await second.page.waitForSelector('#account-form:visible');assert.equal(await second.page.evaluate(()=>AccountCloud.ready),false);
 // A legacy local garage is offered once, then offline progress stays scoped to its UID.
 const third=await setup();
 await third.page.evaluate(()=>localStorage.setItem('rr.save',JSON.stringify({money:12345,gems:75,cars:{p205:{look:{body:'p205'},up:{}}},cur:'p205',stats:{races:3,wins:2,earned:4000}})));
 await third.page.reload({waitUntil:'domcontentloaded'});await third.page.waitForFunction(()=>!document.getElementById('auth-controls').disabled);await third.page.waitForTimeout(400);await third.page.evaluate(()=>AccountCloud.open());
 await third.page.fill('#email','import-'+Date.now()+'@example.com');await third.page.fill('#password',password);await third.page.click('button[value=register]');await third.page.waitForSelector('#profile-form:visible');await third.page.fill('#pilot-name','Garaje antiguo');await third.page.selectOption('#pilot-age','23');await third.page.click('#profile-form button');await third.page.waitForFunction(()=>AccountCloud.ready);
 assert.equal(await third.page.evaluate(()=>G.save.money),12345);assert.equal(await third.page.evaluate(()=>G.save.stats.wins),2);
 await third.context.setOffline(true);await third.page.evaluate(()=>Save.spend(345));
 // The shell is already open; reload just the account data by going online again after a reload-free offline purchase.
 assert.equal(await third.page.evaluate(()=>JSON.parse(localStorage.getItem('rr.cloud.'+AccountCloud.uid)).save.money),12000);
 await third.context.setOffline(false);await third.page.evaluate(()=>AccountCloud.flush());await third.page.waitForFunction(()=>document.getElementById('cloud-status').textContent==='☁ Guardado');
 await third.page.reload({waitUntil:'domcontentloaded'});await third.page.waitForFunction(()=>AccountCloud.ready);assert.equal(await third.page.evaluate(()=>G.save.money),12000);
 // v0.85: mucho de golpe (más de +1 M€ y +2.000 ♦ entre guardados) se sube por escalones y no se queda rechazado
 const g0=await third.page.evaluate(()=>G.save.gems);
 await third.page.evaluate(()=>{G.save.money+=2500000;G.save.gems+=4500;Save.write();});await third.page.evaluate(()=>AccountCloud.flush());
 await third.page.waitForFunction(()=>document.getElementById('cloud-status').textContent==='☁ Guardado',null,{timeout:30000});
 await third.page.reload({waitUntil:'domcontentloaded'});await third.page.waitForFunction(()=>AccountCloud.ready);
 assert.equal(await third.page.evaluate(()=>G.save.money),2512000);assert.equal(await third.page.evaluate(()=>G.save.gems),g0+4500);
 // v0.86: al comprar en el mercado, la partida (con la compra apuntada) ya está en la nube cuando llega la petición al servidor
 {const uid=await third.page.evaluate(()=>AccountCloud.uid);let vista=null;
  await third.page.route('https://api.legendcourt.com/rr/mercado',r=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:'{"list":[],"mine":[],"sold":[],"compras":[]}'}));
  await third.page.route('https://api.legendcourt.com/rr/mercado/comprar',async r=>{const d=await (await fetch('http://127.0.0.1:8085/v1/projects/demo-redline-rush/databases/(default)/documents/cloudSaves/'+uid,{headers:{authorization:'Bearer owner'}})).json();
   const f=d.fields.save.mapValue.fields;vista={mcompra:f.mcompra&&f.mcompra.mapValue.fields.id.integerValue,money:Number(f.money.integerValue)};
   r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({ok:true,car:{id:77,body:JSON.parse(r.request().postData()).body||'',look:{},up:{}}})});});
  const body=await third.page.evaluate(()=>Object.keys(Cars.BODIES).find(k=>!G.save.cars[k]));const m0=await third.page.evaluate(()=>G.save.money);
  await third.page.evaluate(b=>{G.Net.api=(orig=>(p,x)=>orig(p,p==='/rr/mercado/comprar'?Object.assign({body:b},x):x))(G.Net.api);G.Mercado.buy({id:77,price:1000,body:b});},body);
  await third.page.waitForFunction(b=>!!G.save.cars[b]&&!G.save.mcompra,body,{timeout:30000});
  assert.equal(vista.mcompra,'77');assert.equal(vista.money,m0-1000);}
 // v0.52: borrar la cuenta (el servidor del online se simula)
 await third.page.route('https://api.legendcourt.com/rr/account/delete',r=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:'{"ok":true}'}));
 const uid3=await third.page.evaluate(()=>AccountCloud.uid);
 await third.page.evaluate(()=>document.getElementById('account-button').click());await third.page.click('#delete-account');await third.page.fill('#del-pass',password);await third.page.fill('#del-conf','borrar');await third.page.click('#delete-form button[type=submit]');
 await third.page.waitForFunction(()=>/se han borrado/.test(document.getElementById('account-message').textContent),null,{timeout:20000});
 assert.equal(await third.page.evaluate(()=>AccountCloud.uid),null);
 assert.equal(await third.page.evaluate(k=>localStorage.getItem(k),'rr.cloud.'+uid3),null);
 assert.deepEqual(errors,[]);
});
