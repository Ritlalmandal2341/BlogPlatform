const express = require('express');

const router = express.Router();

// Health check
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString(),
  });
});

// Mount all route modules
router.use('/auth', require('./auth.routes'));
router.use('/users', require('./user.routes'));
router.use('/blogs', require('./blog.routes'));
router.use('/comments', require('./comment.routes'));
router.use('/categories', require('./category.routes'));
router.use('/tags', require('./tag.routes'));
router.use('/bookmarks', require('./bookmark.routes'));
router.use('/likes', require('./like.routes'));
router.use('/notifications', require('./notification.routes'));
router.use('/admin', require('./admin.routes'));
router.use('/upload', require('./upload.routes'));

module.exports = router;
