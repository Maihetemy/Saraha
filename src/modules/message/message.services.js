import mongoose from "mongoose";
import messageModel from "../../DB/models/message.model.js";
import userModel from "../../DB/models/user.model.js";
import * as DBServices from "../../DBServices.js";
import { successRes } from "../../utils/success.res.js";

// send anonymous message (no login needed)
export const sendMessage = async (req, res, next) => {
    const { receiverId } = req.params;
    const { content } = req.body;

    // check the id format first, otherwise mongoose throws a CastError
    if (!mongoose.isValidObjectId(receiverId)) {
        return next(new Error("Invalid user id", { cause: 400 }));
    }

    if (!content || content.trim().length < 2) {
        return next(new Error("Message must be at least 2 characters", { cause: 400 }));
    }

    const receiver = await DBServices.findById(userModel, receiverId);
    if (!receiver || !receiver.confirmed) {
        return next(new Error("User not found", { cause: 404 }));
    }

    const message = await DBServices.create(messageModel, { content, receiverId });
    successRes({ res, message: "Message sent", data: message, status: 201 });
}

// get all messages i received (newest first)
export const getMyMessages = async (req, res, next) => {
    const messages = await messageModel
        .find({ receiverId: req.user._id })
        .sort({ createdAt: -1 });

    successRes({ res, data: messages, status: 200 });
}

// get one message by id
export const getMessage = async (req, res, next) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        return next(new Error("Invalid message id", { cause: 400 }));
    }

    // search by id AND receiverId so no one can read someone else's message
    const message = await DBServices.findOne(messageModel, { _id: id, receiverId: req.user._id });
    if (!message) {
        return next(new Error("Message not found", { cause: 404 }));
    }

    successRes({ res, data: message, status: 200 });
}

// delete one of my messages
export const deleteMessage = async (req, res, next) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        return next(new Error("Invalid message id", { cause: 400 }));
    }

    const message = await DBServices.findOneAndDelete(messageModel, { _id: id, receiverId: req.user._id });
    if (!message) {
        return next(new Error("Message not found", { cause: 404 }));
    }

    successRes({ res, message: "Message deleted", status: 200 });
}
