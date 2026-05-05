"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const COOKIE_OPTIONS = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
};
class AuthController {
    constructor(authService) {
        this.authService = authService;
        this.register = async (req, res, next) => {
            try {
                const { username, email, password } = req.body;
                const result = await this.authService.register({ username, email, password });
                res.cookie("auth_token", result.token, COOKIE_OPTIONS);
                res.status(201).json({ success: true, message: "Account created successfully", data: { user: result.user } });
            }
            catch (err) {
                next(err);
            }
        };
        this.login = async (req, res, next) => {
            try {
                const { email, password } = req.body;
                const result = await this.authService.login({ email, password });
                res.cookie("auth_token", result.token, COOKIE_OPTIONS);
                res.status(200).json({ success: true, message: "Login successful", data: { user: result.user } });
            }
            catch (err) {
                next(err);
            }
        };
        this.logout = (_req, res) => {
            res.clearCookie("auth_token", { path: "/" });
            res.status(200).json({ success: true, message: "Logged out successfully" });
        };
        this.profile = async (req, res, next) => {
            try {
                const user = await this.authService.getProfile(req.user.userId);
                res.status(200).json({ success: true, message: "Profile fetched", data: { user } });
            }
            catch (err) {
                next(err);
            }
        };
    }
}
exports.AuthController = AuthController;
