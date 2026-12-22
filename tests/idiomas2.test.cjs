const { test } = require('node:test'), { repasa } = require('./pantallas.cjs');
test('pantallas en francés, alemán e italiano: sin errores y letra de 12 px', { timeout: 120000 }, () => repasa(['fr', 'de', 'it']));
