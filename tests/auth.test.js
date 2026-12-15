import { describe, it, expect } from "vitest";
import userModel from "../src/DB/models/user.model.js";
import { api, signup, validUser, lastOtpFor, createConfirmedUser, createUserAndLogin, waitASecond } from "./helpers.js";

describe("POST /auth/signup", () => {
    it("creates a user and sends a code to the email", async () => {
        const res = await signup();

        expect(res.status).toBe(201);
        expect(res.body.data.email).toBe("mai@example.com");
        expect(lastOtpFor("mai@example.com")).toMatch(/^[0-9]{6}$/);
    });

    it("never returns the password or the otp", async () => {
        const res = await signup();

        expect(res.body.data.password).toBeUndefined();
        expect(res.body.data.otp).toBeUndefined();
    });

    it("saves the password hashed, not as plain text", async () => {
        await signup();
        const user = await userModel.findOne({ email: "mai@example.com" });

        expect(user.password).not.toBe("123456");
        expect(user.password).toMatch(/^\$2[aby]\$/); // bcrypt hashes start like this
    });

    it("refuses an email that is already used", async () => {
        await signup();
        const res = await signup();

        expect(res.status).toBe(409);
    });

    it("refuses wrong data with all the errors", async () => {
        const res = await signup({ email: "not-an-email", confirmPassword: "different", phone: "123" });

        expect(res.status).toBe(400);
        expect(res.body.errMsg).toContain("email");
        expect(res.body.errMsg).toContain("Passwords do not match");
        expect(res.body.errMsg).toContain("Invalid phone number");
    });

    it("doesn't let anyone sign up as admin", async () => {
        const res = await signup({ role: "admin" });

        expect(res.status).toBe(400);
        expect(await userModel.countDocuments()).toBe(0);
    });
});

describe("POST /auth/confirm-email", () => {
    it("confirms the email with the right code", async () => {
        await signup();
        const res = await api().post("/auth/confirm-email").send({ email: "mai@example.com", otp: lastOtpFor("mai@example.com") });

        expect(res.status).toBe(200);
        const user = await userModel.findOne({ email: "mai@example.com" });
        expect(user.confirmed).toBe(true);
    });

    it("refuses a wrong code", async () => {
        await signup();
        const res = await api().post("/auth/confirm-email").send({ email: "mai@example.com", otp: "000000" });

        expect(res.status).toBe(400);
    });

    it("refuses a code older than 10 minutes", async () => {
        await signup();
        const elevenMinutesAgo = new Date(Date.now() - 11 * 60 * 1000);
        await userModel.updateOne({ email: "mai@example.com" }, { otpCreatedAt: elevenMinutesAgo });

        const res = await api().post("/auth/confirm-email").send({ email: "mai@example.com", otp: lastOtpFor("mai@example.com") });

        expect(res.status).toBe(400);
        expect(res.body.errMsg).toContain("expired");
    });
});

describe("POST /auth/resend-otp", () => {
    it("makes the user wait a minute before asking again", async () => {
        await signup();
        const res = await api().post("/auth/resend-otp").send({ email: "mai@example.com" });

        expect(res.status).toBe(429);
    });

    it("sends a new code after a minute, and the old one stops working", async () => {
        await signup();
        const oldOtp = lastOtpFor("mai@example.com");
        const twoMinutesAgo = new Date(Date.now() - 2 * 60 * 1000);
        await userModel.updateOne({ email: "mai@example.com" }, { otpCreatedAt: twoMinutesAgo });

        const res = await api().post("/auth/resend-otp").send({ email: "mai@example.com" });
        const newOtp = lastOtpFor("mai@example.com");

        expect(res.status).toBe(200);
        expect(newOtp).not.toBe(oldOtp);
        const oldCodeRes = await api().post("/auth/confirm-email").send({ email: "mai@example.com", otp: oldOtp });
        // the two random codes could be the same by chance (1 in a million), so only check when they are different
        if (newOtp !== oldOtp) expect(oldCodeRes.status).toBe(400);
    });
});

describe("POST /auth/login", () => {
    it("refuses to login before confirming the email", async () => {
        await signup();
        const res = await api().post("/auth/login").send({ email: "mai@example.com", password: "123456" });

        expect(res.status).toBe(403);
    });

    it("returns two tokens and the role", async () => {
        await createConfirmedUser();
        const res = await api().post("/auth/login").send({ email: "mai@example.com", password: "123456" });

        expect(res.status).toBe(200);
        expect(res.body.data.activeToken).toBeDefined();
        expect(res.body.data.refreshToken).toBeDefined();
        expect(res.body.data.role).toBe("user");
    });

    it("gives the same error for a wrong password and a wrong email", async () => {
        await createConfirmedUser();
        const wrongPassword = await api().post("/auth/login").send({ email: "mai@example.com", password: "wrong1" });
        const wrongEmail = await api().post("/auth/login").send({ email: "nobody@example.com", password: "123456" });

        expect(wrongPassword.status).toBe(400);
        expect(wrongPassword.body.errMsg).toBe(wrongEmail.body.errMsg);
    });

    it("works even if the email was written with capital letters at signup", async () => {
        await createConfirmedUser({ email: "Mai@Example.com" });
        const res = await api().post("/auth/login").send({ email: "mai@example.com", password: "123456" });

        expect(res.status).toBe(200);
    });
});

describe("tokens, refresh and logout", () => {
    it("refuses requests without a token", async () => {
        const res = await api().get("/users");

        expect(res.status).toBe(401);
    });

    it("gives a new access token from the refresh token", async () => {
        const { refreshToken } = await createUserAndLogin();
        const res = await api().post("/auth/refresh-token").set("Authorization", `user ${refreshToken}`);

        expect(res.status).toBe(200);
        const profile = await api().get("/users").set("Authorization", `user ${res.body.data.newActiveToken}`);
        expect(profile.status).toBe(200);
    });

    it("doesn't accept the access token as a refresh token", async () => {
        const { activeToken } = await createUserAndLogin();
        const res = await api().post("/auth/refresh-token").set("Authorization", `user ${activeToken}`);

        expect(res.status).toBe(401);
    });

    it("stops the old tokens from working after logout, even in the same second", async () => {
        const { auth, refreshToken } = await createUserAndLogin();
        const logout = await api().post("/auth/logout").set("Authorization", auth);
        const profile = await api().get("/users").set("Authorization", auth);
        const refresh = await api().post("/auth/refresh-token").set("Authorization", `user ${refreshToken}`);

        expect(logout.status).toBe(200);
        expect(profile.status).toBe(401);
        expect(refresh.status).toBe(401);
    });

    it("lets the user login again after logout", async () => {
        const { auth } = await createUserAndLogin();
        await api().post("/auth/logout").set("Authorization", auth);
        await waitASecond();

        const login = await api().post("/auth/login").send({ email: "mai@example.com", password: "123456" });
        const profile = await api().get("/users").set("Authorization", `user ${login.body.data.activeToken}`);

        expect(profile.status).toBe(200);
    });
});

describe("forgot and reset password", () => {
    it("gives the same answer for an email that doesn't exist, and sends nothing", async () => {
        const res = await api().post("/auth/forgot-password").send({ email: "nobody@example.com" });

        expect(res.status).toBe(200);
        expect(globalThis.sentEmails).toHaveLength(0);
    });

    it("changes the password with the code from the email", async () => {
        await createConfirmedUser();
        await userModel.updateOne({ email: "mai@example.com" }, { otpCreatedAt: new Date(Date.now() - 2 * 60 * 1000) });

        await api().post("/auth/forgot-password").send({ email: "mai@example.com" });
        const reset = await api().patch("/auth/reset-password").send({
            email: "mai@example.com",
            otp: lastOtpFor("mai@example.com"),
            password: "newpass123",
            confirmPassword: "newpass123",
        });
        const oldLogin = await api().post("/auth/login").send({ email: "mai@example.com", password: "123456" });
        const newLogin = await api().post("/auth/login").send({ email: "mai@example.com", password: "newpass123" });

        expect(reset.status).toBe(200);
        expect(oldLogin.status).toBe(400);
        expect(newLogin.status).toBe(200);
    });

    it("doesn't let the same code be used twice", async () => {
        await createConfirmedUser();
        await userModel.updateOne({ email: "mai@example.com" }, { otpCreatedAt: new Date(Date.now() - 2 * 60 * 1000) });
        await api().post("/auth/forgot-password").send({ email: "mai@example.com" });
        const body = { email: "mai@example.com", otp: lastOtpFor("mai@example.com"), password: "newpass123", confirmPassword: "newpass123" };

        await api().patch("/auth/reset-password").send(body);
        const second = await api().patch("/auth/reset-password").send(body);

        expect(second.status).toBe(400);
    });
});

// validUser is used by other files too, this makes sure it's valid
describe("test helpers", () => {
    it("validUser has everything signup needs", () => {
        expect(Object.keys(validUser())).toEqual(["name", "email", "password", "confirmPassword", "phone"]);
    });
});
