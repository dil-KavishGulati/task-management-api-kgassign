/**
 * Task Service — the "brain" of the application.
 *
 * All task data lives here in a plain JavaScript array (in-memory).
 * This means data resets when the server restarts, which is fine for this project.
 *
 * This layer is intentionally kept separate from Express so it can be tested
 * or swapped out (e.g. replaced with a real database) without touching routes.
 */

let tasks = [];
let nextId = 1; // Simple auto-increment ID counter

// Priority weights used for sorting
const PRIORITY_WEIGHT = { low: 1, medium: 2, high: 3 };

/**
 * Return all tasks, optionally filtered and sorted.
 *
 * @param {object} options
 * @param {string} [options.status]   - Filter: 'pending' | 'in-progress' | 'completed'
 * @param {string} [options.priority] - Filter: 'low' | 'medium' | 'high'
 * @param {string} [options.sortBy]   - Field to sort by: 'createdAt' | 'dueDate' | 'priority'
 * @param {string} [options.order]    - Sort direction: 'asc' | 'desc'
 */
function getAllTasks({ status, priority, sortBy, order } = {}) {
  let result = [...tasks]; // shallow copy so we never mutate the original array

  // --- Filtering ---
  if (status) {
    result = result.filter((t) => t.status === status);
  }
  if (priority) {
    result = result.filter((t) => t.priority === priority);
  }

  // --- Sorting ---
  if (sortBy) {
    result.sort((a, b) => {
      let aVal;
      let bVal;

      if (sortBy === 'priority') {
        aVal = PRIORITY_WEIGHT[a.priority];
        bVal = PRIORITY_WEIGHT[b.priority];
      } else {
        // createdAt or dueDate — convert to timestamps for numeric comparison
        aVal = a[sortBy] ? new Date(a[sortBy]).getTime() : 0;
        bVal = b[sortBy] ? new Date(b[sortBy]).getTime() : 0;
      }

      return order === 'desc' ? bVal - aVal : aVal - bVal;
    });
  }

  return result;
}

/**
 * Find a single task by its ID string.
 * Returns null if not found (caller decides on the HTTP response).
 */
function getTaskById(id) {
  return tasks.find((t) => t.id === id) || null;
}

/**
 * Create a new task and store it.
 * Default status is 'pending', default priority is 'medium'.
 */
function createTask({ title, description, status = 'pending', priority = 'medium', dueDate }) {
  const now = new Date().toISOString();
  const task = {
    id: String(nextId++),
    title,
    description: description || null,
    status,
    priority,
    dueDate: dueDate || null,
    createdAt: now,
    updatedAt: now,
  };
  tasks.push(task);
  return task;
}

/**
 * Fully replace the editable fields of an existing task (PUT behaviour).
 * Returns the updated task, or null if not found.
 */
function updateTask(id, { title, description, status, priority, dueDate }) {
  const task = getTaskById(id);
  if (!task) return null;

  if (title !== undefined) task.title = title;
  if (description !== undefined) task.description = description;
  if (status !== undefined) task.status = status;
  if (priority !== undefined) task.priority = priority;
  if (dueDate !== undefined) task.dueDate = dueDate;
  task.updatedAt = new Date().toISOString();

  return task;
}

/**
 * Update only the status of a task (PATCH behaviour).
 * Returns { id, status, updatedAt } slice, or null if not found.
 */
function updateTaskStatus(id, status) {
  const task = getTaskById(id);
  if (!task) return null;

  task.status = status;
  task.updatedAt = new Date().toISOString();

  return task;
}

/**
 * Remove a task from the in-memory store.
 * Returns true on success, false if the task did not exist.
 */
function deleteTask(id) {
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) return false;
  tasks.splice(index, 1);
  return true;
}

module.exports = { getAllTasks, getTaskById, createTask, updateTask, updateTaskStatus, deleteTask };
