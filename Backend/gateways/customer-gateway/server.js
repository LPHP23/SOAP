require('dotenv').config({ path: '../../.env' });

const express = require('express');
const cors = require('cors');
const { createProxyMiddleware } = require('http-proxy-middleware');
const morgan = require('morgan');

const app = express();
const PORT = process.env.PORT || 3000;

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
 * Global error handler middleware for proxy errors
 */
const onProxyError = (err, req, res) => {
  console.error(`[${new Date().toISOString()}] Proxy Error:`, {
    method: req.method,
    path: req.path,
    error: err.message,
    code: err.code
  });

  if (res.headersSent) {
    return res.end();
  }

  res.status(502).json({
    success: false,
    statusCode: 502,
    message: 'Bad Gateway - Downstream service unavailable',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined,
    timestamp: new Date().toISOString()
  });
};

/**
 * Health Check Endpoint
 */
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'customer-gateway',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

/**
 * Gateway Info Endpoint
 */
app.get('/', (req, res) => {
  res.json({
    message: 'TH Sport Customer Gateway',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    services: {
      identity: process.env.IDENTITY_SERVICE_URL || 'http://localhost:3001',
      catalog: process.env.CATALOG_SERVICE_URL || 'http://localhost:3002',
      cart: process.env.CART_SERVICE_URL || 'http://localhost:3003',
      order: process.env.ORDER_SERVICE_URL || 'http://localhost:3004',
      inventory: process.env.INVENTORY_SERVICE_URL || 'http://localhost:3005',
      marketing: process.env.MARKETING_SERVICE_URL || 'http://localhost:3006',
      feedback: process.env.FEEDBACK_SERVICE_URL || 'http://localhost:3007'
    }
  });
});

/**
 * Identity Service Routes
 */
app.use('/api/auth', createProxyMiddleware({
  target: process.env.IDENTITY_SERVICE_URL || 'http://localhost:3001',
  changeOrigin: true,
  pathRewrite: { '^/api/auth': '/api/auth' },
  onError: onProxyError,
  proxyTimeout: 30000,
  timeout: 30000,
  logLevel: process.env.NODE_ENV === 'development' ? 'debug' : 'error'
}));

app.use('/api/users', createProxyMiddleware({
  target: process.env.IDENTITY_SERVICE_URL || 'http://localhost:3001',
  changeOrigin: true,
  pathRewrite: { '^/api/users': '/api/users' },
  onError: onProxyError,
  proxyTimeout: 30000,
  timeout: 30000,
  logLevel: process.env.NODE_ENV === 'development' ? 'debug' : 'error'
}));

/**
 * Catalog Service Routes
 */
app.use('/api/products', createProxyMiddleware({
  target: process.env.CATALOG_SERVICE_URL || 'http://localhost:3002',
  changeOrigin: true,
  pathRewrite: { '^/api/products': '/api/products' },
  onError: onProxyError,
  proxyTimeout: 30000,
  timeout: 30000,
  logLevel: process.env.NODE_ENV === 'development' ? 'debug' : 'error'
}));

app.use('/api/categories', createProxyMiddleware({
  target: process.env.CATALOG_SERVICE_URL || 'http://localhost:3002',
  changeOrigin: true,
  pathRewrite: { '^/api/categories': '/api/categories' },
  onError: onProxyError,
  proxyTimeout: 30000,
  timeout: 30000,
  logLevel: process.env.NODE_ENV === 'development' ? 'debug' : 'error'
}));

app.use('/api/brands', createProxyMiddleware({
  target: process.env.CATALOG_SERVICE_URL || 'http://localhost:3002',
  changeOrigin: true,
  pathRewrite: { '^/api/brands': '/api/brands' },
  onError: onProxyError,
  proxyTimeout: 30000,
  timeout: 30000,
  logLevel: process.env.NODE_ENV === 'development' ? 'debug' : 'error'
}));

/**
 * Cart Service Routes
 */
app.use('/api/cart', createProxyMiddleware({
  target: process.env.CART_SERVICE_URL || 'http://localhost:3003',
  changeOrigin: true,
  pathRewrite: { '^/api/cart': '/api/cart' },
  onError: onProxyError,
  proxyTimeout: 30000,
  timeout: 30000,
  logLevel: process.env.NODE_ENV === 'development' ? 'debug' : 'error'
}));

app.use('/api/wishlist', createProxyMiddleware({
  target: process.env.CART_SERVICE_URL || 'http://localhost:3003',
  changeOrigin: true,
  pathRewrite: { '^/api/wishlist': '/api/wishlist' },
  onError: onProxyError,
  proxyTimeout: 30000,
  timeout: 30000,
  logLevel: process.env.NODE_ENV === 'development' ? 'debug' : 'error'
}));

/**
 * Order Service Routes
 */
app.use('/api/orders', createProxyMiddleware({
  target: process.env.ORDER_SERVICE_URL || 'http://localhost:3004',
  changeOrigin: true,
  pathRewrite: { '^/api/orders': '/api/orders' },
  onError: onProxyError,
  proxyTimeout: 30000,
  timeout: 30000,
  logLevel: process.env.NODE_ENV === 'development' ? 'debug' : 'error'
}));

/**
 * Inventory Service Routes
 */
app.use('/api/inventory', createProxyMiddleware({
  target: process.env.INVENTORY_SERVICE_URL || 'http://localhost:3005',
  changeOrigin: true,
  pathRewrite: { '^/api/inventory': '/api/inventory' },
  onError: onProxyError,
  proxyTimeout: 30000,
  timeout: 30000,
  logLevel: process.env.NODE_ENV === 'development' ? 'debug' : 'error'
}));

/**
 * Marketing Service Routes
 */
app.use('/api/promotions', createProxyMiddleware({
  target: process.env.MARKETING_SERVICE_URL || 'http://localhost:3006',
  changeOrigin: true,
  pathRewrite: { '^/api/promotions': '/api/promotions' },
  onError: onProxyError,
  proxyTimeout: 30000,
  timeout: 30000,
  logLevel: process.env.NODE_ENV === 'development' ? 'debug' : 'error'
}));

app.use('/api/news', createProxyMiddleware({
  target: process.env.MARKETING_SERVICE_URL || 'http://localhost:3006',
  changeOrigin: true,
  pathRewrite: { '^/api/news': '/api/news' },
  onError: onProxyError,
  proxyTimeout: 30000,
  timeout: 30000,
  logLevel: process.env.NODE_ENV === 'development' ? 'debug' : 'error'
}));

/**
 * Feedback Service Routes
 */
app.use('/api/reviews', createProxyMiddleware({
  target: process.env.FEEDBACK_SERVICE_URL || 'http://localhost:3007',
  changeOrigin: true,
  pathRewrite: { '^/api/reviews': '/api/reviews' },
  onError: onProxyError,
  proxyTimeout: 30000,
  timeout: 30000,
  logLevel: process.env.NODE_ENV === 'development' ? 'debug' : 'error'
}));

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
  console.log(`[${new Date().toISOString()}] Customer Gateway listening on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log('Proxy targets configured from environment variables');
});

module.exports = app;
