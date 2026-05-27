const express = require('express');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
  getProfile,
  updateProfile,
  followUser,
  getFollowers,
  getFollowing,
} = require('../controllers/userController');

const router = express.Router();

// Public
router.get('/:username', getProfile);
router.get('/:id/followers', getFollowers);
router.get('/:id/following', getFollowing);

// Protected
router.put('/profile', protect, upload, updateProfile);
router.post('/:id/follow', protect, followUser);

module.exports = router;
