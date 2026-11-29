import express from "express";
import { generateContent } from "../controllers/ai.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/generate", requireAuth, generateContent);

export default router;
