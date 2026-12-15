import Joi from "joi";

// common rules we use in more than one schema
export const generalFields = {
    email: Joi.string().email().lowercase().trim(),
    password: Joi.string().min(6).max(30),
    name: Joi.string().min(3).max(30).trim(),
    // egyptian phone number: 010, 011, 012 or 015 then 8 numbers
    phone: Joi.string().pattern(/^01[0125][0-9]{8}$/)
        .messages({ "string.pattern.base": "Invalid phone number" }),
    age: Joi.number().integer().min(10).max(100),
    // mongo ids are 24 hex characters
    id: Joi.string().hex().length(24),
};

// schema looks like: { body: Joi.object(...), params: Joi.object(...) }
export const validation = (schema) => {
    return (req, res, next) => {
        const errors = [];

        for (const key of ["body", "params", "query"]) {
            if (schema[key]) {
                const { error, value } = schema[key].validate(req[key] || {}, { abortEarly: false });
                if (error) {
                    for (const detail of error.details) {
                        errors.push(detail.message);
                    }
                } else if (key === "body") {
                    // use the cleaned data from Joi: emails in lowercase, no extra spaces, "22" becomes 22.
                    // (only for body, because express doesn't let us replace req.query)
                    req.body = value;
                }
            }
        }

        if (errors.length > 0) {
            return next(new Error(errors.join(", "), { cause: 400 }));
        }
        next();
    };
};
