const mongoose = require('mongoose');

const blogSchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true },
  slug:        { type: String, unique: true },
  content:     { type: String, required: true },
  excerpt:     { type: String, default: '' },
  coverImage:  { type: String, default: '' },
  author:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tags:        [{ type: String, trim: true }],
  category:    { type: String, required: true, default: 'General' },
  status:      { type: String, enum: ['draft', 'published', 'archived'], default: 'draft' },
  likes:       [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  views:       { type: Number, default: 0 },
  readTime:    { type: Number, default: 5 },
  language:    { type: String, default: 'en' },
  aiGenerated:      { type: Boolean, default: false },
  voiceTranscribed: { type: Boolean, default: false },
  originalVoiceText:{ type: String, default: '' },
  seoTitle:         { type: String, default: '' },
  seoDescription:   { type: String, default: '' },
  featured:         { type: Boolean, default: false },
}, { timestamps: true });

// Auto-generate slug from title
blogSchema.pre('validate', function (next) {
  if (this.title && !this.slug) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9 -]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .substring(0, 80) + '-' + Date.now();
  }
  next();
});

// Text index for search
blogSchema.index({ title: 'text', content: 'text', tags: 'text' });

module.exports = mongoose.model('Blog', blogSchema);
