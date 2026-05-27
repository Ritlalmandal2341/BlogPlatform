const express = require('express');
const { protect } = require('../middleware/auth');
const { toggleLike, checkLike } = require('../controllers/likeController');

const router = express.Router();

router.use(protect);

router.post('/toggle', toggleLike);
router.get('/check', checkLike);

module.exports = router;
