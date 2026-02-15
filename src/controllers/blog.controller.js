const Blog = require('../models/blog.model');
const readingTime = require('../utils/readingTime');

// Create blog (draft)
exports.createBlog = async (req, res) => {
  try {
    const { title, description, body, tags } = req.body;

    const blog = await Blog.create({
      title,
      description,
      body,
      tags,
      author: req.user.id,
      reading_time: readingTime(body)
    });

    res.status(201).json(blog);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Get published blogs (public)
exports.getPublishedBlogs = async (req, res) => {
  try {
    const { page = 1, state = 'published', author, title, tags, orderBy } = req.query;

    const limit = 20;
    const skip = (page - 1) * limit;

    // ===== FILTER =====
    let filter = { state };

    if (author) filter.author = author; // author id
    if (title) filter.title = new RegExp(title, 'i');
    if (tags) filter.tags = { $in: tags.split(',') };

    // ===== SORTING =====
    const allowedSort = ['read_count', 'reading_time', 'createdAt'];

    let sort = { createdAt: -1 }; // default

    if (orderBy && allowedSort.includes(orderBy)) {
      sort = { [orderBy]: -1 };
    }

    // ===== QUERY =====
    const blogs = await Blog.find(filter)
      .populate('author', 'first_name last_name email')
      .sort(sort)
      .skip(skip)
      .limit(limit);

    // ===== TOTAL COUNT =====
    const total = await Blog.countDocuments(filter);

    res.json({
      page: Number(page),
      totalPages: Math.ceil(total / limit),
      totalBlogs: total,
      data: blogs
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// Get single blog
exports.getSingleBlog = async (req, res) => {
  try {
    const blog = await Blog.findOneAndUpdate(
      { _id: req.params.id, state: 'published' },
      { $inc: { read_count: 1 } },
      { new: true }
    ).populate('author', 'first_name last_name email');

    if (!blog) return res.status(404).json({ message: 'Blog not found' });

    res.json(blog);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Owner: get own blogs
exports.getMyBlogs = async (req, res) => {
  const blogs = await Blog.find({ author: req.user.id });
  res.json(blogs);
};

// Update blog
exports.updateBlog = async (req, res) => {
  const blog = await Blog.findOneAndUpdate(
    { _id: req.params.id, author: req.user.id },
    req.body,
    { new: true }
  );
  res.json(blog);
};

// Delete blog
exports.deleteBlog = async (req, res) => {
    let blog;
  
    if (req.user.role === 'admin') {
      blog = await Blog.findByIdAndDelete(req.params.id);
    } else {
      blog = await Blog.findOneAndDelete({
        _id: req.params.id,
        author: req.user.id
      });
    }
  
    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }
  
    res.json({ message: 'Blog deleted' });
  };
  

// Publish blog
exports.publishBlog = async (req, res) => {
  const blog = await Blog.findOneAndUpdate(
    { _id: req.params.id, author: req.user.id },
    { state: 'published' },
    { new: true }
  );
  res.json(blog);
};
