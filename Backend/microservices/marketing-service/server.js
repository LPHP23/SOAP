require('dotenv').config({ path: '../../.env' });

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const mongoose = require('mongoose');

const app = express();
const PORT = process.env.MARKETING_SERVICE_PORT || 3006;
const MONGO_URI = process.env.MARKETING_DB_URI || process.env.MONGO_URI || 'mongodb://localhost:27017/thsport_marketing';

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use(morgan('dev'));

mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('Marketing Service: MongoDB connected to thsport_marketing'))
  .catch(err => console.error('Marketing Service: MongoDB connection error:', err));

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'marketing-service',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

const promotionsRoutes = require('./routes/promotions');
const newsRoutes = require('./routes/news');

app.use('/api/promotions', promotionsRoutes);
app.use('/api/news', newsRoutes);

app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message });
});

app.listen(PORT, () => {
  console.log(`Marketing Service listening on port ${PORT}`);
});

module.exports = app;
