import authRouter from './src/modules/auth/auth.controller.js';
import userRouter from './src/modules/user/user.controller.js';
import messageRouter from './src/modules/message/message.controller.js';
import connectDB from './src/connection.js';
import { sendEmail } from './src/utils/sendEmail/sendEmail.js';


const startApp = (app, express) => {
    const port = process.env.PORT;
    app.use(express.json());
    connectDB()

    app.use('/auth', authRouter);
    app.use('/users', userRouter);
    app.use('/messages', messageRouter);
    sendEmail({
        // to: process.env.EMAIL_USER,
        to: 'salmaibrahimhr@gmail.com',
        subject: "test email",
        html: "<h1> hello from saraha app </h1>"
    });
    app.use((err, req, res, next) => {
        res.status(err.cause || 500).json({
            errMsg: err.message,
            status: err.cause || 500,
            stack: err.stack
        })
    })

    app.listen(port, () => {
        console.log(`Server started on => http://localhost:${port}`);

    })
}


export default startApp;
