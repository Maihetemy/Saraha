import { Schema, model, mongoose } from 'mongoose';

export const Roles = {
    admin : "admin",
    user: "user"
};
Object.freeze(Roles);
export const Genders = {
    male : "male",
    female: "female"
};

Object.freeze(Genders);
const schema = new Schema({
    name: {
        type: String,
        required: true,
        max: 30,
        min: 3,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: true,
        max: 30,
        min: 4,
    },
    age: Number,
    role: {
        type: String,
        required: true,
        default: Roles.user,
        enum: Object.values(Roles)
    },
    gender:{
        type: String,
        default: Object.values(Genders)
    },
    phone:{
        type: String,
        required: true
    }
}, { timestamps: true });

const userModel = model('users', schema);
export default userModel;



