/**
 * Core domain types and entities for the Strummer backend.
 */

/**
 * Session represents a temporary pairing between desktop and mobile.
 */
export interface Session {
  id: string;
  status: SessionStatus;
  hostConnected: boolean;
  participantCount: number;
  createdAt: Date;
  expiresAt: Date;
  supportedCapabilities: string[];
  protocolVersion: string;
}

export const SessionStatuses = {
  WAITING : "waiting",
  ACTIVE : "active",
  ENDED : "ended",
} as const;

export type SessionStatus = typeof SessionStatuses[keyof typeof SessionStatuses];


/**
 * Participant represents a connected device.
 */
export interface Participant {
  id: string;
  sessionId: string;
  role: ParticipantRole;
  connectionStatus: ConnectionStatus;
  joinedAt: Date;
  deviceType: string;
}


export const ParticipantRoles = {
  HOST : "host",
  CLIENT : "client",
} as const;

export type ParticipantRole = typeof ParticipantRoles[keyof typeof ParticipantRoles];

export const ConnectionStatuses = {
  CONNECTING : "connecting",
  CONNECTED : "connected",
  DISCONNECTED : "disconnected",
} as const;

export type ConnectionStatus = typeof ConnectionStatuses[keyof typeof ConnectionStatuses];

/**
 * MotionFrame represents one unit of motion data.
 */
export interface MotionFrame {
  rotationRate: {
    x: number;
    y: number;
    z: number;
  };
  acceleration: {
    x: number;
    y: number;
    z: number;
  };
  timestamp: number; // milliseconds
  version: string;
}

/**
 * SignalingMessage is sent over WebSocket for peer handshake.
 */
export interface SignalingMessage {
  type: SignalingMessageType;
  sessionId: string;
  from?: string; // participant ID
  to?: string; // participant ID
  payload?: Record<string, unknown>;
}

export const SignalingMessageTypes = {
  SESSION_JOIN : "session_join",
  SESSION_JOIN_ACK : "session_join_ack",
  SESSION_JOIN_ERROR : "session_join_error",
  OFFER : "offer",
  ANSWER : "answer",
  ICE_CANDIDATE : "ice_candidate",
  PING : "ping",
  PONG : "pong",
} as const;

export type SignalingMessageType = typeof SignalingMessageTypes[keyof typeof SignalingMessageTypes];
