import { Router } from "express";
import * as authServices from "./auth.services.js";
const router = Router();

router.post('/signup', authServices.signUp);
router.post('/login', authServices.login);
router.post('/refresh-token', authServices.refreshToken);

export default router;