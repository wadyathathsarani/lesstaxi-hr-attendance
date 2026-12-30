const express = require('express');
const {
  createEmployee,
  getEmployees,
  getEmployeeById,
  updateEmployee,
  deactivateEmployee,
  reactivateEmployee,
} = require('../controllers/employeeController');
const { protect, authorize } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const {
  createEmployeeSchema,
  updateEmployeeSchema,
} = require('../utils/validationSchemas');

const router = express.Router();

// All employee management routes require an authenticated Admin
router.use(protect, authorize('admin'));

router.post('/', validate(createEmployeeSchema), createEmployee);
router.get('/', getEmployees);
router.get('/:id', getEmployeeById);
router.put('/:id', validate(updateEmployeeSchema), updateEmployee);
router.patch('/:id/deactivate', deactivateEmployee);
router.patch('/:id/reactivate', reactivateEmployee);

module.exports = router;
