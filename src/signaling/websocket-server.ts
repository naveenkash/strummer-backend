/**
 * WebSocket Signaling Server
 * Handles WebRTC peer signaling and message routing.
 */
import * as WebSocket from "ws";
import { v4 as uuidv4 } from "uuid";
import {
  SignalingMessage,
  SignalingMessageTypes,
  ParticipantRole,
  ParticipantRoles,
} from "@/types/types";
import { SessionStore } from "@/store/session-store";

export interface SignalingConnection {
  id: string;
  ws: WebSocket.WebSocket;
  sessionId: string | null;
  role: ParticipantRole | null;
}

export class SignalingServer {
  private wss: WebSocket.Server;
  private connections: Map<string, SignalingConnection> = new Map();
  private sessionConnections: Map<string, Set<string>> = new Map(); // sessionId -> connectionIds
  private store: SessionStore;
  private heartbeatInterval: NodeJS.Timeout | null = null;

  constructor(wss: WebSocket.Server, store: SessionStore) {
    this.wss = wss;
    this.store = store;
    this.setupHeartbeat();
  }

  /**
   * Handle new WebSocket connections
   */
  public handleConnection(ws: WebSocket.WebSocket): void {
    const connectionId = uuidv4();
    const connection: SignalingConnection = {
      id: connectionId,
      ws,
      sessionId: null,
      role: null,
    };

    this.connections.set(connectionId, connection);

    console.log(`[Signaling] New connection: ${connectionId}`);

    ws.on("message", (data: WebSocket.RawData) => {
      this.handleMessage(connectionId, data);
    });

    ws.on("close", () => {
      this.handleDisconnect(connectionId);
    });

    ws.on("error", (error: Error) => {
      console.error(`[Signaling] Connection error (${connectionId}):`, error);
    });
  }

  /**
   * Handle incoming WebSocket messages
   */
  private handleMessage(connectionId: string, data: WebSocket.RawData): void {
    try {
      const message: SignalingMessage = JSON.parse(data.toString());
      const connection = this.connections.get(connectionId);

      if (!connection) {
        console.warn(`[Signaling] Connection not found: ${connectionId}`);
        return;
      }

      switch (message.type) {
        case SignalingMessageTypes.SESSION_JOIN:
          this.handleSessionJoin(connectionId, message);
          break;

        case SignalingMessageTypes.OFFER:
        case SignalingMessageTypes.ANSWER:
        case SignalingMessageTypes.ICE_CANDIDATE:
          this.routeSignalingMessage(connectionId, message);
          break;

        case SignalingMessageTypes.PING:
          this.handlePing(connectionId, message);
          break;

        default:
          console.warn(`[Signaling] Unknown message type: ${message.type}`);
      }
    } catch (error) {
      console.error(`[Signaling] Error parsing message:`, error);
    }
  }

  /**
   * Handle session join request
   */
  private async handleSessionJoin(
    connectionId: string,
    message: SignalingMessage
  ): Promise<void> {
    const connection = this.connections.get(connectionId);
    if (!connection) return;

    const { sessionId, role } = message.payload as {
      sessionId: string;
      role: ParticipantRole;
    };

    // Validate session
    const isValid = await this.store.validateSession(sessionId);
    if (!isValid) {
      this.sendMessage(connectionId, {
        type: SignalingMessageTypes.SESSION_JOIN_ERROR,
        sessionId,
        payload: { error: "Invalid or expired session" },
      });
      return;
    }

    // Update connection
    connection.sessionId = sessionId;
    connection.role = role;

    // Track connection in session
    if (!this.sessionConnections.has(sessionId)) {
      this.sessionConnections.set(sessionId, new Set());
    }
    this.sessionConnections.get(sessionId)!.add(connectionId);

    // Update session store if host
    if (role === ParticipantRoles.HOST) {
      await this.store.setHostConnected(sessionId, true);
    }

    console.log(
      `[Signaling] ${role} joined session ${sessionId} (connection: ${connectionId})`
    );

    // Send ACK
    this.sendMessage(connectionId, {
      type: SignalingMessageTypes.SESSION_JOIN_ACK,
      sessionId,
      payload: { role },
    });
  }

  /**
   * Route signaling messages between peers
   */
  private routeSignalingMessage(
    connectionId: string,
    message: SignalingMessage
  ): void {
    const connection = this.connections.get(connectionId);
    if (!connection || !connection.sessionId) {
      console.warn(
        `[Signaling] Connection not in a session, cannot route message`
      );
      return;
    }

    const sessionConnections = this.sessionConnections.get(
      connection.sessionId
    );
    if (!sessionConnections) {
      console.warn(`[Signaling] No connections in session`);
      return;
    }

    // Route to all other connections in the session
    for (const otherConnectionId of sessionConnections) {
      if (otherConnectionId !== connectionId) {
        const messageToSend = {
          ...message,
          from: connectionId,
        };
        this.sendMessage(otherConnectionId, messageToSend);
      }
    }
  }

  /**
   * Handle ping/heartbeat
   */
  private handlePing(connectionId: string, message: SignalingMessage): void {
    this.sendMessage(connectionId, {
      type: SignalingMessageTypes.PONG,
      sessionId: message.sessionId,
    });
  }

  /**
   * Handle connection disconnect
   */
  private handleDisconnect(connectionId: string): void {
    const connection = this.connections.get(connectionId);
    if (!connection) return;

    const { sessionId } = connection;

    // Clean up session tracking
    if (sessionId) {
      const sessionConnections = this.sessionConnections.get(sessionId);
      if (sessionConnections) {
        sessionConnections.delete(connectionId);
        if (sessionConnections.size === 0) {
          this.sessionConnections.delete(sessionId);
        }
      }
    }

    this.connections.delete(connectionId);
    console.log(`[Signaling] Connection closed: ${connectionId}`);
  }

  /**
   * Send message to connection
   */
  private sendMessage(connectionId: string, message: SignalingMessage): void {
    const connection = this.connections.get(connectionId);
    if (!connection) return;

    try {
      connection.ws.send(JSON.stringify(message));
    } catch (error) {
      console.error(
        `[Signaling] Error sending message to ${connectionId}:`,
        error
      );
    }
  }

  /**
   * Setup periodic heartbeat to detect dead connections
   */
  private setupHeartbeat(): void {
    this.heartbeatInterval = setInterval(() => {
      for (const [connectionId, connection] of this.connections) {
        try {
          connection.ws.ping();
        } catch (error) {
          console.error(
            `[Signaling] Error sending heartbeat to ${connectionId}:`,
            error
          );
        }
      }
    }, 30000); // 30 second heartbeat
  }

  /**
   * Cleanup resources
   */
  public cleanup(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
    }
  }
}
