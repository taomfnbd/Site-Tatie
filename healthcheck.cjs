/* global process */
// Healthcheck Docker/Coolify : 0 si le serveur repond (< 400), 1 sinon. Commande Coolify : node healthcheck.cjs
require('http').get('http://127.0.0.1:' + (process.env.PORT || 3000) + '/', (r) => process.exit(r.statusCode < 400 ? 0 : 1)).on('error', () => process.exit(1));
