// Velora Fashion - REST API server
const express = require('express');
const cors = require('cors');
const seed = require('./seed');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/orders', require('./routes/orders'));

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Server error' });
});

const PORT = process.env.PORT || 4000;
db.init().then(() => seed()).then(() => {
  db.saveNow();
  app.listen(PORT, '0.0.0.0', () => console.log(`Velora API running on http://0.0.0.0:${PORT}`));
});
