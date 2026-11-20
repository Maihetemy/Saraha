import { Schema, model, Types } from 'mongoose';

const schema = new Schema({
    content: {
        type: String,
        required: true,
        trim: true,
        minLength: 2,
        maxLength: 500,
    },
    // the user who will receive the message
    receiverId: {
        type: Types.ObjectId,
        ref: "users",
        required: true,
    },
    // we don't save the sender, so the message stays anonymous
}, {
    timestamps: true,
});

const messageModel = model('messages', schema);
export default messageModel;
