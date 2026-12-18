"""Reproduce los bucles CC0 de v1.14. Requiere Python/numpy y ffmpeg.
Uso: python tools/motores_reales.py /tmp/zona-audio
Las fuentes públicas y sus hashes figuran en motores/fuentes.json.
"""
import hashlib,json,pathlib,subprocess,sys,wave
import numpy as np
ROOT=pathlib.Path(__file__).resolve().parents[1]
OUT=ROOT/'assets/sonidos/motos/motores'
SOURCES={
 'runner':('https://cdn.freesound.org/previews/140/140384_581937-hq.mp3','https://freesound.org/people/lovretta/sounds/140384/','lovretta'),
 'moped':('https://lasonotheque.org/UPLOAD/mp3/0603.mp3','https://lasonotheque.org/acceleration-moto-75-cm3-s0603.html','Joseph SARDIN'),
 'mono':('https://cdn.freesound.org/previews/331/331895_3385957-hq.mp3','https://freesound.org/people/Sulainar/sounds/331895/','Sulainar'),
 'twin':('https://lasonotheque.org/UPLOAD/mp3/0884.mp3','https://lasonotheque.org/depart-moto-s0884.html','Joseph SARDIN'),
}
CUTS={'s2_lo':('runner',6,1.8),'s2_hi':('runner',47,1.8),
      'm2_lo':('moped',.35,1.2),'m2_hi':('moped',3.65,1.2),
      'mono_lo':('mono',.4,1.8),'mono_hi':('mono',10,1.8),
      'twin_lo':('twin',14,1.8),'twin_hi':('twin',32.3,1.8)}
def sha(b):return hashlib.sha256(b).hexdigest()
def main():
 folder=pathlib.Path(sys.argv[1]);OUT.mkdir(exist_ok=True)
 manifest={'license':'CC0-1.0','licenseUrl':'https://creativecommons.org/publicdomain/zero/1.0/','sources':{},'loops':{}}
 for key,(url,page,author) in SOURCES.items():
  b=(folder/(key+'.mp3')).read_bytes()
  manifest['sources'][key]={'download':url,'page':page,'author':author,'sha256':sha(b)}
  raw=subprocess.check_output(['ffmpeg','-v','error','-i',str(folder/(key+'.mp3')),'-ac','1','-ar','24000','-f','f32le','-'])
  x=np.frombuffer(raw,'<f4').copy()
  # Retira DC/rumor subsónico. El filtrado no modifica el tempo.
  freq=np.fft.rfftfreq(len(x),1/24000);sp=np.fft.rfft(x);sp[freq<35]=0;x=np.fft.irfft(sp,n=len(x))
  for name,(source,start,seconds) in CUTS.items():
   if source!=key:continue
   seg=x[int(start*24000):int((start+seconds)*24000)].copy();fade=1200
   # Solapa los últimos 50 ms sobre los primeros: unión continua, sin hueco de silencio.
   w=np.linspace(0,1,fade);seg[:fade]=seg[-fade:]*(1-w)+seg[:fade]*w;seg=seg[:-fade]
   seg-=seg.mean();seg*=min(.20/max(1e-8,np.sqrt(np.mean(seg*seg))),.85/max(1e-8,np.abs(seg).max()))
   dst=OUT/(name+'.wav')
   with wave.open(str(dst),'wb') as f:f.setparams((1,2,24000,0,'NONE','not compressed'));f.writeframes((seg*32767).astype('<i2').tobytes())
   manifest['loops'][name]={'source':key,'start':start,'seconds':seconds,'crossfadeMs':50,'sha256':sha(dst.read_bytes()),'rms':round(float(np.sqrt(np.mean(seg*seg))),4)}
 (OUT/'fuentes.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
 print('8 bucles PCM mono 24 kHz:',sum(p.stat().st_size for p in OUT.glob('*.wav')),'bytes')
if __name__=='__main__':main()
