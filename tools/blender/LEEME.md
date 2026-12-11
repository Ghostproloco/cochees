# Escenas 3D con Blender

Blender se usa como módulo de Python (`bpy` de PyPI, necesita Python 3.11):

```
uv venv -p python3.11 blendenv && VIRTUAL_ENV=blendenv uv pip install bpy
cd tools/blender
../../blendenv/bin/python taller.py out/taller.png       # garaje (assets/ui/taller3d.jpg)
../../blendenv/bin/python dyno.py out/dyno.png           # sala del banco (assets/ui/dyno.jpg)
../../blendenv/bin/python piezas.py todas out/piezas     # piezas del motor (assets/parts/*.png)
../../blendenv/bin/python pista.py out                   # pista de noche (assets/scenes/pista_far.png y pista_mid.png)
```

Se renderiza con Cycles en la CPU. Después las imágenes se reducen y se vuelven a ampliar sin suavizado, para que se vean pixeladas como el resto del juego (lo hace un script pequeño; está en las NOTAS de la v0.12).
