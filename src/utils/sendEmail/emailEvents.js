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
