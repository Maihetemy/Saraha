import userModel from "../../DB/models/user.model.js";
import { findById } from "../../DBServices.js";
import { successRes } from "../../utils/success.res.js";
import jwt from 'jsonwebtoken';




//get user profile
export const getUserProfile = (req, res, next) => {
    const user = req.user;
    successRes({ res, data: user, status: 200 });
}