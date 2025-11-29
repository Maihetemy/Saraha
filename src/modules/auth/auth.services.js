import userModel from "../../DB/models/user.model.js";



export const signUp = async (req, res, next) => {
    const { name, email, password, age, role, gender, phone } = req.body;
    const isExist = await userModel.findOne({ email });
    if (isExist) {
        return res.status(400).json({ err: "this email already exist" });
    }
    const user = await userModel.create({ name, email, password, age, role, gender, phone });
    res.status(201).json({ msg: "Done", user });
}

//login
export const login = async (req, res, next) => {
    const { email, password } = req.body;
    const user = await userModel.findOne({ email });
    if (!user && user.password != password) {
        throw new Error("Invalid credentials", { cause: 400 })
    }

    res.status(202).json({ err: "Done", user });
} 