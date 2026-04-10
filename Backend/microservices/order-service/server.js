require('dotenv').config({ path: '../../.env' });

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const mongoose = require('mongoose');

const app = express();
const PORT = process.env.ORDER_SERVICE_PORT || 3004;
const MONGO_URI = process.env.ORDER_DB_URI || process.env.MONGO_URI || 'mongodb://localhost:27017/thsport_order';

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use(morgan('dev'));

mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('Order Service: MongoDB connected to thsport_order'))
  .catch(err => console.error('Order Service: MongoDB connection error:', err));

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'order-service',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

const ordersRoutes = require('./routes/orders');

app.use('/api/orders', ordersRoutes);

app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message });
});

app.listen(PORT, () => {
  console.log(`Order Service listening on port ${PORT}`);
});

module.exports = app;
