import jwt from 'jsonwebtoken';
import * as DBServices from "../DBServices.js";
import userModel, { Roles } from '../DB/models/user.model.js';

export const tokenTypes = {
    access: "access",
    refresh: "refresh"
}
Object.freeze(tokenTypes);

// export const bearerKey = "Maioya";
// Object.freeze(bearerKey)

export const decodeToken = async ({ authorization, tokenType = tokenTypes.access, next }) => {
    try {

        if (!authorization) {
            return next(new Error('Please send token!', { cause: 401 }));
        }

        // if (!authorization.startsWith(process.env.BEARER_KEY + ' ')) {
        // return next(new Error('Invalid bearer key!', { cause: 404 }));
        // }
        const [bearer, token] = authorization.split(' ');

        if (!bearer || !token) {
            return next(new Error('Invalid authorization header format!', { cause: 401 }));
        }
        let activeSignature = "";
        let refreshSignature = "";
        switch (bearer) {
            case Roles.admin:
                activeSignature = process.env.ADMIN_ACTIVE_SIGNATURE;
                refreshSignature = process.env.ADMIN_REFRESH_SIGNATURE;
                break;
            case Roles.user:
                activeSignature = process.env.USER_ACTIVE_SIGNATURE;
                refreshSignature = process.env.USER_REFRESH_SIGNATURE;
                break;
            default:
                return next(new Error('Invalid bearer key!', { cause: 401 }));
        }
        // let signature = "";
        // switch (tokenType) {
        //     case tokenTypes.access:
        //         signature = process.env.ACTIVE_SIGNATURE;
        //         break;
        //     case tokenTypes.refresh:
        //         signature = process.env.REFRESH_SIGNATURE;
        //         break;
        //     default:
        //         break;
        // }
        const signature = tokenType === tokenTypes.access ? activeSignature : refreshSignature;
        const payload = jwt.verify(token, signature);

        const user = await DBServices.findById(userModel, payload._id);
        if (!user) {
            next(new Error("User not found", { cause: 404 }));
            return null;
        }

        // payload.iat = the time the token was created (in seconds, not milliseconds)
        // if the token was created before the last logout / password change, refuse it.
        // we use <= so a token created in the same second as the logout is refused too
        if (user.changeCredentialsTime) {
            const changeTimeInSeconds = Math.floor(new Date(user.changeCredentialsTime).getTime() / 1000);
            if (payload.iat <= changeTimeInSeconds) {
                next(new Error("Session expired, please login again", { cause: 401 }));
                return null;
            }
        }
        return user;
    } catch (error) {
        // wrong or expired token
        return next(new Error(error.message, { cause: 401 }));
    }


}
export const authMiddleware = () => {
    return async (req, res, next) => {
        const { authorization } = req.headers;
        const userPayload = await decodeToken({ authorization, next });
        if (!userPayload) return;
        req.user = userPayload;
        next();
    };
}
export const allowTo = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return next(new Error("You are not allowed to access this route", { cause: 403 }));
        }
        next();
    };
}