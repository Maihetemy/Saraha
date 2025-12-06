import userModel from "../../DB/models/user.model.js";
import * as DBServices from "../../DBServices.js";
import { create, findOne } from "../../DBServices.js";
import { decodeToken, tokenTypes } from "../../middleware/auth.middleware.js";
import { successRes } from "../../utils/success.res.js";

import jwt from "jsonwebtoken";

// sign up
export const signUp = async (req, res, next) => {
    const { name, email, password, age, role, gender, phone } = req.body;
    const isExist = await DBServices.findOne(userModel, { email });
    if (isExist) {
        return res.status(400).json({ err: "this email already exist" });
    }
    const user = await DBServices.create(userModel, { name, email, password, age, role, gender, phone });
    successRes({ res, data: user, status: 201 });
}

//login
export const login = async (req, res, next) => {
    const { email, password } = req.body;

    const user = await DBServices.findOne(userModel, { email });

    if (!user || user.password != password) {
        throw new Error("Invalid credentials", { cause: 400 })
    }
    const payload = {
        _id: user._id,
        email: user.email,
    }

    const activeToken = jwt.sign(payload, process.env.ACTIVE_SIGNATURE, { expiresIn: "20000ms" });
    const refreshToken = jwt.sign(payload, process.env.REFRESH_SIGNATURE, { expiresIn: "7d" });
    successRes({ res, data: { activeToken, refreshToken }, status: 202 });

}

// refresh token
export const refreshToken = async (req, res, next) => {

    const { authorization } = req.headers;
    
    const user = await decodeToken({ authorization, tokenType: tokenTypes.refresh, next });
    if (!user) return;

    const newActiveToken = jwt.sign({
        _id: user._id,
        email: user.email,

    }, process.env.ACTIVE_SIGNATURE, { expiresIn: "20s" })
    successRes({ res, data: { newActiveToken }, status: 200 })
};
