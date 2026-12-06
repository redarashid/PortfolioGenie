import express from "express";
import {
  generateContent,
  streamContent,
} from "../controllers/ai.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/generate", requireAuth, generateContent);
router.post("/chat/stream", requireAuth, streamContent);

export default router;
