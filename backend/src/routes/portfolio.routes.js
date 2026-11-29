import express from "express";
import { getPortfolio, savePortfolio } from "../controllers/portfolio.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.use(requireAuth);
router.get("/", getPortfolio);
router.put("/", savePortfolio);

export default router;
