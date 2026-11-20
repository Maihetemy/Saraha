import { Router } from "express";
import * as messageServices from "./message.services.js";
import { authMiddleware } from "../../middleware/auth.middleware.js";

const router = Router();

// get my messages
router.get("/", authMiddleware(), messageServices.getMyMessages);

// send anonymous message to a user (no token needed)
router.post("/:receiverId", messageServices.sendMessage);

// get one message
router.get("/:id", authMiddleware(), messageServices.getMessage);

// delete message
router.delete("/:id", authMiddleware(), messageServices.deleteMessage);

export default router;
