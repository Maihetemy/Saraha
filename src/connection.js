import mongoose from "mongoose";

// we save the last connection error so we can show it on the home route (GET /)
// this helps a lot when the app is deployed and we can't see the console
let lastError = null;

// if a connection is already starting, other requests wait for it instead of starting a new one
let connecting = null;

// returns true if the database is connected, false if it failed.
// on Vercel the server can stop and start again at any time, and the connection can drop,
// so we call this before every request, not only once when the server starts
const connectDB = async () => {
    if (mongoose.connection.readyState === 1) {
        return true; // already connected
    }

    if (!connecting) {
        connecting = mongoose
            .connect(process.env.URI, {
                // give up after 8 seconds instead of 30, so we see the real error quickly
                serverSelectionTimeoutMS: 8000,
            })
            .then(() => {
                lastError = null;
                console.log("DB connected successfully");
                return true;
            })
            .catch((err) => {
                lastError = err.message;
                console.log("connection failed => ", err.message);
                return false;
            })
            .finally(() => {
                connecting = null;
            });
    }
    return connecting;
}

// middleware: make sure the database is connected before the request reaches the routes
export const requireDB = async (req, res, next) => {
    const connected = await connectDB();
    if (!connected) {
        return next(new Error("Can't connect to the database, please try again", { cause: 503 }));
    }
    next();
}

export const getDBStatus = () => {
    // readyState: 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
    const states = ["disconnected", "connected", "connecting", "disconnecting"];
    return {
        database: states[mongoose.connection.readyState],
        // hide the username and password if the error has the connection link in it
        dbError: lastError ? lastError.replace(/\/\/[^@\s]*@/g, "//***@") : undefined,
    };
}

export default connectDB;
