import authRouter from './src/modules/auth/auth.controller.js';
import userRouter from './src/modules/user/user.controller.js';
import messageRouter from './src/modules/message/message.controller.js';
import connectDB from './src/connection.js';
import helmet from 'helmet';
import { generalLimiter, authLimiter } from './src/middleware/rateLimit.middleware.js';


const startApp = (app, express) => {
    const port = process.env.PORT;

    // security headers
    app.use(helmet());
    // max requests from the same IP for the whole app
    app.use(generalLimiter);
    // refuse very big request bodies
    app.use(express.json({ limit: "10kb" }));
    connectDB()

    app.use('/auth', authLimiter, authRouter);
    app.use('/users', userRouter);
    app.use('/messages', messageRouter);

    // any route that doesn't exist
    app.use((req, res, next) => {
        next(new Error(`Route ${req.method} ${req.originalUrl} not found`, { cause: 404 }));
    });

    app.use((err, req, res, next) => {
        // err.status is used by express itself, for example when the json body is broken
        const status = err.cause || err.status || 500;
        res.status(status).json({
            errMsg: err.message,
            status,
            // show the stack only while developing
            stack: process.env.MODE === "DEV" ? err.stack : undefined
        })
    })

    app.listen(port, () => {
        console.log(`Server started on => http://localhost:${port}`);

    })
}


export default startApp;
