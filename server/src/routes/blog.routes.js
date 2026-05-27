const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
  getBlogs,
  getBlogBySlug,
  createBlog,
  updateBlog,
  deleteBlog,
  getTrendingBlogs,
  getFeaturedBlogs,
  searchBlogs,
  getUserBlogs,
  togglePublish,
} = require('../controllers/blogController');

const router = express.Router();

// Public routes (must be before :slug)
router.get('/trending', getTrendingBlogs);
router.get('/featured', getFeaturedBlogs);
router.get('/search', searchBlogs);
router.get('/user/:userId', getUserBlogs);

// List all published blogs
router.get('/', getBlogs);

// Get blog by slug
router.get('/:slug', getBlogBySlug);

// Protected routes
router.post(
  '/',
  protect,
  upload,
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').optional().trim(),
    body('content').notEmpty().withMessage('Content is required'),
  ],
  validate,
  createBlog
);

router.put('/:id', protect, upload, updateBlog);
router.delete('/:id', protect, deleteBlog);
router.patch('/:id/toggle-publish', protect, togglePublish);

module.exports = router;
