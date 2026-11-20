import authRouter from './src/modules/auth/auth.controller.js';
import userRouter from './src/modules/user/user.controller.js';
import messageRouter from './src/modules/message/message.controller.js';
import connectDB from './src/connection.js';
import { confirmEmail } from './src/modules/auth/auth.services.js';


const startApp = (app, express) => {
    const port = process.env.PORT;
    app.use(express.json());
    connectDB()

    app.use('/auth', authRouter);
    app.use('/users', userRouter);
    app.use('/messages', messageRouter);
    app.use('/confirm-email', confirmEmail);
    app.use((err, req, res, next) => {
        res.status(err.cause || 500).json({
            errMsg: err.message,
            status: err.cause || 500,
            // show the stack only while developing
            stack: process.env.MODE === "DEV" ? err.stack : undefined
        })
    })

    app.listen(port, () => {
        console.log(`Server started on => http://localhost:${port}`);

    })
}


export default startApp;
