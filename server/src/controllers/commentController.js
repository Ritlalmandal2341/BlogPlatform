const Comment = require('../models/Comment');
const Blog = require('../models/Blog');
const Notification = require('../models/Notification');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { sendResponse } = require('../utils/ApiResponse');

/**
 * GET /api/comments/blog/:blogId
 * Get all top-level comments for a blog with nested replies.
 */
const getComments = asyncHandler(async (req, res) => {
  const { blogId } = req.params;
  const { page = 1, limit = 20 } = req.query;

  // Get top-level comments
  const total = await Comment.countDocuments({ blog: blogId, parentComment: null });
  const comments = await Comment.find({ blog: blogId, parentComment: null })
    .populate('author', 'name username avatar')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(parseInt(limit));

  // Get replies for each top-level comment
  const commentsWithReplies = await Promise.all(
    comments.map(async (comment) => {
      const replies = await Comment.find({ parentComment: comment._id })
        .populate('author', 'name username avatar')
        .sort({ createdAt: 1 });
      return { ...comment.toObject(), replies };
    })
  );

  sendResponse(res, 200, 'Comments fetched successfully', {
    comments: commentsWithReplies,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

/**
 * POST /api/comments
 * Create a new comment on a blog.
 */
const createComment = asyncHandler(async (req, res) => {
  const { content } = req.body;
  const blogId = req.body.blogId || req.body.blog;

  const blog = await Blog.findById(blogId);
  if (!blog) throw new ApiError(404, 'Blog not found');

  const comment = await Comment.create({
    content,
    author: req.user._id,
    blog: blogId,
  });

  // Increment blog comments count
  blog.commentsCount += 1;
  await blog.save();

  // Create notification for blog author (if not self-commenting)
  if (blog.author.toString() !== req.user._id.toString()) {
    await Notification.create({
      recipient: blog.author,
      sender: req.user._id,
      type: 'comment',
      targetId: blog._id,
      targetType: 'blog',
      message: `${req.user.name} commented on your blog "${blog.title}"`,
    });
  }

  const populated = await Comment.findById(comment._id).populate('author', 'name username avatar');

  sendResponse(res, 201, 'Comment added successfully', { comment: populated });
});

/**
 * PUT /api/comments/:id
 * Edit own comment.
 */
const updateComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) throw new ApiError(404, 'Comment not found');

  if (comment.author.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Not authorized to edit this comment');
  }

  comment.content = req.body.content;
  comment.isEdited = true;
  await comment.save();

  const populated = await Comment.findById(comment._id).populate('author', 'name username avatar');

  sendResponse(res, 200, 'Comment updated successfully', { comment: populated });
});

/**
 * DELETE /api/comments/:id
 * Delete own comment and all its replies.
 */
const deleteComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) throw new ApiError(404, 'Comment not found');

  if (comment.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new ApiError(403, 'Not authorized to delete this comment');
  }

  // Count this comment + all its replies
  const replyCount = await Comment.countDocuments({ parentComment: comment._id });
  const totalDeleted = 1 + replyCount;

  // Delete replies
  await Comment.deleteMany({ parentComment: comment._id });
  // Delete the comment itself
  await Comment.findByIdAndDelete(comment._id);

  // Decrement blog comments count
  await Blog.findByIdAndUpdate(comment.blog, { $inc: { commentsCount: -totalDeleted } });

  sendResponse(res, 200, 'Comment deleted successfully');
});

/**
 * POST /api/comments/:id/reply
 * Reply to a comment.
 */
const replyToComment = asyncHandler(async (req, res) => {
  const parentComment = await Comment.findById(req.params.id);
  if (!parentComment) throw new ApiError(404, 'Parent comment not found');

  const blog = await Blog.findById(parentComment.blog);
  if (!blog) throw new ApiError(404, 'Blog not found');

  const reply = await Comment.create({
    content: req.body.content,
    author: req.user._id,
    blog: parentComment.blog,
    parentComment: parentComment._id,
  });

  // Increment blog comments count
  blog.commentsCount += 1;
  await blog.save();

  // Notify the parent comment author
  if (parentComment.author.toString() !== req.user._id.toString()) {
    await Notification.create({
      recipient: parentComment.author,
      sender: req.user._id,
      type: 'comment',
      targetId: blog._id,
      targetType: 'blog',
      message: `${req.user.name} replied to your comment on "${blog.title}"`,
    });
  }

  const populated = await Comment.findById(reply._id).populate('author', 'name username avatar');

  sendResponse(res, 201, 'Reply added successfully', { comment: populated });
});

module.exports = {
  getComments,
  createComment,
  updateComment,
  deleteComment,
  replyToComment,
};
