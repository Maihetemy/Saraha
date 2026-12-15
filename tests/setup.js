// this file runs before every test file (see vitest.config.js)
import { vi, beforeAll, afterAll, afterEach } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server-core";
import mongoose from "mongoose";

// ---------- fake environment variables ----------
process.env.NODE_ENV = "test";
process.env.MODE = "TEST";
process.env.USER_ACTIVE_SIGNATURE = "test_user_active";
process.env.USER_REFRESH_SIGNATURE = "test_user_refresh";
process.env.ADMIN_ACTIVE_SIGNATURE = "test_admin_active";
process.env.ADMIN_REFRESH_SIGNATURE = "test_admin_refresh";

// ---------- fake emails ----------
// we don't send real emails in the tests. we save them in a list,
// so the tests can read the otp code that "was sent"
globalThis.sentEmails = [];

vi.mock("../src/utils/sendEmail/emails.js", () => ({
    sendConfirmEmail: async (data) => {
        globalThis.sentEmails.push({ type: "confirm", ...data });
        return true;
    },
    sendResetPasswordEmail: async (data) => {
        globalThis.sentEmails.push({ type: "reset", ...data });
        return true;
    },
}));

// ---------- test database ----------
// a real MongoDB that runs in memory, so the tests never touch the real database
let mongoServer;

beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    process.env.URI = mongoServer.getUri("saraha-test");
});

// start every test with an empty database
afterEach(async () => {
    globalThis.sentEmails.length = 0;
    if (mongoose.connection.readyState === 1) {
        const collections = await mongoose.connection.db.collections();
        for (const collection of collections) {
            await collection.deleteMany({});
        }
    }
});

afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
});
