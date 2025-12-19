/**
 * Session store interface for managing session lifecycle.
 */
import { Session, SessionStatus, Participant, SessionStatuses } from "@/types/types";

export interface SessionStore {
  /**
   * Create a new session.
   */
  createSession(ttlMs: number): Promise<Session>;

  /**
   * Get a session by ID.
   */
  getSession(sessionId: string): Promise<Session | null>;

  /**
   * Update session status.
   */
  updateSessionStatus(sessionId: string, status: SessionStatus): Promise<void>;

  /**
   * Mark host as connected.
   */
  setHostConnected(sessionId: string, connected: boolean): Promise<void>;

  /**
   * Add a participant to the session.
   */
  addParticipant(sessionId: string, participant: Participant): Promise<void>;

  /**
   * Remove a participant from the session.
   */
  removeParticipant(sessionId: string, participantId: string): Promise<void>;

  /**
   * Expire a session (cleanup).
   */
  expireSession(sessionId: string): Promise<void>;

  /**
   * Validate that a session exists and is not expired.
   */
  validateSession(sessionId: string): Promise<boolean>;
}

/**
 * In-memory session store implementation.
 */
export class InMemorySessionStore implements SessionStore {
  private sessions: Map<string, Session> = new Map();
  private expiryTimers: Map<string, NodeJS.Timeout> = new Map();

  async createSession(ttlMs: number): Promise<Session> {
    const sessionId = this.generateId();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + ttlMs);

    const session: Session = {
      id: sessionId,
      status: SessionStatuses.WAITING,
      hostConnected: false,
      participantCount: 0,
      createdAt: now,
      expiresAt,
      supportedCapabilities: ["webrtc", "motion-streaming"],
      protocolVersion: "1.0.0",
    };

    this.sessions.set(sessionId, session);

    // Set expiry timer
    const timer = setTimeout(() => {
      this.sessions.delete(sessionId);
      this.expiryTimers.delete(sessionId);
    }, ttlMs);

    this.expiryTimers.set(sessionId, timer);

    return session;
  }

  async getSession(sessionId: string): Promise<Session | null> {
    return this.sessions.get(sessionId) || null;
  }

  async updateSessionStatus(
    sessionId: string,
    status: SessionStatus
  ): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.status = status;
    }
  }

  async setHostConnected(sessionId: string, connected: boolean): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.hostConnected = connected;
      if (connected) {
        session.status = SessionStatuses.ACTIVE;
      }
    }
  }

  async addParticipant(
    sessionId: string,
    participant: Participant
  ): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.participantCount += 1;
    }
  }

  async removeParticipant(
    sessionId: string,
    participantId: string
  ): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (session && session.participantCount > 0) {
      session.participantCount -= 1;
    }
  }

  async expireSession(sessionId: string): Promise<void> {
    const timer = this.expiryTimers.get(sessionId);
    if (timer) {
      clearTimeout(timer);
      this.expiryTimers.delete(sessionId);
    }
    this.sessions.delete(sessionId);
  }

  async validateSession(sessionId: string): Promise<boolean> {
    const session = this.sessions.get(sessionId);
    if (!session) return false;

    if (new Date() > session.expiresAt) {
      await this.expireSession(sessionId);
      return false;
    }

    return true;
  }

  private generateId(): string {
    return Math.random().toString(36).substring(2, 15);
  }
}
