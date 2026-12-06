import { EventEmitter } from "events"
import { sendEmail } from "./sendEmail.js";
import { template } from "./generateHTML.js";

export const emailEmitter = new EventEmitter();

emailEmitter.on('confirmEmail', async ({ email, userName, otp }) => {
    // try/catch here because if sending fails without it, the whole server crashes
    try {
        const subject = "Account Verification";
        const html = template({ code: otp, subject, name: userName });
        await sendEmail({
            to: email,
            subject,
            html
        });
    } catch (error) {
        console.log("Failed to send confirmation email to", email, error.message);
    }
})

emailEmitter.on('forgotPassword', async ({ email, userName, otp }) => {
    try {
        const subject = "Reset Password";
        const html = template({
            code: otp,
            subject,
            name: userName,
            title: "Reset Your Password 🔒",
            text: "Use this code to reset your password. If you didn't ask for this, ignore this email.",
        });
        await sendEmail({
            to: email,
            subject,
            html
        });
    } catch (error) {
        console.log("Failed to send reset password email to", email, error.message);
    }
})
