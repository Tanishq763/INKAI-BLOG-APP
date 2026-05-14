const express  = require('express');
const router   = express.Router();
const jwt      = require('jsonwebtoken');
const User     = require('../models/User');
const { protect, JWT_SECRET } = require('../middleware/auth');

const signToken = (id) => jwt.sign({ id }, JWT_SECRET, { expiresIn: '7d' });

const userResponse = (user, token) => ({
  token,
  user: {
    id:           user._id,
    name:         user.name,
    email:        user.email,
    avatar:       user.avatar,
    role:         user.role,
    authProvider: user.authProvider,
  },
});

// ── POST /api/auth/register ───────────────────────────────
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name?.trim())     return res.status(400).json({ message: 'Name is required' });
    if (!email?.trim())    return res.status(400).json({ message: 'Email is required' });
    if (!password?.trim()) return res.status(400).json({ message: 'Password is required' });
    if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) return res.status(400).json({ message: 'An account with this email already exists' });

    const user  = await User.create({ name: name.trim(), email: email.toLowerCase().trim(), password });
    const token = signToken(user._id);

    res.status(201).json(userResponse(user, token));
  } catch (err) {
    console.error('Register error:', err);
    // Handle mongoose duplicate key error
    if (err.code === 11000) {
      return res.status(400).json({ message: 'An account with this email already exists' });
    }
    res.status(500).json({ message: 'Registration failed. Please try again.', error: err.message });
  }
});

// ── POST /api/auth/login ──────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email?.trim())    return res.status(400).json({ message: 'Email is required' });
    if (!password?.trim()) return res.status(400).json({ message: 'Password is required' });

    // Explicitly select password field (it's not returned by default)
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');

    if (!user) {
      return res.status(401).json({ message: 'No account found with this email' });
    }

    if (user.authProvider === 'google') {
      return res.status(401).json({ message: 'This account uses Google sign-in. Please use the Google button.' });
    }

    if (!user.password) {
      return res.status(401).json({ message: 'This account has no password set. Please use Google sign-in.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Incorrect password. Please try again.' });
    }

    const token = signToken(user._id);
    res.json(userResponse(user, token));
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Login failed. Please try again.', error: err.message });
  }
});

// ── POST /api/auth/google ─────────────────────────────────
router.post('/google', async (req, res) => {
  try {
    const { credential } = req.body;
    if (!credential) return res.status(400).json({ message: 'Google credential is required' });

    const { OAuth2Client } = require('google-auth-library');
    const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

    const ticket = await client.verifyIdToken({
      idToken:  credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const { sub: googleId, email, name, picture } = payload;

    // Find existing user by googleId or email
    let user = await User.findOne({ $or: [{ googleId }, { email: email.toLowerCase() }] });

    if (user) {
      // Update Google info if they had a local account
      if (!user.googleId) {
        user.googleId     = googleId;
        user.authProvider = 'google';
        if (!user.avatar && picture) user.avatar = picture;
        await user.save();
      }
    } else {
      // Create new Google user
      user = await User.create({
        name,
        email:        email.toLowerCase(),
        googleId,
        authProvider: 'google',
        avatar:       picture || '',
        password:     null,
      });
    }

    const token = signToken(user._id);
    res.json(userResponse(user, token));
  } catch (err) {
    console.error('Google auth error:', err);
    res.status(500).json({ message: 'Google sign-in failed. Please try again.', error: err.message });
  }
});

// ── GET /api/auth/me ──────────────────────────────────────
router.get('/me', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(userResponse(user, null));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
