const { z } = require('zod');
const { STATUSES, JOB_TYPES } = require('../constants');

// "" from an empty <input type="date"> means "no date"; null clears an existing date.
const dateField = z.preprocess(
  (v) => (v === '' ? null : v),
  z.union([z.null(), z.coerce.date()]).optional()
);
const text = (max) => z.string().trim().max(max).optional();

const applicationFields = {
  company: z.string().trim().min(1, 'Company is required').max(100),
  role: z.string().trim().min(1, 'Role is required').max(100),
  status: z.enum(STATUSES).optional(),
  jobType: z.enum(JOB_TYPES).optional(),
  location: text(100),
  source: text(100),
  stipend: text(60),
  notes: text(2000),
  link: z.union([z.literal(''), z.string().trim().url('Enter a valid link, including https://').max(500)]).optional(),
  deadline: dateField,
  appliedOn: dateField,
};

const createApplicationSchema = z.object(applicationFields);
const updateApplicationSchema = z
  .object(applicationFields)
  .partial()
  .refine((o) => Object.keys(o).length > 0, { message: 'Provide at least one field to update' });
const statusSchema = z.object({ status: z.enum(STATUSES) });

const listQuerySchema = z.object({
  status: z.enum(STATUSES).optional(),
  jobType: z.enum(JOB_TYPES).optional(),
  q: z.string().trim().max(100).optional(),
  sort: z.enum(['newest', 'oldest', 'deadline', 'company']).default('newest'),
});
const statsQuerySchema = z.object({
  today: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'today must be YYYY-MM-DD').optional(),
});

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password must be at most 72 characters')
    .regex(/[A-Za-z]/, 'Password needs at least one letter')
    .regex(/\d/, 'Password needs at least one number'),
});
const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

module.exports = {
  createApplicationSchema,
  updateApplicationSchema,
  statusSchema,
  listQuerySchema,
  statsQuerySchema,
  registerSchema,
  loginSchema,
};
