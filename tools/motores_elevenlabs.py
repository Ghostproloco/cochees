"""Prepara las generaciones propias para el juego (no una biblioteca de efectos).
Uso: python tools/motores_elevenlabs.py <carpeta con recuperadas.json y los WAV>
Requiere numpy y ffmpeg. Nunca llama a ElevenLabs ni consume créditos.
"""
import hashlib,json,pathlib,subprocess,sys,wave
import numpy as np
ROOT=pathlib.Path(__file__).resolve().parents[1]
OUT=ROOT/'assets/sonidos/motos/motores'
# Elección entre cuatro variantes: estabilidad de nivel/tono y margen de pico.
SELECT={'s2_lo':(1,85),'s2_mid':(2,150),'s2_hi':(4,240),
        'm2_lo':(1,95),'m2_mid':(4,165),'m2_hi':(1,280),
        'mono_lo':(4,90),'mono_mid':(1,140),'mono_hi':(1,220),
        'twin_lo':(1,100),'twin_mid':(4,180),'twin_hi':(4,300)}
def sha(b):return hashlib.sha256(b).hexdigest()
def dominant(a):
 f=np.fft.rfftfreq(len(a),1/24000);s=abs(np.fft.rfft(a*np.hanning(len(a))));ix=np.where((f>40)&(f<500))[0];return float(f[ix[np.argmax(s[ix])]])
def main():
 folder=pathlib.Path(sys.argv[1]);records=json.loads((folder/'recuperadas.json').read_text());manifest={'provider':'ElevenLabs Sound Effects v3','generatedAt':'2026-12-18','planObserved':'Starter','sharing':'disabled','creditsUsed':636,'terms':'https://elevenlabs.io/creative-terms','license':'Contenido generado por la cuenta propietaria para incorporar al juego; no CC0 ni biblioteca de muestras independiente. Uso comercial según el plan y los términos de ElevenLabs.','loops':{}}
 for key,(variant,target) in SELECT.items():
  row=next(v for v in records if v['key']==key and v['variant']==variant);source=pathlib.Path(row['path']);original=source.read_bytes()
  a=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(source),'-ac','1','-ar','24000','-f','f32le','-']),'<f4').copy()
  # Zona sostenida central, sin los bordes de la generación; conserva el rango float para no recortar picos >1.
  a=a[24000:72000].astype(np.float64);a-=a.mean();f=dominant(a);rate=float(np.clip(target/f,.6,1.65))
  a=np.interp(np.arange(0,len(a)-1,rate),np.arange(len(a)),a)
  sp=np.fft.rfft(a);hz=np.fft.rfftfreq(len(a),1/24000);sp[hz<20]=0;a=np.fft.irfft(sp,n=len(a))
  n=1200;fade=np.linspace(0,1,n);a[:n]=a[-n:]*(1-fade)+a[:n]*fade;a=a[:-n];a-=a.mean()
  a*=min(.18/max(1e-10,np.sqrt(np.mean(a*a))),.82/max(1e-10,np.abs(a).max()))
  name='el_'+key;dst=OUT/(name+'.wav');pcm=(a*32767).astype('<i2')
  with wave.open(str(dst),'wb') as w:w.setparams((1,2,24000,0,'NONE','not compressed'));w.writeframes(pcm.tobytes())
  reference=round(f*rate,2)
  manifest['loops'][name]={'family':key.split('_')[0],'regime':key.split('_')[1],'variant':variant,'prompt':row['prompt'],'sourceSha256':sha(original),'sourceSeconds':[1,3],'playbackResample':round(rate,6),'referenceHz':reference,'referenceType':'componente espectral de la fuente afinada por resampling; no medida física de RPM','loopSeconds':round(len(a)/24000,6),'crossfadeMs':50,'sampleRate':24000,'channels':1,'rms':round(float(np.sqrt(np.mean(a*a))),4),'peak':round(float(abs(a).max()),4),'sha256':sha(dst.read_bytes())}
  print(name,reference,round(len(a)/24000,2),manifest['loops'][name]['rms'])
 (OUT/'elevenlabs.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
 print('Total WAV',sum((OUT/(k+'.wav')).stat().st_size for k in manifest['loops']))
if __name__=='__main__':main()
