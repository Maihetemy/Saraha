import { describe, it, expect } from "vitest";
import messageModel from "../src/DB/models/message.model.js";
import { api, createUserAndLogin, signup } from "./helpers.js";

const sendMessage = (receiverId, content = "You are great!") => {
    return api().post(`/messages/${receiverId}`).send({ content });
};

describe("POST /messages/:receiverId (anonymous)", () => {
    it("sends a message without login", async () => {
        const { id } = await createUserAndLogin();
        const res = await sendMessage(id);

        expect(res.status).toBe(201);
        expect(res.body.data.content).toBe("You are great!");
    });

    it("doesn't save anything about the sender", async () => {
        const { id } = await createUserAndLogin();
        await sendMessage(id);
        const saved = await messageModel.findOne().lean();

        expect(Object.keys(saved).sort()).toEqual(["__v", "_id", "content", "createdAt", "receiverId", "updatedAt"]);
    });

    it("refuses an empty message", async () => {
        const { id } = await createUserAndLogin();
        const res = await sendMessage(id, "");

        expect(res.status).toBe(400);
    });

    it("refuses a message longer than 500 characters", async () => {
        const { id } = await createUserAndLogin();
        const res = await sendMessage(id, "a".repeat(501));

        expect(res.status).toBe(400);
    });

    it("refuses a user that doesn't exist", async () => {
        const res = await sendMessage("507f1f77bcf86cd799439011");

        expect(res.status).toBe(404);
    });

    it("refuses a user that didn't confirm the email", async () => {
        const signupRes = await signup();
        const res = await sendMessage(signupRes.body.data._id);

        expect(res.status).toBe(404);
    });
});

describe("GET /messages (my messages)", () => {
    it("needs a token", async () => {
        const res = await api().get("/messages");

        expect(res.status).toBe(401);
    });

    it("returns my messages, newest first", async () => {
        const { id, auth } = await createUserAndLogin();
        await sendMessage(id, "first");
        await sendMessage(id, "second");

        const res = await api().get("/messages").set("Authorization", auth);

        expect(res.status).toBe(200);
        expect(res.body.data.map((message) => message.content)).toEqual(["second", "first"]);
    });

    it("doesn't show me messages sent to other users", async () => {
        const mai = await createUserAndLogin({ email: "mai@example.com" });
        const ali = await createUserAndLogin({ email: "ali@example.com", name: "Ali Hassan" });
        await sendMessage(ali.id, "for Ali");

        const res = await api().get("/messages").set("Authorization", mai.auth);

        expect(res.body.data).toHaveLength(0);
    });
});

describe("GET and DELETE /messages/:id", () => {
    it("lets me read and delete my message", async () => {
        const { id, auth } = await createUserAndLogin();
        const sent = await sendMessage(id);
        const messageId = sent.body.data._id;

        const read = await api().get(`/messages/${messageId}`).set("Authorization", auth);
        const deleted = await api().delete(`/messages/${messageId}`).set("Authorization", auth);
        const readAgain = await api().get(`/messages/${messageId}`).set("Authorization", auth);

        expect(read.status).toBe(200);
        expect(deleted.status).toBe(200);
        expect(readAgain.status).toBe(404);
    });

    it("doesn't let me read or delete someone else's message", async () => {
        const mai = await createUserAndLogin({ email: "mai@example.com" });
        const ali = await createUserAndLogin({ email: "ali@example.com", name: "Ali Hassan" });
        const sent = await sendMessage(ali.id, "for Ali");
        const messageId = sent.body.data._id;

        const read = await api().get(`/messages/${messageId}`).set("Authorization", mai.auth);
        const deleted = await api().delete(`/messages/${messageId}`).set("Authorization", mai.auth);

        expect(read.status).toBe(404);
        expect(deleted.status).toBe(404);
        expect(await messageModel.countDocuments()).toBe(1);
    });
});
