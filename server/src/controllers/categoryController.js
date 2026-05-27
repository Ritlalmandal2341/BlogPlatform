const Category = require('../models/Category');
const Blog = require('../models/Blog');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { sendResponse } = require('../utils/ApiResponse');
const { ITEMS_PER_PAGE, BLOG_STATUS } = require('../config/constants');

/**
 * GET /api/categories
 * List all categories.
 */
const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ blogCount: -1 });
  sendResponse(res, 200, 'Categories fetched successfully', { categories });
});

/**
 * GET /api/categories/:slug
 * Get a single category and its blogs.
 */
const getCategoryBySlug = asyncHandler(async (req, res) => {
  const category = await Category.findOne({ slug: req.params.slug });
  if (!category) throw new ApiError(404, 'Category not found');

  const { page = 1, limit = ITEMS_PER_PAGE } = req.query;

  const total = await Blog.countDocuments({
    category: category._id,
    status: BLOG_STATUS.PUBLISHED,
  });

  const blogs = await Blog.find({
    category: category._id,
    status: BLOG_STATUS.PUBLISHED,
  })
    .populate('author', 'name username avatar')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(parseInt(limit));

  sendResponse(res, 200, 'Category fetched', {
    category,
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
 * POST /api/categories (admin only)
 */
const createCategory = asyncHandler(async (req, res) => {
  const { name, description, image } = req.body;

  const existing = await Category.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });
  if (existing) throw new ApiError(400, 'Category already exists');

  const category = await Category.create({ name, description, image });
  sendResponse(res, 201, 'Category created successfully', { category });
});

/**
 * PUT /api/categories/:id (admin only)
 */
const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!category) throw new ApiError(404, 'Category not found');
  sendResponse(res, 200, 'Category updated successfully', { category });
});

/**
 * DELETE /api/categories/:id (admin only)
 */
const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found');

  // Remove category reference from blogs
  await Blog.updateMany({ category: category._id }, { $unset: { category: '' } });

  await Category.findByIdAndDelete(category._id);
  sendResponse(res, 200, 'Category deleted successfully');
});

module.exports = {
  getCategories,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory,
};
