/**
 * server.js — Main entry point.
 *
 * What happens here:
 *  1. Create an Express app (handles REST API)
 *  2. Wrap it in a plain Node http.Server (needed so socket.io can share the same port)
 *  3. Attach socket.io to the http.Server
 *  4. Register middleware (JSON parsing, request logging)
 *  5. Mount routes under /api/tasks
 *  6. Add error handlers
 *  7. Start listening on a port
 *
 * Why one port for both REST and WebSocket?
 *  socket.io handles the protocol upgrade automatically.
 *  A client that speaks HTTP hits the REST endpoints.
 *  A client that speaks WebSocket connects to ws://localhost:3000 on the same port.
 */

const http = require('http');
const express = require('express');
const { initSocketServer } = require('./src/websocket/socketServer');
const taskRoutes = require('./src/routes/tasks');
const logger = require('./src/utils/logger');

const app = express();
const server = http.createServer(app); // Wrap Express so socket.io can attach

// Attach socket.io to the HTTP server
initSocketServer(server);

// --- Global Middleware ---

// Parse incoming JSON request bodies
app.use(express.json());

// Log every completed request: [GET] /api/tasks - 200
app.use((req, res, next) => {
  res.on('finish', () => {
    logger.request(req.method, req.originalUrl, res.statusCode);
  });
  next();
});

// --- Routes ---
app.use('/api/tasks', taskRoutes);

// --- 404 handler (no route matched) ---
app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Route not found' });
});

// --- Global error handler (called when next(err) is invoked) ---
// Must have exactly 4 parameters so Express recognises it as an error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  logger.error('Unhandled error', err);
  res.status(500).json({ success: false, error: 'Internal server error' });
});

// --- Start server ---
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  logger.info(`Server is running on http://localhost:${PORT}`);
  logger.info(`WebSocket available at ws://localhost:${PORT}`);
});
