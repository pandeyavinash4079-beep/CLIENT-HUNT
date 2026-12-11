const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const isVercel = Boolean(process.env.VERCEL);

const config = {
  port: Number(process.env.PORT) || 5001,
  nodeEnv: process.env.NODE_ENV || 'development',
  jwtSecret: process.env.JWT_SECRET || 'modave-dev-secret-key-change-in-prod',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  dbPath: process.env.DB_PATH
    ? path.resolve(__dirname, '../../', process.env.DB_PATH)
    : isVercel
      ? '/tmp/modave.sqlite'
      : path.resolve(__dirname, '../../data/modave.sqlite'),
};

module.exports = config;
