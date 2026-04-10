require('dotenv').config({ path: '../../.env' });

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const mongoose = require('mongoose');

const app = express();
const PORT = process.env.CATALOG_SERVICE_PORT || 3002;
const MONGO_URI = process.env.CATALOG_DB_URI || process.env.MONGO_URI || 'mongodb://localhost:27017/thsport_catalog';

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use(morgan('dev'));

mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('Catalog Service: MongoDB connected to thsport_catalog'))
  .catch(err => console.error('Catalog Service: MongoDB connection error:', err));

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'catalog-service',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

const productsRoutes = require('./routes/products');
const categoriesRoutes = require('./routes/categories');
const brandsRoutes = require('./routes/brands');

app.use('/api/products', productsRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/brands', brandsRoutes);

app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message });
});

app.listen(PORT, () => {
  console.log(`Catalog Service listening on port ${PORT}`);
});

module.exports = app;
