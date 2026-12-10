import userModel, { Roles } from "../../DB/models/user.model.js";
import * as DBServices from "../../DBServices.js";
import { decodeToken, tokenTypes } from "../../middleware/auth.middleware.js";
import { successRes } from "../../utils/success.res.js";
import jwt from "jsonwebtoken";
import { customAlphabet } from 'nanoid';
import { hashAnyData, compareHashedData } from "../../utils/hash.js";
import { sendConfirmEmail, sendResetPasswordEmail } from "../../utils/sendEmail/emails.js";

const OTP_EXPIRE_MINUTES = 10;
const RESEND_WAIT_MINUTES = 1;

// sign up
export const signUp = async (req, res, next) => {
    // we don't take "role" from the body, so no one can sign up as admin
    const { name, email, password, age, gender, phone } = req.body;

    const isExist = await DBServices.findOne(userModel, { email });
    if (isExist) {
        return next(new Error("This email already exists", { cause: 409 }));
    }
    const otp = customAlphabet('1234567890', 6)();
    const hashedOtp = await hashAnyData(otp);
    const user = await DBServices.create(userModel, { name, email, password, age, gender, phone, otp: hashedOtp, otpCreatedAt: Date.now() });

    const emailSent = await sendConfirmEmail({ email, userName: name, otp });

    // the account is created even if the email failed, the user can ask for a new code later
    const message = emailSent
        ? "Account created, check your email for the code"
        : "Account created, but we couldn't send the email. Ask for a new code in a minute";

    // password and otp are removed automatically (see toJSON in user.model.js)
    successRes({ res, message, data: user, status: 201 });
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
    // the frontend needs the role to build the header: "user <token>" or "admin <token>"
    successRes({ res, data: { activeToken, refreshToken, role: user.role }, status: 200 });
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
    // the otp is valid for 10 minutes only
    const minutesPassed = (Date.now() - user.otpCreatedAt) / (1000 * 60);
    if (!user.otp || !user.otpCreatedAt || minutesPassed > OTP_EXPIRE_MINUTES) {
        return next(new Error("OTP expired, please request a new one", { cause: 400 }));
    }

    const isValidOtp = await compareHashedData(otp, user.otp);
    if (!isValidOtp) {
        return next(new Error("Invalid OTP", { cause: 400 }));
    }
    user.confirmed = true;
    user.otp = undefined;
    user.otpCreatedAt = undefined;
    await user.save();
    successRes({ res, data: "Email confirmed successfully", status: 200 });

}

// resend otp
export const resendOtp = async (req, res, next) => {
    const { email } = req.body;
    const user = await DBServices.findOne(userModel, { email });
    if (!user) {
        return next(new Error("Email not found", { cause: 404 }));
    }
    if (user.confirmed) {
        return next(new Error("Email is already confirmed", { cause: 400 }));
    }

    // don't let the user ask for a new otp more than once every minute
    if (user.otpCreatedAt) {
        const minutesPassed = (Date.now() - user.otpCreatedAt) / (1000 * 60);
        if (minutesPassed < RESEND_WAIT_MINUTES) {
            return next(new Error("Please wait a minute before asking for a new OTP", { cause: 429 }));
        }
    }

    const otp = customAlphabet('1234567890', 6)();

    // send the email first, and only save the new otp if it was sent
    const emailSent = await sendConfirmEmail({ email, userName: user.name, otp });
    if (!emailSent) {
        return next(new Error("We couldn't send the email, please try again", { cause: 500 }));
    }

    user.otp = await hashAnyData(otp);
    user.otpCreatedAt = Date.now();
    await user.save();

    successRes({ res, message: "A new OTP was sent to your email", status: 200 });
}

// forgot password (step 1): send an otp to the email
export const forgotPassword = async (req, res, next) => {
    const { email } = req.body;
    const user = await DBServices.findOne(userModel, { email });

    // we send the same message if the email exists or not,
    // so no one can use this route to find out which emails are registered
    const message = "If this email exists, a reset code was sent to it";

    if (!user || !user.confirmed) {
        return successRes({ res, message, status: 200 });
    }

    // same wait time as resend otp
    if (user.otpCreatedAt) {
        const minutesPassed = (Date.now() - user.otpCreatedAt) / (1000 * 60);
        if (minutesPassed < RESEND_WAIT_MINUTES) {
            return next(new Error("Please wait a minute before asking for a new code", { cause: 429 }));
        }
    }

    const otp = customAlphabet('1234567890', 6)();

    // send the email first, and only save the new otp if it was sent
    const emailSent = await sendResetPasswordEmail({ email, userName: user.name, otp });
    if (!emailSent) {
        return next(new Error("We couldn't send the email, please try again", { cause: 500 }));
    }

    user.otp = await hashAnyData(otp);
    user.otpCreatedAt = Date.now();
    await user.save();

    successRes({ res, message, status: 200 });
}

// reset password (step 2): check the otp and save the new password
export const resetPassword = async (req, res, next) => {
    const { email, otp, password } = req.body;
    const user = await DBServices.findOne(userModel, { email });

    if (!user || !user.otp || !user.otpCreatedAt) {
        return next(new Error("Invalid email or code", { cause: 400 }));
    }

    const minutesPassed = (Date.now() - user.otpCreatedAt) / (1000 * 60);
    if (minutesPassed > OTP_EXPIRE_MINUTES) {
        return next(new Error("Code expired, please request a new one", { cause: 400 }));
    }

    const isValidOtp = await compareHashedData(otp, user.otp);
    if (!isValidOtp) {
        return next(new Error("Invalid email or code", { cause: 400 }));
    }

    // the pre save hook in user.model.js will hash the new password
    user.password = password;
    user.otp = undefined;
    user.otpCreatedAt = undefined;
    // log the user out from all devices after changing the password
    user.changeCredentialsTime = Date.now();
    await user.save();

    successRes({ res, message: "Password changed successfully, you can login now", status: 200 });
}

// logout from all devices
export const logout = async (req, res, next) => {
    // req.user comes from authMiddleware
    req.user.changeCredentialsTime = Date.now();
    await req.user.save();

    successRes({ res, message: "Logged out successfully", status: 200 });
}
