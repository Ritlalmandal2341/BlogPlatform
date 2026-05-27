const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const {
  getDashboard,
  getUsers,
  toggleBan,
  changeRole,
  getReports,
  updateReport,
  adminDeleteBlog,
} = require('../controllers/adminController');

const router = express.Router();

// All admin routes require auth + admin role
router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboard);
router.get('/users', getUsers);
router.put('/users/:id/ban', toggleBan);
router.put('/users/:id/role', changeRole);
router.get('/reports', getReports);
router.put('/reports/:id', updateReport);
router.delete('/blogs/:id', adminDeleteBlog);

module.exports = router;
