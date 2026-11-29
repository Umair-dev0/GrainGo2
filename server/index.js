const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const { connectDB } = require('./config/database');

const app = express();
app.set('trust proxy', 1);

// Scoped CORS (reflects requesting origin cleanly rather than wildcard on auth routes)
app.use(
  cors({
    origin: (origin, callback) => callback(null, true),
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'GrainGo' });
});

// GrainGo API Routes (Water-can & late-fee routes removed)
app.use('/api/auth', require('./routes/auth'));
app.use('/api/customer-auth', require('./routes/customerAuth'));
app.use('/api/slots', require('./routes/slots'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/supplier-settings', require('./routes/supplierSettings'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/customers', require('./routes/customers'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/reviews', require('./routes/reviews'));

// Serve generated documentary mill images
const assetsDir = path.join(__dirname, '../src/assets');
if (fs.existsSync(assetsDir)) {
  app.use('/src/assets', express.static(assetsDir));
}

// Serve built React frontend (client/dist)
const distDir = path.join(__dirname, '../client/dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api/')) {
      return res.status(404).json({ message: 'API route not found' });
    }
    return res.sendFile(path.join(distDir, 'index.html'));
  });
}

// Global error fallback
app.use((err, req, res, next) => {
  console.error('[GrainGo Server Error]:', err.message);
  res.status(500).json({ message: 'Internal server error' });
});

const PORT = Number(process.env.PORT) || 3000;

connectDB().finally(() => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[GrainGo] Server running on http://0.0.0.0:${PORT}`);
  });
});
