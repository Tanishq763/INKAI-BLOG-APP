const express = require('express');
const router  = express.Router();
const Blog    = require('../models/Blog');
const { protect } = require('../middleware/auth');
const multer  = require('multer');
const path    = require('path');
const fs      = require('fs');

// ── multer for cover image uploads ───────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../uploads/covers');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, 'cover-' + Date.now() + path.extname(file.originalname));
  },
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

// ── GET /api/blogs  (public, paginated) ──────────────────
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, category, tag, search, author, featured } = req.query;
    const query = { status: 'published' };
    if (category) query.category = category;
    if (tag)      query.tags = { $in: [tag] };
    if (featured) query.featured = true;
    if (author)   query.author = author;
    if (search)   query.$text = { $search: search };

    const blogs = await Blog.find(query)
      .populate('author', 'name avatar bio')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Blog.countDocuments(query);
    res.json({ blogs, total, pages: Math.ceil(total / limit), currentPage: Number(page) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET /api/blogs/user/my-blogs  (protected) ────────────
// Must be BEFORE /:slug so Express does not treat "user" as a slug
router.get('/user/my-blogs', protect, async (req, res) => {
  try {
    const blogs = await Blog.find({ author: req.user._id }).sort({ createdAt: -1 });
    res.json(blogs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET /api/blogs/id/:id  (by mongo _id, for edit page) ─
router.get('/id/:id', async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id).populate('author', 'name avatar bio');
    if (!blog) return res.status(404).json({ message: 'Blog not found' });
    res.json(blog);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET /api/blogs/:slug  (by slug, increments views) ────
router.get('/:slug', async (req, res) => {
  try {
    const blog = await Blog.findOne({ slug: req.params.slug })
      .populate('author', 'name avatar bio followers');
    if (!blog) return res.status(404).json({ message: 'Blog not found' });
    await Blog.findByIdAndUpdate(blog._id, { $inc: { views: 1 } });
    res.json(blog);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── POST /api/blogs  (create, protected) ─────────────────
router.post('/', protect, upload.single('coverImage'), async (req, res) => {
  try {
    const data = { ...req.body, author: req.user._id };
    if (req.file) data.coverImage = '/uploads/covers/' + req.file.filename;
    if (typeof data.tags === 'string') {
      try { data.tags = JSON.parse(data.tags); } catch { data.tags = []; }
    }
    const blog = await Blog.create(data);
    await blog.populate('author', 'name avatar bio');
    res.status(201).json(blog);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ── PUT /api/blogs/:id  (update, protected) ──────────────
router.put('/:id', protect, upload.single('coverImage'), async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found' });
    if (blog.author.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Not authorised to edit this blog' });

    const data = { ...req.body };
    if (req.file) data.coverImage = '/uploads/covers/' + req.file.filename;
    if (typeof data.tags === 'string') {
      try { data.tags = JSON.parse(data.tags); } catch { data.tags = []; }
    }

    const updated = await Blog.findByIdAndUpdate(req.params.id, data, { new: true })
      .populate('author', 'name avatar bio');
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ── DELETE /api/blogs/:id  (protected) ───────────────────
router.delete('/:id', protect, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found' });
    if (blog.author.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Not authorised' });
    await Blog.findByIdAndDelete(req.params.id);
    res.json({ message: 'Blog deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── POST /api/blogs/:id/like  (toggle like, protected) ───
router.post('/:id/like', protect, async (req, res) => {
  try {
    const blog  = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found' });
    const liked = blog.likes.map(String).includes(String(req.user._id));
    if (liked) blog.likes.pull(req.user._id);
    else        blog.likes.push(req.user._id);
    await blog.save();
    res.json({ likes: blog.likes.length, liked: !liked });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
