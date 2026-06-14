// ════════════════════════════════════════════════════════════════
// InSports Backend — Phase 1: Users (signup, login, profiles).
// ════════════════════════════════════════════════════════════════
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// ── Health check ──
app.get('/', (req, res) => {
  res.json({
    ok: true,
    message: 'InSports backend is alive 🟢',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'not connected',
    time: new Date().toISOString(),
  });
});
app.get('/api/health', (req, res) => res.json({ ok: true, db: mongoose.connection.readyState === 1 }));

// ── Routes (the feature windows) ──
app.use('/api/auth', require('./routes/auth'));  // signup + login
app.use('/api/me', require('./routes/me'));      // read/update logged-in user

// ── Connect to MongoDB, then start ──
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('🟢 Connected to MongoDB Atlas');
    app.listen(PORT, () => console.log(`🟢 Server running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('🔴 Could not connect to MongoDB:', err.message);
  });
