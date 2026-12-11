const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const config = require('./config/env');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./routes/auth.routes');
const productRoutes = require('./routes/product.routes');
const cartRoutes = require('./routes/cart.routes');
const orderRoutes = require('./routes/order.routes');

function createApp() {
  const app = express();

  const allowedOrigins = new Set([
    config.frontendUrl,
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:5500',
    'http://127.0.0.1:5500',
    `http://localhost:${config.port}`,
  ]);

  app.use(
    cors({
      origin(origin, callback) {
        if (
          !origin ||
          allowedOrigins.has(origin) ||
          origin.endsWith('.vercel.app')
        ) {
          return callback(null, true);
        }
        return callback(null, false);
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  // Serve product imagery from public/images or frontend/public/images
  const publicImagesCandidates = [
    path.resolve(__dirname, '../../frontend/public/images'),
    path.resolve(__dirname, '../../public/images'),
  ];
  for (const dir of publicImagesCandidates) {
    if (fs.existsSync(dir)) {
      app.use('/images', express.static(dir));
    }
  }

  app.get('/api/health', (req, res) => {
    res.json({
      success: true,
      brand: 'MODAVÉ',
      tagline: 'Wear Your Style. Define Your Identity.',
      status: 'operational',
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/cart', cartRoutes);
  app.use('/api/orders', orderRoutes);

  // Serve production frontend build if present
  const frontendDistCandidates = [
    path.resolve(__dirname, '../../frontend/dist'),
    path.resolve(__dirname, '../../dist'),
  ];
  const frontendDistDir = frontendDistCandidates.find((dir) => fs.existsSync(dir));
  if (frontendDistDir) {
    app.use(express.static(frontendDistDir));
    app.get(/^\/(?!api).*/, (req, res) => {
      res.sendFile(path.join(frontendDistDir, 'index.html'));
    });
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
