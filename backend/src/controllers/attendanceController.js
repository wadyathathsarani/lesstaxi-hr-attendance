const Attendance = require('../models/Attendance');
const {
  formatDateYYYYMMDD,
  calculateDurationMinutes,
  isValidMonthParam,
} = require('../utils/date');

/**
 * POST /api/attendance/check-in
 * Employee only: starts a new attendance session using server timestamp
 */
const checkIn = async (req, res, next) => {
  try {
    const employeeId = req.user._id;

    const existingActiveSession = await Attendance.findOne({
      employee: employeeId,
      checkOutTime: null,
    });

    if (existingActiveSession) {
      return res.status(400).json({
        success: false,
        message:
          'You are already checked in. Please check out before starting a new session.',
      });
    }

    const now = new Date();
    const today = formatDateYYYYMMDD(now);

    const session = await Attendance.create({
      employee: employeeId,
      date: today,
      checkInTime: now,
      checkOutTime: null,
      durationMinutes: 0,
    });

    return res.status(201).json({
      success: true,
      message: 'Checked in successfully.',
      session,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/attendance/check-out
 * Employee only: closes the active attendance session using server timestamp
 */
const checkOut = async (req, res, next) => {
  try {
    const employeeId = req.user._id;

    const activeSession = await Attendance.findOne({
      employee: employeeId,
      checkOutTime: null,
    }).sort({ checkInTime: -1 });

    if (!activeSession) {
      return res.status(400).json({
        success: false,
        message: 'No active check-in found. Please check in first.',
      });
    }

    const now = new Date();
    activeSession.checkOutTime = now;
    activeSession.durationMinutes = calculateDurationMinutes(
      activeSession.checkInTime,
      now
    );

    await activeSession.save();

    return res.status(200).json({
      success: true,
      message: 'Checked out successfully.',
      session: activeSession,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/attendance/today
 * Employee only: returns all sessions for today (chronological) plus summary fields
 */
const getTodayAttendance = async (req, res, next) => {
  try {
    const employeeId = req.user._id;
    const today = formatDateYYYYMMDD(new Date());

    const [sessions, activeSession] = await Promise.all([
      Attendance.find({
        employee: employeeId,
        date: today,
      }).sort({ checkInTime: 1 }),
      Attendance.findOne({
        employee: employeeId,
        checkOutTime: null,
      }).sort({ checkInTime: -1 }),
    ]);

    const totalMinutesToday = sessions.reduce((sum, session) => {
      if (session.checkOutTime) {
        return sum + (session.durationMinutes || 0);
      }
      return sum;
    }, 0);

    return res.status(200).json({
      success: true,
      date: today,
      isCheckedIn: Boolean(activeSession),
      activeSession: activeSession || null,
      totalMinutesToday,
      sessions,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/attendance/history?month=YYYY-MM
 * Employee only: returns logged-in employee's attendance history sorted newest first
 */
const getAttendanceHistory = async (req, res, next) => {
  try {
    const employeeId = req.user._id;
    const rawMonth =
      typeof req.query.month === 'string' ? req.query.month.trim() : '';

    const query = { employee: employeeId };

    if (rawMonth) {
      if (!isValidMonthParam(rawMonth)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid month filter. Please use YYYY-MM format (e.g., 2026-12).',
        });
      }
      query.date = { $regex: `^${rawMonth}-` };
    }

    const records = await Attendance.find(query).sort({ checkInTime: -1 });

    const totalMinutes = records.reduce((sum, rec) => {
      if (rec.checkOutTime) {
        return sum + (rec.durationMinutes || 0);
      }
      return sum;
    }, 0);

    return res.status(200).json({
      success: true,
      month: rawMonth || null,
      count: records.length,
      totalMinutes,
      records,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  checkIn,
  checkOut,
  getTodayAttendance,
  getAttendanceHistory,
};
