require('dotenv').config({ path: '../../.env' });

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const orderRoutes = require('./routes/orders');

const app = express();
const PORT = process.env.ADMIN_BFF_PORT || 3008;

/**
 * Middleware Configuration
 */
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use(morgan('combined'));

/**
 * Health Check Endpoint
 */
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'admin-bff',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

/**
 * Admin BFF Info Endpoint
 */
app.get('/', (req, res) => {
  res.json({
    message: 'TH Sport Admin BFF (Backend for Frontend)',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    description: 'API Composition layer for admin operations',
    services: {
      identity: process.env.IDENTITY_SERVICE_URL || 'http://localhost:3001',
      order: process.env.ORDER_SERVICE_URL || 'http://localhost:3004',
      catalog: process.env.CATALOG_SERVICE_URL || 'http://localhost:3002'
    }
  });
});

/**
 * Routes
 */
app.use('/api/admin/orders', orderRoutes);

/**
 * 404 Handler
 */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    statusCode: 404,
    message: 'Route not found',
    path: req.path,
    method: req.method
  });
});

/**
 * Global Error Handler
 */
app.use((err, req, res, next) => {
  console.error(`[${new Date().toISOString()}] Global Error:`, err);

  res.status(err.statusCode || 500).json({
    success: false,
    statusCode: err.statusCode || 500,
    message: err.message || 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? err : undefined,
    timestamp: new Date().toISOString()
  });
});

/**
 * Start Server
 */
app.listen(PORT, '0.0.0.0', () => {
  console.log(`[${new Date().toISOString()}] Admin BFF listening on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log('API Composition layer configured - No direct database connections');
});

module.exports = app;
