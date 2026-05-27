const Tag = require('../models/Tag');
const Blog = require('../models/Blog');
const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/ApiResponse');
const { ITEMS_PER_PAGE, BLOG_STATUS } = require('../config/constants');

/**
 * GET /api/tags
 * List all tags sorted by popularity.
 */
const getTags = asyncHandler(async (req, res) => {
  const tags = await Tag.find({ blogCount: { $gt: 0 } })
    .sort({ blogCount: -1 })
    .limit(50);

  sendResponse(res, 200, 'Tags fetched successfully', { tags });
});

/**
 * GET /api/tags/:name/blogs
 * Get blogs for a specific tag.
 */
const getTagBlogs = asyncHandler(async (req, res) => {
  const { name } = req.params;
  const { page = 1, limit = ITEMS_PER_PAGE } = req.query;

  const filter = {
    tags: name.toLowerCase(),
    status: BLOG_STATUS.PUBLISHED,
  };

  const total = await Blog.countDocuments(filter);
  const blogs = await Blog.find(filter)
    .populate('author', 'name username avatar')
    .populate('category', 'name slug')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(parseInt(limit));

  sendResponse(res, 200, `Blogs tagged "${name}"`, {
    blogs,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

module.exports = {
  getTags,
  getTagBlogs,
};
