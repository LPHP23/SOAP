const News = require('../models/News');

const generateSlug = (title) => {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
};

exports.createNews = async (req, res) => {
  try {
    const { title, content, excerpt, image, tags, category, published } = req.body;

    if (!title || !content) {
      return res.status(400).json({ error: 'Title và content là bắt buộc' });
    }

    const slug = generateSlug(title);
    const existingNews = await News.findOne({ slug });

    if (existingNews) {
      return res.status(400).json({ error: 'Slug đã tồn tại' });
    }

    const news = new News({
      title,
      slug,
      content,
      excerpt,
      image,
      tags,
      category,
      published: published || false,
      publishedAt: published ? new Date() : null,
      author: req.user?.id || null
    });

    await news.save();

    res.status(201).json({
      success: true,
      message: 'Tạo bài viết thành công',
      data: news
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getNews = async (req, res) => {
  try {
    const { page = 1, limit = 10, featured, category, tag, search } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const filter = { published: true };

    if (featured) filter.featured = featured === 'true';
    if (category) filter.category = category;
    if (tag) filter.tags = { $in: [tag] };

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
        { excerpt: { $regex: search, $options: 'i' } }
      ];
    }

    const news = await News.find(filter)
      .sort({ publishedAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await News.countDocuments(filter);
    const totalPages = Math.ceil(total / limit);

    res.json({
      success: true,
      data: news,
      pagination: {
        currentPage: Number(page),
        totalPages,
        total,
        limit: Number(limit)
      }
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getNewsDetail = async (req, res) => {
  try {
    const { slug } = req.params;

    const news = await News.findOne({ slug, published: true });

    if (!news) {
      return res.status(404).json({ error: 'Bài viết không tồn tại' });
    }

    news.viewCount += 1;
    await news.save();

    res.json({
      success: true,
      data: news
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.updateNews = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, excerpt, image, tags, category, published } = req.body;

    let news = await News.findById(id);

    if (!news) {
      return res.status(404).json({ error: 'Bài viết không tồn tại' });
    }

    if (title && title !== news.title) {
      news.slug = generateSlug(title);
    }

    news.title = title || news.title;
    news.content = content || news.content;
    news.excerpt = excerpt || news.excerpt;
    news.image = image || news.image;
    news.tags = tags || news.tags;
    news.category = category || news.category;

    if (published !== undefined && published !== news.published) {
      news.published = published;
      news.publishedAt = published ? new Date() : null;
    }

    await news.save();

    res.json({
      success: true,
      message: 'Cập nhật bài viết thành công',
      data: news
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.deleteNews = async (req, res) => {
  try {
    const { id } = req.params;

    const news = await News.findByIdAndDelete(id);

    if (!news) {
      return res.status(404).json({ error: 'Bài viết không tồn tại' });
    }

    res.json({
      success: true,
      message: 'Xóa bài viết thành công',
      id
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.likeNews = async (req, res) => {
  try {
    const { id } = req.params;

    const news = await News.findByIdAndUpdate(
      id,
      { $inc: { likes: 1 } },
      { new: true }
    );

    if (!news) {
      return res.status(404).json({ error: 'Bài viết không tồn tại' });
    }

    res.json({
      success: true,
      message: 'Thích bài viết',
      data: news
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

module.exports = exports;
