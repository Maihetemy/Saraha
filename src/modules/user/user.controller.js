import { Router } from "express";
import { getUserProfile } from "./user.services.js";
import { authMiddleware } from "../../middleware/auth.middleware.js";

const router = Router();

// get user profile
router.get("/", authMiddleware(), getUserProfile);

export default router;