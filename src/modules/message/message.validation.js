import Joi from "joi";
import { generalFields } from "../../middleware/validation.middleware.js";

export const sendMessageSchema = {
    params: Joi.object({
        receiverId: generalFields.id.required(),
    }),
    body: Joi.object({
        content: Joi.string().min(2).max(500).trim().required(),
    }),
};

// used for get one message and delete message
export const messageIdSchema = {
    params: Joi.object({
        id: generalFields.id.required(),
    }),
};
