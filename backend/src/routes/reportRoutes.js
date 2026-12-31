const express = require('express');
const { getMonthlyAttendanceReport } = require('../controllers/reportController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// All report endpoints require an authenticated Admin
router.use(protect, authorize('admin'));

router.get('/attendance', getMonthlyAttendanceReport);

module.exports = router;
