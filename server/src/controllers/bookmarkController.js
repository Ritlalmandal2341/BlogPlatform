const Bookmark = require('../models/Bookmark');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { sendResponse } = require('../utils/ApiResponse');
const { ITEMS_PER_PAGE } = require('../config/constants');

/**
 * POST /api/bookmarks/toggle
 * Toggle bookmark on a blog.
 */
const toggleBookmark = asyncHandler(async (req, res) => {
  const { blogId } = req.body;

  if (!blogId) throw new ApiError(400, 'Blog ID is required');

  const existing = await Bookmark.findOne({ user: req.user._id, blog: blogId });

  if (existing) {
    await Bookmark.findByIdAndDelete(existing._id);
    sendResponse(res, 200, 'Bookmark removed', { isBookmarked: false });
  } else {
    await Bookmark.create({ user: req.user._id, blog: blogId });
    sendResponse(res, 200, 'Blog bookmarked', { isBookmarked: true });
  }
});

/**
 * GET /api/bookmarks
 * Get user's bookmarked blogs.
 */
const getBookmarks = asyncHandler(async (req, res) => {
  const { page = 1, limit = ITEMS_PER_PAGE } = req.query;

  const total = await Bookmark.countDocuments({ user: req.user._id });
  const bookmarks = await Bookmark.find({ user: req.user._id })
    .populate({
      path: 'blog',
      populate: [
        { path: 'author', select: 'name username avatar' },
        { path: 'category', select: 'name slug' },
      ],
    })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(parseInt(limit));

  const blogs = bookmarks.map((b) => b.blog).filter(Boolean);

  sendResponse(res, 200, 'Bookmarks fetched', {
    blogs,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

/**
 * GET /api/bookmarks/check/:blogId
 */
const checkBookmark = asyncHandler(async (req, res) => {
  const existing = await Bookmark.findOne({
    user: req.user._id,
    blog: req.params.blogId,
  });

  sendResponse(res, 200, 'Bookmark status', { isBookmarked: !!existing });
});

module.exports = {
  toggleBookmark,
  getBookmarks,
  checkBookmark,
};
