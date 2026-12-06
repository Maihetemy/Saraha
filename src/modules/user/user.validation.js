import Joi from "joi";
import { generalFields } from "../../middleware/validation.middleware.js";
import { Genders } from "../../DB/models/user.model.js";

// email, role and password can't be changed from here
export const updateProfileSchema = {
    body: Joi.object({
        name: generalFields.name,
        age: generalFields.age,
        gender: Joi.string().valid(...Object.values(Genders)),
        phone: generalFields.phone,
    }).min(1).messages({ "object.min": "Send at least one field to update" }),
};

export const userIdSchema = {
    params: Joi.object({
        id: generalFields.id.required(),
    }),
};

export const changePasswordSchema = {
    body: Joi.object({
        oldPassword: Joi.string().required(),
        password: generalFields.password.required()
            .invalid(Joi.ref("oldPassword"))
            .messages({ "any.invalid": "New password must be different from the old one" }),
        confirmPassword: Joi.string().valid(Joi.ref("password")).required()
            .messages({ "any.only": "Passwords do not match" }),
    }),
};
