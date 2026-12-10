import { sendEmail } from "./sendEmail.js";
import { template } from "./generateHTML.js";

// we "await" these functions before sending the response.
// on Vercel, any work that is still running after the response is sent can be stopped,
// so sending the email in the background (like we did before with EventEmitter) is not safe there.

// both functions return true if the email was sent, false if it failed.
// they never throw, so a failed email can't crash the request.

export const sendConfirmEmail = async ({ email, userName, otp }) => {
    try {
        const subject = "Account Verification";
        const html = template({ code: otp, subject, name: userName });
        await sendEmail({ to: email, subject, html });
        return true;
    } catch (error) {
        console.log("Failed to send confirmation email to", email, error.message);
        return false;
    }
};

export const sendResetPasswordEmail = async ({ email, userName, otp }) => {
    try {
        const subject = "Reset Password";
        const html = template({
            code: otp,
            subject,
            name: userName,
            title: "Reset Your Password 🔒",
            text: "Use this code to reset your password. If you didn't ask for this, ignore this email.",
        });
        await sendEmail({ to: email, subject, html });
        return true;
    } catch (error) {
        console.log("Failed to send reset password email to", email, error.message);
        return false;
    }
};
