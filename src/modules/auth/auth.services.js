import userModel, { Roles } from "../../DB/models/user.model.js";
import * as DBServices from "../../DBServices.js";
import { decodeToken, tokenTypes } from "../../middleware/auth.middleware.js";
import { successRes } from "../../utils/success.res.js";
import jwt from "jsonwebtoken";
import { customAlphabet } from 'nanoid';
import { hashAnyData, compareHashedData } from "../../utils/hash.js";
import { emailEmitter } from "../../utils/sendEmail/emailEvents.js";

// sign up
export const signUp = async (req, res, next) => {
    const { name, email, password, confirmPassword, age, role, gender, phone } = req.body;

    if (password !== confirmPassword) {
        return next(new Error("Passwords do not match", { cause: 400 }));
    }

    const isExist = await DBServices.findOne(userModel, { email });
    if (isExist) {
        return next(new Error("This email already exists", { cause: 409 }));
    }
    const otp = customAlphabet('1234567890', 6)();
    const hashedOtp = await hashAnyData(otp);
    const user = await DBServices.create(userModel, { name, email, password, age, role, gender, phone, otp: hashedOtp });

    // send the email in the background so the user doesn't wait
    emailEmitter.emit('confirmEmail', { email, userName: name, otp });

    // don't send the password or the otp back to the user
    const userData = user.toObject();
    delete userData.password;
    delete userData.otp;

    successRes({ res, data: userData, status: 201 });
}

//login
export const login = async (req, res, next) => {
    const { email, password } = req.body;

    const user = await DBServices.findOne(userModel, { email });

    if (!user) {
        return next(new Error("Invalid email or password", { cause: 400 }));
    }
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
        return next(new Error("Invalid email or password", { cause: 400 }));
    }

    if (!user.confirmed) {
        return next(new Error("Please confirm your email first", { cause: 403 }));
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
    successRes({ res, data: { activeToken, refreshToken }, status: 200 });
}

// refresh token
export const refreshToken = async (req, res, next) => {

    const { authorization } = req.headers;

    const user = await decodeToken({ authorization, tokenType: tokenTypes.refresh, next });
    if (!user) return;
    let activeSignature = "";
    switch (user.role) {
        case Roles.admin:
            activeSignature = process.env.ADMIN_ACTIVE_SIGNATURE;
            break;
        case Roles.user:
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
    const user = await DBServices.findOne(userModel, { email });
    if (!user) {
        return next(new Error("Invalid email", { cause: 400 }));
    }
    if (user.confirmed) {
        return next(new Error("Email is already confirmed", { cause: 400 }));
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
