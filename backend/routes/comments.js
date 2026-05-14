const express = require('express');
const router  = express.Router();
const Comment = require('../models/Comment');
const { protect } = require('../middleware/auth');

// GET /api/comments/:blogId
router.get('/:blogId', async (req, res) => {
  try {
    const comments = await Comment.find({ blog: req.params.blogId, parentComment: null })
      .populate('author', 'name avatar')
      .sort({ createdAt: -1 });
    res.json(comments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/comments
router.post('/', protect, async (req, res) => {
  try {
    const { blogId, content, parentComment } = req.body;
    if (!blogId || !content)
      return res.status(400).json({ message: 'blogId and content are required' });
    const comment = await Comment.create({
      blog: blogId,
      author: req.user._id,
      content,
      parentComment: parentComment || null,
    });
    await comment.populate('author', 'name avatar');
    res.status(201).json(comment);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/comments/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });
    if (String(comment.author) !== String(req.user._id))
      return res.status(403).json({ message: 'Not authorised' });
    await Comment.findByIdAndDelete(req.params.id);
    res.json({ message: 'Comment deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
