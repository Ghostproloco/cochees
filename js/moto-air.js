// Giros deliberados: la masa influye, soltar frena el giro y una vuelta exige 360 grados reales.
(function(root){
 'use strict';
 const Math=root.Mates||root.Math;
 const tau=Math.PI*2;
 function step(b,ctl,dt){
  const dir=b.noHands?0:(ctl.up?1:0)-(ctl.down?1:0),sp=b.sp;
  const response=Math.max(.72,Math.min(1.2,170/sp.m))*(sp.cl.up||1);
  let torque=dir*12*response+(b.thr?.65:0);
  if(b.ai)torque=-Math.atan2(Math.sin(b.a),Math.cos(b.a))*6;
  b.w=(b.w+torque*dt)*Math.exp(-(dir?.8:2.1)*dt);
  b.w=Math.max(-7,Math.min(7,b.w));const da=b.w*dt;b.a+=da;b.rot+=da;
  return da;
 }
 const turns=rotation=>Math.floor((Math.abs(rotation)+1e-8)/tau);
 root.MotoAir={step,turns};if(typeof module!=='undefined')module.exports=root.MotoAir;
})(typeof window!=='undefined'?window:globalThis);
