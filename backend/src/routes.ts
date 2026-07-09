import { Router } from "express";
import {
  guestLogin,
  register,
  login,
} from "./controllers/auth.controller";
import {
  createRoomHandler,
  getRoomByCode,
  joinRoomHandler,
} from "./controllers/room.controller";
import {
  startMatchHandler,
  getMatchHandler,
  recordMoveHandler,
} from "./controllers/game.controller";
import { getCurrentUser } from "./controllers/user.controller";
import { requireAuth } from "./middleware/auth.middleware";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

router.post("/auth/guest", guestLogin);
router.post("/auth/register", register);
router.post("/auth/login", login);
router.get("/auth/me", requireAuth, getCurrentUser);

router.post("/rooms", createRoomHandler);
router.get("/rooms/code/:code", getRoomByCode);
router.post("/rooms/:id/join", joinRoomHandler);
router.post("/rooms/:id/start", startMatchHandler);

router.get("/matches/:id", getMatchHandler);
router.post("/matches/:id/move", recordMoveHandler);

export default router;
