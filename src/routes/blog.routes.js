const express = require('express');
const auth = require('../middlewares/auth.middleware');
const role = require('../middlewares/role.middleware');
const blogCtrl = require('../controllers/blog.controller');
const Blog = require('../models/blog.model'); // needed for admin route

const router = express.Router();

/* =========================
   PUBLIC ROUTES
========================= */
router.get('/', blogCtrl.getPublishedBlogs);

/* =========================
   PROTECTED ROUTES
========================= */

// Owner routes
router.post('/', auth, blogCtrl.createBlog);
router.get('/me/all', auth, blogCtrl.getMyBlogs);

// Admin route (MUST come before '/:id')
router.get(
  '/admin/all',
  auth,
  role('admin'),
  async (req, res) => {
    const blogs = await Blog.find().populate('author');
    res.json(blogs);
  }
);

// Publish
router.patch('/:id/publish', auth, blogCtrl.publishBlog);

// Update
router.patch('/:id', auth, blogCtrl.updateBlog);

// Delete
router.delete('/:id', auth, blogCtrl.deleteBlog);

// Public single blog (keep this LAST)
router.get('/:id', blogCtrl.getSingleBlog);

module.exports = router;

