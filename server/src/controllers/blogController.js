const slugify = require('slugify');
const Blog = require('../models/Blog');
const Comment = require('../models/Comment');
const Like = require('../models/Like');
const Bookmark = require('../models/Bookmark');
const Tag = require('../models/Tag');
const Category = require('../models/Category');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { sendResponse } = require('../utils/ApiResponse');
const cloudinary = require('../config/cloudinary');
const streamifier = require('streamifier');
const { ITEMS_PER_PAGE, BLOG_STATUS } = require('../config/constants');

/**
 * Upload a buffer to Cloudinary with fallback to base64.
 */
const uploadToCloudinary = async (buffer, mimeType = 'image/jpeg', folder = 'blog-platform/thumbnails') => {
  const isCloudinaryConfigured = process.env.CLOUDINARY_CLOUD_NAME && 
                                process.env.CLOUDINARY_CLOUD_NAME !== 'your-cloud-name';

  if (isCloudinaryConfigured) {
    try {
      const result = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder, resource_type: 'image', transformation: [{ width: 1200, height: 630, crop: 'fill', quality: 'auto' }] },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );
        streamifier.createReadStream(buffer).pipe(stream);
      });
      return { secure_url: result.secure_url, public_id: result.public_id };
    } catch (cloudinaryError) {
      console.warn('Cloudinary upload failed, falling back to base64 data URI:', cloudinaryError);
      const base64Image = buffer.toString('base64');
      return { secure_url: `data:${mimeType};base64,${base64Image}`, public_id: '' };
    }
  } else {
    const base64Image = buffer.toString('base64');
    return { secure_url: `data:${mimeType};base64,${base64Image}`, public_id: '' };
  }
};

/**
 * Generate a unique slug for a blog title.
 */
const generateUniqueSlug = async (title) => {
  let slug = slugify(title, { lower: true, strict: true });
  let existing = await Blog.findOne({ slug });
  let counter = 1;
  while (existing) {
    slug = `${slugify(title, { lower: true, strict: true })}-${counter}`;
    existing = await Blog.findOne({ slug });
    counter++;
  }
  return slug;
};

/**
 * Sync tags: create new tags and update blog counts.
 */
const syncTags = async (tags) => {
  if (!tags || tags.length === 0) return;
  for (const tagName of tags) {
    await Tag.findOneAndUpdate(
      { name: tagName.toLowerCase().trim() },
      { $inc: { blogCount: 1 } },
      { upsert: true, new: true }
    );
  }
};

/**
 * GET /api/blogs
 * List published blogs with pagination and filters.
 */
const getBlogs = asyncHandler(async (req, res) => {
  const { page = 1, limit = ITEMS_PER_PAGE, category, tag, sort = 'latest', author } = req.query;

  const filter = { status: BLOG_STATUS.PUBLISHED };

  if (category) {
    const cat = await Category.findOne({ slug: category });
    if (cat) filter.category = cat._id;
  }
  if (tag) filter.tags = tag.toLowerCase();
  if (author) filter.author = author;

  let sortOption = { createdAt: -1 };
  if (sort === 'popular') sortOption = { likesCount: -1, views: -1 };
  if (sort === 'trending') sortOption = { views: -1, createdAt: -1 };

  const total = await Blog.countDocuments(filter);
  const blogs = await Blog.find(filter)
    .populate('author', 'name username avatar')
    .populate('category', 'name slug')
    .sort(sortOption)
    .skip((page - 1) * limit)
    .limit(parseInt(limit));

  sendResponse(res, 200, 'Blogs fetched successfully', {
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
 * GET /api/blogs/trending
 */
const getTrendingBlogs = asyncHandler(async (req, res) => {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const blogs = await Blog.find({
    status: BLOG_STATUS.PUBLISHED,
    createdAt: { $gte: sevenDaysAgo },
  })
    .populate('author', 'name username avatar')
    .populate('category', 'name slug')
    .sort({ views: -1, likesCount: -1 })
    .limit(10);

  sendResponse(res, 200, 'Trending blogs fetched', { blogs });
});

/**
 * GET /api/blogs/featured
 */
const getFeaturedBlogs = asyncHandler(async (req, res) => {
  const blogs = await Blog.find({
    status: BLOG_STATUS.PUBLISHED,
    isFeatured: true,
  })
    .populate('author', 'name username avatar')
    .populate('category', 'name slug')
    .sort({ createdAt: -1 })
    .limit(6);

  sendResponse(res, 200, 'Featured blogs fetched', { blogs });
});

/**
 * GET /api/blogs/search
 */
const searchBlogs = asyncHandler(async (req, res) => {
  const { q, page = 1, limit = ITEMS_PER_PAGE } = req.query;

  if (!q) throw new ApiError(400, 'Search query is required');

  const filter = {
    status: BLOG_STATUS.PUBLISHED,
    $text: { $search: q },
  };

  const total = await Blog.countDocuments(filter);
  const blogs = await Blog.find(filter, { score: { $meta: 'textScore' } })
    .populate('author', 'name username avatar')
    .populate('category', 'name slug')
    .sort({ score: { $meta: 'textScore' } })
    .skip((page - 1) * limit)
    .limit(parseInt(limit));

  sendResponse(res, 200, 'Search results', {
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
 * GET /api/blogs/user/:userId
 */
const getUserBlogs = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { page = 1, limit = ITEMS_PER_PAGE, status } = req.query;

  const filter = { author: userId };

  // If the requesting user is not the author, only show published
  if (!req.user || req.user._id.toString() !== userId) {
    filter.status = BLOG_STATUS.PUBLISHED;
  } else if (status) {
    filter.status = status;
  }

  const total = await Blog.countDocuments(filter);
  const blogs = await Blog.find(filter)
    .populate('author', 'name username avatar')
    .populate('category', 'name slug')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(parseInt(limit));

  sendResponse(res, 200, 'User blogs fetched', {
    blogs,
    pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) },
  });
});

/**
 * GET /api/blogs/:slug
 */
const getBlogBySlug = asyncHandler(async (req, res) => {
  const blog = await Blog.findOneAndUpdate(
    { slug: req.params.slug, status: BLOG_STATUS.PUBLISHED },
    { $inc: { views: 1 } },
    { new: true }
  )
    .populate('author', 'name username avatar bio followers')
    .populate('category', 'name slug');

  if (!blog) throw new ApiError(404, 'Blog not found');

  sendResponse(res, 200, 'Blog fetched successfully', { blog });
});

/**
 * POST /api/blogs
 */
const createBlog = asyncHandler(async (req, res) => {
  const { title, content, category, tags, status } = req.body;
  let { description } = req.body;

  // Auto-generate description from content if not provided
  if (!description || !description.trim()) {
    const stripped = content.replace(/<[^>]*>/g, '').trim();
    description = stripped.substring(0, 160) + (stripped.length > 160 ? '...' : '');
  }

  const slug = await generateUniqueSlug(title);

  let thumbnail = '';
  let thumbnailPublicId = '';

  if (req.file) {
    const result = await uploadToCloudinary(req.file.buffer, req.file.mimetype);
    thumbnail = result.secure_url;
    thumbnailPublicId = result.public_id;
  }

  const parsedTags = tags ? (typeof tags === 'string' ? JSON.parse(tags) : tags) : [];

  const blog = await Blog.create({
    title,
    slug,
    description,
    content,
    thumbnail,
    thumbnailPublicId,
    author: req.user._id,
    category: category || undefined,
    tags: parsedTags.map((t) => t.toLowerCase().trim()),
    status: status || BLOG_STATUS.DRAFT,
  });

  // Sync tags
  await syncTags(blog.tags);

  // Update category blog count
  if (blog.category && blog.status === BLOG_STATUS.PUBLISHED) {
    await Category.findByIdAndUpdate(blog.category, { $inc: { blogCount: 1 } });
  }

  const populated = await Blog.findById(blog._id)
    .populate('author', 'name username avatar')
    .populate('category', 'name slug');

  sendResponse(res, 201, 'Blog created successfully', { blog: populated });
});

/**
 * PUT /api/blogs/:id
 */
const updateBlog = asyncHandler(async (req, res) => {
  let blog = await Blog.findById(req.params.id);
  if (!blog) throw new ApiError(404, 'Blog not found');

  if (blog.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new ApiError(403, 'Not authorized to update this blog');
  }

  const { title, description, content, category, tags, status } = req.body;

  if (title && title !== blog.title) {
    blog.slug = await generateUniqueSlug(title);
    blog.title = title;
  }
  if (description) blog.description = description;
  if (content) blog.content = content;
  if (category) blog.category = category;
  if (status) blog.status = status;

  if (tags) {
    const parsedTags = typeof tags === 'string' ? JSON.parse(tags) : tags;
    blog.tags = parsedTags.map((t) => t.toLowerCase().trim());
  }

  if (req.file) {
    // Delete old thumbnail
    if (blog.thumbnailPublicId && blog.thumbnail && blog.thumbnail.includes('cloudinary.com')) {
      try {
        await cloudinary.uploader.destroy(blog.thumbnailPublicId);
      } catch (err) {
        // Ignore error
      }
    }
    const result = await uploadToCloudinary(req.file.buffer, req.file.mimetype);
    blog.thumbnail = result.secure_url;
    blog.thumbnailPublicId = result.public_id;
  }

  await blog.save();

  const populated = await Blog.findById(blog._id)
    .populate('author', 'name username avatar')
    .populate('category', 'name slug');

  sendResponse(res, 200, 'Blog updated successfully', { blog: populated });
});

/**
 * DELETE /api/blogs/:id
 */
const deleteBlog = asyncHandler(async (req, res) => {
  const blog = await Blog.findById(req.params.id);
  if (!blog) throw new ApiError(404, 'Blog not found');

  if (blog.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new ApiError(403, 'Not authorized to delete this blog');
  }

  // Delete thumbnail from cloudinary
  if (blog.thumbnailPublicId) {
    await cloudinary.uploader.destroy(blog.thumbnailPublicId);
  }

  // Cascading cleanup
  await Comment.deleteMany({ blog: blog._id });
  await Like.deleteMany({ targetId: blog._id, targetType: 'blog' });
  await Bookmark.deleteMany({ blog: blog._id });

  // Update category count
  if (blog.category && blog.status === BLOG_STATUS.PUBLISHED) {
    await Category.findByIdAndUpdate(blog.category, { $inc: { blogCount: -1 } });
  }

  // Update tag counts
  for (const tagName of blog.tags) {
    await Tag.findOneAndUpdate({ name: tagName }, { $inc: { blogCount: -1 } });
  }

  await Blog.findByIdAndDelete(blog._id);

  sendResponse(res, 200, 'Blog deleted successfully');
});

/**
 * PATCH /api/blogs/:id/toggle-publish
 */
const togglePublish = asyncHandler(async (req, res) => {
  const blog = await Blog.findById(req.params.id);
  if (!blog) throw new ApiError(404, 'Blog not found');

  if (blog.author.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Not authorized');
  }

  const wasPublished = blog.status === BLOG_STATUS.PUBLISHED;
  blog.status = wasPublished ? BLOG_STATUS.DRAFT : BLOG_STATUS.PUBLISHED;

  if (!wasPublished) {
    blog.publishedAt = new Date();
    if (blog.category) {
      await Category.findByIdAndUpdate(blog.category, { $inc: { blogCount: 1 } });
    }
  } else {
    if (blog.category) {
      await Category.findByIdAndUpdate(blog.category, { $inc: { blogCount: -1 } });
    }
  }

  await blog.save();

  sendResponse(res, 200, `Blog ${wasPublished ? 'unpublished' : 'published'} successfully`, { blog });
});

module.exports = {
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
};
