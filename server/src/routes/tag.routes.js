const express = require('express');
const { getTags, getTagBlogs } = require('../controllers/tagController');

const router = express.Router();

router.get('/', getTags);
router.get('/:name/blogs', getTagBlogs);

module.exports = router;
