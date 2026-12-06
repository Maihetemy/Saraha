import { Router } from "express";
import * as userServices from "./user.services.js";
import { allowTo, authMiddleware } from "../../middleware/auth.middleware.js";
import { validation } from "../../middleware/validation.middleware.js";
import { updateProfileSchema, changePasswordSchema, userIdSchema } from "./user.validation.js";
import { Roles } from "../../DB/models/user.model.js";

const router = Router();

// get user profile
router.get("/", authMiddleware(), allowTo(Roles.admin, Roles.user), userServices.getUserProfile);

// update profile
router.patch("/", authMiddleware(), validation(updateProfileSchema), userServices.updateProfile);

// change password
router.patch("/password", authMiddleware(), validation(changePasswordSchema), userServices.changePassword);

// public: get the name of a user (no token needed)
router.get("/:id", validation(userIdSchema), userServices.getPublicUser);

export default router;
