import { Schema, model } from 'mongoose';
import bcrypt from "bcrypt";


export const Roles = {
    admin: "admin",
    user: "user"
};
Object.freeze(Roles);

export const Genders = {
    male: "male",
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
    confirmed: {
        type: Boolean,
        default: false
    },
    otp: {
        type: String,
    },
    gender: {
        type: String,
        enum: Object.values(Genders),
        default: Genders.male
    },
    phone: {
        type: String,
        required: true
    }
}, {
    timestamps: true,
    toJSON:
    {
        getters: true,
        virtuals: true
    },
    toObject: {
        getters: true,
        virtuals: true

    },
    virtuals: {
        userData: {
            get() {
                return `User name is ${this.name} and email is ${this.email}`;
            }
        }
    },
    methods: {
        async comparePassword(plainPassword) {
            return await bcrypt.compare(plainPassword, this.password);
        }
    },
});

// Pre-save hook to hash password
schema.pre('save', async function (next) {
    if (this.isModified('password')) {
        this.password = await bcrypt.hash(this.password, 10); // Salt rounds = 10
    }
    // next();
});

const userModel = model('users', schema);
export default userModel;



