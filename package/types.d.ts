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
export declare const SessionStatuses: {
    readonly WAITING: "waiting";
    readonly ACTIVE: "active";
    readonly ENDED: "ended";
};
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
export declare const ParticipantRoles: {
    readonly HOST: "host";
    readonly CLIENT: "client";
};
export type ParticipantRole = typeof ParticipantRoles[keyof typeof ParticipantRoles];
export declare const ConnectionStatuses: {
    readonly CONNECTING: "connecting";
    readonly CONNECTED: "connected";
    readonly DISCONNECTED: "disconnected";
};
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
    timestamp: number;
    version: string;
}
/**
 * SignalingMessage is sent over WebSocket for peer handshake.
 */
export interface SignalingMessage {
    type: SignalingMessageType;
    sessionId: string;
    from?: string;
    to?: string;
    payload?: Record<string, unknown>;
}
export declare const SignalingMessageTypes: {
    readonly SESSION_JOIN: "session_join";
    readonly SESSION_JOIN_ACK: "session_join_ack";
    readonly SESSION_JOIN_ERROR: "session_join_error";
    readonly OFFER: "offer";
    readonly ANSWER: "answer";
    readonly ICE_CANDIDATE: "ice_candidate";
    readonly PING: "ping";
    readonly PONG: "pong";
};
export type SignalingMessageType = typeof SignalingMessageTypes[keyof typeof SignalingMessageTypes];
