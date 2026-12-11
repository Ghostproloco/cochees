# Efectos sueltos con ElevenLabs para la v0.14 (choque, roce, claxon, público, persiana, diálogo...).
# La clave NO va aquí: el proxy del entorno añade la cabecera xi-api-key (se pone "dummy").
# Uso: python3 -I tools/sonidos_extra.py <carpeta de trabajo>   → luego tools/sonidos_extra.py lo deja en assets/snd/fx_*.mp3
import json, subprocess, sys, os
W = sys.argv[1]; os.makedirs(W, exist_ok=True)
FX = {
 'choque': ('Hard car crash, metal crunch and glass shatter, short impact, no voices, no music', 1.5),
 'roce': ('Fast car passing very close at high speed, sharp whoosh doppler, no voices, no music', 1.2),
 'claxon': ('Angry car horn honk, two short blasts, no voices, no music', 1.0),
 'publico': ('Street racing crowd cheering and whistling after a win, short, no music', 3.0),
 'persiana': ('Metal garage roller door opening, rattling, short, no voices, no music', 2.0),
 'turbo': ('Turbocharger spooling up whistle then blow off valve hiss, no voices, no music', 1.6),
 'nitro': ('Nitrous oxide purge and nitro injection whoosh with a deep roar, short, no voices, no music', 1.6),
 'frenazo': ('Car tires screeching under hard braking on asphalt, short, no voices, no music', 1.4),
 'lluvia': ('Steady rain on a city street at night, ambience loop, no thunder, no voices, no music', 4.0),
 'monedas': ('Video game reward coins and gem collect chime, bright, short, no voices', 1.0),
 # v0.17
 'claxon2': ('Loud deep truck air horn, one long blast, no voices, no music', 1.4),
 'claxon3': ('Small sports car horn, two quick cheerful beeps, no voices, no music', 0.8),
 'claxon4': ('Classic old car horn ahooga, single honk, no voices, no music', 1.0),
 'bov': ('Turbo blow off valve release, sharp pssh hiss and flutter chatter, single, no voices, no music', 0.8),
 'petardeo': ('Car exhaust backfire, three loud pops and crackles, no voices, no music', 1.0),
 'arranque': ('Sports car engine starter crank then engine fires up and revs once, no voices, no music', 2.5),
 'sirena': ('Police car siren wailing, continuous loop, no voices, no music', 4.0),
 'flash': ('Speed camera shutter click with electronic flash charge whine, short, no voices', 0.6),
 'cambio': ('Mechanical gear shifter lever clunk into gear, short metallic, no voices, no music', 0.5),
 'derrape': ('Car tires drifting and squealing on asphalt, sustained, no voices, no music', 2.0),
 # v0.19
 'claxon_tren': ('Loud freight train air horn, two blasts, no voices, no music', 1.6),
 'claxon_barco': ('Deep ship foghorn, one long low blast, no voices, no music', 1.8),
 'claxon_bici': ('Bicycle bell ring ring, bright, no voices, no music', 0.8),
 'claxon_fanfarria': ('Custom musical car horn playing a quick original five note fanfare, brassy, no voices', 1.6),
 'claxon_pato': ('Funny rubber duck squeak horn, two squeaks, no voices, no music', 0.8),
 'cofre': ('Treasure chest opening in a video game, wooden creak then magical sparkle reward chime, no voices', 1.6),
 'nivel': ('Video game level up jingle, short triumphant synth arpeggio, no voices', 1.4),
 'trueno': ('Distant rolling thunder over a city at night, no voices, no music', 3.0),
 'golpe': ('Light car fender bender, plastic bumper crunch and small dent, no voices, no music', 0.8),
 'viento': ('Strong wind rushing past a fast moving car window, loopable, no voices, no music', 3.0),
}
for k, (t, d) in FX.items():
    out = os.path.join(W, k + '.mp3')
    if os.path.exists(out) and os.path.getsize(out) > 5000: continue
    body = json.dumps({'text': t, 'duration_seconds': d, 'prompt_influence': 0.7})
    code = subprocess.run(['curl', '-s', '-o', out, '-w', '%{http_code}', '-X', 'POST', 'https://api.elevenlabs.io/v1/sound-generation', '-H', 'xi-api-key: dummy', '-H', 'Content-Type: application/json', '-d', body], capture_output=True, text=True, timeout=120).stdout
    print(k, code, os.path.getsize(out), flush=True)
