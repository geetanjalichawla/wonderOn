"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TokenService = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const AppError_1 = require("../errors/AppError");
class TokenService {
    constructor() {
        const secret = process.env.JWT_SECRET;
        if (!secret)
            throw new Error("JWT_SECRET not defined");
        this.secret = secret;
        this.expiresIn = process.env.JWT_EXPIRES_IN || "7d";
    }
    generate(payload) {
        return jsonwebtoken_1.default.sign({ userId: payload.userId, email: payload.email, username: payload.username }, this.secret, { expiresIn: this.expiresIn });
    }
    verify(token) {
        try {
            return jsonwebtoken_1.default.verify(token, this.secret);
        }
        catch (e) {
            if (e instanceof jsonwebtoken_1.default.TokenExpiredError)
                throw new AppError_1.AuthenticationError("Token expired. Please log in again.");
            throw new AppError_1.AuthenticationError("Invalid token. Please log in again.");
        }
    }
}
exports.TokenService = TokenService;
