const mongoose = require('mongoose');

const newsSchema = new mongoose.Schema({
  title: { type: String, required: true },
  slug: { type: String, required: true, unique: true, lowercase: true },
  content: { type: String, required: true },
  excerpt: String,
  image: String,
  tags: [String],
  category: String,
  featured: { type: Boolean, default: false },
  published: { type: Boolean, default: false },
  publishedAt: Date,
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  viewCount: { type: Number, default: 0 },
  likes: { type: Number, default: 0 }
}, { timestamps: true });

newsSchema.index({ slug: 1 });
newsSchema.index({ published: 1, publishedAt: -1 });
newsSchema.index({ featured: 1 });
newsSchema.index({ tags: 1 });

module.exports = mongoose.model('News', newsSchema);
