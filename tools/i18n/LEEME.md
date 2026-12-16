# Idiomas de Zona Azul (v0.87)

El juego se escribe en **español de España**. Al pintar cada texto, `js/i18n.js` lo traduce con el diccionario del idioma elegido
(`js/lang/<idioma>.js`). Lo que no esté traducido sale en español: nunca rompe nada.

Idiomas: `es` (España, el original) · `es-419` (Latinoamérica) · `en` · `pt` (Brasil) · `fr` · `de` · `it`.
Se elige solo según el idioma del móvil, y se cambia en **AJUSTES › 🌐 IDIOMA**.

## Cuando añadas o cambies textos
```bash
node tools/i18n/extract.cjs --servidor ../Basketball-game/server/src/redline.js   # saca los textos (o sin --servidor)
node tools/i18n/chunk.cjs en          # trozos con lo que le falta al inglés (tools/i18n/chunks/)
# traducir cada trozo a tools/i18n/out/en/NN.json siguiendo GUIA_TRADUCCION.md
node tools/i18n/check.cjs tools/i18n/chunks/01.json tools/i18n/out/en/01.json
node tools/i18n/build.cjs             # junta en tools/i18n/en.json y genera js/lang/en.js
```
Para corregir una traducción concreta: edita `tools/i18n/<idioma>.json` y vuelve a ejecutar `build.cjs`.

`out/` y `chunks/` son temporales (no se suben a git): `build.cjs` aplica `out/` **encima** de `<idioma>.json`,
así que bórralos después de construir para que no pisen correcciones hechas a mano.

## Cómo funciona el traductor
- **Textos fijos** (`'CORRER'`): se buscan tal cual (también en MAYÚSCULAS, sin «:» final o sin « (…)» final).
- **Frases con huecos** (`'Premio ' + G.money(x)` → `Premio {0}`): se reconocen al pintarlas; lo que va en el hueco también se traduce.
  Las frases con poca letra fija (`Nv {0}`, `{0} de {1}`) solo valen si los huecos son números.
- **Trozos**: si no hay frase entera, se traduce cada trozo separado por ` · `, `: `, ` — `… y lo de delante/detrás que no son letras
  (`🔒`, `• `, `1. `).
- **La página** (cuenta, avisos): se traducen los textos y atributos del HTML, también los que cambian después.
- No se traducen: el logo `ZONA` / `AZUL`, nombres propios, marcas inventadas, matrículas ni apodos de jugadores.

## Probar que no se escapa nada
Cargar un idioma de prueba que pone `⟦…⟧` a todo lo traducido y mirar qué se pinta sin corchetes (script de pruebas de Claude:
recorre las 50 pantallas). Último resultado (v0.87): solo nombres propios, unidades y el panel de administración (solo en español).
