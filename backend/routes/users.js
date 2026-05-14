const express = require('express');
const router  = express.Router();
const User    = require('../models/User');
const Blog    = require('../models/Blog');
const { protect } = require('../middleware/auth');
const multer  = require('multer');
const path    = require('path');
const fs      = require('fs');

// ── Avatar upload ─────────────────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../uploads/avatars');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) =>
    cb(null, 'avatar-' + Date.now() + path.extname(file.originalname)),
});
const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only images allowed'));
  },
});

// ── GET /api/users/:id  — public profile ──────────────────
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('followers', 'name avatar _id')
      .populate('following', 'name avatar _id');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const blogs = await Blog.find({ author: req.params.id, status: 'published' })
      .sort({ createdAt: -1 })
      .limit(20)
      .populate('author', 'name avatar');

    const totalViews = blogs.reduce((s, b) => s + (b.views || 0), 0);
    const totalLikes = blogs.reduce((s, b) => s + (b.likes?.length || 0), 0);

    res.json({ user, blogs, stats: { totalViews, totalLikes, totalBlogs: blogs.length } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET /api/users/:id/followers  — followers list ────────
router.get('/:id/followers', async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .populate('followers', 'name avatar bio _id');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user.followers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET /api/users/:id/following  — following list ────────
router.get('/:id/following', async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .populate('following', 'name avatar bio _id');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user.following);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── PUT /api/users/update/me  — edit own profile ──────────
// NOTE: This must come BEFORE /:id routes
router.put('/update/me', protect, upload.single('avatar'), async (req, res) => {
  try {
    const updates = {};
    if (req.body.name?.trim()) updates.name = req.body.name.trim();
    if (req.body.bio !== undefined) updates.bio = req.body.bio.trim();
    if (req.file) updates.avatar = '/uploads/avatars/' + req.file.filename;

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true })
      .select('-password');
    res.json(user);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ── POST /api/users/:id/follow  — follow / unfollow toggle ─
router.post('/:id/follow', protect, async (req, res) => {
  try {
    if (req.params.id === String(req.user._id))
      return res.status(400).json({ message: 'You cannot follow yourself' });

    const target = await User.findById(req.params.id);
    if (!target) return res.status(404).json({ message: 'User not found' });

    const isFollowing = target.followers.map(String).includes(String(req.user._id));

    if (isFollowing) {
      target.followers.pull(req.user._id);
      await User.findByIdAndUpdate(req.user._id, { $pull: { following: target._id } });
    } else {
      target.followers.push(req.user._id);
      await User.findByIdAndUpdate(req.user._id, { $push: { following: target._id } });
    }
    await target.save();

    res.json({
      followers:   target.followers.length,
      isFollowing: !isFollowing,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET /api/users/search?q=  — search users ─────────────
router.get('/search/users', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q?.trim()) return res.json([]);
    const users = await User.find({
      $or: [
        { name:  { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
      ],
    }).select('name avatar bio followers _id').limit(10);
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
