import authRouter from './src/modules/auth/auth.controller.js';
import userRouter from './src/modules/user/user.controller.js';
import messageRouter from './src/modules/message/message.controller.js';
import connectDB, { getDBStatus, requireDB } from './src/connection.js';
import helmet from 'helmet';
import cors from 'cors';
import { generalLimiter, authLimiter } from './src/middleware/rateLimit.middleware.js';


const startApp = (app, express) => {
    // on Vercel / Render the app runs behind a proxy, so we trust it to get the real user IP.
    // without this, rate limiting would see all users as the same IP
    app.set("trust proxy", 1);

    // allow the React app to call the API.
    // CLIENT_URL can have more than one link, separated by commas
    const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173").split(",");
    app.use(cors({ origin: allowedOrigins }));

    // security headers
    app.use(helmet());
    // max requests from the same IP for the whole app
    app.use(generalLimiter);
    // refuse very big request bodies
    app.use(express.json({ limit: "10kb" }));

    // start connecting as soon as the server starts (requireDB will retry if this fails)
    connectDB()

    // home route, to check that the server and the database are working
    app.get('/', async (req, res) => {
        await connectDB();
        res.json({ message: "Saraha API is running", docs: "https://github.com/Maihetemy/Saraha", ...getDBStatus() });
    });

    // all the routes below need the database
    app.use(requireDB);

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

    // app.listen is in index.js
}


export default startApp;
