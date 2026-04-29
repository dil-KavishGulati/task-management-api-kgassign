# Task Management API

A REST API with real-time WebSocket notifications built with Node.js, Express, and socket.io.

---

## Requirements

- Node.js v18 or higher
- npm

---

## Installation

```bash
npm install
```

---

## Running the Server

```bash
npm start
```

The server starts on **http://localhost:3000**.  
WebSocket is available on the same port: **ws://localhost:3000**.

---

## API Endpoints

### Task Schema

| Field       | Type                                   | Notes              |
|-------------|----------------------------------------|--------------------|
| id          | string                                 | Auto-incremented   |
| title       | string (required, max 200 chars)       |                    |
| description | string                                 | Optional           |
| status      | `pending` \| `in-progress` \| `completed` | Default: `pending` |
| priority    | `low` \| `medium` \| `high`            | Default: `medium`  |
| dueDate     | ISO 8601 date string                   | Optional           |
| createdAt   | ISO 8601 timestamp                     | Set on creation    |
| updatedAt   | ISO 8601 timestamp                     | Updated on every write |

---

### Endpoints

| Method | Endpoint                  | Description              |
|--------|---------------------------|--------------------------|
| POST   | `/api/tasks`              | Create a new task        |
| GET    | `/api/tasks`              | Get all tasks            |
| GET    | `/api/tasks/:id`          | Get task by ID           |
| PUT    | `/api/tasks/:id`          | Update entire task       |
| PATCH  | `/api/tasks/:id/status`   | Update only task status  |
| DELETE | `/api/tasks/:id`          | Delete task              |

---

### Query Parameters — `GET /api/tasks`

| Parameter | Values                              | Description      |
|-----------|-------------------------------------|------------------|
| status    | `pending`, `in-progress`, `completed` | Filter by status |
| priority  | `low`, `medium`, `high`             | Filter by priority |
| sortBy    | `createdAt`, `dueDate`, `priority`  | Sort field        |
| order     | `asc`, `desc`                       | Sort direction    |

**Example:** `GET /api/tasks?status=pending&priority=high&sortBy=dueDate&order=asc`

---

## Sample Requests

### Create a Task

```
POST http://localhost:3000/api/tasks
Content-Type: application/json

{
  "title": "Complete project documentation",
  "description": "Write comprehensive README",
  "status": "pending",
  "priority": "high",
  "dueDate": "2026-04-05T23:59:59Z"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "1",
    "title": "Complete project documentation",
    "description": "Write comprehensive README",
    "status": "pending",
    "priority": "high",
    "dueDate": "2026-04-05T23:59:59Z",
    "createdAt": "2026-04-01T10:30:00Z",
    "updatedAt": "2026-04-01T10:30:00Z"
  }
}
```

### Update Task Status

```
PATCH http://localhost:3000/api/tasks/1/status
Content-Type: application/json

{ "status": "completed" }
```

### Delete a Task

```
DELETE http://localhost:3000/api/tasks/1
```

Response: `204 No Content`

---

## Error Response Format

```json
{ "success": false, "error": "Task title is required" }
```

---

## WebSocket Real-Time Events

The server broadcasts these events to all connected WebSocket clients:

| Event               | Payload                      | Triggered when                  |
|---------------------|------------------------------|---------------------------------|
| `task-created`      | Full task object             | POST /api/tasks                 |
| `task-updated`      | Full task object             | PUT /api/tasks/:id              |
| `task-status-changed` | `{ id, status, updatedAt }` | PATCH /api/tasks/:id/status     |
| `task-deleted`      | `{ id }`                     | DELETE /api/tasks/:id           |

**Event payload format:**
```json
{
  "event": "task-created",
  "timestamp": "2026-04-01T10:30:00Z",
  "data": { ... }
}
```

---

## Testing WebSocket Events

### Method 1: Postman (Recommended)

1. Open Postman → **New → WebSocket Request**
2. Enter URL: `ws://localhost:3000`
3. Click **Connect**
4. In a separate Postman tab, send REST requests (POST, PATCH, DELETE)
5. Watch the WebSocket tab receive events in real time

### Method 2: Browser Console

Open any webpage, press **F12 → Console**, and paste:

```javascript
const script = document.createElement('script');
script.src = 'https://cdn.socket.io/4.6.0/socket.io.min.js';
document.head.appendChild(script);
script.onload = () => {
  const socket = io('http://localhost:3000');
  socket.on('connect', () => console.log('Connected to WebSocket'));
  socket.on('task-created', (data) => console.log('Task Created:', data));
  socket.on('task-updated', (data) => console.log('Task Updated:', data));
  socket.on('task-status-changed', (data) => console.log('Status Changed:', data));
  socket.on('task-deleted', (data) => console.log('Task Deleted:', data));
};
```

### Method 3: wscat (CLI)

```bash
npm install -g wscat
wscat -c ws://localhost:3000
```

---

## Project Structure

```
├── src/
│   ├── routes/
│   │   └── tasks.js          # URL → controller mapping
│   ├── controllers/
│   │   └── taskController.js # Request/response handling
│   ├── services/
│   │   └── taskService.js    # Business logic + in-memory storage
│   ├── middleware/
│   │   └── validation.js     # Input validation rules
│   ├── websocket/
│   │   └── socketServer.js   # socket.io setup and event emitter
│   └── utils/
│       └── logger.js         # Console logging utility
├── server.js                 # Application entry point
├── package.json
└── README.md
```
