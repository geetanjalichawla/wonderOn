"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InputValidator = void 0;
const validator_1 = __importDefault(require("validator"));
const AppError_1 = require("../errors/AppError");
class InputValidator {
    validateRegister(data) {
        const errors = {};
        if (!data.username?.trim())
            errors.username = "Username is required";
        else if (data.username.length < 3)
            errors.username = "Username must be at least 3 characters";
        else if (data.username.length > 30)
            errors.username = "Username cannot exceed 30 characters";
        else if (!/^[a-zA-Z0-9_]+$/.test(data.username))
            errors.username = "Username can only contain letters, numbers, and underscores";
        if (!data.email?.trim())
            errors.email = "Email is required";
        else if (!validator_1.default.isEmail(data.email))
            errors.email = "Please provide a valid email address";
        if (!data.password)
            errors.password = "Password is required";
        else if (data.password.length < 8)
            errors.password = "Password must be at least 8 characters";
        else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(data.password))
            errors.password = "Password must contain uppercase, lowercase and a number";
        if (Object.keys(errors).length > 0)
            throw new AppError_1.ValidationError("Validation failed", errors);
    }
    validateLogin(data) {
        const errors = {};
        if (!data.email?.trim())
            errors.email = "Email is required";
        else if (!validator_1.default.isEmail(data.email))
            errors.email = "Please provide a valid email";
        if (!data.password)
            errors.password = "Password is required";
        if (Object.keys(errors).length > 0)
            throw new AppError_1.ValidationError("Validation failed", errors);
    }
    sanitizeString(input) {
        return validator_1.default.escape(validator_1.default.trim(input));
    }
}
exports.InputValidator = InputValidator;
