const {test}=require('node:test');
const assert=require('node:assert/strict');
const Timing=require('../js/timing.js');

test('una carrera de 60 s conserva el tiempo entre 10 y 120 FPS',()=>{
  for(const fps of [10,15,20,30,60,90,120]) {
    const timer=Timing.create(); let elapsed=0,steps=0;
    for(let i=0;i<60*fps;i++) timer.advance(1000/fps,dt=>{elapsed+=dt;steps++;});
    assert.equal(steps,3600,`${fps} FPS`);
    assert.ok(Math.abs(elapsed-60)<1e-8,`${fps} FPS: ${elapsed}`);
  }
});
test('al cambiar de app o tras un bloqueo no recupera tiempo ni pasos pendientes',()=>{
  const timer=Timing.create();let elapsed=0;
  timer.advance(8,dt=>{elapsed+=dt;});timer.reset();
  timer.advance(9,dt=>{elapsed+=dt;});assert.equal(elapsed,0);
  for(const ms of [3000,NaN,Infinity,-10]) assert.equal(timer.advance(ms,()=>assert.fail()),0);
  timer.advance(1000/60,dt=>{elapsed+=dt;});assert.equal(elapsed,1/60);
});
test('una transición durante una caída de FPS no actualiza la pantalla anterior',()=>{
  const timer=Timing.create();let calls=0;
  assert.equal(timer.advance(200,()=>{calls++;return false;}),1);
  assert.equal(calls,1);
  assert.equal(timer.advance(0,()=>assert.fail()),0);
});
