const express = require('express');
const { protect } = require('../middleware/auth');
const {
  toggleBookmark,
  getBookmarks,
  checkBookmark,
} = require('../controllers/bookmarkController');

const router = express.Router();

// All bookmark routes require auth
router.use(protect);

router.post('/toggle', toggleBookmark);
router.get('/', getBookmarks);
router.get('/check/:blogId', checkBookmark);

module.exports = router;
