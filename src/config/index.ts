/**
 * Configuration management
 */

export interface Config {
  port: number;
  host: string;
  nodeEnv: string;
  sessionTtlMs: number;
  wsHeartbeatIntervalMs: number;
}

export function loadConfig(): Config {
  return {
    port: parseInt(process.env.PORT || "3000", 10),
    host: process.env.HOST || "0.0.0.0",
    nodeEnv: process.env.NODE_ENV || "development",
    sessionTtlMs: parseInt(process.env.SESSION_TTL_MS || "3600000", 10),
    wsHeartbeatIntervalMs: parseInt(
      process.env.WS_HEARTBEAT_INTERVAL_MS || "30000",
      10
    ),
  };
}
