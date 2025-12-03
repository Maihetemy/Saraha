import userModel from "../../DB/models/user.model.js";
import { findOne } from "../../DBServices.js";
import { successRes } from "../../utils/success.res.js";



export const signUp = async (req, res, next) => {
    const { name, email, password, age, role, gender, phone } = req.body;
    const isExist = await findOne(userModel, { email });
    if (isExist) {
        return res.status(400).json({ err: "this email already exist" });
    }
    const user = await create(userModel, { name, email, password, age, role, gender, phone });
    successRes({ res, data: user, status: 201 });
}

//login
export const login = async (req, res, next) => {
    const { email, password } = req.body;

    const user = await findOne(userModel, { email });
    console.log(user);

    if (!user || user.password != password) {
        throw new Error("Invalid credentials", { cause: 400 })
    }
    successRes({ res, data: user, status: 202 });

} 