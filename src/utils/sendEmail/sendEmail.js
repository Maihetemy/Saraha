import nodemailer from 'nodemailer';

// on Render (free plan) SMTP is blocked, so there we send emails with the Brevo API (over https).
// on my laptop, if there is no BREVO_API_KEY, we use Gmail SMTP like before.
export async function sendEmail({ to, subject, html }) {
    try {
        if (process.env.BREVO_API_KEY) {
            return await sendWithBrevo({ to, subject, html });
        }
        return await sendWithSMTP({ to, subject, html });
    } catch (error) {
        console.error('Error sending email:', error.message);
        throw error;
    }
}

// https://developers.brevo.com/reference/sendtransacemail
async function sendWithBrevo({ to, subject, html }) {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
            "api-key": process.env.BREVO_API_KEY,
            "content-type": "application/json",
            "accept": "application/json",
        },
        body: JSON.stringify({
            // this email must be verified as a sender in your Brevo account
            sender: { name: "SarahaApp", email: process.env.EMAIL_USER },
            to: [{ email: to }],
            subject,
            htmlContent: html,
        }),
    });

    const data = await response.json();
    if (!response.ok) {
        throw new Error(`Brevo error ${response.status}: ${data.message}`);
    }
    console.log('Message sent with Brevo: %s', data.messageId);
    return data;
}

async function sendWithSMTP({ to, subject, html }) {
    const transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: process.env.EMAIL_PORT,
        secure: process.env.EMAIL_SECURE === 'true', // true for 465, false for other ports
        service: process.env.EMAIL_SERVICE,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    });
    const info = await transporter.sendMail({
        from: `"SarahaApp" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        html,
    });
    console.log('Message sent with SMTP: %s', info.messageId);
    return info;
}
