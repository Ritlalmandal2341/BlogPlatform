const Like = require('../models/Like');
const Blog = require('../models/Blog');
const Comment = require('../models/Comment');
const Notification = require('../models/Notification');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { sendResponse } = require('../utils/ApiResponse');

/**
 * POST /api/likes/toggle
 * Toggle like on a blog or comment.
 */
const toggleLike = asyncHandler(async (req, res) => {
  const { targetId, targetType } = req.body;

  if (!targetId || !targetType) {
    throw new ApiError(400, 'targetId and targetType are required');
  }

  if (!['blog', 'comment'].includes(targetType)) {
    throw new ApiError(400, 'targetType must be "blog" or "comment"');
  }

  const existing = await Like.findOne({
    user: req.user._id,
    targetId,
    targetType,
  });

  if (existing) {
    // Unlike
    await Like.findByIdAndDelete(existing._id);

    // Decrement count
    if (targetType === 'blog') {
      await Blog.findByIdAndUpdate(targetId, { $inc: { likesCount: -1 } });
    } else {
      await Comment.findByIdAndUpdate(targetId, { $inc: { likesCount: -1 } });
    }

    sendResponse(res, 200, 'Unliked', { isLiked: false });
  } else {
    // Like
    await Like.create({
      user: req.user._id,
      targetId,
      targetType,
    });

    // Increment count
    if (targetType === 'blog') {
      const blog = await Blog.findByIdAndUpdate(targetId, { $inc: { likesCount: 1 } }, { new: true });

      // Notify blog author
      if (blog && blog.author.toString() !== req.user._id.toString()) {
        await Notification.create({
          recipient: blog.author,
          sender: req.user._id,
          type: 'like',
          targetId: blog._id,
          targetType: 'blog',
          message: `${req.user.name} liked your blog "${blog.title}"`,
        });
      }
    } else {
      const comment = await Comment.findByIdAndUpdate(targetId, { $inc: { likesCount: 1 } }, { new: true });

      // Notify comment author
      if (comment && comment.author.toString() !== req.user._id.toString()) {
        await Notification.create({
          recipient: comment.author,
          sender: req.user._id,
          type: 'like',
          targetId: comment._id,
          targetType: 'comment',
          message: `${req.user.name} liked your comment`,
        });
      }
    }

    sendResponse(res, 200, 'Liked', { isLiked: true });
  }
});

/**
 * GET /api/likes/check
 * Check if user has liked a target.
 */
const checkLike = asyncHandler(async (req, res) => {
  const { targetId, targetType } = req.query;

  const existing = await Like.findOne({
    user: req.user._id,
    targetId,
    targetType,
  });

  sendResponse(res, 200, 'Like status', { isLiked: !!existing });
});

module.exports = {
  toggleLike,
  checkLike,
};
