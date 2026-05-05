"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authMiddleware = exports.AuthMiddleware = void 0;
const TokenService_1 = require("../services/TokenService");
const AppError_1 = require("../errors/AppError");
class AuthMiddleware {
    constructor() {
        this.handle = (req, _res, next) => {
            try {
                const token = req.cookies?.auth_token;
                if (!token)
                    throw new AppError_1.AuthenticationError("No authentication token. Please log in.");
                req.user = this.tokenService.verify(token);
                next();
            }
            catch (err) {
                next(err);
            }
        };
        this.tokenService = new TokenService_1.TokenService();
    }
}
exports.AuthMiddleware = AuthMiddleware;
exports.authMiddleware = new AuthMiddleware();
