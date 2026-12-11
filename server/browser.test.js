'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('@playwright/test');
const portableChromium = require('@sparticuz/chromium').default;
const { createServer } = require('./index');
const { firebaseStore } = require('./firebase');
test('browser: mandatory signup, private profile, cloud restore, hood pipe, flames, and smoke', { skip: !process.env.FIRESTORE_EMULATOR_HOST, timeout: 90000 }, async t => {
  process.env.GCLOUD_PROJECT = 'demo-redline-rush';
  const store=firebaseStore(), app=createServer({store,allowLocal:true,config:{apiKey:'fake-api-key',projectId:'demo-redline-rush',authDomain:'demo-redline-rush.firebaseapp.com',appId:'fake-app'}});
  await new Promise(r=>app.server.listen(0,'127.0.0.1',r));t.after(()=>app.close());
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||await portableChromium.executablePath(),args:portableChromium.args.filter(a=>!a.includes("disable-web-security")&&!a.startsWith("--disable-features")&&!a.includes("disable-site-isolation"))});t.after(()=>browser.close());
  const context=await browser.newContext({viewport:{width:1100,height:650}});
  const page=await context.newPage(), errors=[];page.on('pageerror',e=>{errors.push(e.message);console.log('Page error:',e.message)});
  await page.goto(`http://127.0.0.1:${app.server.address().port}`,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>!document.getElementById('auth-controls').disabled);
  assert.ok(await page.locator('#account').evaluate(d=>d.open));
  await page.fill('#email',`browser-${Date.now()}@example.com`);await page.fill('#password','correct-horse-22');
  await page.click('button[value="register"]');await page.waitForSelector('#profile-form:visible');
  await page.fill('#pilot-name','Piloto Azul');await page.selectOption('#pilot-age','22');
  await page.click('#profile-form button');await page.waitForFunction(()=>Cloud.ready);
  assert.equal(await page.evaluate(()=>G.save.money),8000);
  await page.click('#account-button');await page.waitForTimeout(300);assert.ok(await page.locator('#account').evaluate(d=>d.open));await page.click('#continue-game');
  const live=[...app.active.values()].find(x=>x.profile.name==='Piloto Azul'); assert.ok(live);
  // Trusted fixture only: never available as an HTTP control.
  live.game.G.save.money=100000;live.game.G.mode='custom';live.game.G.ScreenUI.tab='escape';live.game.draw();
  await page.waitForFunction(()=>G.mode==='custom'&&G.ScreenUI.tab==='escape');
  const click=async(x,y)=>{const box=await page.locator('#game').boundingBox();await page.mouse.click(box.x+x*box.width/640,box.y+y*box.height/360);};
  await click(550,210);await page.waitForFunction(()=>Save.car().look.outlet==='capo');
  assert.equal(live.game.G.save.money,95500);
  // Render real artwork, an upward blue/orange burst and diesel plume.
  await page.waitForFunction(()=>Cars.progress()===1);
  await page.evaluate(()=>{
    G.ctx.clearRect(0,0,640,360);const cfg=Save.car().look;Cars.draw(G.ctx,cfg,440,280,2.4,0,{});
    const e=Cars.exhaustAt(cfg,440,280,2.4);Cars.drawBackfire(G.ctx,e.x,e.y,2.4,.28,1.3,e.angle);
    window.__outlet=e;
  });
  const outlet=await page.evaluate(()=>window.__outlet);assert.equal(outlet.mount,'capo');assert.ok(outlet.angle>1);
  live.game.context.Save.part('engine','diesel');live.game.G.mode='dyno';live.game.G.WorkshopUI.run={t:1};live.game.draw();
  await page.waitForFunction(()=>Save.car().look.diesel===true&&G.mode==='dyno');
  await page.waitForTimeout(300);await page.screenshot({path:'/tmp/redline-diesel-hood.png'});
  // Local save tampering cannot change Firestore, even after reloading the browser.
  const balance=live.game.G.save.money;
  await page.evaluate(()=>{localStorage.setItem('rr.save',JSON.stringify({money:999999999,cars:{lince:{}}}));G.save.money=999999999;});
  await page.waitForTimeout(150);assert.equal(live.game.G.save.money,balance);
  // First reload closes socket and commits before the new authenticated connection.
  await page.reload();await page.waitForFunction(()=>Cloud.ready,{timeout:10000});
  assert.equal(await page.evaluate(()=>G.save.money),balance);assert.equal(await page.evaluate(()=>Save.car().look.outlet),'capo');
  assert.deepEqual(errors,[]);
});
