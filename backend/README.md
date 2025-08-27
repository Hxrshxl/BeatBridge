# BeatBridge Backend

Node.js/Express server with Socket.IO for real-time music synchronization.

## Setup

\`\`\`bash
cd backend
npm install
npm run dev
\`\`\`

The server will run on port 3001 by default.

## API Endpoints

- `GET /api/health` - Health check
- `GET /api/rooms/:code` - Get room information

## Socket Events

- `join-room` - Join a sync room
- `room-joined` - Confirmation of room join
- `user-joined` - New user joined room
- `user-left` - User left room
