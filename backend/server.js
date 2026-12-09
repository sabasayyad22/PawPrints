const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();
const app = express();
app.disable('x-powered-by');
const allowedOrigins = (process.env.CLIENT_ORIGIN || '').split(',').map(v => v.trim()).filter(Boolean);
if (process.env.NODE_ENV === 'production' && allowedOrigins.length === 0) {
  console.error('CLIENT_ORIGIN must be set in production');
  process.exit(1);
}
app.use(cors({ origin: (origin, callback) => {
  if (!origin || process.env.NODE_ENV !== 'production' || allowedOrigins.includes(origin)) return callback(null, true);
  return callback(new Error('Origin not allowed by CORS'));
} }));
app.use(express.json({ limit: '1mb' }));
app.use('/uploads/pets', express.static(path.join(__dirname, 'uploads', 'pets'), { dotfiles: 'deny', index: false }));
app.get('/api/health', (req, res) => res.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/pets', require('./routes/pets'));
app.use('/api/diagnosis', require('./routes/diagnosis'));
app.use('/api/health-history', require('./routes/healthHistory'));
app.use('/api/vaccinations', require('./routes/vaccinations'));
app.use('/api/appointments', require('./routes/appointments'));
app.use('/api/forum', require('./routes/forum'));
app.use('/api/medical-records', require('./routes/medicalRecords'));
app.use('/api/admin', require('./routes/admin'));
app.use((req, res) => res.status(404).json({ message: 'API route not found' }));
app.use((err, req, res, next) => {
  if (err instanceof require('multer').MulterError || err.message === 'Unexpected file type') return res.status(400).json({ message: err.message });
  console.error(err);
  res.status(500).json({ message: 'An unexpected server error occurred' });
});
const PORT = process.env.PORT || 5000;
if (!process.env.JWT_SECRET || !process.env.MONGO_URI) {
  console.error('Missing required environment variables. Set JWT_SECRET and MONGO_URI in backend/.env');
  process.exit(1);
}
mongoose.connect(process.env.MONGO_URI)
  .then(() => app.listen(PORT, () => console.log(`Paw Prints API listening on port ${PORT}`)))
  .catch(err => { console.error('MongoDB connection failed:', err.message); process.exit(1); });
