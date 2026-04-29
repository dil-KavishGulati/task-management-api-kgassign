/**
 * Simple logger utility.
 * Prints timestamped messages to the console so you can see
 * what is happening inside the server at any point in time.
 */

const logger = {
  info: (message) => {
    console.log(`[INFO]  ${new Date().toISOString()} - ${message}`);
  },

  error: (message, err) => {
    console.error(`[ERROR] ${new Date().toISOString()} - ${message}`, err || '');
  },

  // Called after every HTTP request is completed
  request: (method, path, statusCode) => {
    console.log(`[${method.padEnd(6)}] ${path} - ${statusCode}`);
  },

  // Called on WebSocket connect / disconnect / events
  websocket: (event, message) => {
    console.log(`[WS]    ${new Date().toISOString()} - ${event}: ${message}`);
  },
};

module.exports = logger;
