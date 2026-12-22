// v2.0 · TEMPORADAS: cambian solas por fecha, entregan lo no recogido, lo ya cobrado trae su premio nuevo y nada quita lo que era tuyo.
const test=require('node:test'),assert=require('node:assert/strict'),{taller}=require('./pilotos.cjs');
test('30 casillas por fila, 12 o más se lucen, ORO sin dinero, y todo existe en el ropero',{timeout:60000},async()=>{
  const T=await taller({partida:'media'});
  try{const o=await T.p.evaluate(()=>{const X=G.Temp,ok=new Set(G.Ropero.tienda().concat(G.Ropero.ZITEMS).map(i=>i.id)),R=G.RArte,TB={fin:R.PINTA,cd:R.CASCO,chupa:R.CHUPA,lla:R.LLANTA,luz:R.LUZ,humo:R.HUMO,estela:R.ESTELA,gesto:R.GESTO};
      return {t:X.TEMP.map(t=>({n:t.g.length-1,o:t.o.length-1,luce:t.g.filter(r=>r&&r.i).length,oro:t.o.some(r=>r&&r.m),gordos:[10,20,30].every(l=>t.g[l].i&&t.o[l].i),faltan:t.g.concat(t.o).flatMap(r=>r&&r.i||[]).filter(i=>!ok.has(i)),dup:t.g.concat(t.o).flatMap(r=>r&&r.i||[])})),nuevas:G.Ropero.ZITEMS.filter(i=>i.t).length,sin:G.Ropero.ZITEMS.filter(i=>i.t&&!TB[i.s][i.v]).map(i=>i.id),h:X.need(30)};});
    for(const t of o.t){assert.deepEqual([t.n,t.o,t.oro,t.gordos],[30,30,false,true]);assert.ok(t.luce>=12);assert.deepEqual(t.faltan,[]);assert.equal(new Set(t.dup).size,t.dup.length);}
    assert.equal(o.nuevas,60);assert.deepEqual(o.sin,[]);assert.ok(o.h>38000&&o.h<42000);assert.deepEqual(T.errores,[]);
  }finally{await T.cerrar();}
});
test('la fecha manda: 49 días, se turnan 4 y lo no recogido se entrega',{timeout:60000},async()=>{
  const T=await taller({partida:'nueva'});
  try{const o=await T.p.evaluate(()=>{const X=G.Temp,r={},D=n=>new Date(2026,11,21+n,12).getTime();r.idx=[0,48,49,97,98,196].map(n=>X.idx(D(n)));r.q=[X.quedan(D(0)),X.quedan(D(48)),X.quedan(D(49))];r.vuelve=X.de(4)===X.de(0);
      const d=G.save.moto;delete d.temp;G.save.pase={xp:0,got:{}};const now=Date.now;let off=D(3);Date.now=()=>off;const RD=Date;Save.clockOK=()=>true;
      const t=X.st();r.k0=t.k;t.x=X.need(12);X.coge('g',1);const g0=G.save.gems;const esp=Date.now;
      window.Date=class extends RD{constructor(...a){super(...(a.length?a:[off]));}static now(){return off;}};off=D(60);const u=X.st();r.k1=u.k;r.av=u.av;r.x=u.x;r.chupa=G.Ropero.tengo('z:chupa:neon_a');r.oro=G.Ropero.tengo('z:chupa:neon_b');r.gem=G.save.gems>g0;off=D(20);r.atras=X.st().k;window.Date=RD;Date.now=now;return r;});
    assert.deepEqual(o.idx,[0,0,1,1,2,4]);assert.deepEqual(o.q,[49,1,49]);assert.ok(o.vuelve);assert.deepEqual([o.k0,o.k1,o.x,o.atras],[0,1,0,1]);assert.equal(o.av.n,11);assert.ok(o.chupa&&!o.oro&&o.gem);assert.deepEqual(T.errores,[]);
  }finally{await T.cerrar();}
});
test('pase antiguo: no se pierde nivel, ORO sigue y lo ya cobrado trae su premio nuevo una sola vez',{timeout:60000},async()=>{
  const T=await taller({partida:'media'});
  try{const o=await T.p.evaluate(()=>{const X=G.Temp,d=G.save.moto,r={};delete d.temp;for(const k in d.rop.t)if(/_(a|b)$/.test(k))delete d.rop.t[k];G.save.pase={xp:250*11+30,got:{1:1,5:1,10:1},got2:{10:1},oro:1};const m=[G.save.money,G.save.gems];
      X.st();r.l=X.lvl();r.t=['z:humo:neon_a','z:chupa:neon_a','z:cd:neon_a','z:chupa:neon_b'].map(G.Ropero.tengo);r.m=G.save.money===m[0];r.pend=X.pend();r.siempre=d.temp.siempre;const c=X.coge('g',10);r.doble=c;Motos.sanitize(G.save);Motos.sanitize(G.save);r.igual=X.lvl()===r.l&&X.pend()===r.pend;
      d.temp={k:'x',x:-5,g:{99:1,2:1},o:[],oro:0,mal:1};Motos.sanitize(G.save);r.san=JSON.stringify(d.temp);const a=G.save.gems;d.temp={k:X.idx(),x:0,g:{},o:{}};G.save.gems=50;r.no=X.compraOro();G.save.gems=130;r.si=X.compraOro();r.q=G.save.gems;return r;});
    assert.equal(o.l,11);assert.deepEqual(o.t,[true,true,true,true]);assert.ok(o.m);assert.equal(o.pend,8+10);assert.equal(o.siempre,1);assert.equal(o.doble,null);assert.ok(o.igual);assert.equal(o.san,'{"k":0,"x":0,"g":{"2":1},"o":{}}');assert.deepEqual([o.no,o.si,o.q],[false,true,10]);assert.deepEqual(T.errores,[]);
  }finally{await T.cerrar();}
});
