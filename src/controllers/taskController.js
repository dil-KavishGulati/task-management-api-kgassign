/**
 * Task Controller — the "traffic cop" between routes and the service layer.
 *
 * Each function here:
 *  1. Reads data from the request (params, query, body)
 *  2. Calls the service to do the actual work
 *  3. Emits a WebSocket event so connected clients get notified
 *  4. Sends the HTTP response
 *
 * Controllers intentionally contain NO business logic — that all lives in taskService.js.
 */

const taskService = require('../services/taskService');
const { emitEvent } = require('../websocket/socketServer');

function getAllTasks(req, res) {
  const { status, priority, sortBy, order } = req.query;
  const tasks = taskService.getAllTasks({ status, priority, sortBy, order });
  res.status(200).json({ success: true, data: tasks });
}

function getTaskById(req, res) {
  const task = taskService.getTaskById(req.params.id);
  if (!task) {
    return res.status(404).json({ success: false, error: 'Task not found' });
  }
  res.status(200).json({ success: true, data: task });
}

function createTask(req, res) {
  const task = taskService.createTask(req.body);
  emitEvent('task-created', task);
  res.status(201).json({ success: true, data: task });
}

function updateTask(req, res) {
  const task = taskService.updateTask(req.params.id, req.body);
  if (!task) {
    return res.status(404).json({ success: false, error: 'Task not found' });
  }
  emitEvent('task-updated', task);
  res.status(200).json({ success: true, data: task });
}

function updateTaskStatus(req, res) {
  const task = taskService.updateTaskStatus(req.params.id, req.body.status);
  if (!task) {
    return res.status(404).json({ success: false, error: 'Task not found' });
  }
  // WebSocket payload for status change is intentionally minimal per spec
  emitEvent('task-status-changed', { id: task.id, status: task.status, updatedAt: task.updatedAt });
  res.status(200).json({
    success: true,
    data: { id: task.id, title: task.title, status: task.status, updatedAt: task.updatedAt },
  });
}

function deleteTask(req, res) {
  const deleted = taskService.deleteTask(req.params.id);
  if (!deleted) {
    return res.status(404).json({ success: false, error: 'Task not found' });
  }
  emitEvent('task-deleted', { id: req.params.id });
  res.status(204).send(); // 204 = success with no response body
}

module.exports = { getAllTasks, getTaskById, createTask, updateTask, updateTaskStatus, deleteTask };
