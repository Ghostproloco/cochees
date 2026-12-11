# Convierte las grabaciones en bucles sin corte (fundido del final sobre el principio), 22 kHz mono, 48 kbps.
# Uso: python3 -I bucles.py ../../assets/snd   (desde la carpeta con los mp3 de generar.py)
import sys, subprocess, numpy as np, glob, os
out = sys.argv[1]; SR = 22050
for f in sorted(glob.glob('*_lo.mp3') + glob.glob('*_hi.mp3')):
    raw = subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout
    a = np.frombuffer(raw, dtype=np.int16).astype(np.float64) / 32768
    a = a[int(0.05*SR):len(a)-int(0.05*SR)]
    a -= a.mean()
    X = int(0.25*SR)  # fundido del final sobre el principio
    head, tail = a[:X], a[-X:]
    w = np.linspace(0, 1, X)
    loop = np.concatenate([tail*(1-w) + head*w, a[X:-X]])
    loop *= 0.25 / np.sqrt(np.mean(loop**2))
    loop = np.clip(loop, -0.98, 0.98)
    pcm = (loop*32767).astype(np.int16).tobytes()
    dst = os.path.join(out, 'motor_' + f.replace('.mp3','') + '.mp3')
    subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-b:a','48k',dst], input=pcm, check=True)
    print(dst, os.path.getsize(dst))
