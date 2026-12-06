import Joi from "joi";
import { generalFields } from "../../middleware/validation.middleware.js";
import { Genders } from "../../DB/models/user.model.js";

export const signUpSchema = {
    body: Joi.object({
        name: generalFields.name.required(),
        email: generalFields.email.required(),
        password: generalFields.password.required(),
        confirmPassword: Joi.string().valid(Joi.ref("password")).required()
            .messages({ "any.only": "Passwords do not match" }),
        age: generalFields.age,
        gender: Joi.string().valid(...Object.values(Genders)),
        phone: generalFields.phone.required(),
    }),
};

export const loginSchema = {
    body: Joi.object({
        email: generalFields.email.required(),
        password: Joi.string().required(),
    }),
};

export const resendOtpSchema = {
    body: Joi.object({
        email: generalFields.email.required(),
    }),
};

export const forgotPasswordSchema = {
    body: Joi.object({
        email: generalFields.email.required(),
    }),
};

export const resetPasswordSchema = {
    body: Joi.object({
        email: generalFields.email.required(),
        otp: Joi.string().length(6).pattern(/^[0-9]+$/).required()
            .messages({ "string.pattern.base": "OTP must be numbers only" }),
        password: generalFields.password.required(),
        confirmPassword: Joi.string().valid(Joi.ref("password")).required()
            .messages({ "any.only": "Passwords do not match" }),
    }),
};

export const confirmEmailSchema = {
    body: Joi.object({
        email: generalFields.email.required(),
        otp: Joi.string().length(6).pattern(/^[0-9]+$/).required()
            .messages({ "string.pattern.base": "OTP must be numbers only" }),
    }),
};
