// Todas las pantallas, en español, inglés y portugués (los demás, en idiomas2: van aparte para que quepan en su tiempo).
const { test } = require('node:test'), { repasa } = require('./pantallas.cjs');
test('pantallas en español, Latinoamérica, inglés y portugués: sin errores, letra de 12 px y pocas palabras', { timeout: 120000 }, () => repasa(['es', 'es-419', 'en', 'pt']));
