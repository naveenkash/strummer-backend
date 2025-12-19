# Strummer Backend

The backend is a **lightweight coordinator** responsible for session management
and WebRTC signaling. It never processes motion data and exits the data path
after peer-to-peer connection is established.

---

## Responsibilities

- Create and manage sessions
- Validate session joins
- Relay WebRTC signaling messages
- Enforce session TTL
- Provide health checks

---

## Tech Stack

- Node.js
- TypeScript
- Express
- ws (WebSocket)

---

## Folder Structure

backend/
├── src/
│   ├── api/
│   │   └── sessions/
│   │       ├── controller.ts
│   │       └── types.ts
│   ├── signaling/
│   │   └── websocket-server.ts
│   ├── store/
│   │   └── session-store.ts
│   ├── config/
│   │   └── index.ts
│   ├── types.ts
│   └── index.ts
├── tests/
└── package.json

---

## REST API

POST /api/sessions  
Create a new session

GET /api/sessions/:sessionId  
Fetch session details

POST /api/sessions/:sessionId/validate  
Validate a join request

GET /health  
Health check endpoint

---

## WebSocket Signaling

- Single WebSocket server
- JSON-based protocol
- Relays:
  - SDP offer
  - SDP answer
  - ICE candidates

After WebRTC connection:
- Backend is no longer involved in data flow

---

## Session Store

- In-memory implementation
- TTL-based expiration (default: 1 hour)
- Automatic cleanup of stale sessions

---

## Domain Types

- Session
- Participant
- MotionFrame
- SignalingMessage

Defined in src/types.ts

---

## Development

npm install
npm run dev

Runs on http://localhost:3000

---

## Design Constraints

- No gesture detection
- No audio logic
- No motion data handling
- Acts only as coordinator
