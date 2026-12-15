import { describe, it, expect } from "vitest";
import { api, createUserAndLogin, signup, waitASecond } from "./helpers.js";

describe("GET /users (my profile)", () => {
    it("returns my data without the password or otp", async () => {
        const { auth } = await createUserAndLogin();
        const res = await api().get("/users").set("Authorization", auth);

        expect(res.status).toBe(200);
        expect(res.body.data.name).toBe("Mai Ahmed");
        expect(res.body.data.password).toBeUndefined();
        expect(res.body.data.otp).toBeUndefined();
    });
});

describe("GET /users/:id (public)", () => {
    it("returns only the id and the name", async () => {
        const { id } = await createUserAndLogin();
        const res = await api().get(`/users/${id}`);

        expect(res.status).toBe(200);
        expect(Object.keys(res.body.data).sort()).toEqual(["_id", "name"]);
    });

    it("hides users that didn't confirm their email", async () => {
        const signupRes = await signup();
        const res = await api().get(`/users/${signupRes.body.data._id}`);

        expect(res.status).toBe(404);
    });

    it("refuses an id with a wrong format", async () => {
        const res = await api().get("/users/123");

        expect(res.status).toBe(400);
    });
});

describe("PATCH /users (update profile)", () => {
    it("updates the name", async () => {
        const { auth } = await createUserAndLogin();
        const res = await api().patch("/users").set("Authorization", auth).send({ name: "New Name" });

        expect(res.status).toBe(200);
        expect(res.body.data.name).toBe("New Name");
    });

    it("doesn't let the user change the email or become admin", async () => {
        const { auth } = await createUserAndLogin();
        const res = await api().patch("/users").set("Authorization", auth).send({ email: "x@example.com", role: "admin" });

        expect(res.status).toBe(400);
        const profile = await api().get("/users").set("Authorization", auth);
        expect(profile.body.data.role).toBe("user");
        expect(profile.body.data.email).toBe("mai@example.com");
    });

    it("refuses an empty body", async () => {
        const { auth } = await createUserAndLogin();
        const res = await api().patch("/users").set("Authorization", auth).send({});

        expect(res.status).toBe(400);
    });
});

describe("PATCH /users/password", () => {
    it("refuses a wrong old password", async () => {
        const { auth } = await createUserAndLogin();
        const res = await api().patch("/users/password").set("Authorization", auth)
            .send({ oldPassword: "wrong1", password: "newpass123", confirmPassword: "newpass123" });

        expect(res.status).toBe(400);
    });

    it("changes the password and logs out the old tokens", async () => {
        const { auth } = await createUserAndLogin();
        const res = await api().patch("/users/password").set("Authorization", auth)
            .send({ oldPassword: "123456", password: "newpass123", confirmPassword: "newpass123" });

        expect(res.status).toBe(200);
        const oldToken = await api().get("/users").set("Authorization", auth);
        expect(oldToken.status).toBe(401);

        await waitASecond();
        const login = await api().post("/auth/login").send({ email: "mai@example.com", password: "newpass123" });
        expect(login.status).toBe(200);
    });
});
