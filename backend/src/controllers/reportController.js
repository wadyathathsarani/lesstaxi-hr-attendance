const mongoose = require('mongoose');
const User = require('../models/User');
const Attendance = require('../models/Attendance');
const { formatMinutesToHours, isValidMonthParam } = require('../utils/date');

/**
 * GET /api/reports/attendance?employeeId=<id>&month=YYYY-MM
 * Admin only: returns a monthly attendance report grouped chronologically by date
 */
const getMonthlyAttendanceReport = async (req, res, next) => {
  try {
    const rawEmployeeId =
      typeof req.query.employeeId === 'string' ? req.query.employeeId.trim() : '';
    const rawMonth =
      typeof req.query.month === 'string' ? req.query.month.trim() : '';

    if (!rawEmployeeId || !mongoose.Types.ObjectId.isValid(rawEmployeeId)) {
      return res.status(400).json({
        success: false,
        message: 'A valid employeeId query parameter is required.',
      });
    }

    if (!rawMonth || !isValidMonthParam(rawMonth)) {
      return res.status(400).json({
        success: false,
        message: 'A valid month query parameter in YYYY-MM format is required.',
      });
    }

    const employee = await User.findOne({
      _id: rawEmployeeId,
      role: 'employee',
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found.',
      });
    }

    const records = await Attendance.find({
      employee: employee._id,
      date: { $regex: `^${rawMonth}-` },
    }).sort({ date: 1, checkInTime: 1 });

    // Group attendance sessions by date (chronological order preserved by Map)
    const groupedByDate = new Map();

    for (const record of records) {
      if (!groupedByDate.has(record.date)) {
        groupedByDate.set(record.date, {
          date: record.date,
          sessions: [],
          totalMinutes: 0,
        });
      }

      const dayEntry = groupedByDate.get(record.date);
      const isCompleted = record.checkOutTime !== null && record.checkOutTime !== undefined;
      const sessionMinutes = isCompleted ? record.durationMinutes || 0 : 0;

      dayEntry.sessions.push({
        _id: record._id,
        checkInTime: record.checkInTime,
        checkOutTime: record.checkOutTime,
        durationMinutes: record.durationMinutes || 0,
      });

      if (isCompleted) {
        dayEntry.totalMinutes += sessionMinutes;
      }
    }

    const dailyBreakdown = Array.from(groupedByDate.values()).map((day) => ({
      date: day.date,
      sessions: day.sessions,
      totalMinutes: day.totalMinutes,
      totalHoursFormatted: formatMinutesToHours(day.totalMinutes),
    }));

    const monthlyTotalMinutes = dailyBreakdown.reduce(
      (sum, day) => sum + day.totalMinutes,
      0
    );
    const totalDaysWorked = dailyBreakdown.length;
    const monthlyTotalHoursFormatted = formatMinutesToHours(monthlyTotalMinutes);

    return res.status(200).json({
      success: true,
      month: rawMonth,
      employee: {
        _id: employee._id,
        employeeId: employee.employeeId,
        fullName: employee.fullName,
        email: employee.email,
        department: employee.department,
        designation: employee.designation,
        isActive: employee.isActive,
      },
      monthlyTotalMinutes,
      monthlyTotalHoursFormatted,
      totalDaysWorked,
      totalSessions: records.length,
      dailyBreakdown,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getMonthlyAttendanceReport,
};
