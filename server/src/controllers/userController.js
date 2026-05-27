const User = require('../models/User');
const Blog = require('../models/Blog');
const Notification = require('../models/Notification');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { sendResponse } = require('../utils/ApiResponse');
const cloudinary = require('../config/cloudinary');
const streamifier = require('streamifier');

/**
 * GET /api/users/:username
 * Public profile by username.
 */
const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findOne({ username: req.params.username })
    .select('-email');

  if (!user) throw new ApiError(404, 'User not found');

  const blogCount = await Blog.countDocuments({ author: user._id, status: 'published' });

  sendResponse(res, 200, 'Profile fetched successfully', {
    user: { ...user.toObject(), blogCount },
  });
});

/**
 * PUT /api/users/profile
 * Update own profile.
 */
const updateProfile = asyncHandler(async (req, res) => {
  const { name, bio, username, website, twitter, github, linkedin, socialLinks } = req.body;

  const updateData = {};
  if (name) updateData.name = name;
  if (bio !== undefined) updateData.bio = bio;

  // Handle username update
  if (username) {
    const formattedUsername = username.toLowerCase().trim().replace(/[^a-z0-9_-]/g, '');
    const usernameRegex = /^[a-zA-Z0-9_-]+$/;
    
    if (!usernameRegex.test(formattedUsername) || formattedUsername.length < 3 || formattedUsername.length > 30) {
      throw new ApiError(400, 'Username must be 3-30 characters and contain only letters, numbers, underscores, or hyphens');
    }

    if (formattedUsername !== req.user.username) {
      const existingUser = await User.findOne({ username: formattedUsername });
      if (existingUser) {
        throw new ApiError(400, 'Username is already taken');
      }
      updateData.username = formattedUsername;
    }
  }

  // Handle social links (both flat from FormData and nested)
  if (socialLinks) {
    updateData.socialLinks = socialLinks;
  } else if (website !== undefined || twitter !== undefined || github !== undefined || linkedin !== undefined) {
    updateData.socialLinks = {
      website: website !== undefined ? website : (req.user.socialLinks?.website || ''),
      twitter: twitter !== undefined ? twitter : (req.user.socialLinks?.twitter || ''),
      github: github !== undefined ? github : (req.user.socialLinks?.github || ''),
      linkedin: linkedin !== undefined ? linkedin : (req.user.socialLinks?.linkedin || ''),
    };
  }

  // Handle avatar upload
  if (req.file) {
    // Delete old avatar if exists
    if (req.user.avatar && req.user.avatar.includes('cloudinary.com')) {
      const publicId = req.user.avatar.split('/').slice(-2).join('/').split('.')[0];
      try {
        await cloudinary.uploader.destroy(publicId);
      } catch (err) {
        // Ignore error if old avatar doesn't exist
      }
    }

    let avatarUrl = '';
    const isCloudinaryConfigured = process.env.CLOUDINARY_CLOUD_NAME && 
                                  process.env.CLOUDINARY_CLOUD_NAME !== 'your-cloud-name';

    if (isCloudinaryConfigured) {
      try {
        const result = await new Promise((resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream(
            {
              folder: 'blog-platform/avatars',
              resource_type: 'image',
              transformation: [{ width: 300, height: 300, crop: 'fill', gravity: 'face', quality: 'auto' }],
            },
            (error, result) => {
              if (error) reject(error);
              else resolve(result);
            }
          );
          streamifier.createReadStream(req.file.buffer).pipe(stream);
        });
        avatarUrl = result.secure_url;
      } catch (cloudinaryError) {
        console.warn('Cloudinary upload failed, falling back to base64 data URI:', cloudinaryError);
        const base64Image = req.file.buffer.toString('base64');
        avatarUrl = `data:${req.file.mimetype};base64,${base64Image}`;
      }
    } else {
      const base64Image = req.file.buffer.toString('base64');
      avatarUrl = `data:${req.file.mimetype};base64,${base64Image}`;
    }

    updateData.avatar = avatarUrl;
  }

  const user = await User.findByIdAndUpdate(req.user._id, updateData, { new: true, runValidators: true });

  sendResponse(res, 200, 'Profile updated successfully', { user });
});

/**
 * POST /api/users/:id/follow
 * Toggle follow/unfollow.
 */
const followUser = asyncHandler(async (req, res) => {
  const targetId = req.params.id;
  const currentUserId = req.user._id;

  if (targetId === currentUserId.toString()) {
    throw new ApiError(400, 'You cannot follow yourself');
  }

  const targetUser = await User.findById(targetId);
  if (!targetUser) throw new ApiError(404, 'User not found');

  const isFollowing = targetUser.followers.includes(currentUserId);

  if (isFollowing) {
    // Unfollow
    await User.findByIdAndUpdate(targetId, { $pull: { followers: currentUserId } });
    await User.findByIdAndUpdate(currentUserId, { $pull: { following: targetId } });

    sendResponse(res, 200, `Unfollowed ${targetUser.name}`, { isFollowing: false });
  } else {
    // Follow
    await User.findByIdAndUpdate(targetId, { $addToSet: { followers: currentUserId } });
    await User.findByIdAndUpdate(currentUserId, { $addToSet: { following: targetId } });

    // Create notification
    await Notification.create({
      recipient: targetId,
      sender: currentUserId,
      type: 'follow',
      targetId: currentUserId,
      targetType: 'user',
      message: `${req.user.name} started following you`,
    });

    sendResponse(res, 200, `Following ${targetUser.name}`, { isFollowing: true });
  }
});

/**
 * GET /api/users/:id/followers
 */
const getFollowers = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
    .populate('followers', 'name username avatar bio');

  if (!user) throw new ApiError(404, 'User not found');

  sendResponse(res, 200, 'Followers fetched', { followers: user.followers });
});

/**
 * GET /api/users/:id/following
 */
const getFollowing = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
    .populate('following', 'name username avatar bio');

  if (!user) throw new ApiError(404, 'User not found');

  sendResponse(res, 200, 'Following fetched', { following: user.following });
});

module.exports = {
  getProfile,
  updateProfile,
  followUser,
  getFollowers,
  getFollowing,
};
