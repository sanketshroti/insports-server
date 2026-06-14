// ════════════════════════════════════════════════════════════════
// Auth routes — the sign-up and log-in "windows" the app calls.
// ════════════════════════════════════════════════════════════════
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

// A secret used to sign login tokens. In production this lives in .env.
const JWT_SECRET = process.env.JWT_SECRET || 'insports-dev-secret-change-later';

// Helper: make a login token that proves "this is user X" for 30 days.
function makeToken(user) {
  return jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '30d' });
}

// Helper: strip the password before sending a user back to the app.
function safeUser(user) {
  const u = user.toObject();
  delete u.password;
  return u;
}

// ── SIGN UP ── POST /api/auth/signup
// The app sends a new person's details; we save them and return a token.
router.post('/signup', async (req, res) => {
  try {
    const { phone, password, name, age, city, hood, role, academyName, sports } = req.body;

    if (!phone || !password || !name) {
      return res.status(400).json({ ok: false, error: 'Phone, password and name are required.' });
    }

    // already registered?
    const existing = await User.findOne({ phone });
    if (existing) {
      return res.status(409).json({ ok: false, error: 'That phone number already has an account. Try logging in.' });
    }

    // hash the password so we never store it in plain text
    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
      phone, password: hashed, name,
      age: age || 18, city: city || 'Mumbai', hood: hood || '',
      role: role || 'Player', academyName: academyName || '',
      sports: sports || {},
    });

    res.json({ ok: true, token: makeToken(user), user: safeUser(user) });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// ── LOG IN ── POST /api/auth/login
// The app sends phone + password; we check them and return a token.
router.post('/login', async (req, res) => {
  try {
    const { phone, password } = req.body;
    if (!phone || !password) {
      return res.status(400).json({ ok: false, error: 'Phone and password are required.' });
    }

    const user = await User.findOne({ phone });
    if (!user) {
      return res.status(401).json({ ok: false, error: 'No account with that phone number.' });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ ok: false, error: 'Wrong password.' });
    }

    res.json({ ok: true, token: makeToken(user), user: safeUser(user) });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

module.exports = router;
