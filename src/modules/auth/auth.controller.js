import { Router } from "express";
import * as authServices from "./auth.services.js";
import { validation } from "../../middleware/validation.middleware.js";
import { authMiddleware } from "../../middleware/auth.middleware.js";
import { signUpSchema, loginSchema, confirmEmailSchema, resendOtpSchema, forgotPasswordSchema, resetPasswordSchema } from "./auth.validation.js";
const router = Router();

router.post('/signup', validation(signUpSchema), authServices.signUp);
router.post('/login', validation(loginSchema), authServices.login);
router.post('/confirm-email', validation(confirmEmailSchema), authServices.confirmEmail);
router.post('/resend-otp', validation(resendOtpSchema), authServices.resendOtp);
router.post('/forgot-password', validation(forgotPasswordSchema), authServices.forgotPassword);
router.patch('/reset-password', validation(resetPasswordSchema), authServices.resetPassword);
router.post('/refresh-token', authServices.refreshToken);
router.post('/logout', authMiddleware(), authServices.logout);

export default router;
