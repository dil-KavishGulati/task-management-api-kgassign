/**
 * Validation middleware using express-validator.
 *
 * Middleware = a function that runs BETWEEN receiving a request and sending a response.
 * It checks if the incoming data is correct before the controller even runs.
 *
 * If validation fails we immediately reply with a 400 error and never touch the DB.
 */

const { body, query, validationResult } = require('express-validator');

const VALID_STATUSES = ['pending', 'in-progress', 'completed'];
const VALID_PRIORITIES = ['low', 'medium', 'high'];
const VALID_SORT_FIELDS = ['createdAt', 'dueDate', 'priority'];
const VALID_ORDERS = ['asc', 'desc'];

/**
 * Run after all rule chains to collect errors and respond if any exist.
 * If no errors, it calls next() to continue to the controller.
 */
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: errors.array()[0].msg, // Return only the first error message
    });
  }
  next();
}

/** Rules applied when creating a task (POST /api/tasks) */
const createTaskRules = [
  body('title')
    .notEmpty().withMessage('Task title is required')
    .isLength({ max: 200 }).withMessage('Title must not exceed 200 characters'),
  body('status')
    .optional()
    .isIn(VALID_STATUSES).withMessage('Status must be pending, in-progress, or completed'),
  body('priority')
    .optional()
    .isIn(VALID_PRIORITIES).withMessage('Priority must be low, medium, or high'),
  body('dueDate')
    .optional({ nullable: true, checkFalsy: true })
    .isISO8601().withMessage('dueDate must be a valid ISO date string'),
];

/** Rules applied when fully updating a task (PUT /api/tasks/:id) */
const updateTaskRules = [
  body('title')
    .optional()
    .notEmpty().withMessage('Title cannot be empty')
    .isLength({ max: 200 }).withMessage('Title must not exceed 200 characters'),
  body('status')
    .optional()
    .isIn(VALID_STATUSES).withMessage('Status must be pending, in-progress, or completed'),
  body('priority')
    .optional()
    .isIn(VALID_PRIORITIES).withMessage('Priority must be low, medium, or high'),
  body('dueDate')
    .optional({ nullable: true, checkFalsy: true })
    .isISO8601().withMessage('dueDate must be a valid ISO date string'),
];

/** Rules applied when updating only status (PATCH /api/tasks/:id/status) */
const updateStatusRules = [
  body('status')
    .notEmpty().withMessage('Status is required')
    .isIn(VALID_STATUSES).withMessage('Status must be pending, in-progress, or completed'),
];

/** Rules applied to query parameters on GET /api/tasks */
const queryRules = [
  query('status')
    .optional()
    .isIn(VALID_STATUSES).withMessage('Invalid status filter'),
  query('priority')
    .optional()
    .isIn(VALID_PRIORITIES).withMessage('Invalid priority filter'),
  query('sortBy')
    .optional()
    .isIn(VALID_SORT_FIELDS).withMessage('sortBy must be createdAt, dueDate, or priority'),
  query('order')
    .optional()
    .isIn(VALID_ORDERS).withMessage('order must be asc or desc'),
];

module.exports = { validate, createTaskRules, updateTaskRules, updateStatusRules, queryRules };
