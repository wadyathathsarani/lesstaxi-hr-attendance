const { z } = require('zod');

const loginSchema = z.object({
  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .min(1, 'Email is required')
    .email('Please provide a valid email address')
    .transform((val) => val.toLowerCase()),
  password: z
    .string({ required_error: 'Password is required' })
    .min(1, 'Password is required'),
});

const changePasswordSchema = z
  .object({
    currentPassword: z
      .string({ required_error: 'Current password is required' })
      .min(1, 'Current password is required'),
    newPassword: z
      .string({ required_error: 'New password is required' })
      .min(8, 'New password must be at least 8 characters long')
      .max(128, 'New password must be at most 128 characters long')
      .regex(/[A-Z]/, 'New password must contain at least one uppercase letter')
      .regex(/[a-z]/, 'New password must contain at least one lowercase letter')
      .regex(/[0-9]/, 'New password must contain at least one number')
      .regex(/[^A-Za-z0-9]/, 'New password must contain at least one special character'),
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: 'New password must be different from your current password',
    path: ['newPassword'],
  });

const createEmployeeSchema = z.object({
  employeeId: z
    .string({ required_error: 'Employee ID is required' })
    .trim()
    .min(2, 'Employee ID must be at least 2 characters long')
    .max(30, 'Employee ID must be at most 30 characters long')
    .regex(
      /^[A-Za-z0-9_-]+$/,
      'Employee ID can only contain letters, numbers, hyphens, and underscores'
    )
    .transform((val) => val.toUpperCase()),
  fullName: z
    .string({ required_error: 'Full name is required' })
    .trim()
    .min(2, 'Full name must be at least 2 characters long')
    .max(100, 'Full name must be at most 100 characters long'),
  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .min(1, 'Email is required')
    .email('Please provide a valid email address')
    .transform((val) => val.toLowerCase()),
  phone: z
    .string()
    .trim()
    .max(30, 'Phone number must be at most 30 characters long')
    .optional()
    .default(''),
  department: z
    .string()
    .trim()
    .max(80, 'Department must be at most 80 characters long')
    .optional()
    .default(''),
  designation: z
    .string()
    .trim()
    .max(80, 'Designation must be at most 80 characters long')
    .optional()
    .default(''),
  temporaryPassword: z
    .string()
    .optional()
    .transform((val) => (val === undefined || val === '' ? undefined : val))
    .refine(
      (val) => val === undefined || (val.length >= 8 && val.length <= 128),
      'Temporary password must be between 8 and 128 characters long'
    ),
});

const updateEmployeeSchema = z.object({
  fullName: z
    .string({ required_error: 'Full name is required' })
    .trim()
    .min(2, 'Full name must be at least 2 characters long')
    .max(100, 'Full name must be at most 100 characters long'),
  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .min(1, 'Email is required')
    .email('Please provide a valid email address')
    .transform((val) => val.toLowerCase()),
  phone: z
    .string()
    .trim()
    .max(30, 'Phone number must be at most 30 characters long')
    .optional()
    .default(''),
  department: z
    .string()
    .trim()
    .max(80, 'Department must be at most 80 characters long')
    .optional()
    .default(''),
  designation: z
    .string()
    .trim()
    .max(80, 'Designation must be at most 80 characters long')
    .optional()
    .default(''),
});

module.exports = {
  loginSchema,
  changePasswordSchema,
  createEmployeeSchema,
  updateEmployeeSchema,
};
