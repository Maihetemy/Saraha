import userModel from "../../DB/models/user.model.js";
import * as DBServices from "../../DBServices.js";
import { successRes } from "../../utils/success.res.js";

// note: password and otp are removed from the response automatically (see toJSON in user.model.js)

//get user profile
export const getUserProfile = async (req, res, next) => {
    successRes({ res, data: req.user, status: 200 });
}

// public: get only the name of a user (for the send message page)
export const getPublicUser = async (req, res, next) => {
    const user = await DBServices.findById(userModel, req.params.id);
    if (!user || !user.confirmed) {
        return next(new Error("User not found", { cause: 404 }));
    }
    // only send the name, nothing else about the user
    successRes({ res, data: { _id: user._id, name: user.name }, status: 200 });
}

// update profile (name, age, gender, phone)
export const updateProfile = async (req, res, next) => {
    // req.body is already checked in user.validation.js,
    // so it can only have the allowed fields
    const user = await DBServices.findByIdAndUpdate(userModel, req.user._id, req.body);

    successRes({ res, message: "Profile updated", data: user, status: 200 });
}

// change password (user is logged in and knows the old password)
export const changePassword = async (req, res, next) => {
    const { oldPassword, password } = req.body;
    const user = req.user;

    const isMatch = await user.comparePassword(oldPassword);
    if (!isMatch) {
        return next(new Error("Old password is wrong", { cause: 400 }));
    }

    // the pre save hook in user.model.js will hash the new password
    user.password = password;
    // log out from all devices, so if someone else has an old token it stops working
    user.changeCredentialsTime = Date.now();
    await user.save();

    successRes({ res, message: "Password changed, please login again", status: 200 });
}
