require('dotenv').config({ path: '../../.env' });

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const mongoose = require('mongoose');

const app = express();
const PORT = process.env.CART_SERVICE_PORT || 3003;
const MONGO_URI = process.env.CART_DB_URI || process.env.MONGO_URI || 'mongodb://localhost:27017/thsport_cart';

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use(morgan('dev'));

mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('Cart Service: MongoDB connected to thsport_cart'))
  .catch(err => console.error('Cart Service: MongoDB connection error:', err));

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'cart-service',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

const cartRoutes = require('./routes/cart');
const wishlistRoutes = require('./routes/wishlist');

app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);

app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message });
});

app.listen(PORT, () => {
  console.log(`Cart Service listening on port ${PORT}`);
});

module.exports = app;
