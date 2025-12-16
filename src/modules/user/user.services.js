import { successRes } from "../../utils/success.res.js";


//get user profile
export const getUserProfile = async (req, res, next) => {
    const user = req.user;
    successRes({ res, data: user, status: 200 });
}