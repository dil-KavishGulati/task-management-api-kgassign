/**
 * Task Routes — maps URL paths + HTTP methods to controller functions.
 *
 * Think of this as a phone directory:
 *   "If someone calls POST /api/tasks, connect them to createTask."
 *
 * Validation middleware runs FIRST (before the controller) so bad data
 * is rejected early without ever reaching business logic.
 */

const express = require('express');
const router = express.Router();
const controller = require('../controllers/taskController');
const {
  validate,
  createTaskRules,
  updateTaskRules,
  updateStatusRules,
  queryRules,
} = require('../middleware/validation');

// GET  /api/tasks           → list all tasks (with optional filter/sort query params)
router.get('/', queryRules, validate, controller.getAllTasks);

// GET  /api/tasks/:id       → get one task by ID
router.get('/:id', controller.getTaskById);

// POST /api/tasks           → create a new task
router.post('/', createTaskRules, validate, controller.createTask);

// PUT  /api/tasks/:id       → replace all editable fields of a task
router.put('/:id', updateTaskRules, validate, controller.updateTask);

// PATCH /api/tasks/:id/status → update only the status field
router.patch('/:id/status', updateStatusRules, validate, controller.updateTaskStatus);

// DELETE /api/tasks/:id     → remove a task
router.delete('/:id', controller.deleteTask);

module.exports = router;
