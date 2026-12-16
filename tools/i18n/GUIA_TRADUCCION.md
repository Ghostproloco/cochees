# Guía para traducir Zona Azul

**Zona Azul** es un juego 2D de móvil de arrancones (carreras de ¼ de milla), coches tuneados y ciclomotores de 49 cc.
Pasa en el barrio de una ciudad inventada (Puerto Rojo). El tono es callejero, cercano y con humor, para gente joven.
Los textos de `js/historia_datos.js` son diálogos de la historia; los de `js/motos.js` hablan de motos/scooters y la banda del barrio.

## Reglas (obligatorias)
1. **Huecos:** `{0}`, `{1}`, `{apodo}`, `{nombre}`… se copian **exactos** (se pueden mover de sitio). Ni uno de más ni de menos.
2. **No se traducen:** el nombre del juego (`Zona Azul`, `ZONA AZUL`), los nombres de personas y apodos (Nils, Toni, Rocío, Bubu, La Pecas, El Rata…),
   las marcas y modelos inventados de coches y motos (Lyon Petit GTI, Kanzaki, Ponzio, Hikari Ryu R…), los patrocinadores inventados
   (PISTÓN ROJO, KAIJU OIL…) y los nombres de sitios (Puerto Rojo, SALINAS BLANCAS…). Si una entrada es solo un nombre propio, déjala igual.
3. **Emojis, símbolos y puntuación** se mantienen: `€ ♦ ¼ › · — « » ✓ ⭐ 🔒` y los signos del principio/final. En idiomas sin `¿ ¡`, quítalos.
4. **MAYÚSCULAS** se quedan en MAYÚSCULAS (son botones y títulos).
5. **Largo:** el espacio en pantalla es pequeño. Los botones y títulos deben quedar **igual de cortos o más** que en español
   (como mucho un 20 % más largos). Usa la palabra corta habitual en juegos.
6. **Tú, no usted:** en inglés «you»; en francés «tu»; en alemán «du»; en italiano «tu»; en portugués de Brasil «você».
7. El dinero del juego es **€** y se queda así. `km/h`, `mph`, `kg`, `Nm`, `bar`, `mm`, `cc`, `XP` no cambian.
   `CV` (caballos): inglés `HP`, alemán `PS`, francés `ch`, italiano `CV`, portugués `cv`.
8. Devuelve **todas** las claves recibidas (salvo el español de Latinoamérica: ver abajo).

## Glosario
| Español | English | Português (BR) | Français | Deutsch | Italiano |
|---|---|---|---|---|---|
| arrancón / carrera de aceleración | drag race | arrancada | course de dragsters / drag | Dragrace | drag race |
| ¼ de milla / cuarto de milla | quarter mile | 1/4 de milha | quart de mile | Viertelmeile | quarto di miglio |
| zona azul (franja del cuentavueltas para cambiar) | blue zone | zona azul | zone bleue | blaue Zone | zona blu |
| salida perfecta | perfect launch | largada perfeita | départ parfait | perfekter Start | partenza perfetta |
| cambio perfecto | perfect shift | troca perfeita | passage parfait | perfekter Schaltvorgang / perfekt geschaltet | cambiata perfetta |
| marcha | gear | marcha | rapport | Gang | marcia |
| corte (de inyección) | rev limiter | corte | rupteur | Begrenzer | limitatore |
| reglajes | tuning / setup | ajustes | réglages | Abstimmung | assetto |
| piezas | parts | peças | pièces | Teile | pezzi |
| taller | workshop | oficina | atelier | Werkstatt | officina |
| garaje | garage | garagem | garage | Garage | garage |
| concesionario | dealership | concessionária | concession | Autohaus | concessionaria |
| libre (modo) | free ride | livre | balade libre | Freie Fahrt | giro libero |
| diamantes (♦) | gems | diamantes | diamants | Diamanten | diamanti |
| matrícula | license plate | placa | plaque | Kennzeichen | targa |
| caballito | wheelie | empinada / grau | wheeling | Wheelie | impennata |
| peña (tu grupo) | crew | galera | bande | Crew | combriccola |
| banda (rival) | gang | gangue | gang | Gang | banda |
| barrio | hood / neighborhood | quebrada / bairro | quartier | Viertel | quartiere |
| jefe (rival final) | boss | chefe | boss | Boss | boss |
| piloto (tú) | driver / racer | piloto | pilote | Fahrer | pilota |
| liga | league | liga | ligue | Liga | lega |
| mercado | market | mercado | marché | Markt | mercato |
| nube (guardar en la nube) | cloud | nuvem | cloud | Cloud | cloud |

## Español de Latinoamérica (`es-419`)
Partes del español de España. Cambia **solo** lo que suena de España y devuelve **solo las entradas que cambian**:
coche → auto, móvil → celular, conducir → manejar, aparcar → estacionar, vosotros/os/vuestro → ustedes/les/su,
ordenador → computadora, gafas → lentes, zumo → jugo, coger (un vehículo) → tomar/agarrar, guay/mola → genial/está buenísimo,
tío/tía (apelativo) → amigo/amiga, pasta (dinero) → plata, chaval → chico, gasolinera → estación de servicio, maletero → cajuela/baúl → usa «maletero» solo si no hay alternativa neutra (prefiere neutro: «baúl»).
Usa un español latino **neutro** (que valga en México, Argentina, Colombia…): sin voseo, sin jerga muy local.
Mantén huecos, nombres propios y mayúsculas igual que arriba.
