import mongoose from "mongoose";

// we save the last connection error so we can show it on the home route (GET /)
// this helps a lot when the app is deployed and we can't see the console
let lastError = null;

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.URI, {
            // give up after 8 seconds instead of 30, so we see the real error quickly
            serverSelectionTimeoutMS: 8000,
        });
        lastError = null;
        console.log("DB connected successfully");
    } catch (err) {
        lastError = err.message;
        console.log("connection failed => ", err.message);
    }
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
