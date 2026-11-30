import express from "express";
import {
  getCurrentUser,
  githubOAuth,
  login,
  register,
} from "../controllers/auth.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/github", githubOAuth);
router.get("/me", requireAuth, getCurrentUser);

export default router;
