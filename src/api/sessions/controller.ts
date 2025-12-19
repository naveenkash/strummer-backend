/**
 * Session API Controller
 * Handles REST requests for session lifecycle.
 */
import { Router, Request, Response } from "express";
import { SessionStore } from "@/store/session-store";
import { SessionStatus } from "@/types/types";

const SESSION_TTL_MS = 3600000; // 1 hour

export function createSessionRouter(store: SessionStore): Router {
  const router = Router();

  /**
   * POST /sessions - Create a new session
   */
  router.post("/", async (req: Request, res: Response) => {
    try {
      const session = await store.createSession(SESSION_TTL_MS);
      res.status(201).json({
        success: true,
        data: session,
      });
    } catch (error) {
      console.error("Error creating session:", error);
      res.status(500).json({
        success: false,
        error: "Failed to create session",
      });
    }
  });

  /**
   * GET /sessions/:sessionId - Get session details
   */
  router.get("/:sessionId", async (req: Request, res: Response) => {
    try {
      const { sessionId } = req.params;

      const session = await store.getSession(sessionId);
      if (!session) {
        return res.status(404).json({
          success: false,
          error: "Session not found",
        });
      }

      res.json({
        success: true,
        data: session,
      });
    } catch (error) {
      console.error("Error fetching session:", error);
      res.status(500).json({
        success: false,
        error: "Failed to fetch session",
      });
    }
  });

  /**
   * POST /sessions/:sessionId/validate - Validate session exists and is active
   */
  router.post("/:sessionId/validate", async (req: Request, res: Response) => {
    try {
      const { sessionId } = req.params;

      const isValid = await store.validateSession(sessionId);
      res.json({
        success: true,
        data: {
          isValid,
        },
      });
    } catch (error) {
      console.error("Error validating session:", error);
      res.status(500).json({
        success: false,
        error: "Failed to validate session",
      });
    }
  });

  return router;
}
