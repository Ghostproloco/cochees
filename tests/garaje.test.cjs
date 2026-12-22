// v2.0 · TU GARAJE y MOMENTAZOS: tocar una moto aparcada, comprar con persiana, carnet, un aviso por carrera y mejoras que se ven.
const test=require('node:test'),assert=require('node:assert/strict'),{abrir,limpia}=require('./navegador.cjs');
test('garaje: tocas una moto aparcada y es la que llevas; arrastrar no cambia nada; las puertas llevan a su sitio',{timeout:60000},async()=>{
  const g=await abrir({partida:'llena',w:640,h:360,lang:'es'}),p=g.p;
  try{await limpia(p);await p.evaluate(()=>{G.mode='garaje'});await p.waitForTimeout(500);const antes=await p.evaluate(()=>({c:G.save.moto.cur,L:G.Garaje.orden(G.save.moto),n:Object.keys(G.save.moto.own).length,m:G.save.money}));
    await p.mouse.move(500,215);await p.mouse.down();await p.mouse.move(300,215,{steps:6});await p.mouse.up();await p.waitForTimeout(700);assert.equal(await p.evaluate(()=>G.save.moto.cur),antes.c);assert.ok(await p.evaluate(()=>G.Garaje.ui.off)>150);
    await p.evaluate(()=>{G.Garaje.ui.off=0;G.Garaje.ui.v=0});await p.waitForTimeout(100);await p.mouse.click(62+104*3,215);await p.waitForTimeout(150);const d=await p.evaluate(()=>({c:G.save.moto.cur,n:Object.keys(G.save.moto.own).length,m:G.save.money,modo:G.mode}));
    assert.equal(d.c,antes.L[3]);assert.deepEqual([d.n,d.m,d.modo],[antes.n,antes.m,'garaje']);
    for(const [x,y,m] of [[80,333,'motos'],[240,333,'motoTaller'],[400,333,'ropero'],[560,333,'motoCarnet'],[380,110,'motoGarage'],[550,130,'pena']]){await p.evaluate(()=>{G.mode='garaje'});await p.waitForTimeout(120);await p.mouse.click(x,y);await p.waitForTimeout(120);assert.equal(await p.evaluate(()=>G.mode),m);}
    assert.deepEqual(g.errores,[]);
  }finally{await g.cerrar();}
});
test('momentazo: comprar una moto sube la persiana una vez, cobra una vez, se salta con un toque y no deja a nadie atrapado',{timeout:60000},async()=>{
  const g=await abrir({partida:'media',w:640,h:360,lang:'es'}),p=g.p;
  try{await limpia(p);await p.evaluate(()=>{G.save.money=9000;Motos.view('gpr')});await p.waitForTimeout(300);await p.mouse.click(205,270);await p.waitForTimeout(250);
    let d=await p.evaluate(()=>({m:G.mode,own:!!G.save.moto.own.gpr,cur:G.save.moto.cur,e:G.save.money}));assert.deepEqual([d.m,d.own,d.cur],['momentazo',true,'gpr']);assert.ok(d.e>=1800&&d.e<=2300,'cobra una vez (y como mucho paga el objetivo de la guía)');
    await p.mouse.click(320,180);await p.waitForTimeout(200);await p.mouse.click(110,326);await p.waitForTimeout(300);assert.equal(await p.evaluate(()=>G.mode),'tarjeta');await p.mouse.click(470,264);await p.waitForTimeout(200);assert.equal(await p.evaluate(()=>G.mode),'momentazo');
    await p.mouse.click(320,326);await p.waitForTimeout(200);assert.equal(await p.evaluate(()=>G.mode),'garaje');assert.ok(await p.evaluate(()=>G.save.money)>=d.e,'no se vuelve a cobrar');
    const c=await p.evaluate(async()=>{let v=0;G.Momento.abre({k:'carnet',l:1,sal:()=>{v++;G.mode='motos'}});return v});assert.equal(c,0);await p.waitForTimeout(2800);await p.mouse.click(528,326);await p.waitForTimeout(150);assert.equal(await p.evaluate(()=>G.mode),'motos');
    await p.evaluate(()=>{G.mode='momentazo'});await p.waitForTimeout(150);assert.equal(await p.evaluate(()=>G.mode),'home');assert.deepEqual(g.errores,[]);
  }finally{await g.cerrar();}
});
test('un aviso por carrera: el resto espera al resultado; fuera de la carrera salen como siempre',{timeout:60000},async()=>{
  const g=await abrir({partida:'media',w:640,h:360,lang:'es'}),p=g.p;
  try{await limpia(p);const o=await p.evaluate(()=>{const r={};G.toast=(t,col)=>{G.toastMsg={t,col,at:G.clock}};G.toastMsg=null;G.logro('uno','#fff');r.fuera=G.toastMsg&&G.toastMsg.t;Motos.start('arr',{rival:0,vs:0});const s=G.Moto.state;G.toastMsg=null;s.goAt=0;s.t=3;G.logro('A','#fff');r.a=G.toastMsg&&G.toastMsg.t;G.toastMsg=null;G.logro('B','#fff');G.logro('C','#fff');r.b=G.toastMsg;r.n=s.avisos.filter(q=>!q.v).map(q=>q.t);return r});
    assert.deepEqual(o,{fuera:'uno',a:'A',b:null,n:['B','C']});assert.deepEqual(g.errores,[]);
  }finally{await g.cerrar();}
});
test('las mejoras se ven en las 32 motos y no cambian la partida',{timeout:60000},async()=>{
  const g=await abrir({partida:'llena',w:640,h:360,lang:'es'}),p=g.p;
  try{await limpia(p);await p.waitForTimeout(1500);const o=await p.evaluate(async()=>{const K=Object.keys(Motos.UPS),antes=JSON.stringify(G.save.moto.own),mal=[];const cv=document.createElement('canvas');cv.width=260;cv.height=200;const c=cv.getContext('2d',{willReadFrequently:true});
      const foto=(id,up)=>{c.clearRect(0,0,260,200);G.Moto.drawBike(c,Motos.MOTOS[id].imgs[0],60,180,0,.35,{noRider:true,up,st:{}});const d=c.getImageData(0,0,260,200).data;let h=0;for(let i=0;i<d.length;i+=4)h=(h*31+d[i]+d[i+1]*3+d[i+2]*7+d[i+3])|0;return h};
      for(const id of Motos.IDS)foto(id,{});await new Promise(r=>setTimeout(r,2500));
      for(const id of Motos.IDS){const b=foto(id,{});for(const k of K){if(k==='escape')continue;if(foto(id,{[k]:1})===b)mal.push(id+':'+k);}}return{mal,igual:antes===JSON.stringify(G.save.moto.own)}});
    assert.deepEqual(o,{mal:[],igual:true});assert.deepEqual(g.errores,[]);
  }finally{await g.cerrar();}
});
