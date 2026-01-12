import nodemailer from 'nodemailer';

export async function sendEmail({ to, subject, html }) {
    try {
        // Create a transporter object using SMTP transport
        const transporter = nodemailer.createTransport({
            host: process.env.EMAIL_HOST,
            port: process.env.EMAIL_PORT,
            secure: process.env.EMAIL_SECURE === 'true', // true for 465, false for other ports
            service: process.env.EMAIL_SERVICE,
            auth: {
                user: process.env.EMAIL_USER, // generated ethereal user
                pass: process.env.EMAIL_PASS, // generated ethereal password
            },
        });
        // Send mail with defined transport object
        const info = await transporter.sendMail({
            from: `"SarahaApp" <${process.env.EMAIL_FROM}>`, // sender address
            to, // list of receivers
            subject, // Subject line
            html, // html body
        });
        console.log('Message sent: %s', info.messageId);
        return info;
    } catch (error) {
        console.error('Error sending email:', error);
        throw error;
    }
}
