import { rateLimit } from "express-rate-limit";

// small helper so all limiters send the error to our error handler in bootstrap.js
const createLimiter = ({ minutes, limit, message }) => {
    return rateLimit({
        windowMs: minutes * 60 * 1000,
        limit, // max number of requests from the same IP in this time
        standardHeaders: "draft-8", // tells the client how many requests are left
        legacyHeaders: false,
        handler: (req, res, next) => {
            next(new Error(message, { cause: 429 }));
        },
        // the tests send a lot of requests very fast, so we turn the limits off while testing
        skip: () => process.env.NODE_ENV === "test",
    });
};

// for the whole app
export const generalLimiter = createLimiter({
    minutes: 15,
    limit: 200,
    message: "Too many requests, please try again later",
});

// for /auth routes (login, signup, forgot password, ...)
// stops someone from guessing passwords or otp codes
export const authLimiter = createLimiter({
    minutes: 15,
    limit: 20,
    message: "Too many tries, please try again after 15 minutes",
});

// for sending anonymous messages (no login needed, so it's easy to spam)
export const sendMessageLimiter = createLimiter({
    minutes: 10,
    limit: 10,
    message: "You are sending too many messages, please try again later",
});
