# Escenas 3D con Blender

Blender se usa como módulo de Python (`bpy` de PyPI, necesita Python 3.11):

```
uv venv -p python3.11 blendenv && VIRTUAL_ENV=blendenv uv pip install bpy
cd tools/blender
../../blendenv/bin/python taller.py out/taller.png       # garaje (assets/ui/taller3d.jpg)
../../blendenv/bin/python dyno.py out/dyno.png           # sala del banco (assets/ui/dyno.jpg)
../../blendenv/bin/python piezas.py todas out/piezas     # piezas del motor (assets/parts/*.png)
../../blendenv/bin/python pista.py out                   # pista de noche (assets/scenes/pista_far.png y pista_mid.png)
../../blendenv/bin/python mapas.py ciudad todo out/mapas  # también puerto, desierto, montana, costa, autopista y barro (cielo, lejos o medio por separado)
../../blendenv/bin/python camino.py tierra out/camino     # suelo de los caminos de tierra (y «barro»): se reduce a la mitad y va a assets/scenes/<tipo>.jpg
../../blendenv/bin/python accesorios.py llantas out/acc   # y alerones, escapes (se puede añadir un id para hacer solo uno)
../../blendenv/bin/python menu.py out/menu3d.png         # fondo del menú principal
../../blendenv/bin/python mapa_historia.py out/mapa_historia.png  # mapa de la historia (+ out/mapa_historia.json con la posición de cada lugar)
../../blendenv/bin/python fuego.py out/fx                # llamarada del petardazo y nitro como volumen (2 pasadas por fotograma)
cd ../.. && python3 -I tools/blender/procesar.py tools/blender/out   # pasa todo al juego y escribe js/accmeta.js
python3 -I tools/blender/fx_unir.py tools/blender/out/fx            # hojas assets/fx/llama.png y nitro.png y js/fxmeta.js
```

Se renderiza con Cycles en la CPU. Después las imágenes se reducen y se vuelven a ampliar sin suavizado, para que se vean pixeladas como el resto del juego (lo hace un script pequeño; está en las NOTAS de la v0.12).
