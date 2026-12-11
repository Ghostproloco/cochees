# Recorta petardazos sueltos de los sonidos generados con ElevenLabs.
# Uso: python3 -I tools/cortar_sonidos.py <carpeta_mp3> <carpeta_salida> [archivos sin .mp3...]
# v0.13: refuerza graves (+6 dB bajo 160 Hz) y satura un poco para que peguen más fuerte.
import numpy as np, subprocess, sys, os, json
D = sys.argv[1]; O = sys.argv[2]; SR = 44100
def load(f):
    raw = subprocess.run(['ffmpeg','-v','error','-i',os.path.join(D,f+'.mp3'),'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()
def onsets(a):
    fr = int(SR*0.005); n = len(a)//fr; e = np.sqrt((a[:n*fr].reshape(n,fr)**2).mean(1)) + 1e-6
    pk = e.max(); out = []; last = -99
    if e[:6].max() > pk * 0.3: out.append(0); last = 0
    for i in range(4, n):
        if e[i] > pk*0.22 and e[i] > 2.5*e[i-4:i].mean() and i - last > 16:
            out.append(i*fr); last = i
    return out
slices = []
def graves(seg):
    # filtro paso bajo de un polo -> se suma la parte grave (realce) y se satura suave
    a = np.exp(-2*np.pi*160/SR); lo = np.zeros_like(seg); y = 0.0
    for i, v in enumerate(seg): y = (1-a)*v + a*y; lo[i] = y
    out = seg + lo*1.0
    return np.tanh(out*1.6) / np.tanh(1.6)
FILES = sys.argv[3:] or ['test','pop2','pop3','pop4','pop5','pop6','pop7','crackle2']
for f in FILES:
    a = load(f); on = onsets(a)
    for j, s in enumerate(on):
        s0 = max(0, s - int(SR*0.004)); end = on[j+1] - int(SR*0.004) if j+1 < len(on) else len(a)
        end = min(end, s0 + int(SR*0.42)); seg = a[s0:end].copy()
        if len(seg) < SR*0.06: continue
        pk = np.abs(seg).max()
        if pk < 0.12: continue
        fo = min(len(seg)//3, int(SR*0.08)); seg[-fo:] *= np.linspace(1,0,fo)
        seg[:40] *= np.linspace(0,1,40)
        seg = graves(seg / pk); seg = seg / np.abs(seg).max() * 0.97
        early = np.sqrt((seg[:int(SR*0.03)]**2).mean()); body = np.sqrt((seg**2).mean())
        slices.append((f, j, len(seg)/SR, round(float(early),3), seg))
print(len(slices))
for f,j,d,e,_ in slices: print(f,j,round(d,2),e)
# guarda los mejores (golpe fuerte al principio)
best = sorted(slices, key=lambda t: -t[3])[:16]
names = []
for i,(f,j,d,e,seg) in enumerate(best):
    nm = 'pop%02d' % i; names.append(nm)
    p = subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','96k',os.path.join(O,nm+'.mp3')], input=seg.astype(np.float32).tobytes())
json.dump(names, open(os.path.join(O,'pops.json'),'w'))
