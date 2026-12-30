const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const User = require('../models/User');
const { sanitizeUser } = require('../utils/jwt');
const { generateTemporaryPassword } = require('../utils/password');

const SALT_ROUNDS = 12;

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const validateObjectId = (id, res) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({
      success: false,
      message: 'Invalid employee ID format.',
    });
    return false;
  }
  return true;
};

/**
 * POST /api/employees
 * Admin only: create a new employee account with a hashed temporary password
 */
const createEmployee = async (req, res, next) => {
  try {
    const {
      employeeId,
      fullName,
      email,
      phone,
      department,
      designation,
      temporaryPassword,
    } = req.body;

    const existingUser = await User.findOne({
      $or: [{ email }, { employeeId }],
    });

    if (existingUser) {
      if (existingUser.email === email && existingUser.employeeId === employeeId) {
        return res.status(409).json({
          success: false,
          message: 'Both the Employee ID and email address are already in use.',
        });
      }
      if (existingUser.email === email) {
        return res.status(409).json({
          success: false,
          message: 'An account with this email address already exists.',
        });
      }
      return res.status(409).json({
        success: false,
        message: `Employee ID "${employeeId}" is already in use.`,
      });
    }

    const plainTemporaryPassword = temporaryPassword || generateTemporaryPassword(12);
    const passwordHash = await bcrypt.hash(plainTemporaryPassword, SALT_ROUNDS);

    const employee = await User.create({
      employeeId,
      fullName,
      email,
      passwordHash,
      role: 'employee',
      phone: phone || '',
      department: department || '',
      designation: designation || '',
      isActive: true,
      mustChangePassword: true,
    });

    return res.status(201).json({
      success: true,
      message: 'Employee created successfully.',
      employee: sanitizeUser(employee),
      temporaryPassword: plainTemporaryPassword,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/employees?search=
 * Admin only: list all employees (role: 'employee'), optional case-insensitive search by fullName
 */
const getEmployees = async (req, res, next) => {
  try {
    const query = { role: 'employee' };

    const rawSearch = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    if (rawSearch) {
      query.fullName = { $regex: escapeRegex(rawSearch), $options: 'i' };
    }

    const employees = await User.find(query).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: employees.length,
      employees: employees.map(sanitizeUser),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/employees/:id
 * Admin only: view a single employee profile
 */
const getEmployeeById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!validateObjectId(id, res)) return;

    const employee = await User.findOne({ _id: id, role: 'employee' });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found.',
      });
    }

    return res.status(200).json({
      success: true,
      employee: sanitizeUser(employee),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PUT /api/employees/:id
 * Admin only: update employee details (fullName, email, phone, department, designation)
 * Never modifies passwordHash or role
 */
const updateEmployee = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!validateObjectId(id, res)) return;

    const employee = await User.findOne({ _id: id, role: 'employee' });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found.',
      });
    }

    const { fullName, email, phone, department, designation } = req.body;

    if (email !== employee.email) {
      const emailTaken = await User.findOne({
        email,
        _id: { $ne: employee._id },
      });

      if (emailTaken) {
        return res.status(409).json({
          success: false,
          message: 'Another account with this email address already exists.',
        });
      }
    }

    employee.fullName = fullName;
    employee.email = email;
    employee.phone = phone ?? '';
    employee.department = department ?? '';
    employee.designation = designation ?? '';

    await employee.save();

    return res.status(200).json({
      success: true,
      message: 'Employee updated successfully.',
      employee: sanitizeUser(employee),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/employees/:id/deactivate
 * Admin only: deactivate an employee account (isActive = false)
 */
const deactivateEmployee = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!validateObjectId(id, res)) return;

    const employee = await User.findOne({ _id: id, role: 'employee' });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found.',
      });
    }

    if (!employee.isActive) {
      return res.status(200).json({
        success: true,
        message: 'Employee account is already deactivated.',
        employee: sanitizeUser(employee),
      });
    }

    employee.isActive = false;
    await employee.save();

    return res.status(200).json({
      success: true,
      message: 'Employee account deactivated successfully.',
      employee: sanitizeUser(employee),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/employees/:id/reactivate
 * Admin only: reactivate a previously deactivated employee account (isActive = true)
 */
const reactivateEmployee = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!validateObjectId(id, res)) return;

    const employee = await User.findOne({ _id: id, role: 'employee' });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found.',
      });
    }

    if (employee.isActive) {
      return res.status(200).json({
        success: true,
        message: 'Employee account is already active.',
        employee: sanitizeUser(employee),
      });
    }

    employee.isActive = true;
    await employee.save();

    return res.status(200).json({
      success: true,
      message: 'Employee account reactivated successfully.',
      employee: sanitizeUser(employee),
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createEmployee,
  getEmployees,
  getEmployeeById,
  updateEmployee,
  deactivateEmployee,
  reactivateEmployee,
};
