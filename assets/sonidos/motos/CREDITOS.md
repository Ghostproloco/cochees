# Sonidos de las motos añadidos en v0.75

Todos con licencia **CC0** (dominio público): se pueden usar en el juego y venderlo sin pedir permiso ni citar. Se citan por cortesía.
Descargados de opengameart.org el 14-12-2026, convertidos a MP3 mono y recortados.

| archivo | de dónde sale | autor | licencia |
|---|---|---|---|
| perro.mp3 | https://opengameart.org/content/dog-barking-mono | HaelDB | CC0 (el autor también ofrece OGA-BY) |
| palomas.mp3 | https://opengameart.org/content/large-wings-flap | AntumDeluge | CC0 |
| splat.mp3 | https://opengameart.org/content/3-pop-sounds | wubitog | CC0 |
| agua.mp3 | https://opengameart.org/content/rain-on-window-loop | alxl | CC0 (multilicencia del autor) |
| patada.mp3 | https://opengameart.org/content/some-sounds-0 (gear03) | Ziph | CC0 |
| gripa.mp3 | https://opengameart.org/content/75-cc0-breaking-falling-hit-sfx | rubberduck | CC0 |
| bache.mp3 | https://opengameart.org/content/impact | qubodup | CC0 |
| propina.mp3 | https://opengameart.org/content/12-coin-sound-effects | StarNinjas | CC0 |
| trueno.mp3 | https://opengameart.org/content/100-cc0-sfx-2 | rubberduck | CC0 |
| boing.mp3 | https://opengameart.org/content/boings | EZduzziteh | CC0 |
| ciudad.mp3 | https://opengameart.org/content/high-traffic-road-sounds | IgnasD | CC0 |
| trombon.mp3 | hecho aquí por síntesis (numpy) | propio | propio |
| viento.mp3, carraca.mp3, spray.mp3, pegatina.mp3, intermitente.mp3 | hechos aquí por síntesis (`tools/sonidos_sinte.py`, v0.78) | propio | propio |
| raspado.mp3, chapa.mp3, bocinas.mp3 | hechos aquí por síntesis (`tools/sonidos_sinte.py`, v0.79) | propio | propio |
| ../../snd/fx_ui_tap.mp3, fx_whoosh.mp3, fx_caja.mp3 (toque de menú, cambio de pantalla, caja al pagar) | hechos aquí por síntesis (`tools/sonidos_sinte.py`, v0.79) | propio | propio |


## Motores reales v1.14

Los ocho WAV de `motores/` proceden de grabaciones **CC0 1.0**, aptas para uso comercial, adaptación y redistribución. Se usan copias públicas de escucha, sin cuenta ni servicio de audio en ejecución. Fuente, autor, URL de descarga, cortes y SHA-256 en `motores/fuentes.json`. Reproducción del procesamiento: `python tools/motores_reales.py <carpeta con runner.mp3, moped.mp3, mono.mp3, twin.mp3>`.

| Grabación | Autor | Página original | Uso |
|---|---|---|---|
| Gilera Runner SP50, 50 cc 2T | lovretta | https://freesound.org/people/lovretta/sounds/140384/ | Scooter 2T |
| Accélération moto 75 cm3 | Joseph SARDIN | https://lasonotheque.org/acceleration-moto-75-cm3-s0603.html | Marchas 2T, aproximación de familia |
| Rieju MRT 125 AC | Sulainar | https://freesound.org/people/Sulainar/sounds/331895/ | Monocilíndricas 4T; scooter 4T más filtrada |
| Ducati Granturismo, Départ moto | Joseph SARDIN | https://lasonotheque.org/depart-moto-s0884.html | Bicilíndrica deportiva, aproximación de familia |

Licencia: https://creativecommons.org/publicdomain/zero/1.0/
Procesamiento: mono 24 kHz/16 bits, retirada de DC/subgraves, solape de 50 ms, normalización limitada a pico 0,85 y RMS 0,20. Total añadido: 614.748 bytes de WAV. Son perfiles adaptados al juego; **no** grabaciones exactas de cada moto dibujada ni una colaboración con las marcas. Las motos mantienen sus nombres ficticios. Los antiguos motores `s_*.mp3`/`m_*.mp3` de v0.63 ya no se reproducen (no se atribuyen a CC0).


## Motores generados en ElevenLabs · v1.15

`el_s2_lo/mid/hi.wav`, `el_m2_lo/mid/hi.wav` y `el_mono_lo/mid/hi.wav`: generados expresamente con ElevenLabs Sound Effects **v3** en la cuenta de la persona propietaria, el 18/12/2026. Se comprobó visualmente el plan **Starter**. Compartir en Explore quedó desactivado. Se realizaron nueve generaciones, cuatro variantes por generación: saldo observado 9.026 → 8.549, **477 créditos**. No son grabaciones reales ni pertenecen a CC0.

Se usan como parte del juego, sujetos a los términos del proveedor: https://elevenlabs.io/creative-terms (Exhibit 4, Sound Effects). No se ofrecen como biblioteca de efectos independiente. `elevenlabs.json` recoge el prompt, variante, SHA-256 de origen/destino y procesamiento. `tools/motores_elevenlabs.py` reproduce los nueve WAV desde los originales de la cuenta (sin llamadas al proveedor ni consumo de créditos).

Procesado: zona sostenida 1–3 s; mono 24 kHz; retirada de DC/subgraves <20 Hz; ajuste moderado de tono para continuidad entre capas; solape de 50 ms; RMS máximo 0,18 y pico máximo 0,82; PCM de 16 bits. Las referencias Hz son componentes espectrales para afinar, no certificaciones de RPM. Tamaño de los nueve WAV: 911.414 bytes. La scooter 4T adapta la base monocilíndrica con otro filtro/rango. La deportiva sigue usando los bucles reales CC0 de v1.14; las tres nuevas generaciones de esa familia quedaron bloqueadas por la revisión automática del presupuesto y no se realizaron.


## Deportiva generada en ElevenLabs · v1.16

Se añaden `el_twin_lo.wav`, `el_twin_mid.wav` y `el_twin_hi.wav` con el mismo procedimiento y condiciones de incorporación al juego: ElevenLabs Sound Effects v3, cuenta propietaria en plan Starter, compartir en Explore desactivado. Tres generaciones adicionales (12 variantes); 159 créditos adicionales y **636 en total**, saldo observado **8.390**. La autorización ampliada resuelve el bloqueo de v1.15. Los 12 WAV seleccionados ocupan 1,220,184 bytes y sus orígenes, prompts y hashes están en `elevenlabs.json`.

Las cinco familias del motor usan ahora tres capas. Los bucles CC0 de deportiva de v1.14 se conservan como material anterior, pero ya no los reproduce el perfil de deportiva. Los nuevos sonidos son generados y adaptados, no CC0 ni grabaciones del modelo real representado. Condiciones de uso: https://elevenlabs.io/creative-terms (Exhibit 4).
