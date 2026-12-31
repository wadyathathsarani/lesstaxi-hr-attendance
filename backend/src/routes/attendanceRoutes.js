const express = require('express');
const {
  checkIn,
  checkOut,
  getTodayAttendance,
  getAttendanceHistory,
} = require('../controllers/attendanceController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// All attendance self-service routes require an authenticated Employee
router.use(protect, authorize('employee'));

router.post('/check-in', checkIn);
router.post('/check-out', checkOut);
router.get('/today', getTodayAttendance);
router.get('/history', getAttendanceHistory);

module.exports = router;
