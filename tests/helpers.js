import express from "express";
import request from "supertest";
import startApp from "../bootstrap.js";

// ---------- the app ----------
// we build the app the same way index.js does, but without app.listen
let app;
export const getApp = () => {
    if (!app) {
        app = express();
        startApp(app, express);
    }
    return app;
};

// short way to write: api().post("/auth/login")
export const api = () => request(getApp());

// ---------- test data ----------
export const validUser = (changes = {}) => ({
    name: "Mai Ahmed",
    email: "mai@example.com",
    password: "123456",
    confirmPassword: "123456",
    phone: "01012345678",
    ...changes,
});

// the last otp code that was "sent" to this email (see the fake emails in setup.js)
export const lastOtpFor = (email) => {
    // emails are saved in lowercase, so compare in lowercase
    const emails = globalThis.sentEmails.filter((sent) => sent.email === email.toLowerCase());
    return emails.at(-1)?.otp;
};

// tokens only save the time in seconds, so some tests need to wait for the next second
export const waitASecond = () => new Promise((resolve) => setTimeout(resolve, 1100));

// ---------- shortcuts for the steps many tests need ----------

export const signup = (changes = {}) => {
    return api().post("/auth/signup").send(validUser(changes));
};

// sign up + confirm the email
export const createConfirmedUser = async (changes = {}) => {
    const user = validUser(changes);
    await signup(changes);
    await api().post("/auth/confirm-email").send({ email: user.email, otp: lastOtpFor(user.email) });
    return user;
};

// sign up + confirm + login. returns what most tests need
export const createUserAndLogin = async (changes = {}) => {
    const user = await createConfirmedUser(changes);
    const loginRes = await api().post("/auth/login").send({ email: user.email, password: user.password });
    const { activeToken, refreshToken } = loginRes.body.data;
    const auth = `user ${activeToken}`;
    const profileRes = await api().get("/users").set("Authorization", auth);
    return { user, auth, activeToken, refreshToken, id: profileRes.body.data._id };
};
