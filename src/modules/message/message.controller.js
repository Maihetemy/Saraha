import { Router } from "express";
import * as messageServices from "./message.services.js";
import { authMiddleware } from "../../middleware/auth.middleware.js";
import { validation } from "../../middleware/validation.middleware.js";
import { sendMessageSchema, messageIdSchema } from "./message.validation.js";
import { sendMessageLimiter } from "../../middleware/rateLimit.middleware.js";

const router = Router();

// get my messages
router.get("/", authMiddleware(), messageServices.getMyMessages);

// send anonymous message to a user (no token needed)
router.post("/:receiverId", sendMessageLimiter, validation(sendMessageSchema), messageServices.sendMessage);

// get one message
router.get("/:id", authMiddleware(), validation(messageIdSchema), messageServices.getMessage);

// delete message
router.delete("/:id", authMiddleware(), validation(messageIdSchema), messageServices.deleteMessage);

export default router;
