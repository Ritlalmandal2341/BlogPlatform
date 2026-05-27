const cloudinary = require('../config/cloudinary');
const streamifier = require('streamifier');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { sendResponse } = require('../utils/ApiResponse');

/**
 * POST /api/upload
 * Upload an image to Cloudinary (for rich text editor).
 */
const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'No image file provided');

  let url = '';
  let publicId = '';

  const isCloudinaryConfigured = process.env.CLOUDINARY_CLOUD_NAME && 
                                process.env.CLOUDINARY_CLOUD_NAME !== 'your-cloud-name';

  if (isCloudinaryConfigured) {
    try {
      const result = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: 'blog-platform/content',
            resource_type: 'image',
            transformation: [{ quality: 'auto', fetch_format: 'auto' }],
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );
        streamifier.createReadStream(req.file.buffer).pipe(stream);
      });
      url = result.secure_url;
      publicId = result.public_id;
    } catch (cloudinaryError) {
      console.warn('Cloudinary upload failed, falling back to base64 data URI:', cloudinaryError);
      const base64Image = req.file.buffer.toString('base64');
      url = `data:${req.file.mimetype};base64,${base64Image}`;
    }
  } else {
    const base64Image = req.file.buffer.toString('base64');
    url = `data:${req.file.mimetype};base64,${base64Image}`;
  }

  sendResponse(res, 200, 'Image uploaded successfully', {
    url,
    publicId,
  });
});

module.exports = {
  uploadImage,
};
