import { successRes } from "../../utils/success.res.js";


//get user profile
export const getUserProfile = async (req, res, next) => {
    // don't send the password or the otp back to the user
    const user = req.user.toObject();
    delete user.password;
    delete user.otp;

    successRes({ res, data: user, status: 200 });
}