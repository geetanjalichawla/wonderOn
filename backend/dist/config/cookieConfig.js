"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.COOKIE_NAME = void 0;
exports.setAuthCookie = setAuthCookie;
exports.clearAuthCookie = clearAuthCookie;
exports.COOKIE_NAME = "auth_token";
const COOKIE_OPTIONS = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days in ms
};
function setAuthCookie(res, token) {
    res.cookie(exports.COOKIE_NAME, token, COOKIE_OPTIONS);
}
function clearAuthCookie(res) {
    res.clearCookie(exports.COOKIE_NAME, { path: "/", httpOnly: true });
}
