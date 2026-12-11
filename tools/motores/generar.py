# Genera con ElevenLabs dos bucles de motor por tipo (vueltas bajas y altas).
# La clave NO va aquí: el proxy del entorno añade la cabecera xi-api-key (se pone "dummy").
import json, subprocess, sys, os
E = {
 'i4':'turbocharged inline-4 sport compact car engine, raspy, turbo whistle',
 'i4hi':'high-revving naturally aspirated 4-cylinder VTEC style engine, screaming intake',
 'i5':'turbocharged inline-5 rally car engine, warbling off-beat growl',
 'i6':'smooth inline-6 twin turbo engine, silky metallic howl',
 'v6':'V6 sports car engine, hoarse growl',
 'v8':'big block V8 muscle car engine, deep rumbling burble',
 'v8sc':'supercharged V8 engine with loud supercharger whine, deep rumble',
 'flat4':'boxer flat-4 turbo rally engine, uneven lumpy rumble',
 'flat6':'flat-6 boxer sports car engine, metallic wail',
 'rotary':'rotary wankel engine race car, buzzing brap brap',
 'v10':'V10 supercar engine, high pitched shrieking',
 'v12':'V12 supercar engine, smooth operatic scream',
 'w16':'quad-turbo W16 hypercar engine, enormous deep whooshing roar with turbo hiss',
 'ev':'electric hypercar motor, futuristic rising electric whine, no combustion',
}
R = {'lo':'held steady at a constant 2500 rpm under load','hi':'held steady at a constant 6500 rpm at full throttle'}
for k,d in E.items():
  RR = {'lo':'at low speed, soft steady electric hum','hi':'at very high speed, loud high-pitched steady electric whine'} if k=='ev' else R
  for r,rd in RR.items():
    out=f'{k}_{r}.mp3'
    if os.path.exists(out) and os.path.getsize(out)>10000: continue
    body=json.dumps({'text':(f'Recording of an {d}, {rd}, constant pitch, no voices, no music, seamless loop' if k=='ev' else f'Close exhaust recording of a {d}, {rd} on a dyno, constant pitch, no gear changes, no revving up or down, no voices, no music, seamless loop'),'duration_seconds':3,'prompt_influence':0.75,'loop':True})
    code=subprocess.run(['curl','-s','-o',out,'-w','%{http_code}','-X','POST','https://api.elevenlabs.io/v1/sound-generation','-H','xi-api-key: dummy','-H','Content-Type: application/json','-d',body],capture_output=True,text=True,timeout=120).stdout
    print(out,code,os.path.getsize(out),flush=True)
