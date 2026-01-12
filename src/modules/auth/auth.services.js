import userModel from "../../DB/models/user.model.js";
import * as DBServices from "../../DBServices.js";
import { create, findOne } from "../../DBServices.js";
import { decodeToken, tokenTypes } from "../../middleware/auth.middleware.js";
import { successRes } from "../../utils/success.res.js";
import jwt from "jsonwebtoken";
import { Roles } from './../../DB/models/user.model.js';
import { template } from "../../utils/sendEmail/generateHTML.js";
import { customAlphabet } from 'nanoid';
import { sendEmail } from "../../utils/sendEmail/sendEmail.js";
import { hash } from "bcrypt";
import { hashAnyData, compareHashedData } from "../../utils/hash.js";
// sign up
export const signUp = async (req, res, next) => {
    const { name, email, password, confirmPassword, age, role, gender, phone } = req.body;

    if (password !== confirmPassword) {
        return res.status(400).json({ err: "Passwords do not match" });
    }

    const isExist = await DBServices.findOne(userModel, { email });
    if (isExist) {
        return res.status(400).json({ err: "this email already exist" });
    }
    const otp = customAlphabet('1234567890', 6)();
    const hashedOtp = await hashAnyData(otp);
    const user = await DBServices.create(userModel, { name, email, password, age, role, gender, phone, otp: hashedOtp });
    const subject = "Account Verification";
    const html = template({ code: otp, subject, name })
    await sendEmail({
        to: email,
        subject,
        html
    });

    successRes({ res, data: user, status: 201 });
}

//login
export const login = async (req, res, next) => {
    const { email, password } = req.body;

    const user = await DBServices.findOne(userModel, { email });

    if (!user) {
        return next(new Error("Email not found.", { cause: 400 }));
    }
    const isMatch = await user.comparePassword(password);
    console.log(isMatch);

    if (!isMatch) {
        return next(new Error("Incorrect password.", { cause: 400 }));
    }
    let activeSignature = "";
    let refreshSignature = "";
    switch (user.role) {
        case Roles.admin:
            activeSignature = process.env.ADMIN_ACTIVE_SIGNATURE;
            refreshSignature = process.env.ADMIN_REFRESH_SIGNATURE;
            break;
        case Roles.user:
            activeSignature = process.env.USER_ACTIVE_SIGNATURE;
            refreshSignature = process.env.USER_REFRESH_SIGNATURE;
            break;
    }
    const payload = {
        _id: user._id,
        email: user.email,
    }

    const activeToken = jwt.sign(payload, activeSignature, { expiresIn: "1H" });
    const refreshToken = jwt.sign(payload, refreshSignature, { expiresIn: "7d" });
    successRes({ res, data: { activeToken, refreshToken }, status: 202 });
}

// refresh token
export const refreshToken = async (req, res, next) => {

    const { authorization } = req.headers;

    const user = await decodeToken({ authorization, tokenType: tokenTypes.refresh, next });
    if (!user) return;
    let activeSignature = "";
    switch (user.role) {
        case userModel.roles.ADMIN:
            activeSignature = process.env.ADMIN_ACTIVE_SIGNATURE;
            break;
        case userModel.roles.USER:
            activeSignature = process.env.USER_ACTIVE_SIGNATURE;
            break;
    }
    const newActiveToken = jwt.sign({
        _id: user._id,
        email: user.email,
    }, activeSignature, { expiresIn: "1H" });

    successRes({ res, data: { newActiveToken }, status: 200 })
};

// confirmEmail
export const confirmEmail = async (req, res, next) => {
    const { email, otp } = req.body;
    const user = await findOne(userModel, { email });
    if (!user) {
        return next(new Error("Invalid email", { cause: 400 }));
    }
    const isValidOtp = await compareHashedData(otp, user.otp);
    if (!isValidOtp) {
        return next(new Error("Invalid OTP", { cause: 400 }));
    }
    user.confirmed = true;
    user.otp = undefined;
    await user.save();
    successRes({ res, data: "Email confirmed successfully", status: 200 });

}