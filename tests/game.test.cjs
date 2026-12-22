// Pruebas del juego local como invitado. Ninguna petición llega a servicios externos.
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('@playwright/test'),portable=require('@sparticuz/chromium').default;
const root=path.resolve(__dirname,'..');

test('garaje, modos e idiomas: invitado, compras y progreso sobreviven a la recarga', {timeout:120000},async t=>{
  const server=http.createServer((req,res)=>{
    const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
    if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
    const target=fs.existsSync(file)&&fs.statSync(file).isDirectory()?path.join(file,'index.html'):file;
    if(!fs.existsSync(target)){res.writeHead(404).end();return;}
    res.setHeader('content-type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2'})[path.extname(target)]||'application/octet-stream');
    fs.createReadStream(target).pipe(res);
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||await portable.executablePath(),args:portable.args.filter(a=>!a.includes('disable-web-security')&&!a.startsWith('--disable-features')&&!a.includes('disable-site-isolation'))});
  t.after(async()=>{await browser.close();await new Promise(r=>server.close(r));});
  const context=await browser.newContext({viewport:{width:1000,height:562},isMobile:true,hasTouch:true});
  const origin='http://127.0.0.1:'+server.address().port;
  await context.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
  await context.addInitScript(()=>localStorage.setItem('rr.lang',localStorage.getItem('rr.lang')||'es'));
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  // El bucle captura errores; también comprobamos los registrados en consola.
  page.on('console',m=>{if(m.type()==='error'&&!/net::|Failed to load resource/.test(m.text()))errors.push(m.text());});
  await page.goto(origin,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.AccountCloud&&AccountCloud.fuera&&window.RR&&RR.Inicio,null,{timeout:15000});await page.evaluate(()=>{AccountCloud.jugar();RR.mode='home';});
  await page.waitForFunction(()=>window.RR&&AccountCloud.ready);await page.locator('#studio').waitFor({state:'hidden'});
  await page.evaluate(()=>{G.save.guia={intro:1,got:{}};Save.write();G.mode='home';});
  const frame=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  await page.waitForTimeout(600);await frame();
  async function tap(x,y){const box=await page.locator('#game').boundingBox();await page.mouse.click(box.x+x*box.width/640,box.y+y*box.height/360);await frame();}
  const gems=await page.evaluate(()=>G.save.gems);await tap(320,294);
  assert.equal(await page.evaluate(()=>G.save.gems),gems+5);
  await page.evaluate(()=>G.Calendario.recoger());assert.equal(await page.evaluate(()=>G.save.gems),gems+5);
  await page.waitForTimeout(600);await frame();
  const shot=async name=>{if(process.env.QA_SCREENSHOTS){fs.mkdirSync(process.env.QA_SCREENSHOTS,{recursive:true});await page.waitForFunction(()=>DEVICE.portrait()||G.clock-G.modeAt>1);await page.screenshot({path:path.join(process.env.QA_SCREENSHOTS,name+'.png')});}};
  await shot('garaje-es');
  // v2.0: jugador nuevo: JUGAR → moto → carrera (tres toques)
  {const guarda=await page.evaluate(()=>JSON.stringify(G.save));await page.evaluate(()=>{const d=Motos.data();d.own={};d.liga=0;G.mode='title';});await frame();await tap(146,270);assert.equal(await page.evaluate(()=>G.mode),'motoInicio');await frame();await tap(320,300);await page.waitForFunction(()=>G.mode==='moto'&&G.Moto.state.mode==='arr',null,{timeout:15000});assert.equal(await page.evaluate(()=>Motos.data().cur),'rodada');await tap(320,120);await frame();assert.equal(await page.evaluate(()=>!!G.Moto.state.vs),false);
  await page.evaluate(g=>{G.save=JSON.parse(g);Save.write();G.mode='home';},guarda);await frame();}
  // Toca botones reales en coordenadas del lienzo; comprueba el destino, no solo el renderizado.
  for(const [de,x,y,mode] of [['home',84,333,'barrio'],['home',241,333,'noche'],['home',398,333,'garaje'],['home',555,333,'pena'],['home',530,110,'motoArr'],['home',610,23,'settings'],['home',558,23,'metas'],['home',40,20,'piloto'],['home',528,240,'moto'],['barrio',320,110,'motoArr'],['barrio',530,110,'motoBanda'],['barrio',110,260,'motoCab'],['barrio',320,260,'motoSaltos'],['barrio',530,260,'motoModos'],['garaje',160,110,'motos'],['garaje',480,110,'motoTaller'],['garaje',160,270,'motoGarage'],['garaje',480,270,'motoCarnet'],['noche',530,200,'motoCopas']]){
    await page.evaluate(de=>{G.mode=de;},de);await frame();await page.waitForTimeout(450);await tap(x,y);
    assert.equal(await page.evaluate(()=>G.mode),mode,`botón ${x},${y}`);
  }
  // Todas las pantallas principales dibujan en los siete idiomas sin excepciones.
  for(const lang of ['es','es-419','en','pt','fr','de','it']){
    await page.evaluate(lang=>{localStorage.setItem('rr.lang',lang);Save.write();},lang);
    await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.RR&&AccountCloud.ready);await page.locator('#studio').waitFor({state:'hidden'});await frame();
    for(const mode of ['home','title','barrio','noche','garaje','motoArr','motoCab','motoSaltos','motoBanda','motoModos','motoTaller','metas','pena','piloto','settings']){
      await page.evaluate(mode=>{G.mode=mode;},mode);await frame();
      assert.equal(await page.evaluate(()=>G.mode),mode,`${lang}/${mode}`);
    }
    await page.evaluate(()=>{G.mode='home';});await frame();
    if(['en','de'].includes(lang))await shot('garaje-'+lang);
  }
  // El estado de una carrera terminada no debe pagar de nuevo en los siguientes pasos.
  const race=await page.evaluate(()=>{
    G.save.tut.moto_arr=1;
    Motos.start('arr',{rival:0});const r=G.Moto.state;
    r.phase='go';r.goAt=0;r.me.cold=0;r.me.x=r.course.len+1;r.me.fin=8;r.rival.fin=12;
    G.Moto.update(1/60);
    const once={money:G.save.money,races:G.save.stats.races,wins:G.save.stats.wins,liga:Motos.data().liga,result:r.res};
    for(let i=0;i<120;i++)G.Moto.update(1/60);
    return {once,after:{money:G.save.money,races:G.save.stats.races,wins:G.save.stats.wins,liga:Motos.data().liga}};
  });
  assert.ok(race.once.result,'llega al resultado');
  assert.deepEqual(race.after,{money:race.once.money,races:race.once.races,wins:race.once.wins,liga:race.once.liga});
  // Prueba de humo de la física real: todos los modos arrancan, dibujan y conservan valores finitos.
  const modes=await page.evaluate(()=>{
    const out=[];
    for(const [mode,opt] of [['cab',{v:'dist'}],['cab',{v:'lento'}],['cab',{v:'prec'}],['cab',{v:'superv'}],['cab',{v:'libre'}],['salto',{circ:0}],['banda',{banda:0}],['crono',{tr:0}]]){
      Motos.start(mode,opt);const r=G.Moto.state;r.hint=false;
      for(let i=0;i<180;i++){
        G.Moto.key('ArrowRight',i%30<25);
        G.Moto.key('ArrowUp',i%120>60);
        G.Moto.update(1/60);
      }
      G.Moto.draw();
      out.push({mode,v:opt.v,finite:[r.me.x,r.me.y,r.me.vx,r.me.a,r.t].every(Number.isFinite)});
    }
    G.Moto.key('ArrowRight',false);G.Moto.key('ArrowUp',false);
    return out;
  });
  for(const mode of modes)assert.ok(mode.finite,JSON.stringify(mode));
  // Dos contrarrelojes con parciales: medallas una sola vez y fantasma local en la segunda salida.
  const trials=await page.evaluate(()=>{
    const out=[];
    for(let lap=0;lap<2;lap++){
      Motos.start('crono',{tr:0});const r=G.Moto.state;r.hint=false;r.me.cold=0;
      for(const fraction of [.01,.35,.7,1.01]){
        r.me.x=r.course.fin*fraction;r.me.crash=null;r.t+=7;
        G.Moto.update(1/60);
      }
      const money=G.save.money;
      for(let i=0;i<30;i++)G.Moto.update(1/60);
      out.push({result:r.res,ghost:!!r.cr.ghost,splits:r.cr.sp.length,stable:G.save.money===money});
    }
    return out;
  });
  for(const lap of trials){assert.equal(lap.result.k,'crono');assert.equal(lap.splits,2);assert.ok(lap.stable);}
  assert.ok(trials[1].ghost);assert.ok(trials[1].result.money<trials[0].result.money,'no repite el premio de medallas: '+JSON.stringify(trials));
  // Eliminación completa con marcas preparadas: avanza rondas y el premio final no se duplica.
  const elimination=await page.evaluate(()=>{
    G.Moto.elimStart();let rounds=0,result;
    while(rounds++<10){
      const r=G.Moto.state;r.hint=false;r.me.cold=0;r.cabBest=1000;r.cabTot=1000;r.timeLeft=0;
      G.Moto.update(1/60);result=r.res;
      if(G.Moto.EL.done)break;
      Motos.start('cab',{v:'dist',elim:1});
    }
    const money=G.save.money;for(let i=0;i<60;i++)G.Moto.update(1/60);
    return {rounds,done:G.Moto.EL.done,result,stable:money===G.save.money};
  });
  assert.ok(elimination.done);assert.ok(elimination.result.elim.win);assert.ok(elimination.stable);
  // Compra de una pieza con el botón real del taller.
  await page.evaluate(()=>{G.mode='motoTaller';});await frame();
  const purchase=await page.evaluate(()=>{const d=Motos.data(),own=d.own[d.cur];return {money:G.save.money,level:own.up.escape||0,price:Motos.upPrice(d.cur,'escape',own.up.escape||0)};});
  await tap(580,102);
  assert.equal(await page.evaluate(()=>Motos.data().own[Motos.data().cur].up.escape),purchase.level+1);
  assert.equal(await page.evaluate(()=>G.save.money),purchase.money-purchase.price);
  // Persistencia de saldos, pieza y progreso de invitado.
  await page.evaluate(()=>{G.mode='home';Save.write();});await frame();
  const before=await page.evaluate(()=>({money:G.save.money,gems:G.save.gems,moto:G.save.moto,guia:G.save.guia,stats:G.save.stats}));
  await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.RR&&AccountCloud.ready);await page.locator('#studio').waitFor({state:'hidden'});await frame();
  const after=await page.evaluate(()=>({money:G.save.money,gems:G.save.gems,moto:G.save.moto,guia:G.save.guia,stats:G.save.stats}));
  assert.deepEqual(after,before);
  // En vertical se ve el aviso y no avanza el reloj de juego.
  await page.setViewportSize({width:390,height:844});await frame();await shot('vertical');
  assert.equal(await page.evaluate(()=>DEVICE.portrait()),true);
  const clock=await page.evaluate(()=>G.clock);await page.waitForTimeout(150);assert.equal(await page.evaluate(()=>G.clock),clock);
  assert.deepEqual(errors,[]);
});
