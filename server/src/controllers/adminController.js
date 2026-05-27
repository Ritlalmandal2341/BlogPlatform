const User = require('../models/User');
const Blog = require('../models/Blog');
const Comment = require('../models/Comment');
const Report = require('../models/Report');
const Like = require('../models/Like');
const Bookmark = require('../models/Bookmark');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { sendResponse } = require('../utils/ApiResponse');
const { ITEMS_PER_PAGE } = require('../config/constants');

/**
 * GET /api/admin/dashboard
 * Admin dashboard stats.
 */
const getDashboard = asyncHandler(async (req, res) => {
  const [totalUsers, totalBlogs, totalComments, pendingReports] = await Promise.all([
    User.countDocuments(),
    Blog.countDocuments(),
    Comment.countDocuments(),
    Report.countDocuments({ status: 'pending' }),
  ]);

  // Recent 7 days stats
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const [newUsers, newBlogs, newComments] = await Promise.all([
    User.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
    Blog.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
    Comment.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
  ]);

  // Recent activity
  const recentBlogs = await Blog.find()
    .populate('author', 'name username avatar')
    .sort({ createdAt: -1 })
    .limit(5);

  const recentUsers = await User.find()
    .select('name username avatar createdAt')
    .sort({ createdAt: -1 })
    .limit(5);

  sendResponse(res, 200, 'Dashboard stats fetched', {
    stats: {
      totalUsers,
      totalBlogs,
      totalComments,
      pendingReports,
      newUsers,
      newBlogs,
      newComments,
    },
    recentBlogs,
    recentUsers,
  });
});

/**
 * GET /api/admin/users
 * Paginated user list with search.
 */
const getUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = ITEMS_PER_PAGE, search, role } = req.query;

  const filter = {};
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { username: { $regex: search, $options: 'i' } },
    ];
  }
  if (role) filter.role = role;

  const total = await User.countDocuments(filter);
  const users = await User.find(filter)
    .select('-password')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(parseInt(limit));

  sendResponse(res, 200, 'Users fetched', {
    users,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

/**
 * PUT /api/admin/users/:id/ban
 * Toggle ban/unban.
 */
const toggleBan = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');

  if (user.role === 'admin') throw new ApiError(400, 'Cannot ban an admin');

  user.isBanned = !user.isBanned;
  await user.save();

  sendResponse(res, 200, `User ${user.isBanned ? 'banned' : 'unbanned'} successfully`, { user });
});

/**
 * PUT /api/admin/users/:id/role
 * Change user role.
 */
const changeRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!['user', 'admin'].includes(role)) {
    throw new ApiError(400, 'Invalid role');
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role },
    { new: true }
  );

  if (!user) throw new ApiError(404, 'User not found');

  sendResponse(res, 200, 'User role updated', { user });
});

/**
 * GET /api/admin/reports
 */
const getReports = asyncHandler(async (req, res) => {
  const { page = 1, limit = ITEMS_PER_PAGE, status } = req.query;

  const filter = {};
  if (status) filter.status = status;

  const total = await Report.countDocuments(filter);
  const reports = await Report.find(filter)
    .populate('reporter', 'name username avatar')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(parseInt(limit));

  sendResponse(res, 200, 'Reports fetched', {
    reports,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

/**
 * PUT /api/admin/reports/:id
 */
const updateReport = asyncHandler(async (req, res) => {
  const { status, adminNote } = req.body;

  const report = await Report.findByIdAndUpdate(
    req.params.id,
    { status, adminNote },
    { new: true }
  ).populate('reporter', 'name username avatar');

  if (!report) throw new ApiError(404, 'Report not found');

  sendResponse(res, 200, 'Report updated', { report });
});

/**
 * DELETE /api/admin/blogs/:id
 * Admin force-delete any blog.
 */
const adminDeleteBlog = asyncHandler(async (req, res) => {
  const blog = await Blog.findById(req.params.id);
  if (!blog) throw new ApiError(404, 'Blog not found');

  // Cascading cleanup
  await Comment.deleteMany({ blog: blog._id });
  await Like.deleteMany({ targetId: blog._id, targetType: 'blog' });
  await Bookmark.deleteMany({ blog: blog._id });

  await Blog.findByIdAndDelete(blog._id);

  sendResponse(res, 200, 'Blog deleted by admin');
});

module.exports = {
  getDashboard,
  getUsers,
  toggleBan,
  changeRole,
  getReports,
  updateReport,
  adminDeleteBlog,
};
