# Backend: Strummer Signaling Server

Node.js + TypeScript backend for session management and WebRTC signaling.

## Architecture

- **Sessions API** (`/api/sessions`): REST endpoints for creating and managing sessions
- **Signaling Server** (WebSocket): Relays peer handshake messages (SDP, ICE candidates)
- **Session Store**: In-memory ephemeral storage with TTL support

## Quick Start

```bash
npm install
npm run dev           # Start development server (default: :3000)
npm run build         # Compile TypeScript
npm run test          # Run tests
```

## API Routes

### POST /api/sessions

Create a new session.

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "abc123",
    "status": "waiting",
    "hostConnected": false,
    "participantCount": 0,
    "createdAt": "2025-12-18T10:00:00.000Z",
    "expiresAt": "2025-12-18T11:00:00.000Z",
    "supportedCapabilities": ["webrtc", "motion-streaming"],
    "protocolVersion": "1.0.0"
  }
}
```

### GET /api/sessions/:sessionId

Get session details.

### POST /api/sessions/:sessionId/validate

Validate session exists and is not expired.

### GET /health

Health check endpoint.

## WebSocket Signaling

Connect to `ws://localhost:3000` to join the signaling channel.

### Message Types

- `session_join`: Join a session as host or client
- `session_join_ack`: Acknowledgment of successful join
- `session_join_error`: Error joining session
- `offer`: WebRTC offer
- `answer`: WebRTC answer
- `ice_candidate`: ICE candidate
- `ping`: Keep-alive heartbeat
- `pong`: Heartbeat response

### Example: Join Session

```json
{
  "type": "session_join",
  "sessionId": "abc123",
  "payload": {
    "sessionId": "abc123",
    "role": "host"
  }
}
```

## Configuration

Environment variables:

- `PORT` (default: 3000)
- `HOST` (default: 0.0.0.0)
- `NODE_ENV` (default: development)
- `SESSION_TTL_MS` (default: 3600000 = 1 hour)
- `WS_HEARTBEAT_INTERVAL_MS` (default: 30000 = 30 seconds)

## Testing

```bash
npm run test           # Run all tests
npm run test:watch    # Watch mode
```

## Development

- Use `npm run dev` for auto-reload via `ts-node`
- All code is TypeScript; compile with `npm run build`
- ESLint enforces code quality: `npm run lint`
