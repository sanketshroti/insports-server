// ════════════════════════════════════════════════════════════════
// "Me" routes — reading and updating the logged-in user.
// These require a valid token (the auth guard runs first).
// ════════════════════════════════════════════════════════════════
const express = require('express');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// ── GET /api/me ── who am I? (proves the login persisted)
router.get('/', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) return res.status(404).json({ ok: false, error: 'User not found.' });
    res.json({ ok: true, user });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// ── PUT /api/me ── update my profile (name, sports, privacy, etc.)
router.put('/', auth, async (req, res) => {
  try {
    const allowed = ['name', 'age', 'city', 'hood', 'role', 'academyName', 'sports', 'isPrivate'];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }
    const user = await User.findByIdAndUpdate(req.userId, updates, { new: true }).select('-password');
    res.json({ ok: true, user });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

module.exports = router;
