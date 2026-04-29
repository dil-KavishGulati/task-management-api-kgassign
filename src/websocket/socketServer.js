/**
 * WebSocket server setup using socket.io.
 *
 * How it works:
 *  - We attach socket.io to the same HTTP server that Express uses.
 *  - Any REST endpoint can call emitEvent() to broadcast a message
 *    to every connected WebSocket client instantly.
 *
 * Think of it like a group chat: when something changes in the DB,
 * the server posts a message and everyone listening gets it live.
 */

const { Server } = require('socket.io');
const logger = require('../utils/logger');

// io holds the socket.io server instance (set once, reused everywhere)
let io;

/**
 * Initialise the WebSocket server and attach it to the HTTP server.
 * Call this once from server.js before starting to listen.
 */
function initSocketServer(httpServer) {
  io = new Server(httpServer, {
    cors: { origin: '*' }, // Allow connections from any origin (fine for dev)
  });

  io.on('connection', (socket) => {
    logger.websocket('connection', `Client connected: ${socket.id}`);

    socket.on('disconnect', () => {
      logger.websocket('disconnect', `Client disconnected: ${socket.id}`);
    });
  });
}

/**
 * Broadcast an event to ALL connected WebSocket clients.
 *
 * @param {string} event - Event name (e.g. 'task-created')
 * @param {object} data  - Payload to send (e.g. the task object)
 */
function emitEvent(event, data) {
  if (!io) return;

  io.emit(event, {
    event,
    timestamp: new Date().toISOString(),
    data,
  });
}

module.exports = { initSocketServer, emitEvent };
