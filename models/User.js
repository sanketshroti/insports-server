// ════════════════════════════════════════════════════════════════
// The "User" shape — what we store about each person.
// This is the blueprint MongoDB uses for every account.
// ════════════════════════════════════════════════════════════════
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  // identity
  phone:    { type: String, required: true, unique: true }, // login id
  password: { type: String, required: true },               // stored hashed, never plain
  name:     { type: String, required: true },
  age:      { type: Number, default: 18 },
  city:     { type: String, default: 'Mumbai' },
  hood:     { type: String, default: '' },
  role:     { type: String, default: 'Player' }, // Player | Fan | Academy | Organizer
  academyName: { type: String, default: '' },

  // sports the user plays: { "Cricket": "Serious", "Futsal": "Casual" }
  sports:   { type: Map, of: String, default: {} },

  // progression
  tokens:      { type: Number, default: 10 },
  fanPoints:   { type: Number, default: 0 },
  verificationTier: { type: String, default: 'unverified' },
  isPrivate:   { type: Boolean, default: false },

  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('User', userSchema);
