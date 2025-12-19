/**
 * Main backend server entry point
 */

import express, { Express } from "express";
import * as WebSocket from "ws";
import { createServer } from "http";
import { loadConfig } from "@/config";
import { InMemorySessionStore } from "@/store/session-store";
import { SignalingServer } from "@/signaling/websocket-server";
import { createSessionRouter } from "@/api/sessions/controller";

const config = loadConfig();
const app: Express = express();
const sessionStore = new InMemorySessionStore();
let signalingServer: SignalingServer;

// CORS middleware
app.use((req, res, next) => {
  const origin = req.headers.origin || req.headers.referer;

  // Allow requests from localhost and any origin in development
  if (
    config.nodeEnv === "development" ||
    origin?.includes("localhost") ||
    origin?.includes("127.0.0.1")
  ) {
    res.header("Access-Control-Allow-Origin", origin || "*");
    res.header(
      "Access-Control-Allow-Methods",
      "GET, POST, PUT, DELETE, OPTIONS"
    );
    res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
    res.header("Access-Control-Allow-Credentials", "true");
  }

  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }

  next();
});

// Middleware
app.use(express.json());

// Health check
app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Sessions API
app.use("/api/sessions", createSessionRouter(sessionStore));

// Create HTTP server and WebSocket server
const server = createServer(app);
const wss = new WebSocket.Server({ server });

// Setup WebSocket signaling
wss.on("connection", (ws: WebSocket.WebSocket) => {
  signalingServer.handleConnection(ws);
});

signalingServer = new SignalingServer(wss, sessionStore);

// Error handling
app.use(
  (
    err: any,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    console.error("Unhandled error:", err);
    res.status(500).json({
      success: false,
      error: "Internal server error",
    });
  }
);

// Start server
server.listen(config.port, config.host, () => {
  console.log(`[Backend] Server running at ws://${config.host}:${config.port}`);
  console.log(`[Backend] Environment: ${config.nodeEnv}`);
  console.log(`[Backend] Session TTL: ${config.sessionTtlMs}ms`);
});

// Graceful shutdown
process.on("SIGINT", () => {
  console.log("[Backend] Shutting down gracefully...");
  signalingServer.cleanup();
  server.close(() => {
    console.log("[Backend] Server closed");
    process.exit(0);
  });
});

export { app, server, signalingServer, sessionStore };
