import { Router } from "express";
import { getUserProfile } from "./user.services.js";
import { allowTo, authMiddleware } from "../../middleware/auth.middleware.js";
import { Roles } from "../../DB/models/user.model.js";

const router = Router();

// get user profile
router.get("/", authMiddleware(), allowTo(Roles.admin, Roles.user), getUserProfile);

export default router;