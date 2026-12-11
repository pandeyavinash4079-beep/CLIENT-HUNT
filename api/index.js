import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { initDb } = require('../backend/src/db/database');
const { seedDatabase } = require('../backend/src/db/seed');
const { createApp } = require('../backend/src/app');

let appPromise = null;

function getApp() {
  if (!appPromise) {
    appPromise = (async () => {
      await initDb();
      seedDatabase({ reset: false });
      return createApp();
    })();
  }
  return appPromise;
}

export default async function handler(req, res) {
  try {
    const app = await getApp();
    return app(req, res);
  } catch (err) {
    console.error('[MODAVE VERCEL API ERROR]', err);
    return res.status(500).json({
      success: false,
      message: 'Serverless API initialization failed.',
    });
  }
}
