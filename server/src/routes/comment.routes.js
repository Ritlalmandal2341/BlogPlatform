const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const {
  getComments,
  createComment,
  updateComment,
  deleteComment,
  replyToComment,
} = require('../controllers/commentController');

const router = express.Router();

// Get comments for a blog (public)
router.get('/blog/:blogId', getComments);

// Protected routes
router.post(
  '/',
  protect,
  [
    body('content').trim().notEmpty().withMessage('Comment content is required'),
    body('blogId').custom((value, { req }) => {
      const id = value || req.body.blog;
      if (!id) {
        throw new Error('Blog ID is required');
      }
      return true;
    }),
  ],
  validate,
  createComment
);

router.put(
  '/:id',
  protect,
  [body('content').trim().notEmpty().withMessage('Comment content is required')],
  validate,
  updateComment
);

router.delete('/:id', protect, deleteComment);

router.post(
  '/:id/reply',
  protect,
  [body('content').trim().notEmpty().withMessage('Reply content is required')],
  validate,
  replyToComment
);

module.exports = router;
