// v2.0 · Cámara, impacto, ZONA AZUL y resultado: se ve y se siente, pero ni la física ni el reloj se enteran.
const test=require('node:test'),assert=require('node:assert/strict'),{taller}=require('./pilotos.cjs');
const CORRE=()=>{const s=JSON.stringify(G.save),o=[];for(const q of [{moto:'zip',modo:'arr',opt:{rival:0}},{moto:'neos',modo:'arr',opt:{rival:1}},{moto:'neos',modo:'banda',opt:{banda:0}},{moto:'rodada',modo:'crono',opt:{tr:0}}])for(let k=1;k<=3;k++){G.save=JSON.parse(s);const r=PILOTO.corre(Object.assign({piloto:'bueno',semilla:k*5},q));o.push([q.modo,k,r.me,r.rv,r.t]);}return JSON.stringify(o);};
test('el espectáculo no cambia los tiempos (con y sin cámara, impactos y ZONA AZUL)',{timeout:90000},async()=>{
  const A=await taller(),B=await taller({query:'?camara=0&impacto=0&zona=0&resultado=0'});
  try{const [a,b]=await Promise.all([A.p.evaluate(CORRE),B.p.evaluate(CORRE)]);assert.equal(a,b);assert.deepEqual(A.errores.concat(B.errores),[]);}finally{await A.cerrar();await B.cerrar();}
});
test('primera ZONA AZUL segura, tope de tiempo, destellos, QUIETA y OTRA en menos de 1 s',{timeout:60000},async()=>{
  const T=await taller();
  try{
    const o=await T.p.evaluate(()=>{const R={},s=JSON.stringify(G.save);
      G.save=JSON.parse(s);G.save.tut.zona=undefined;PILOTO.corre({moto:'zip',modo:'arr',opt:{rival:0},piloto:'gas'});R.primera=G.Moto.state.za.veces;R.apuntada=G.save.tut.zona;
      PILOTO.corre({moto:'zip',modo:'arr',opt:{rival:0},piloto:'gas',hasta:5});const r=G.Moto.state;G.Zona.entra(r);let mx=0,t=0;for(let i=0;i<40;i++)G.Zona.acierto(r,'acople',1);while(G.Zona.activa(r)&&t<30){G.Zona.paso(r,1/60);t+=1/60;}R.tope=t;
      r.fogo=[];for(let i=0;i<50;i++)G.Impacto.da(r,'cambio');R.destellos=r.fogo.length;
      const c=G.Moto.cam;G.Moto.cam=()=>2;G.hielo=0;r.fogo=[];r.shake=0;G.clock+=5;G.Impacto.da(r,'zona');R.quieta=[r.fogo.length,r.shake,G.hielo];G.Moto.cam=c;
      const t0=performance.now();Motos.start('arr',Object.assign({},r.opt,{vs:0}));for(let i=0;i<2;i++){G.Moto.update(1/60);G.Moto.draw();}R.otra=performance.now()-t0;return R;});
    assert.equal(o.primera,1);assert.equal(o.apuntada,1);assert.ok(o.tope>6&&o.tope<=12.1,'dura '+o.tope);assert.ok(o.destellos<=3);assert.deepEqual(o.quieta,[0,0,0]);assert.ok(o.otra<1000,'OTRA '+o.otra);assert.deepEqual(T.errores,[]);
  }finally{await T.cerrar();}
});
