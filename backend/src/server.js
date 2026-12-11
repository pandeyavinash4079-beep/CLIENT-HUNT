const config = require('./config/env');
const { initDb } = require('./db/database');
const { seedDatabase } = require('./db/seed');
const { createApp } = require('./app');

async function startServer() {
  await initDb();
  const seedResult = seedDatabase({ reset: false });
  if (seedResult.seeded) {
    console.log(`[MODAVE] Seeded ${seedResult.products} fashion products & demo storefront data.`);
  }

  const app = createApp();
  app.listen(config.port, () => {
    console.log(`[MODAVE API] Server running at http://localhost:${config.port}`);
  });
}

startServer().catch((err) => {
  console.error('[MODAVE] Failed to start server:', err);
  process.exit(1);
});
